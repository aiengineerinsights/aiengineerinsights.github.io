//! Port of py/service.py. Every step returns "pieces": a list of (label, text).
use crate::json::{self, dumps, ParseError};
use crate::value::{float_repr, py_repr, py_split, py_str, py_strip, Value};

pub const MAX_STOP: usize = 4;

/// (max_output, thinking) for a resolved model id.
pub fn model_info(id: &str) -> Option<(i128, bool)> {
    match id {
        "small-1" => Some((4096, false)),
        "large-1" => Some((8192, true)),
        _ => None,
    }
}

/// Where Python would raise an uncaught exception.
#[derive(Debug, Clone, PartialEq)]
pub struct Crash(pub String);

fn crash<T>(msg: &str) -> Result<T, Crash> {
    Err(Crash(msg.to_string()))
}

#[derive(Debug, Clone, PartialEq)]
pub struct Invalid {
    pub field: String,
    pub message: String,
}

fn invalid<T>(field: &str, message: impl Into<String>) -> Result<T, Invalid> {
    Err(Invalid { field: field.to_string(), message: message.into() })
}

#[derive(Debug, Clone, PartialEq)]
pub struct Piece {
    pub label: String,
    pub text: Value,
}

pub fn piece(label: &str, text: impl Into<String>) -> Piece {
    Piece { label: label.to_string(), text: Value::Str(text.into()) }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Step {
    pub name: String,
    pub pieces: Vec<Piece>,
}

pub fn steps_to_value(steps: &[Step]) -> Value {
    Value::Array(
        steps
            .iter()
            .map(|s| {
                Value::Array(vec![
                    Value::str(&s.name),
                    Value::Array(
                        s.pieces
                            .iter()
                            .map(|p| Value::Array(vec![Value::str(&p.label), p.text.clone()]))
                            .collect(),
                    ),
                ])
            })
            .collect(),
    )
}

pub fn model_id(name: &str) -> String {
    let key = py_strip(name).to_lowercase();
    match key.as_str() {
        "small" => "small-1".into(),
        "large" | "latest" => "large-1".into(),
        _ => key,
    }
}

// ---------------------------------------------------------------- validate

pub fn validate_content(content: Option<&Value>, whr: &str) -> Result<(), Invalid> {
    match content {
        Some(Value::Str(s)) => {
            if py_strip(s).is_empty() {
                return invalid(whr, "content must not be empty");
            }
            return Ok(());
        }
        Some(Value::Array(blocks)) if !blocks.is_empty() => {
            for (i, block) in blocks.iter().enumerate() {
                let at = format!("{}.content[{}]", whr, i);
                if !block.is_object() {
                    return invalid(&at, "block must be an object");
                }
                let kind = block.get("type");
                let is = |k: &str| kind.and_then(|v| v.as_str()) == Some(k);
                let is_str = |k: &str| matches!(block.get(k), Some(Value::Str(_)));
                if is("text") {
                    if !is_str("text") {
                        return invalid(&at, "text block needs a text string");
                    }
                } else if is("tool_use") {
                    if !is_str("id") || !is_str("name") {
                        return invalid(&at, "tool_use block needs id and name");
                    }
                    if !matches!(block.get("input"), Some(v) if v.is_object()) {
                        return invalid(&at, "tool_use input must be an object");
                    }
                } else if is("tool_result") {
                    if !is_str("tool_use_id") {
                        return invalid(&at, "tool_result block needs tool_use_id");
                    }
                    if block.get("content").is_none() {
                        return invalid(&at, "tool_result block needs content");
                    }
                } else {
                    let shown = kind.map(py_repr).unwrap_or_else(|| "None".into());
                    return invalid(&at, format!("unknown block type: {}", shown));
                }
            }
            Ok(())
        }
        _ => invalid(whr, "content must be a string or a non-empty list of blocks"),
    }
}

/// Python: re.match(r"^[a-zA-Z0-9_-]{1,64}$", name); `$` also matches before a final "\n".
fn tool_name_ok(name: &str) -> bool {
    let body = name.strip_suffix('\n').unwrap_or(name);
    let n = body.chars().count();
    (1..=64).contains(&n) && body.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
}

pub fn validate(request: &Value) -> Result<(), Invalid> {
    if !request.is_object() {
        return invalid("request", "request must be an object");
    }

    let model = match request.get("model") {
        Some(Value::Str(s)) => s,
        _ => return invalid("model", "model is required"),
    };
    let info = model_info(&model_id(model));
    let (limit, _) = match info {
        Some(i) => i,
        None => {
            return invalid("model", format!("unknown model: {}", py_repr(&Value::str(model))))
        }
    };

    let max_tokens = request.get("max_tokens").unwrap_or(&Value::Null);
    let n = match max_tokens.int_like() {
        Some(n) => n,
        None => return invalid("max_tokens", "max_tokens must be an integer"),
    };
    let in_range = match n {
        Some(n) => 1 <= n && n <= limit,
        None => false,
    };
    if !in_range {
        return invalid(
            "max_tokens",
            format!(
                "max_tokens must be between 1 and {}, got {}",
                limit,
                py_str(max_tokens)
            ),
        );
    }

    match request.get("temperature") {
        None | Some(Value::Null) => {}
        Some(t) => {
            let ok = match t {
                Value::Float(f) => {
                    if !(0.0 <= *f && *f <= 1.0) {
                        return invalid(
                            "temperature",
                            format!("temperature must be between 0 and 1, got {}", py_str(t)),
                        );
                    }
                    true
                }
                other => match other.int_like() {
                    Some(n) => {
                        if !matches!(n, Some(0) | Some(1)) {
                            return invalid(
                                "temperature",
                                format!("temperature must be between 0 and 1, got {}", py_str(t)),
                            );
                        }
                        true
                    }
                    None => false,
                },
            };
            if !ok {
                return invalid("temperature", "temperature must be a number");
            }
        }
    }

    match request.get("system") {
        None | Some(Value::Null) | Some(Value::Str(_)) => {}
        Some(_) => return invalid("system", "system must be a string"),
    }

    let messages = match request.get("messages") {
        Some(Value::Array(m)) if !m.is_empty() => m,
        _ => return invalid("messages", "messages must be a non-empty list"),
    };
    let mut expected = "user";
    for (i, message) in messages.iter().enumerate() {
        let whr = format!("messages[{}]", i);
        if !message.is_object() {
            return invalid(&whr, "message must be an object");
        }
        let role_v = message.get("role").unwrap_or(&Value::Null);
        let role = match role_v.as_str() {
            Some(r @ ("user" | "assistant")) => r,
            _ => return invalid(&whr, format!("unknown role: {}", py_repr(role_v))),
        };
        if role != expected {
            return invalid(&whr, format!("expected a {} message, got {}", expected, role));
        }
        validate_content(message.get("content"), &whr)?;
        expected = if role == "user" { "assistant" } else { "user" };
    }

    match request.get("tools") {
        None | Some(Value::Null) => {}
        Some(Value::Array(tools)) => {
            let mut seen: Vec<&str> = Vec::new();
            for (i, tool) in tools.iter().enumerate() {
                let whr = format!("tools[{}]", i);
                if !tool.is_object() {
                    return invalid(&whr, "tool must be an object");
                }
                let name_v = tool.get("name").unwrap_or(&Value::Null);
                let name = match name_v.as_str() {
                    Some(n) if tool_name_ok(n) => n,
                    _ => return invalid(&whr, format!("invalid tool name: {}", py_repr(name_v))),
                };
                if seen.contains(&name) {
                    return invalid(&whr, format!("duplicate tool name: {}", name));
                }
                seen.push(name);
                if !matches!(tool.get("input_schema"), Some(v) if v.is_object()) {
                    return invalid(&whr, "input_schema must be an object");
                }
                if let Some(d) = tool.get("description") {
                    if d.as_str().is_none() {
                        return invalid(&whr, "description must be a string");
                    }
                }
            }
        }
        Some(_) => return invalid("tools", "tools must be a list"),
    }

    match request.get("stop_sequences") {
        None | Some(Value::Null) => {}
        Some(Value::Array(items)) if items.iter().all(|s| s.as_str().is_some()) => {
            let strs: Vec<&str> = items.iter().filter_map(|s| s.as_str()).collect();
            if clean_stop(&strs).len() > MAX_STOP {
                return invalid(
                    "stop_sequences",
                    format!("at most {} stop sequences are allowed", MAX_STOP),
                );
            }
        }
        Some(_) => {
            return invalid("stop_sequences", "stop_sequences must be a list of strings")
        }
    }
    Ok(())
}

// ----------------------------------------------------------------- resolve

/// sorted({s.strip() for s in stop} - {""})
pub fn clean_stop(stop: &[&str]) -> Vec<String> {
    let mut v: Vec<String> = stop
        .iter()
        .map(|s| py_strip(s).to_string())
        .filter(|s| !s.is_empty())
        .collect();
    v.sort();
    v.dedup();
    v
}

#[derive(Debug, Clone, PartialEq)]
pub struct Settings {
    pub model: String,
    /// Kept as a Value: Python lets `true` through as max_tokens.
    pub max_tokens: Value,
    pub temperature: f64,
    pub stop: Vec<String>,
    pub thinking: bool,
    pub tool_choice: String,
    pub user: Option<String>,
}

impl Settings {
    pub fn to_value(&self) -> Value {
        Value::Object(vec![
            ("model".into(), Value::str(&self.model)),
            ("max_tokens".into(), self.max_tokens.clone()),
            ("temperature".into(), Value::Float(self.temperature)),
            ("stop".into(), Value::Array(self.stop.iter().map(|s| Value::str(s)).collect())),
            ("thinking".into(), Value::Bool(self.thinking)),
            ("tool_choice".into(), Value::str(&self.tool_choice)),
            (
                "user".into(),
                self.user.as_ref().map(|u| Value::str(u)).unwrap_or(Value::Null),
            ),
        ])
    }
}

fn to_float(v: &Value) -> f64 {
    match v {
        Value::Float(f) => *f,
        Value::Bool(b) => *b as i32 as f64,
        Value::Int(s) => s.parse::<f64>().unwrap_or(0.0),
        _ => 0.0,
    }
}

/// round(x, 2): correctly rounded decimal, ties to even.
fn round2(x: f64) -> f64 {
    format!("{:.2}", x).parse().unwrap()
}

/// `request` must have passed `validate`.
pub fn resolve(request: &Value) -> Settings {
    let model = model_id(request.get("model").and_then(|v| v.as_str()).unwrap_or(""));
    let temperature = match request.get("temperature") {
        None | Some(Value::Null) => 1.0,
        Some(t) => round2(to_float(t)),
    };
    let user = match request.get("metadata") {
        Some(m) if m.truthy() && m.is_object() => match m.get("user_id") {
            None | Some(Value::Null) => None,
            Some(u) => Some(py_str(u).chars().take(16).collect::<String>()),
        },
        _ => None,
    };
    let stop_items: Vec<&str> = match request.get("stop_sequences") {
        Some(Value::Array(a)) => a.iter().filter_map(|s| s.as_str()).collect(),
        _ => vec![],
    };
    let thinking_on = request.get("thinking").map(|v| v.truthy()).unwrap_or(false);
    Settings {
        thinking: thinking_on && model_info(&model).map(|m| m.1).unwrap_or(false),
        model,
        max_tokens: request.get("max_tokens").cloned().unwrap_or(Value::Null),
        temperature,
        stop: clean_stop(&stop_items),
        tool_choice: if request.get("tools").map(|v| v.truthy()).unwrap_or(false) {
            "auto".into()
        } else {
            "none".into()
        },
        user,
    }
}

// ------------------------------------------------------------ build prompt

fn render_block(block: &Value) -> String {
    let s = |k: &str| block.get(k).and_then(|v| v.as_str()).unwrap_or("").to_string();
    match block.get("type").and_then(|v| v.as_str()) {
        Some("text") => s("text"),
        Some("tool_use") => format!(
            "<tool_use id={} name={}>{}</tool_use>",
            s("id"),
            s("name"),
            dumps(block.get("input").unwrap_or(&Value::Null), false)
        ),
        _ => {
            let content = block.get("content").unwrap_or(&Value::Null);
            let body = match content {
                Value::Str(t) => t.clone(),
                other => dumps(other, false),
            };
            format!("<tool_result id={}>{}</tool_result>", s("tool_use_id"), body)
        }
    }
}

fn render_content(content: &Value) -> String {
    match content {
        Value::Str(s) => s.clone(),
        Value::Array(blocks) => blocks.iter().map(render_block).collect::<Vec<_>>().join("\n"),
        _ => String::new(),
    }
}

fn capitalize(s: &str) -> String {
    let mut c = s.chars();
    match c.next() {
        Some(f) => f.to_uppercase().collect::<String>() + &c.as_str().to_lowercase(),
        None => String::new(),
    }
}

/// `request` must have passed `validate`.
pub fn build_prompt(request: &Value, settings: &Settings) -> Vec<Piece> {
    let mut pieces = vec![piece(
        "header",
        format!(
            "[model={} max={} temp={}]\n",
            settings.model,
            py_str(&settings.max_tokens),
            float_repr(settings.temperature)
        ),
    )];
    if let Some(Value::Str(system)) = request.get("system") {
        if !py_strip(system).is_empty() {
            pieces.push(piece("system", format!("System: {}\n\n", py_strip(system))));
        }
    }
    if let Some(Value::Array(tools)) = request.get("tools") {
        if !tools.is_empty() {
            let lines: Vec<String> = tools
                .iter()
                .map(|tool| {
                    let desc = tool.get("description").and_then(|d| d.as_str()).unwrap_or("");
                    let desc = py_split(desc).collect::<Vec<_>>().join(" ");
                    dumps(
                        &Value::Object(vec![
                            ("name".into(), tool.get("name").cloned().unwrap_or(Value::Null)),
                            ("description".into(), Value::Str(desc)),
                            (
                                "parameters".into(),
                                tool.get("input_schema").cloned().unwrap_or(Value::Null),
                            ),
                        ]),
                        true,
                    )
                })
                .collect();
            pieces.push(piece("tools", format!("Tools:\n{}\n\n", lines.join("\n"))));
        }
    }
    if let Some(Value::Array(messages)) = request.get("messages") {
        for m in messages {
            let role = m.get("role").and_then(|r| r.as_str()).unwrap_or("");
            let content = m.get("content").unwrap_or(&Value::Null);
            pieces.push(piece(
                "message",
                format!("{}: {}\n\n", capitalize(role), render_content(content)),
            ));
        }
    }
    pieces.push(piece(
        "suffix",
        format!("Assistant:{}", if settings.thinking { " <thinking>" } else { "" }),
    ));
    pieces
}

// ------------------------------------------------------------- parse reply

#[derive(Debug, Clone)]
pub enum Block {
    /// type is "text" or "thinking"; `text` is whatever the event carried.
    Text { ty: &'static str, text: Value },
    /// A finished tool_use block: id, name, input, optional invalid_json.
    Tool { id: Value, name: Value, input: Value, invalid_json: Option<String> },
}

impl Block {
    pub fn type_name(&self) -> &str {
        match self {
            Block::Text { ty, .. } => ty,
            Block::Tool { .. } => "tool_use",
        }
    }
    pub fn to_value(&self) -> Value {
        match self {
            Block::Text { ty, text } => Value::Object(vec![
                ("type".into(), Value::str(ty)),
                ("text".into(), text.clone()),
            ]),
            Block::Tool { id, name, input, invalid_json } => {
                let mut o = vec![
                    ("type".into(), Value::str("tool_use")),
                    ("id".into(), id.clone()),
                    ("name".into(), name.clone()),
                    ("input".into(), input.clone()),
                ];
                if let Some(raw) = invalid_json {
                    o.push(("invalid_json".into(), Value::str(raw)));
                }
                Value::Object(o)
            }
        }
    }
}

/// Python's `a + b` for the JSON types that support it.
fn py_add(a: &Value, b: &Value) -> Result<Value, Crash> {
    use Value::*;
    let num = |v: &Value| -> Option<(Option<i128>, f64)> {
        match v {
            Bool(x) => Some((Some(*x as i128), *x as i32 as f64)),
            Int(s) => Some((s.parse::<i128>().ok(), s.parse::<f64>().unwrap_or(f64::NAN))),
            Float(f) => Some((None, *f)),
            _ => None,
        }
    };
    match (a, b) {
        (Str(x), Str(y)) => Ok(Str(format!("{}{}", x, y))),
        (Array(x), Array(y)) => Ok(Array(x.iter().chain(y.iter()).cloned().collect())),
        _ => match (num(a), num(b)) {
            (Some((Some(x), _)), Some((Some(y), _)))
                if !matches!(a, Float(_)) && !matches!(b, Float(_)) =>
            {
                match x.checked_add(y) {
                    Some(s) => Ok(Int(s.to_string())),
                    None => crash("int overflow"),
                }
            }
            (Some((_, x)), Some((_, y))) if matches!(a, Float(_)) || matches!(b, Float(_)) => {
                Ok(Float(x + y))
            }
            _ => crash("unsupported operand types for +"),
        },
    }
}

struct PendingTool {
    id: Value,
    name: Value,
    raw: String,
}

fn event_field<'a>(event: &'a Value, key: &str) -> Result<&'a Value, Crash> {
    match event {
        Value::Object(_) => event.get(key).ok_or_else(|| Crash(format!("KeyError: {}", key))),
        _ => crash("TypeError: event is not subscriptable by str"),
    }
}

/// Turn the model's events into content blocks. Returns (blocks, stop_reason).
pub fn parse_reply(script: &Value, settings: &Settings) -> Result<(Vec<Block>, Value), Crash> {
    let events: &[Value] = match script {
        Value::Array(a) => a,
        Value::Str(s) if s.is_empty() => &[],
        Value::Object(o) if o.is_empty() => &[],
        _ => return crash("script is not a list of events"),
    };
    let mut blocks: Vec<Block> = Vec::new();
    let mut stop_reason = Value::str("end_turn");
    let mut tool: Option<PendingTool> = None;
    for event in events {
        let kind = event_field(event, "t")?;
        let kind = kind.as_str().unwrap_or("");
        match kind {
            "text" | "think" => {
                let block_type = if kind == "text" { "text" } else { "thinking" };
                let v = event_field(event, "v")?;
                match blocks.last_mut() {
                    Some(Block::Text { ty, text }) if *ty == block_type => {
                        *text = py_add(text, v)?;
                    }
                    _ => blocks.push(Block::Text { ty: block_type, text: v.clone() }),
                }
            }
            "tool_start" => {
                tool = Some(PendingTool {
                    id: event_field(event, "id")?.clone(),
                    name: event_field(event, "name")?.clone(),
                    raw: String::new(),
                });
            }
            "tool_json" if tool.is_some() => {
                match event_field(event, "v")? {
                    Value::Str(s) => tool.as_mut().unwrap().raw.push_str(s),
                    _ => return crash("TypeError: can only concatenate str"),
                }
            }
            "tool_end" if tool.is_some() => {
                let t = tool.take().unwrap();
                let (input, invalid_json) = if py_strip(&t.raw).is_empty() {
                    (Value::Object(vec![]), None)
                } else {
                    match json::parse(&t.raw) {
                        Ok(v) if v.is_object() => (v, None),
                        Ok(_) | Err(ParseError::Invalid) => {
                            (Value::Object(vec![]), Some(t.raw.clone()))
                        }
                        Err(ParseError::TooDeep) => return crash("RecursionError"),
                    }
                };
                blocks.push(Block::Tool { id: t.id, name: t.name, input, invalid_json });
            }
            "stop" => {
                stop_reason = event_field(event, "reason")?.clone();
            }
            _ => {}
        }
    }

    // A stop sequence ends the reply at its first appearance in the text.
    if !settings.stop.is_empty() {
        let mut cut_at: Option<(usize, usize)> = None;
        for (index, block) in blocks.iter().enumerate() {
            let text = match block {
                Block::Text { ty: "text", text } => text,
                _ => continue,
            };
            let cut = match text {
                Value::Str(t) => settings.stop.iter().filter_map(|s| t.find(s.as_str())).min(),
                Value::Array(items) => {
                    if settings.stop.iter().any(|s| items.iter().any(|i| i.as_str() == Some(s))) {
                        return crash("AttributeError: list has no find");
                    }
                    None
                }
                Value::Object(o) => {
                    if settings.stop.iter().any(|s| o.iter().any(|(k, _)| k == s)) {
                        return crash("AttributeError: dict has no find");
                    }
                    None
                }
                _ => return crash("TypeError: argument is not iterable"),
            };
            if let Some(c) = cut {
                cut_at = Some((index, c));
                break;
            }
        }
        if let Some((index, c)) = cut_at {
            if let Block::Text { text: Value::Str(t), .. } = &mut blocks[index] {
                t.truncate(c);
            }
            blocks.truncate(index + 1);
            stop_reason = Value::str("stop_sequence");
        }
    }

    for block in blocks.iter_mut().rev() {
        if let Block::Text { ty: "text", text } = block {
            match text {
                Value::Str(t) => {
                    let n = t.trim_end_matches(crate::value::is_py_space).len();
                    t.truncate(n);
                }
                _ => return crash("AttributeError: no rstrip"),
            }
            break;
        }
    }
    blocks.retain(|b| match b {
        Block::Tool { .. } => true,
        Block::Text { text, .. } => text.truthy(),
    });
    Ok((blocks, stop_reason))
}

pub fn usage(prompt: &[Piece], blocks: &[Block]) -> Result<Value, Crash> {
    let mut text = String::new();
    for b in blocks {
        if let Block::Text { ty: "text", text: t } = b {
            match t {
                Value::Str(s) => text.push_str(s),
                _ => return crash("TypeError: join needs str"),
            }
        }
    }
    let input_chars: usize = prompt
        .iter()
        .map(|p| match &p.text {
            Value::Str(s) => s.chars().count(),
            _ => 0,
        })
        .sum();
    let tool_calls = blocks.iter().filter(|b| matches!(b, Block::Tool { .. })).count();
    Ok(Value::Object(vec![
        ("input_chars".into(), Value::int(input_chars as i64)),
        ("output_chars".into(), Value::int(text.chars().count() as i64)),
        ("output_words".into(), Value::int(py_split(&text).count() as i64)),
        ("tool_calls".into(), Value::int(tool_calls as i64)),
    ]))
}

// ------------------------------------------------------------------ handle

/// Run one request. Returns the steps in order.
pub fn handle(request: &Value, script: &Value) -> Result<Vec<Step>, Crash> {
    if let Err(e) = validate(request) {
        return Ok(vec![Step {
            name: "validate".into(),
            pieces: vec![piece("error", format!("{}: {}", e.field, e.message))],
        }]);
    }
    let mut steps = vec![Step { name: "validate".into(), pieces: vec![piece("ok", "ok")] }];
    let settings = resolve(request);
    steps.push(Step {
        name: "resolve".into(),
        pieces: vec![piece("settings", dumps(&settings.to_value(), true))],
    });
    let prompt = build_prompt(request, &settings);
    steps.push(Step { name: "build_prompt".into(), pieces: prompt.clone() });
    let (blocks, stop_reason) = parse_reply(script, &settings)?;
    let mut pieces: Vec<Piece> = blocks
        .iter()
        .map(|b| piece(b.type_name(), dumps(&b.to_value(), true)))
        .collect();
    pieces.push(Piece { label: "stop".into(), text: stop_reason });
    steps.push(Step { name: "parse_reply".into(), pieces });
    steps.push(Step {
        name: "usage".into(),
        pieces: vec![Piece { label: "usage".into(), text: Value::Str(dumps(&usage(&prompt, &blocks)?, true)) }],
    });
    Ok(steps)
}
