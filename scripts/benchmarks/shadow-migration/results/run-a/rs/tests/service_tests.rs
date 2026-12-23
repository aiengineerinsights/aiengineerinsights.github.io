//! Ports of test_service.py, plus a few Python-quirk checks.
use shadow_rs::pyjson::{dumps, loads, object_insert, Value};
use shadow_rs::{handle, Step};

fn j(text: &str) -> Value {
    loads(text, 900).unwrap_or_else(|e| panic!("bad test json {text}: {e:?}"))
}

/// The base request with overrides given as (key, json text).
fn req(overrides: &[(&str, &str)]) -> Value {
    let mut base = match j(r#"{"model": "small-1", "max_tokens": 100, "messages": [{"role": "user", "content": "Hello"}]}"#) {
        Value::Object(o) => o,
        _ => unreachable!(),
    };
    for (k, v) in overrides {
        object_insert(&mut base, k.to_string(), j(v));
    }
    Value::Object(base)
}

fn run(request: &Value, script: &str) -> Vec<Step> {
    handle(request, &j(script)).expect("no crash")
}

fn step(steps: &[Step], name: &str) -> Vec<(String, Value)> {
    steps.iter().find(|s| s.0 == name).unwrap_or_else(|| panic!("no step {name}")).1.clone()
}

fn text(v: &Value) -> &str {
    v.as_str().expect("string piece")
}

fn error_of(request: &Value) -> String {
    let steps = run(request, "[]");
    assert_eq!(steps.len(), 1, "{steps:?}");
    let (label, t) = &steps[0].1[0];
    assert_eq!(label, "error");
    text(t).to_string()
}

fn settings_of(request: &Value) -> Value {
    j(text(&step(&run(request, "[]"), "resolve")[0].1))
}

fn prompt_of(request: &Value) -> Vec<(String, String)> {
    step(&run(request, "[]"), "build_prompt").into_iter().map(|(l, t)| (l, text(&t).to_string())).collect()
}

fn reply_of(script: &str, overrides: &[(&str, &str)]) -> Vec<(String, Value)> {
    step(&run(&req(overrides), script), "parse_reply")
}

fn pair(label: &str, t: &str) -> (String, String) {
    (label.to_string(), t.to_string())
}

fn reply_strs(script: &str, overrides: &[(&str, &str)]) -> Vec<(String, String)> {
    reply_of(script, overrides).into_iter().map(|(l, t)| (l, text(&t).to_string())).collect()
}

const WEATHER: &str = r#"{"name": "get_weather", "description": "Get the weather for a city",
    "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}}}"#;

fn weather_with(key: &str, value: &str) -> String {
    let mut o = match j(WEATHER) {
        Value::Object(o) => o,
        _ => unreachable!(),
    };
    object_insert(&mut o, key.to_string(), j(value));
    dumps(&Value::Object(o), false, true)
}

// --------------------------------------------------------------- validate

#[test]
fn validate_ok() {
    let steps = run(&req(&[]), "[]");
    let pieces = step(&steps, "validate");
    assert_eq!(pieces.len(), 1);
    assert_eq!(pieces[0].0, "ok");
    assert_eq!(text(&pieces[0].1), "ok");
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
    assert_eq!(field(&settings_of(&req(&[("model", r#"" Large ""#)])), "model"), r#""large-1""#);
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
    assert_eq!(dumps(s.get("max_tokens").unwrap(), false, true), "8192");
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
    let m = r#"[{"role": "assistant", "content": "Hi"}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[0]: expected a user message, got assistant");
}

#[test]
fn roles_alternate() {
    let m = r#"[{"role": "user", "content": "a"}, {"role": "user", "content": "b"}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[1]: expected a assistant message, got user");
}

#[test]
fn unknown_role() {
    let m = r#"[{"role": "system", "content": "a"}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[0]: unknown role: 'system'");
}

#[test]
fn empty_content() {
    let m = r#"[{"role": "user", "content": "   "}]"#;
    assert_eq!(error_of(&req(&[("messages", m)])), "messages[0]: content must not be empty");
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
    let tools = format!("[{}]", weather_with("name", r#""get weather""#));
    assert_eq!(error_of(&req(&[("tools", &tools)])), "tools[0]: invalid tool name: 'get weather'");
}

#[test]
fn duplicate_tool_name() {
    let tools = format!("[{WEATHER}, {WEATHER}]");
    assert_eq!(error_of(&req(&[("tools", &tools)])), "tools[1]: duplicate tool name: get_weather");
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

// ---------------------------------------------------------------- resolve

#[test]
fn resolve_defaults() {
    assert_eq!(
        text(&step(&run(&req(&[]), "[]"), "resolve")[0].1),
        r#"{"max_tokens": 100, "model": "small-1", "stop": [], "temperature": 1.0, "thinking": false, "tool_choice": "none", "user": null}"#
    );
}

fn field(s: &Value, key: &str) -> String {
    dumps(s.get(key).unwrap(), false, true)
}

#[test]
fn temperature_is_rounded() {
    assert_eq!(field(&settings_of(&req(&[("temperature", "0.123")])), "temperature"), "0.12");
}

#[test]
fn stop_sequences_cleaned() {
    let s = settings_of(&req(&[("stop_sequences", r#"[" END ", "END", "", "abc"]"#)]));
    assert_eq!(field(&s, "stop"), r#"["END", "abc"]"#);
}

#[test]
fn thinking_only_on_large() {
    assert_eq!(field(&settings_of(&req(&[("thinking", "true")])), "thinking"), "false");
    assert_eq!(field(&settings_of(&req(&[("model", r#""large-1""#), ("thinking", "true")])), "thinking"), "true");
}

#[test]
fn tool_choice_with_tools() {
    let tools = format!("[{WEATHER}]");
    assert_eq!(field(&settings_of(&req(&[("tools", &tools)])), "tool_choice"), r#""auto""#);
}

#[test]
fn user_id_is_cut() {
    let s = settings_of(&req(&[("metadata", r#"{"user_id": "abcdefghijklmnopqrstuvwxyz"}"#)]));
    assert_eq!(field(&s, "user"), r#""abcdefghijklmnop""#);
}

// ----------------------------------------------------------- build prompt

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
fn prompt_tools() {
    let tools = format!("[{WEATHER}]");
    assert_eq!(
        prompt_of(&req(&[("tools", &tools)]))[1],
        pair(
            "tools",
            "Tools:\n{\"description\": \"Get the weather for a city\", \"name\": \"get_weather\", \
             \"parameters\": {\"properties\": {\"city\": {\"type\": \"string\"}}, \"type\": \"object\"}}\n\n"
        )
    );
}

#[test]
fn tool_description_whitespace() {
    let tools = format!("[{}]", weather_with("description", r#""Get the\n   weather  ""#));
    assert!(prompt_of(&req(&[("tools", &tools)]))[1].1.contains(r#""description": "Get the weather""#));
}

#[test]
fn conversation_with_tool_blocks() {
    let messages = r#"[
        {"role": "user", "content": "Weather in Paris?"},
        {"role": "assistant", "content": [
            {"type": "text", "text": "Checking."},
            {"type": "tool_use", "id": "t1", "name": "get_weather", "input": {"city": "Paris"}}]},
        {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t1", "content": {"temp": 18}}]}]"#;
    let prompt = prompt_of(&req(&[("messages", messages)]));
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

// ------------------------------------------------------------ parse reply

#[test]
fn text_is_merged() {
    let script = r#"[{"t": "text", "v": "Hel"}, {"t": "text", "v": "lo"}, {"t": "stop", "reason": "end_turn"}]"#;
    assert_eq!(
        reply_strs(script, &[]),
        vec![pair("text", r#"{"text": "Hello", "type": "text"}"#), pair("stop", "end_turn")]
    );
}

#[test]
fn thinking_then_text() {
    let labels: Vec<String> = reply_of(r#"[{"t": "think", "v": "Hmm."}, {"t": "text", "v": "Yes."}]"#, &[])
        .into_iter()
        .map(|p| p.0)
        .collect();
    assert_eq!(labels, ["thinking", "text", "stop"]);
}

#[test]
fn tool_call() {
    let script = r#"[{"t": "tool_start", "id": "t1", "name": "get_weather"},
        {"t": "tool_json", "v": "{\"city\": "}, {"t": "tool_json", "v": "\"Paris\"}"},
        {"t": "tool_end"}, {"t": "stop", "reason": "tool_use"}]"#;
    assert_eq!(
        reply_strs(script, &[]),
        vec![
            pair("tool_use", r#"{"id": "t1", "input": {"city": "Paris"}, "name": "get_weather", "type": "tool_use"}"#),
            pair("stop", "tool_use"),
        ]
    );
}

#[test]
fn tool_call_without_arguments() {
    let script = r#"[{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_end"}]"#;
    let block = j(text(&reply_of(script, &[])[0].1));
    assert_eq!(dumps(block.get("input").unwrap(), false, true), "{}");
}

#[test]
fn tool_call_with_broken_json() {
    let script = r#"[{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_json", "v": "{\"a\": "}, {"t": "tool_end"}]"#;
    let block = j(text(&reply_of(script, &[])[0].1));
    assert_eq!(dumps(block.get("input").unwrap(), false, true), "{}");
    assert_eq!(block.get("invalid_json").unwrap().as_str(), Some("{\"a\": "));
}

#[test]
fn stop_sequence_cuts_the_reply() {
    let script = r#"[{"t": "text", "v": "one END two"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]"#;
    assert_eq!(
        reply_strs(script, &[("stop_sequences", r#"["END"]"#)]),
        vec![pair("text", r#"{"text": "one", "type": "text"}"#), pair("stop", "stop_sequence")]
    );
}

#[test]
fn trailing_whitespace_removed() {
    assert_eq!(reply_strs(r#"[{"t": "text", "v": "Done.\n\n"}]"#, &[])[0].1, r#"{"text": "Done.", "type": "text"}"#);
}

#[test]
fn empty_text_dropped() {
    assert_eq!(reply_strs(r#"[{"t": "text", "v": "   "}]"#, &[]), vec![pair("stop", "end_turn")]);
}

// ------------------------------------------------------------------ usage

#[test]
fn usage_counts() {
    let script = r#"[{"t": "text", "v": "Hello there friend"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]"#;
    let steps = run(&req(&[]), script);
    assert_eq!(
        text(&step(&steps, "usage")[0].1),
        r#"{"input_chars": 56, "output_chars": 18, "output_words": 3, "tool_calls": 1}"#
    );
}

// ------------------------------------------------------- Python quirks

#[test]
fn bool_counts_as_integer_like_in_python() {
    let s = text(&step(&run(&req(&[("max_tokens", "true")]), "[]"), "resolve")[0].1).to_string();
    assert!(s.contains(r#""max_tokens": true"#));
    assert_eq!(prompt_of(&req(&[("max_tokens", "true")]))[0].1, "[model=small-1 max=True temp=1.0]\n");
}

#[test]
fn tool_name_may_end_with_newline() {
    let tools = format!("[{}]", weather_with("name", r#""get_weather\n""#));
    assert_eq!(text(&step(&run(&req(&[("tools", &tools)]), "[]"), "validate")[0].1), "ok");
}

#[test]
fn float_repr_matches_python() {
    use shadow_rs::pyjson::float_repr;
    assert_eq!(float_repr(1e16), "1e+16");
    assert_eq!(float_repr(1e15), "1000000000000000.0");
    assert_eq!(float_repr(0.0001), "0.0001");
    assert_eq!(float_repr(0.00001), "1e-05");
    assert_eq!(float_repr(-0.0), "-0.0");
    assert_eq!(float_repr(1.5e-7), "1.5e-07");
}

#[test]
fn temperature_rounding_is_half_even_on_exact_ties() {
    assert_eq!(field(&settings_of(&req(&[("temperature", "0.125")])), "temperature"), "0.12");
    assert_eq!(field(&settings_of(&req(&[("temperature", "0.375")])), "temperature"), "0.38");
}
