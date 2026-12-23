//! A JSON value plus the Python behaviours the service depends on:
//! `json.loads` / `json.dumps` (spacing, float repr, NaN, ensure_ascii,
//! sort_keys), `repr()`, `str.strip()/split()` whitespace and truthiness.
//!
//! Python strings may hold lone surrogates (from `"\ud800"` escapes). Rust
//! strings cannot, so a lone surrogate U+D800+k is stored as U+10D800+k and
//! mapped back when printing or comparing (see `cp`).

use crate::unicode_tables::NON_PRINTABLE;

const LONE_BASE: u32 = 0x10_0000;

#[derive(Debug, Clone)]
pub enum Value {
    Null,
    Bool(bool),
    Int(i128),
    /// An integer outside i128, as decimal text (with optional leading '-').
    BigInt(String),
    Float(f64),
    Str(String),
    Array(Vec<Value>),
    /// Insertion-ordered, keys unique (a repeated key keeps its first position, last value).
    Object(Vec<(String, Value)>),
}

pub static NULL: Value = Value::Null;

impl Value {
    pub fn get(&self, key: &str) -> Option<&Value> {
        match self {
            Value::Object(items) => items.iter().find(|(k, _)| k == key).map(|(_, v)| v),
            _ => None,
        }
    }
    /// `dict.get(key)`: missing and null are both None in Python.
    pub fn get_or_null(&self, key: &str) -> &Value {
        self.get(key).unwrap_or(&NULL)
    }
    pub fn as_str(&self) -> Option<&str> {
        match self {
            Value::Str(s) => Some(s),
            _ => None,
        }
    }
    pub fn is_null(&self) -> bool {
        matches!(self, Value::Null)
    }
    pub fn is_str(&self) -> bool {
        matches!(self, Value::Str(_))
    }
    pub fn is_object(&self) -> bool {
        matches!(self, Value::Object(_))
    }
    /// Python `bool(value)`.
    pub fn truthy(&self) -> bool {
        match self {
            Value::Null => false,
            Value::Bool(b) => *b,
            Value::Int(i) => *i != 0,
            Value::BigInt(_) => true,
            Value::Float(f) => *f != 0.0,
            Value::Str(s) => !s.is_empty(),
            Value::Array(a) => !a.is_empty(),
            Value::Object(o) => !o.is_empty(),
        }
    }
    pub fn str(s: &str) -> Value {
        Value::Str(s.to_string())
    }
}

/// Insert into an object the way a Python dict does.
pub fn object_insert(items: &mut Vec<(String, Value)>, key: String, value: Value) {
    if let Some(slot) = items.iter_mut().find(|(k, _)| *k == key) {
        slot.1 = value;
    } else {
        items.push((key, value));
    }
}

/// The Python code point of a char (undoing the lone-surrogate mapping).
pub fn cp(c: char) -> u32 {
    let u = c as u32;
    if (LONE_BASE + 0xD800..=LONE_BASE + 0xDFFF).contains(&u) {
        u - LONE_BASE
    } else {
        u
    }
}

pub fn has_lone_surrogate(s: &str) -> bool {
    s.chars().any(|c| cp(c) != c as u32)
}

/// Compare strings by Python code point order.
pub fn cmp_py(a: &str, b: &str) -> std::cmp::Ordering {
    a.chars().map(cp).cmp(b.chars().map(cp))
}

// ------------------------------------------------------------ whitespace

pub fn is_py_space(c: char) -> bool {
    matches!(c as u32,
        0x09..=0x0d | 0x1c..=0x1f | 0x20 | 0x85 | 0xa0 | 0x1680 | 0x2000..=0x200a
        | 0x2028 | 0x2029 | 0x202f | 0x205f | 0x3000)
}
pub fn py_strip(s: &str) -> &str {
    s.trim_matches(is_py_space)
}
pub fn py_rstrip(s: &str) -> &str {
    s.trim_end_matches(is_py_space)
}
pub fn py_split(s: &str) -> Vec<&str> {
    s.split(is_py_space).filter(|p| !p.is_empty()).collect()
}

// --------------------------------------------------------------- parsing

#[derive(Debug, PartialEq)]
pub enum JsonError {
    /// Python's JSONDecodeError / ValueError.
    Syntax,
    /// Python's RecursionError (not a ValueError).
    Recursion,
}

/// Python's `json.loads`. `max_depth` is how many nested arrays/objects the
/// Python interpreter would still allow at the call site.
pub fn loads(text: &str, max_depth: usize) -> Result<Value, JsonError> {
    let mut p = Parser { s: text, b: text.as_bytes(), i: 0, depth: 0, max_depth };
    p.ws();
    let v = p.value()?;
    p.ws();
    if p.i != p.b.len() {
        return Err(JsonError::Syntax);
    }
    Ok(v)
}

struct Parser<'a> {
    s: &'a str,
    b: &'a [u8],
    i: usize,
    depth: usize,
    max_depth: usize,
}

type R<T> = Result<T, JsonError>;

impl<'a> Parser<'a> {
    fn ws(&mut self) {
        while self.i < self.b.len() && matches!(self.b[self.i], b' ' | b'\t' | b'\n' | b'\r') {
            self.i += 1;
        }
    }
    fn peek(&self) -> Option<u8> {
        self.b.get(self.i).copied()
    }
    fn lit(&mut self, word: &str, v: Value) -> R<Value> {
        if self.s[self.i..].starts_with(word) {
            self.i += word.len();
            Ok(v)
        } else {
            Err(JsonError::Syntax)
        }
    }
    fn value(&mut self) -> R<Value> {
        match self.peek() {
            None => Err(JsonError::Syntax),
            Some(b'"') => Ok(Value::Str(self.string()?)),
            Some(b'{') => self.object(),
            Some(b'[') => self.array(),
            Some(b'n') => self.lit("null", Value::Null),
            Some(b't') => self.lit("true", Value::Bool(true)),
            Some(b'f') => self.lit("false", Value::Bool(false)),
            Some(b'N') => self.lit("NaN", Value::Float(f64::NAN)),
            Some(b'I') => self.lit("Infinity", Value::Float(f64::INFINITY)),
            Some(b'-') if self.s[self.i..].starts_with("-Infinity") => {
                self.i += 9;
                Ok(Value::Float(f64::NEG_INFINITY))
            }
            _ => self.number(),
        }
    }
    fn digits(&mut self) -> usize {
        let start = self.i;
        while self.i < self.b.len() && self.b[self.i].is_ascii_digit() {
            self.i += 1;
        }
        self.i - start
    }
    fn number(&mut self) -> R<Value> {
        let start = self.i;
        if self.peek() == Some(b'-') {
            self.i += 1;
        }
        let int_start = self.i;
        match self.peek() {
            Some(b'0') => self.i += 1,
            Some(b'1'..=b'9') => {
                self.digits();
            }
            _ => return Err(JsonError::Syntax),
        }
        let int_digits = self.i - int_start;
        let mut is_float = false;
        if self.peek() == Some(b'.') && self.b.get(self.i + 1).is_some_and(|c| c.is_ascii_digit()) {
            self.i += 1;
            self.digits();
            is_float = true;
        }
        if matches!(self.peek(), Some(b'e') | Some(b'E')) {
            let mut j = self.i + 1;
            if matches!(self.b.get(j), Some(b'+') | Some(b'-')) {
                j += 1;
            }
            if self.b.get(j).is_some_and(|c| c.is_ascii_digit()) {
                self.i = j;
                self.digits();
                is_float = true;
            }
        }
        let text = &self.s[start..self.i];
        if is_float {
            return text.parse::<f64>().map(Value::Float).map_err(|_| JsonError::Syntax);
        }
        // Python refuses to convert integers of more than 4300 digits.
        if int_digits > 4300 {
            return Err(JsonError::Syntax);
        }
        Ok(match text.parse::<i128>() {
            Ok(n) => Value::Int(n),
            Err(_) => Value::BigInt(text.to_string()),
        })
    }
    fn hex4(&self, at: usize) -> Option<u32> {
        let h = self.s.get(at..at + 4)?;
        if !h.bytes().all(|c| c.is_ascii_hexdigit()) {
            return None;
        }
        u32::from_str_radix(h, 16).ok()
    }
    fn string(&mut self) -> R<String> {
        self.i += 1; // opening quote
        let mut out = String::new();
        loop {
            let c = self.s[self.i..].chars().next().ok_or(JsonError::Syntax)?;
            match c {
                '"' => {
                    self.i += 1;
                    return Ok(out);
                }
                '\\' => {
                    self.i += 1;
                    let e = self.peek().ok_or(JsonError::Syntax)?;
                    self.i += 1;
                    match e {
                        b'"' => out.push('"'),
                        b'\\' => out.push('\\'),
                        b'/' => out.push('/'),
                        b'b' => out.push('\u{8}'),
                        b'f' => out.push('\u{c}'),
                        b'n' => out.push('\n'),
                        b'r' => out.push('\r'),
                        b't' => out.push('\t'),
                        b'u' => {
                            let mut u = self.hex4(self.i).ok_or(JsonError::Syntax)?;
                            self.i += 4;
                            if (0xD800..=0xDBFF).contains(&u) && self.s[self.i..].starts_with("\\u") {
                                if let Some(lo) = self.hex4(self.i + 2) {
                                    if (0xDC00..=0xDFFF).contains(&lo) {
                                        u = 0x10000 + ((u - 0xD800) << 10) + (lo - 0xDC00);
                                        self.i += 6;
                                    }
                                }
                            }
                            out.push(match char::from_u32(u) {
                                Some(ch) => ch,
                                None => char::from_u32(LONE_BASE + u).unwrap(),
                            });
                        }
                        _ => return Err(JsonError::Syntax),
                    }
                }
                c if (c as u32) < 0x20 => return Err(JsonError::Syntax),
                c => {
                    out.push(c);
                    self.i += c.len_utf8();
                }
            }
        }
    }
    fn enter(&mut self) -> R<()> {
        self.depth += 1;
        if self.depth > self.max_depth {
            return Err(JsonError::Recursion);
        }
        Ok(())
    }
    fn array(&mut self) -> R<Value> {
        self.enter()?;
        self.i += 1;
        let mut items = Vec::new();
        self.ws();
        if self.peek() == Some(b']') {
            self.i += 1;
        } else {
            loop {
                self.ws();
                items.push(self.value()?);
                self.ws();
                match self.peek() {
                    Some(b',') => self.i += 1,
                    Some(b']') => {
                        self.i += 1;
                        break;
                    }
                    _ => return Err(JsonError::Syntax),
                }
            }
        }
        self.depth -= 1;
        Ok(Value::Array(items))
    }
    fn object(&mut self) -> R<Value> {
        self.enter()?;
        self.i += 1;
        let mut items = Vec::new();
        self.ws();
        if self.peek() == Some(b'}') {
            self.i += 1;
        } else {
            loop {
                self.ws();
                if self.peek() != Some(b'"') {
                    return Err(JsonError::Syntax);
                }
                let key = self.string()?;
                self.ws();
                if self.peek() != Some(b':') {
                    return Err(JsonError::Syntax);
                }
                self.i += 1;
                self.ws();
                let v = self.value()?;
                object_insert(&mut items, key, v);
                self.ws();
                match self.peek() {
                    Some(b',') => self.i += 1,
                    Some(b'}') => {
                        self.i += 1;
                        break;
                    }
                    _ => return Err(JsonError::Syntax),
                }
            }
        }
        self.depth -= 1;
        Ok(Value::Object(items))
    }
}

// ------------------------------------------------------------- printing

/// Python's `repr(float)` for finite values; "nan"/"inf"/"-inf" otherwise.
pub fn float_repr(f: f64) -> String {
    if f.is_nan() {
        return "nan".into();
    }
    if f.is_infinite() {
        return if f > 0.0 { "inf".into() } else { "-inf".into() };
    }
    let sign = if f.is_sign_negative() { "-" } else { "" };
    if f == 0.0 {
        return format!("{sign}0.0");
    }
    let sci = format!("{:e}", f.abs());
    let (mant, exp) = sci.split_once('e').unwrap();
    let exp: i32 = exp.parse().unwrap();
    let digits: String = mant.chars().filter(|c| *c != '.').collect();
    let decpt = exp + 1;
    let n = digits.len() as i32;
    let body = if decpt <= -4 || decpt > 16 {
        let mut s = digits[..1].to_string();
        if n > 1 {
            s.push('.');
            s.push_str(&digits[1..]);
        }
        let e = decpt - 1;
        format!("{s}e{}{:02}", if e < 0 { '-' } else { '+' }, e.abs())
    } else if decpt <= 0 {
        format!("0.{}{}", "0".repeat((-decpt) as usize), digits)
    } else if decpt >= n {
        format!("{}{}.0", digits, "0".repeat((decpt - n) as usize))
    } else {
        format!("{}.{}", &digits[..decpt as usize], &digits[decpt as usize..])
    };
    format!("{sign}{body}")
}

fn printable(c: char) -> bool {
    let u = cp(c);
    if u != c as u32 {
        return false; // lone surrogate
    }
    if u < 0x80 {
        return (0x20..0x7f).contains(&u);
    }
    NON_PRINTABLE.binary_search_by(|&(lo, hi)| {
        if u < lo {
            std::cmp::Ordering::Greater
        } else if u > hi {
            std::cmp::Ordering::Less
        } else {
            std::cmp::Ordering::Equal
        }
    })
    .is_err()
}

/// Python's `repr(str)`.
pub fn str_repr(s: &str) -> String {
    let quote = if s.contains('\'') && !s.contains('"') { '"' } else { '\'' };
    let mut out = String::new();
    out.push(quote);
    for c in s.chars() {
        let u = cp(c);
        if c == quote || c == '\\' {
            out.push('\\');
            out.push(c);
        } else if c == '\t' {
            out.push_str("\\t");
        } else if c == '\n' {
            out.push_str("\\n");
        } else if c == '\r' {
            out.push_str("\\r");
        } else if printable(c) {
            out.push(c);
        } else if u < 0x100 {
            out.push_str(&format!("\\x{u:02x}"));
        } else if u < 0x10000 {
            out.push_str(&format!("\\u{u:04x}"));
        } else {
            out.push_str(&format!("\\U{u:08x}"));
        }
    }
    out.push(quote);
    out
}

/// Python's `repr(value)` for the Python object json.loads would build.
pub fn repr(v: &Value) -> String {
    match v {
        Value::Null => "None".into(),
        Value::Bool(true) => "True".into(),
        Value::Bool(false) => "False".into(),
        Value::Int(i) => i.to_string(),
        Value::BigInt(s) => s.clone(),
        Value::Float(f) => float_repr(*f),
        Value::Str(s) => str_repr(s),
        Value::Array(a) => format!("[{}]", a.iter().map(repr).collect::<Vec<_>>().join(", ")),
        Value::Object(o) => format!(
            "{{{}}}",
            o.iter().map(|(k, v)| format!("{}: {}", str_repr(k), repr(v))).collect::<Vec<_>>().join(", ")
        ),
    }
}

/// Python's `str(value)` (what an f-string prints).
pub fn py_str(v: &Value) -> String {
    match v {
        Value::Str(s) => s.clone(),
        _ => repr(v),
    }
}

fn encode_str(s: &str, ascii: bool, out: &mut String) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{8}' => out.push_str("\\b"),
            '\u{c}' => out.push_str("\\f"),
            ' '..='~' => out.push(c),
            _ if !ascii && (c as u32) >= 0x20 => out.push(c),
            _ => {
                let u = cp(c);
                if u < 0x10000 {
                    out.push_str(&format!("\\u{u:04x}"));
                } else {
                    let v = u - 0x10000;
                    out.push_str(&format!("\\u{:04x}\\u{:04x}", 0xD800 + (v >> 10), 0xDC00 + (v & 0x3ff)));
                }
            }
        }
    }
    out.push('"');
}

struct Enc {
    sort_keys: bool,
    ascii: bool,
    limit: usize,
    overflow: bool,
}

fn encode(v: &Value, e: &mut Enc, depth: usize, out: &mut String) {
    let (sort_keys, ascii) = (e.sort_keys, e.ascii);
    if matches!(v, Value::Array(_) | Value::Object(_)) && depth + 1 > e.limit {
        e.overflow = true;
        return;
    }
    match v {
        Value::Null => out.push_str("null"),
        Value::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        Value::Int(i) => out.push_str(&i.to_string()),
        Value::BigInt(s) => out.push_str(s),
        Value::Float(f) => {
            if f.is_nan() {
                out.push_str("NaN")
            } else if f.is_infinite() {
                out.push_str(if *f > 0.0 { "Infinity" } else { "-Infinity" })
            } else {
                out.push_str(&float_repr(*f))
            }
        }
        Value::Str(s) => encode_str(s, ascii, out),
        Value::Array(a) => {
            out.push('[');
            for (n, x) in a.iter().enumerate() {
                if n > 0 {
                    out.push_str(", ");
                }
                encode(x, e, depth + 1, out);
            }
            out.push(']');
        }
        Value::Object(o) => {
            let mut refs: Vec<&(String, Value)> = o.iter().collect();
            if sort_keys {
                refs.sort_by(|a, b| cmp_py(&a.0, &b.0));
            }
            out.push('{');
            for (n, (k, x)) in refs.into_iter().map(|e| (&e.0, &e.1)).enumerate() {
                if n > 0 {
                    out.push_str(", ");
                }
                encode_str(k, ascii, out);
                out.push_str(": ");
                encode(x, e, depth + 1, out);
            }
            out.push('}');
        }
    }
}

/// Python's `json.dumps(v, sort_keys=sort_keys, ensure_ascii=ascii)`.
pub fn dumps(v: &Value, sort_keys: bool, ascii: bool) -> String {
    dumps_limited(v, sort_keys, ascii, usize::MAX).unwrap_or_default()
}

/// Like `dumps`, but fails (Python's RecursionError) when containers nest deeper than `limit`.
pub fn dumps_limited(v: &Value, sort_keys: bool, ascii: bool, limit: usize) -> Option<String> {
    let mut out = String::new();
    let mut e = Enc { sort_keys, ascii, limit, overflow: false };
    encode(v, &mut e, 0, &mut out);
    if e.overflow {
        None
    } else {
        Some(out)
    }
}
