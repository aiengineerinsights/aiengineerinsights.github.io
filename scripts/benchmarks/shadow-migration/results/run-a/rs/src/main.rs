//! shadow-rs: reads JSON lines {"id", "request", "script"} on stdin, writes
//! {"id", "steps"} JSON lines on stdout, like run_py.py.

use shadow_rs::pyjson::{dumps_limited, has_lone_surrogate, is_py_space, loads, Value};
use shadow_rs::{handle, Fatal};
use std::io::{Read, Write};

/// Python's `for line in sys.stdin` on Linux splits on "\n" only (no newline translation).
fn lines(data: &[u8]) -> impl Iterator<Item = &[u8]> {
    data.split(|b| *b == b'\n')
}

fn case_line(line: &str) -> Result<String, Fatal> {
    let case = loads(line, 995).map_err(|e| Fatal(format!("json.loads failed: {e:?}")))?;
    if !case.is_object() {
        return Err(Fatal("TypeError: case is not a dict".into()));
    }
    let request = case.get("request").ok_or_else(|| Fatal("KeyError: request".into()))?;
    let script = match case.get("script") {
        Some(s) if s.truthy() => s.clone(),
        _ => Value::Array(Vec::new()),
    };
    let steps = handle(request, &script)?;
    let id = case.get("id").ok_or_else(|| Fatal("KeyError: id".into()))?;
    let steps = Value::Array(
        steps
            .into_iter()
            .map(|(name, pieces)| {
                Value::Array(vec![
                    Value::Str(name),
                    Value::Array(pieces.into_iter().map(|(l, t)| Value::Array(vec![Value::Str(l), t])).collect()),
                ])
            })
            .collect(),
    );
    let out = dumps_limited(&Value::Object(vec![("id".into(), id.clone()), ("steps".into(), steps)]), false, false, 995)
        .ok_or_else(|| Fatal("RecursionError".into()))?;
    if has_lone_surrogate(&out) {
        return Err(Fatal("UnicodeEncodeError: surrogates not allowed".into()));
    }
    Ok(out)
}

fn run() -> Result<(), (Fatal, Vec<u8>)> {
    let mut data = Vec::new();
    let _ = std::io::stdin().lock().read_to_end(&mut data);
    let mut out: Vec<u8> = Vec::new();
    for raw in lines(&data) {
        let line = match std::str::from_utf8(raw) {
            Ok(l) => l,
            Err(_) => return Err((Fatal("UnicodeDecodeError".into()), out)),
        };
        if line.chars().all(is_py_space) {
            continue;
        }
        match case_line(line) {
            Ok(text) => {
                out.extend_from_slice(text.as_bytes());
                out.push(b'\n');
            }
            Err(e) => return Err((e, out)),
        }
    }
    let mut stdout = std::io::stdout().lock();
    let _ = stdout.write_all(&out);
    let _ = stdout.flush();
    Ok(())
}

fn main() {
    if let Err((Fatal(msg), out)) = run() {
        let mut stdout = std::io::stdout().lock();
        let _ = stdout.write_all(&out);
        let _ = stdout.flush();
        eprintln!("shadow-rs: {msg}");
        std::process::exit(1);
    }
}
