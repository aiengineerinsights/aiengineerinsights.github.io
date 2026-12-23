//! Rust port of py/service.py. It mirrors Python's behaviour (json module,
//! repr/str, whitespace rules, int/bool quirks) so both give the same output.
pub mod json;
pub mod service;
pub mod value;

pub use service::*;
pub use value::Value;
