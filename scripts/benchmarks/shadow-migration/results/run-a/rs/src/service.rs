//! Port of service.py. Each step returns "pieces": a list of (label, value).

use crate::pyjson::*;

pub type Piece = (String, Value);
pub type Step = (String, Vec<Piece>);

/// A Python exception that nothing catches: the original process would die.
#[derive(Debug)]
pub struct Fatal(pub String);

fn fatal<T>(msg: &str) -> Result<T, Fatal> {
    Err(Fatal(msg.to_string()))
}

struct Invalid {
    field: String,
    message: String,
}

fn invalid(field: &str, message: impl Into<String>) -> Invalid {
    Invalid { field: field.to_string(), message: message.into() }
}

const MAX_STOP: usize = 4;

fn alias(key: &str) -> &str {
    match key {
        "small" => "small-1",
        "large" | "latest" => "large-1",
        other => other,
    }
}

fn model_id(name: &str) -> String {
    alias(&py_strip(name).to_lowercase()).to_string()
}

/// (max_output, thinking)
fn model_info(id: &str) -> Option<(i128, bool)> {
    match id {
        "small-1" => Some((4096, false)),
        "large-1" => Some((8192, true)),
        _ => None,
    }
}

/// `re.match(r"^[a-zA-Z0-9_-]{1,64}$", name)`; Python's `$` also matches before a final newline.
fn tool_name_ok(name: &str) -> bool {
    let body = name.strip_suffix('\n').unwrap_or(name);
    (1..=64).contains(&body.len()) && body.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

// ---------------------------------------------------------------- validate

fn validate_content(content: &Value, at: &str) -> Result<(), Invalid> {
    let blocks = match content {
        Value::Str(s) => {
            if py_strip(s).is_empty() {
                return Err(invalid(at, "content must not be empty"));
            }
            return Ok(());
        }
        Value::Array(a) if !a.is_empty() => a,
        _ => return Err(invalid(at, "content must be a string or a non-empty list of blocks")),
    };
    for (i, block) in blocks.iter().enumerate() {
        let at = format!("{at}.content[{i}]");
        if !block.is_object() {
            return Err(invalid(&at, "block must be an object"));
        }
        let kind = block.get_or_null("type");
        match kind.as_str() {
            Some("text") => {
                if !block.get_or_null("text").is_str() {
                    return Err(invalid(&at, "text block needs a text string"));
                }
            }
            Some("tool_use") => {
                if !block.get_or_null("id").is_str() || !block.get_or_null("name").is_str() {
                    return Err(invalid(&at, "tool_use block needs id and name"));
                }
                if !block.get_or_null("input").is_object() {
                    return Err(invalid(&at, "tool_use input must be an object"));
                }
            }
            Some("tool_result") => {
                if !block.get_or_null("tool_use_id").is_str() {
                    return Err(invalid(&at, "tool_result block needs tool_use_id"));
                }
                if block.get("content").is_none() {
                    return Err(invalid(&at, "tool_result block needs content"));
                }
            }
            _ => return Err(invalid(&at, format!("unknown block type: {}", repr(kind)))),
        }
    }
    Ok(())
}

fn validate(request: &Value) -> Result<(), Invalid> {
    if !request.is_object() {
        return Err(invalid("request", "request must be an object"));
    }

    let model = match request.get_or_null("model") {
        Value::Str(s) => s,
        _ => return Err(invalid("model", "model is required")),
    };
    let limit = match model_info(&model_id(model)) {
        Some((limit, _)) => limit,
        None => return Err(invalid("model", format!("unknown model: {}", str_repr(model)))),
    };

    // bool is an int in Python, so true/false get through the type check.
    let max_tokens = request.get_or_null("max_tokens");
    let n = match max_tokens {
        Value::Int(i) => Some(*i),
        Value::Bool(b) => Some(*b as i128),
        Value::BigInt(_) => None,
        _ => return Err(invalid("max_tokens", "max_tokens must be an integer")),
    };
    if !n.is_some_and(|n| (1..=limit).contains(&n)) {
        return Err(invalid(
            "max_tokens",
            format!("max_tokens must be between 1 and {limit}, got {}", py_str(max_tokens)),
        ));
    }

    let temperature = request.get_or_null("temperature");
    if !temperature.is_null() {
        let in_range = match temperature {
            Value::Int(i) => (0..=1).contains(i),
            Value::Bool(_) => true,
            Value::BigInt(_) => false,
            Value::Float(f) => *f >= 0.0 && *f <= 1.0,
            _ => return Err(invalid("temperature", "temperature must be a number")),
        };
        if !in_range {
            return Err(invalid(
                "temperature",
                format!("temperature must be between 0 and 1, got {}", py_str(temperature)),
            ));
        }
    }

    let system = request.get_or_null("system");
    if !system.is_null() && !system.is_str() {
        return Err(invalid("system", "system must be a string"));
    }

    let messages = match request.get_or_null("messages") {
        Value::Array(a) if !a.is_empty() => a,
        _ => return Err(invalid("messages", "messages must be a non-empty list")),
    };
    let mut expected = "user";
    for (i, message) in messages.iter().enumerate() {
        let at = format!("messages[{i}]");
        if !message.is_object() {
            return Err(invalid(&at, "message must be an object"));
        }
        let role_value = message.get_or_null("role");
        let role = match role_value.as_str() {
            Some(r @ ("user" | "assistant")) => r,
            _ => return Err(invalid(&at, format!("unknown role: {}", repr(role_value)))),
        };
        if role != expected {
            return Err(invalid(&at, format!("expected a {expected} message, got {role}")));
        }
        validate_content(message.get_or_null("content"), &at)?;
        expected = if role == "user" { "assistant" } else { "user" };
    }

    let tools = request.get_or_null("tools");
    if !tools.is_null() {
        let tools = match tools {
            Value::Array(a) => a,
            _ => return Err(invalid("tools", "tools must be a list")),
        };
        let mut seen: Vec<&str> = Vec::new();
        for (i, tool) in tools.iter().enumerate() {
            let at = format!("tools[{i}]");
            if !tool.is_object() {
                return Err(invalid(&at, "tool must be an object"));
            }
            let name_value = tool.get_or_null("name");
            let name = match name_value.as_str() {
                Some(n) if tool_name_ok(n) => n,
                _ => return Err(invalid(&at, format!("invalid tool name: {}", repr(name_value)))),
            };
            if seen.contains(&name) {
                return Err(invalid(&at, format!("duplicate tool name: {name}")));
            }
            seen.push(name);
            if !tool.get_or_null("input_schema").is_object() {
                return Err(invalid(&at, "input_schema must be an object"));
            }
            if let Some(d) = tool.get("description") {
                if !d.is_str() {
                    return Err(invalid(&at, "description must be a string"));
                }
            }
        }
    }

    let stop = request.get_or_null("stop_sequences");
    if !stop.is_null() {
        let list = match stop {
            Value::Array(a) if a.iter().all(Value::is_str) => a,
            _ => return Err(invalid("stop_sequences", "stop_sequences must be a list of strings")),
        };
        let strings: Vec<&str> = list.iter().filter_map(Value::as_str).collect();
        if clean_stop(&strings).len() > MAX_STOP {
            return Err(invalid(
                "stop_sequences",
                format!("at most {MAX_STOP} stop sequences are allowed"),
            ));
        }
    }
    Ok(())
}

// ----------------------------------------------------------------- resolve

pub fn clean_stop(stop: &[&str]) -> Vec<String> {
    let mut v: Vec<String> = stop.iter().map(|s| py_strip(s).to_string()).filter(|s| !s.is_empty()).collect();
    v.sort_by(|a, b| cmp_py(a, b));
    v.dedup();
    v
}

struct Settings {
    model: String,
    max_tokens: Value,
    temperature: f64,
    stop: Vec<String>,
    thinking: bool,
    tool_choice: &'static str,
    user: Option<String>,
}

impl Settings {
    fn to_value(&self) -> Value {
        Value::Object(vec![
            ("model".into(), Value::Str(self.model.clone())),
            ("max_tokens".into(), self.max_tokens.clone()),
            ("temperature".into(), Value::Float(self.temperature)),
            ("stop".into(), Value::Array(self.stop.iter().map(|s| Value::Str(s.clone())).collect())),
            ("thinking".into(), Value::Bool(self.thinking)),
            ("tool_choice".into(), Value::str(self.tool_choice)),
            ("user".into(), self.user.clone().map_or(Value::Null, Value::Str)),
        ])
    }
}

/// Python's `round(x, 2)`: correctly rounded decimal, ties to even.
fn round2(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    format!("{x:.2}").parse().unwrap_or(x)
}

fn resolve(request: &Value) -> Settings {
    let model = model_id(request.get_or_null("model").as_str().unwrap_or(""));
    let temperature = match request.get_or_null("temperature") {
        Value::Null => 1.0,
        Value::Int(i) => round2(*i as f64),
        Value::Bool(b) => round2(*b as u8 as f64),
        Value::Float(f) => round2(*f),
        _ => 1.0, // not reachable after validate
    };
    let user = match request.get_or_null("metadata") {
        m @ Value::Object(_) => match m.get_or_null("user_id") {
            Value::Null => None,
            v => Some(py_str(v).chars().take(16).collect()),
        },
        _ => None,
    };
    let stop: Vec<&str> = match request.get_or_null("stop_sequences") {
        Value::Array(a) => a.iter().filter_map(Value::as_str).collect(),
        _ => Vec::new(),
    };
    let thinking_allowed = model_info(&model).is_some_and(|m| m.1);
    Settings {
        thinking: request.get_or_null("thinking").truthy() && thinking_allowed,
        model,
        max_tokens: request.get_or_null("max_tokens").clone(),
        temperature,
        stop: clean_stop(&stop),
        tool_choice: if request.get_or_null("tools").truthy() { "auto" } else { "none" },
        user,
    }
}

// ------------------------------------------------------------ build prompt

fn render_block(block: &Value) -> String {
    match block.get_or_null("type").as_str() {
        Some("text") => py_str(block.get_or_null("text")),
        Some("tool_use") => format!(
            "<tool_use id={} name={}>{}</tool_use>",
            py_str(block.get_or_null("id")),
            py_str(block.get_or_null("name")),
            dumps(block.get_or_null("input"), false, true)
        ),
        _ => {
            let content = block.get_or_null("content");
            let body = match content {
                Value::Str(s) => s.clone(),
                other => dumps(other, false, true),
            };
            format!("<tool_result id={}>{}</tool_result>", py_str(block.get_or_null("tool_use_id")), body)
        }
    }
}

fn render_content(content: &Value) -> String {
    match content {
        Value::Array(blocks) => blocks.iter().map(render_block).collect::<Vec<_>>().join("\n"),
        other => py_str(other),
    }
}

fn piece(label: &str, text: String) -> Piece {
    (label.to_string(), Value::Str(text))
}

fn build_prompt(request: &Value, settings: &Settings) -> Vec<Piece> {
    let mut pieces = vec![piece(
        "header",
        format!(
            "[model={} max={} temp={}]\n",
            settings.model,
            py_str(&settings.max_tokens),
            float_repr(settings.temperature)
        ),
    )];
    if let Some(system) = request.get_or_null("system").as_str() {
        if !py_strip(system).is_empty() {
            pieces.push(piece("system", format!("System: {}\n\n", py_strip(system))));
        }
    }
    if let Value::Array(tools) = request.get_or_null("tools") {
        if !tools.is_empty() {
            let lines: Vec<String> = tools
                .iter()
                .map(|tool| {
                    let description = py_split(tool.get_or_null("description").as_str().unwrap_or("")).join(" ");
                    let obj = Value::Object(vec![
                        ("name".into(), tool.get_or_null("name").clone()),
                        ("description".into(), Value::Str(description)),
                        ("parameters".into(), tool.get_or_null("input_schema").clone()),
                    ]);
                    dumps(&obj, true, true)
                })
                .collect();
            pieces.push(piece("tools", format!("Tools:\n{}\n\n", lines.join("\n"))));
        }
    }
    if let Value::Array(messages) = request.get_or_null("messages") {
        for message in messages {
            let role = match message.get_or_null("role").as_str() {
                Some("user") => "User",
                _ => "Assistant",
            };
            pieces.push(piece(
                "message",
                format!("{role}: {}\n\n", render_content(message.get_or_null("content"))),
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

enum Block {
    Text { thinking: bool, text: Value },
    Tool { id: Value, name: Value, input: Value, invalid_json: Option<String> },
}

/// Python's `a += b` for the values a script may put in a text field.
fn py_iadd(a: &mut Value, b: &Value) -> Result<(), Fatal> {
    fn num(v: &Value) -> Option<Result<i128, f64>> {
        match v {
            Value::Int(i) => Some(Ok(*i)),
            Value::Bool(b) => Some(Ok(*b as i128)),
            Value::Float(f) => Some(Err(*f)),
            _ => None,
        }
    }
    match (&mut *a, b) {
        (Value::Str(x), Value::Str(y)) => x.push_str(y),
        (Value::Array(x), Value::Array(y)) => x.extend(y.iter().cloned()),
        (Value::Array(x), Value::Str(y)) => x.extend(y.chars().map(|c| Value::Str(c.to_string()))),
        (Value::Array(x), Value::Object(y)) => x.extend(y.iter().map(|(k, _)| Value::Str(k.clone()))),
        (x, y) => match (num(x), num(y)) {
            (Some(p), Some(q)) => {
                let result = match (p, q) {
                    (Ok(p), Ok(q)) => match p.checked_add(q) {
                        Some(s) => Value::Int(s),
                        None => return fatal("integer too large for this port"),
                    },
                    (p, q) => {
                        let to_f = |v: Result<i128, f64>| match v {
                            Ok(i) => i as f64,
                            Err(f) => f,
                        };
                        Value::Float(to_f(p) + to_f(q))
                    }
                };
                *a = result;
            }
            _ => return fatal("TypeError: unsupported operand types for +="),
        },
    }
    Ok(())
}

fn event_get<'a>(event: &'a Value, key: &str) -> Result<&'a Value, Fatal> {
    if !event.is_object() {
        return fatal("TypeError: event is not a dict");
    }
    event.get(key).ok_or_else(|| Fatal(format!("KeyError: {key}")))
}

const PARSE_DEPTH: usize = 993;
/// Containers nested deeper than this make Python's json.dumps hit the recursion limit here.
const BLOCK_DUMPS_DEPTH: usize = 993;

fn parse_reply(script: &Value, stop: &[String]) -> Result<(Vec<Block>, Value), Fatal> {
    let events: &[Value] = match script {
        Value::Array(a) => a,
        // Python would iterate it; strings, dict keys, ... are not dict events.
        other if other.truthy() => return fatal("TypeError: event is not a dict"),
        _ => &[],
    };
    let mut blocks: Vec<Block> = Vec::new();
    let mut stop_reason = Value::str("end_turn");
    let mut tool: Option<(Value, Value, String)> = None;
    for event in events {
        let kind = event_get(event, "t")?.as_str().unwrap_or("");
        match kind {
            "text" | "think" => {
                let thinking = kind == "think";
                let v = event_get(event, "v")?;
                match blocks.last_mut() {
                    Some(Block::Text { thinking: t, text }) if *t == thinking => py_iadd(text, v)?,
                    _ => blocks.push(Block::Text { thinking, text: v.clone() }),
                }
            }
            "tool_start" => {
                let id = event_get(event, "id")?.clone();
                let name = event_get(event, "name")?.clone();
                tool = Some((id, name, String::new()));
            }
            "tool_json" if tool.is_some() => {
                let v = event_get(event, "v")?;
                match (&mut tool, v) {
                    (Some((_, _, raw)), Value::Str(s)) => raw.push_str(s),
                    _ => return fatal("TypeError: can only concatenate str"),
                }
            }
            "tool_end" if tool.is_some() => {
                let (id, name, raw) = tool.take().unwrap();
                let parsed = if py_strip(&raw).is_empty() {
                    Some(Value::Object(Vec::new()))
                } else {
                    match loads(&raw, PARSE_DEPTH) {
                        Ok(v) if v.is_object() => Some(v),
                        Ok(_) | Err(JsonError::Syntax) => None,
                        Err(JsonError::Recursion) => return fatal("RecursionError"),
                    }
                };
                blocks.push(match parsed {
                    Some(input) => Block::Tool { id, name, input, invalid_json: None },
                    None => Block::Tool { id, name, input: Value::Object(Vec::new()), invalid_json: Some(raw) },
                });
            }
            "stop" => stop_reason = event_get(event, "reason")?.clone(),
            _ => {}
        }
    }

    // A stop sequence ends the reply at its first appearance in the text.
    for index in 0..blocks.len() {
        let text = match &blocks[index] {
            Block::Text { thinking: false, text } => text,
            _ => continue,
        };
        let mut cut: Option<usize> = None;
        for s in stop {
            match text {
                Value::Str(t) => {
                    if let Some(p) = t.find(s.as_str()) {
                        cut = Some(cut.map_or(p, |c| c.min(p)));
                    }
                }
                // `s in text` is fine for list/dict, but a hit is followed by `.find`, which they lack.
                Value::Array(a) => {
                    if a.iter().any(|e| e.as_str() == Some(s.as_str())) {
                        return fatal("AttributeError: find");
                    }
                }
                Value::Object(o) => {
                    if o.iter().any(|(k, _)| k == s) {
                        return fatal("AttributeError: find");
                    }
                }
                _ => return fatal("TypeError: argument is not iterable"),
            }
        }
        if let Some(p) = cut {
            if let Block::Text { text: Value::Str(t), .. } = &mut blocks[index] {
                t.truncate(p);
            }
            blocks.truncate(index + 1);
            stop_reason = Value::str("stop_sequence");
            break;
        }
    }

    for block in blocks.iter_mut().rev() {
        if let Block::Text { thinking: false, text } = block {
            match text {
                Value::Str(t) => {
                    let n = py_rstrip(t).len();
                    t.truncate(n);
                }
                _ => return fatal("AttributeError: rstrip"),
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

fn block_value(block: &Block) -> (&'static str, Value) {
    match block {
        Block::Text { thinking, text } => {
            let kind = if *thinking { "thinking" } else { "text" };
            (kind, Value::Object(vec![("type".into(), Value::str(kind)), ("text".into(), text.clone())]))
        }
        Block::Tool { id, name, input, invalid_json } => {
            let mut o = vec![
                ("type".to_string(), Value::str("tool_use")),
                ("id".to_string(), id.clone()),
                ("name".to_string(), name.clone()),
                ("input".to_string(), input.clone()),
            ];
            if let Some(raw) = invalid_json {
                o.push(("invalid_json".into(), Value::Str(raw.clone())));
            }
            ("tool_use", Value::Object(o))
        }
    }
}

fn usage(prompt: &[Piece], blocks: &[Block]) -> Result<Value, Fatal> {
    let mut text = String::new();
    for b in blocks {
        if let Block::Text { thinking: false, text: t } = b {
            match t {
                Value::Str(s) => text.push_str(s),
                _ => return fatal("TypeError: join needs str"),
            }
        }
    }
    let input_chars: usize = prompt.iter().map(|p| p.1.as_str().map_or(0, |s| s.chars().count())).sum();
    let tool_calls = blocks.iter().filter(|b| matches!(b, Block::Tool { .. })).count();
    let int = |n: usize| Value::Int(n as i128);
    Ok(Value::Object(vec![
        ("input_chars".into(), int(input_chars)),
        ("output_chars".into(), int(text.chars().count())),
        ("output_words".into(), int(py_split(&text).len())),
        ("tool_calls".into(), int(tool_calls)),
    ]))
}

// ------------------------------------------------------------------ handle

/// Run one request. Returns the steps as (name, pieces) in order, or the
/// uncaught exception Python would have died with.
pub fn handle(request: &Value, script: &Value) -> Result<Vec<Step>, Fatal> {
    if let Err(error) = validate(request) {
        return Ok(vec![(
            "validate".into(),
            vec![piece("error", format!("{}: {}", error.field, error.message))],
        )]);
    }
    let mut steps: Vec<Step> = vec![("validate".into(), vec![piece("ok", "ok".into())])];
    let settings = resolve(request);
    steps.push(("resolve".into(), vec![piece("settings", dumps(&settings.to_value(), true, true))]));
    let prompt = build_prompt(request, &settings);
    steps.push(("build_prompt".into(), prompt.clone()));
    let (blocks, stop_reason) = parse_reply(script, &settings.stop)?;
    let mut pieces: Vec<Piece> = Vec::new();
    for b in &blocks {
        let (kind, v) = block_value(b);
        match dumps_limited(&v, true, true, BLOCK_DUMPS_DEPTH) {
            Some(text) => pieces.push(piece(kind, text)),
            None => return fatal("RecursionError"),
        }
    }
    pieces.push(("stop".into(), stop_reason));
    steps.push(("parse_reply".into(), pieces));
    let counts = usage(&prompt, &blocks)?;
    steps.push(("usage".into(), vec![piece("usage", dumps(&counts, true, true))]));
    Ok(steps)
}
