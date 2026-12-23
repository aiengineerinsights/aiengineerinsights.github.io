//! Ports of py/test_service.py.
use shadow_rs::json::{dumps, parse};
use shadow_rs::value::Value;
use shadow_rs::{handle, Piece, Step};

fn j(s: &str) -> Value {
    parse(s).unwrap_or_else(|_| panic!("bad json in test: {}", s))
}

/// req(**overrides): overrides are (key, json text); "null" keeps the key with null.
fn req(overrides: &[(&str, &str)]) -> Value {
    let mut base = j(r#"{"model": "small-1", "max_tokens": 100, "messages": [{"role": "user", "content": "Hello"}]}"#);
    for (k, v) in overrides {
        base.set(k, j(v));
    }
    base
}

fn step<'a>(steps: &'a [Step], name: &str) -> &'a [Piece] {
    &steps.iter().find(|s| s.name == name).unwrap_or_else(|| panic!("no step {}", name)).pieces
}

fn text(p: &Piece) -> &str {
    p.text.as_str().expect("piece text is a string")
}

fn run(request: &Value, script: &str) -> Vec<Step> {
    handle(request, &j(script)).unwrap()
}

fn error_of(request: &Value) -> String {
    let steps = run(request, "[]");
    assert_eq!(steps.len(), 1, "{:?}", steps);
    assert_eq!(steps[0].pieces[0].label, "error");
    text(&steps[0].pieces[0]).to_string()
}

fn settings_of(request: &Value) -> Value {
    j(text(&step(&run(request, "[]"), "resolve")[0]))
}

fn prompt_of(request: &Value) -> Vec<(String, String)> {
    step(&run(request, "[]"), "build_prompt")
        .iter()
        .map(|p| (p.label.clone(), text(p).to_string()))
        .collect()
}

fn reply_of(script: &str, overrides: &[(&str, &str)]) -> Vec<(String, Value)> {
    step(&run(&req(overrides), script), "parse_reply")
        .iter()
        .map(|p| (p.label.clone(), p.text.clone()))
        .collect()
}

fn pair(a: &str, b: &str) -> (String, String) {
    (a.to_string(), b.to_string())
}
fn spair(a: &str, b: &str) -> (String, Value) {
    (a.to_string(), Value::str(b))
}

const WEATHER: &str = r#"{"name": "get_weather", "description": "Get the weather for a city", "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}}}"#;

fn weather_with(key: &str, value: &str) -> String {
    let mut w = j(WEATHER);
    w.set(key, j(value));
    dumps(&w, false)
}

fn tools_of(list: &[&str]) -> String {
    format!("[{}]", list.join(", "))
}

// -------------------------------------------------------------- Validate

#[test]
fn validate_ok() {
    let steps = run(&req(&[]), "[]");
    assert_eq!(step(&steps, "validate"), &[Piece { label: "ok".into(), text: Value::str("ok") }]);
}

#[test]
fn request_must_be_object() {
    assert_eq!(error_of(&j("[]")), "request: request must be an object");
}

#[test]
fn model_required() {
    assert_eq!(error_of(&req(&[("model", "null")])), "model: model is required");
}

#[test]
fn unknown_model() {
    assert_eq!(error_of(&req(&[("model", r#""huge-9""#)])), "model: unknown model: 'huge-9'");
}

#[test]
fn model_alias_and_case() {
    assert_eq!(settings_of(&req(&[("model", r#"" Large ""#)])).get("model"), Some(&Value::str("large-1")));
}

#[test]
fn max_tokens_required() {
    let r = j(r#"{"model": "small-1", "messages": [{"role": "user", "content": "x"}]}"#);
    assert_eq!(error_of(&r), "max_tokens: max_tokens must be an integer");
}

#[test]
fn max_tokens_not_a_string() {
    assert_eq!(error_of(&req(&[("max_tokens", r#""100""#)])), "max_tokens: max_tokens must be an integer");
}

#[test]
fn max_tokens_too_big() {
    assert_eq!(error_of(&req(&[("max_tokens", "5000")])), "max_tokens: max_tokens must be between 1 and 4096, got 5000");
}

#[test]
fn max_tokens_zero() {
    assert_eq!(error_of(&req(&[("max_tokens", "0")])), "max_tokens: max_tokens must be between 1 and 4096, got 0");
}

#[test]
fn large_model_limit() {
    let s = settings_of(&req(&[("model", r#""large-1""#), ("max_tokens", "8192")]));
    assert_eq!(s.get("max_tokens"), Some(&Value::int(8192)));
}

#[test]
fn temperature_out_of_range() {
    assert_eq!(error_of(&req(&[("temperature", "1.5")])), "temperature: temperature must be between 0 and 1, got 1.5");
}

#[test]
fn temperature_not_a_number() {
    assert_eq!(error_of(&req(&[("temperature", r#""hot""#)])), "temperature: temperature must be a number");
}

#[test]
fn system_must_be_string() {
    assert_eq!(error_of(&req(&[("system", r#"["x"]"#)])), "system: system must be a string");
}

#[test]
fn messages_required() {
    assert_eq!(error_of(&req(&[("messages", "[]")])), "messages: messages must be a non-empty list");
}

#[test]
fn first_message_must_be_user() {
    assert_eq!(
        error_of(&req(&[("messages", r#"[{"role": "assistant", "content": "Hi"}]"#)])),
        "messages[0]: expected a user message, got assistant"
    );
}

#[test]
fn roles_alternate() {
    let m = r#"[{"role": "user", "content": "a"}, {"role": "user", "content": "b"}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[1]: expected a assistant message, got user");
}

#[test]
fn unknown_role() {
    assert_eq!(
        error_of(&req(&[("messages", r#"[{"role": "system", "content": "a"}]"#)])),
        "messages[0]: unknown role: 'system'"
    );
}

#[test]
fn empty_content() {
    assert_eq!(
        error_of(&req(&[("messages", r#"[{"role": "user", "content": "   "}]"#)])),
        "messages[0]: content must not be empty"
    );
}

#[test]
fn unknown_block_type() {
    let m = r#"[{"role": "user", "content": [{"type": "video"}]}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[0].content[0]: unknown block type: 'video'");
}

#[test]
fn tool_use_needs_object_input() {
    let m = r#"[{"role": "user", "content": "a"},
        {"role": "assistant", "content": [{"type": "tool_use", "id": "t1", "name": "x", "input": "no"}]}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[1].content[0]: tool_use input must be an object");
}

#[test]
fn invalid_tool_name() {
    let t = tools_of(&[&weather_with("name", r#""get weather""#)]);
    assert_eq!(error_of(&req(&[("tools", &t)])), "tools[0]: invalid tool name: 'get weather'");
}

#[test]
fn duplicate_tool_name() {
    let t = tools_of(&[WEATHER, WEATHER]);
    assert_eq!(error_of(&req(&[("tools", &t)])), "tools[1]: duplicate tool name: get_weather");
}

#[test]
fn tool_needs_schema() {
    assert_eq!(error_of(&req(&[("tools", r#"[{"name": "x"}]"#)])), "tools[0]: input_schema must be an object");
}

#[test]
fn stop_sequences_must_be_strings() {
    assert_eq!(
        error_of(&req(&[("stop_sequences", r#"["a", 1]"#)])),
        "stop_sequences: stop_sequences must be a list of strings"
    );
}

#[test]
fn too_many_stop_sequences() {
    assert_eq!(
        error_of(&req(&[("stop_sequences", r#"["a", "b", "c", "d", "e"]"#)])),
        "stop_sequences: at most 4 stop sequences are allowed"
    );
}

// --------------------------------------------------------------- Resolve

#[test]
fn defaults() {
    assert_eq!(
        dumps(&settings_of(&req(&[])), true),
        dumps(&j(r#"{"model": "small-1", "max_tokens": 100, "temperature": 1.0, "stop": [],
             "thinking": false, "tool_choice": "none", "user": null}"#), true)
    );
}

#[test]
fn temperature_is_rounded() {
    assert_eq!(settings_of(&req(&[("temperature", "0.123")])).get("temperature"), Some(&Value::Float(0.12)));
}

#[test]
fn stop_sequences_cleaned() {
    let s = settings_of(&req(&[("stop_sequences", r#"[" END ", "END", "", "abc"]"#)]));
    assert_eq!(s.get("stop"), Some(&j(r#"["END", "abc"]"#)));
}

#[test]
fn thinking_only_on_large() {
    assert_eq!(settings_of(&req(&[("thinking", "true")])).get("thinking"), Some(&Value::Bool(false)));
    let s = settings_of(&req(&[("model", r#""large-1""#), ("thinking", "true")]));
    assert_eq!(s.get("thinking"), Some(&Value::Bool(true)));
}

#[test]
fn tool_choice_with_tools() {
    let t = tools_of(&[WEATHER]);
    assert_eq!(settings_of(&req(&[("tools", &t)])).get("tool_choice"), Some(&Value::str("auto")));
}

#[test]
fn user_id_is_cut() {
    let s = settings_of(&req(&[("metadata", r#"{"user_id": "abcdefghijklmnopqrstuvwxyz"}"#)]));
    assert_eq!(s.get("user"), Some(&Value::str("abcdefghijklmnop")));
}

// ----------------------------------------------------------- BuildPrompt

#[test]
fn prompt_simple() {
    assert_eq!(
        prompt_of(&req(&[])),
        vec![
            pair("header", "[model=small-1 max=100 temp=1.0]\n"),
            pair("message", "User: Hello\n\n"),
            pair("suffix", "Assistant:"),
        ]
    );
}

#[test]
fn system_is_trimmed() {
    assert_eq!(prompt_of(&req(&[("system", r#""  Be brief.  ""#)]))[1], pair("system", "System: Be brief.\n\n"));
}

#[test]
fn blank_system_is_left_out() {
    let labels: Vec<String> = prompt_of(&req(&[("system", r#""   ""#)])).into_iter().map(|p| p.0).collect();
    assert_eq!(labels, ["header", "message", "suffix"]);
}

#[test]
fn tools() {
    let t = tools_of(&[WEATHER]);
    assert_eq!(
        prompt_of(&req(&[("tools", &t)]))[1],
        pair(
            "tools",
            "Tools:\n{\"description\": \"Get the weather for a city\", \"name\": \"get_weather\", \
             \"parameters\": {\"properties\": {\"city\": {\"type\": \"string\"}}, \"type\": \"object\"}}\n\n"
        )
    );
}

#[test]
fn tool_description_whitespace() {
    let t = tools_of(&[&weather_with("description", r#""Get the\n   weather  ""#)]);
    assert!(prompt_of(&req(&[("tools", &t)]))[1].1.contains(r#""description": "Get the weather""#));
}

#[test]
fn conversation_with_tool_blocks() {
    let m = r#"[
        {"role": "user", "content": "Weather in Paris?"},
        {"role": "assistant", "content": [
            {"type": "text", "text": "Checking."},
            {"type": "tool_use", "id": "t1", "name": "get_weather", "input": {"city": "Paris"}}
        ]},
        {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t1", "content": {"temp": 18}}]}
    ]"#;
    let prompt = prompt_of(&req(&[("messages", m)]));
    assert_eq!(
        prompt[2],
        pair("message", "Assistant: Checking.\n<tool_use id=t1 name=get_weather>{\"city\": \"Paris\"}</tool_use>\n\n")
    );
    assert_eq!(prompt[3], pair("message", "User: <tool_result id=t1>{\"temp\": 18}</tool_result>\n\n"));
}

#[test]
fn tool_result_string() {
    let m = r#"[{"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t9", "content": "done"}]}]"#;
    assert_eq!(prompt_of(&req(&[("messages", m)]))[1], pair("message", "User: <tool_result id=t9>done</tool_result>\n\n"));
}

#[test]
fn accented_text_passes_through() {
    let m = r#"[{"role": "user", "content": "Café?"}]"#;
    assert_eq!(prompt_of(&req(&[("messages", m)]))[1], pair("message", "User: Café?\n\n"));
}

#[test]
fn thinking_suffix() {
    let p = prompt_of(&req(&[("model", r#""large-1""#), ("thinking", "true")]));
    assert_eq!(p.last().unwrap(), &pair("suffix", "Assistant: <thinking>"));
}

// ------------------------------------------------------------ ParseReply

#[test]
fn text_is_merged() {
    let script = r#"[{"t": "text", "v": "Hel"}, {"t": "text", "v": "lo"}, {"t": "stop", "reason": "end_turn"}]"#;
    assert_eq!(
        reply_of(script, &[]),
        vec![spair("text", r#"{"text": "Hello", "type": "text"}"#), spair("stop", "end_turn")]
    );
}

#[test]
fn thinking_then_text() {
    let script = r#"[{"t": "think", "v": "Hmm."}, {"t": "text", "v": "Yes."}]"#;
    let labels: Vec<String> = reply_of(script, &[]).into_iter().map(|p| p.0).collect();
    assert_eq!(labels, ["thinking", "text", "stop"]);
}

#[test]
fn tool_call() {
    let script = r#"[
        {"t": "tool_start", "id": "t1", "name": "get_weather"},
        {"t": "tool_json", "v": "{\"city\": "},
        {"t": "tool_json", "v": "\"Paris\"}"},
        {"t": "tool_end"},
        {"t": "stop", "reason": "tool_use"}
    ]"#;
    assert_eq!(
        reply_of(script, &[]),
        vec![
            spair("tool_use", r#"{"id": "t1", "input": {"city": "Paris"}, "name": "get_weather", "type": "tool_use"}"#),
            spair("stop", "tool_use"),
        ]
    );
}

#[test]
fn tool_call_without_arguments() {
    let script = r#"[{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_end"}]"#;
    let block = j(reply_of(script, &[])[0].1.as_str().unwrap());
    assert_eq!(block.get("input"), Some(&j("{}")));
}

#[test]
fn tool_call_with_broken_json() {
    let script = r#"[{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_json", "v": "{\"a\": "}, {"t": "tool_end"}]"#;
    let block = j(reply_of(script, &[])[0].1.as_str().unwrap());
    assert_eq!(block.get("input"), Some(&j("{}")));
    assert_eq!(block.get("invalid_json"), Some(&Value::str("{\"a\": ")));
}

#[test]
fn stop_sequence_cuts_the_reply() {
    let script = r#"[{"t": "text", "v": "one END two"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]"#;
    assert_eq!(
        reply_of(script, &[("stop_sequences", r#"["END"]"#)]),
        vec![spair("text", r#"{"text": "one", "type": "text"}"#), spair("stop", "stop_sequence")]
    );
}

#[test]
fn trailing_whitespace_removed() {
    assert_eq!(
        reply_of(r#"[{"t": "text", "v": "Done.\n\n"}]"#, &[])[0].1,
        Value::str(r#"{"text": "Done.", "type": "text"}"#)
    );
}

#[test]
fn empty_text_dropped() {
    assert_eq!(reply_of(r#"[{"t": "text", "v": "   "}]"#, &[]), vec![spair("stop", "end_turn")]);
}

// ----------------------------------------------------------------- Usage

#[test]
fn counts() {
    let script = r#"[{"t": "text", "v": "Hello there friend"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]"#;
    let steps = run(&req(&[]), script);
    let counts = j(text(&step(&steps, "usage")[0]));
    assert_eq!(counts, j(r#"{"input_chars": 56, "output_chars": 18, "output_words": 3, "tool_calls": 1}"#));
}

// ---------------------------------------------- Python-parity edge cases

#[test]
fn python_quirks() {
    // bool is an int in Python
    let s = run(&req(&[("max_tokens", "true")]), "[]");
    assert_eq!(text(&step(&s, "build_prompt")[0]), "[model=small-1 max=True temp=1.0]\n");
    assert_eq!(
        error_of(&req(&[("max_tokens", "false")])),
        "max_tokens: max_tokens must be between 1 and 4096, got False"
    );
    // nan fails the range check
    assert_eq!(error_of(&req(&[("temperature", "NaN")])), "temperature: temperature must be between 0 and 1, got nan");
    // ties round to even
    assert_eq!(settings_of(&req(&[("temperature", "0.125")])).get("temperature"), Some(&Value::Float(0.12)));
    // str() of a non-string user id
    let s = settings_of(&req(&[("metadata", r#"{"user_id": [1, "a", null]}"#)]));
    assert_eq!(s.get("user"), Some(&Value::str("[1, 'a', None]")));
    // trailing newline passes Python's `$`
    let t = tools_of(&[&weather_with("name", r#""abc\n""#)]);
    assert_eq!(text(&step(&run(&req(&[("tools", &t)]), "[]"), "validate")[0]), "ok");
    // non-ASCII is escaped inside the dumped blocks
    let r = reply_of(r#"[{"t": "text", "v": "é😀"}]"#, &[]);
    assert_eq!(r[0].1, Value::str("{\"text\": \"\\u00e9\\ud83d\\ude00\", \"type\": \"text\"}"));
}

#[test]
fn float_repr_matches_python() {
    use shadow_rs::value::float_repr;
    assert_eq!(float_repr(1e16), "1e+16");
    assert_eq!(float_repr(1.5e-5), "1.5e-05");
    assert_eq!(float_repr(0.0001), "0.0001");
    assert_eq!(float_repr(123456.0), "123456.0");
    assert_eq!(float_repr(-0.0), "-0.0");
}

#[test]
fn unicode_and_vertical_whitespace_content_is_empty() {
    let r = req(&[("messages", r#"[{"role":"user","content":"\u000b \u001f"}]"#)]);
    assert_eq!(error_of(&r), "messages[0]: content must not be empty");
}

#[test]
fn usage_counts_chars_and_unicode_words() {
    let steps = run(&req(&[]), r#"[{"t":"text","v":"héllo wörld x"}]"#);
    let u = j(text(&step(&steps, "usage")[0]));
    assert_eq!(u.get("output_chars"), Some(&Value::int(13)));
    assert_eq!(u.get("output_words"), Some(&Value::int(3)));
}

#[test]
fn tool_use_input_keeps_key_order_in_prompt() {
    let r = req(&[(
        "messages",
        r#"[{"role":"user","content":"a"},{"role":"assistant","content":[{"type":"tool_use","id":"i","name":"n","input":{"b":1,"a":2}}]},{"role":"user","content":"x"}]"#,
    )]);
    let p = prompt_of(&r);
    assert!(p[2].1.contains(r#"{"b": 1, "a": 2}"#), "{:?}", p[2]);
}
