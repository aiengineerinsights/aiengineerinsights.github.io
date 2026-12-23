//! Reads JSON lines {"id", "request", "script"} on stdin and writes
//! {"id", "steps"} JSON lines on stdout, like py/run_py.py.
use shadow_rs::json::{dumps_unicode, parse};
use shadow_rs::value::py_strip;
use shadow_rs::{handle, steps_to_value, Value};
use std::io::{Read, Write};

fn run(out: &mut impl Write) -> Result<(), String> {
    let mut bytes = Vec::new();
    std::io::stdin().read_to_end(&mut bytes).map_err(|e| e.to_string())?;
    let text = String::from_utf8(bytes).map_err(|e| e.to_string())?;
    // Python's text mode stdin uses universal newlines.
    let text = text.replace("\r\n", "\n").replace('\r', "\n");
    for line in text.split('\n') {
        if py_strip(line).is_empty() {
            continue;
        }
        let case = parse(line).map_err(|e| format!("invalid JSON line: {:?}", e))?;
        let request = case.get("request").ok_or("KeyError: request")?;
        let script = match case.get("script") {
            Some(s) if s.truthy() => s.clone(),
            _ => Value::Array(vec![]),
        };
        let steps = handle(request, &script).map_err(|c| c.0)?;
        let id = case.get("id").ok_or("KeyError: id")?.clone();
        let reply = Value::Object(vec![("id".into(), id), ("steps".into(), steps_to_value(&steps))]);
        writeln!(out, "{}", dumps_unicode(&reply)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn main() {
    let stdout = std::io::stdout();
    let mut out = std::io::BufWriter::new(stdout.lock());
    let result = run(&mut out);
    let _ = out.flush();
    if let Err(e) = result {
        eprintln!("error: {}", e);
        std::process::exit(1);
    }
}
