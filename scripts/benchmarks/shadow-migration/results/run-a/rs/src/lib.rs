//! Rust port of the Python `service.py`. Behaviour (including Python quirks) is
//! meant to match exactly, so JSON parsing/printing and the handful of Python
//! string/number semantics that matter are implemented in `pyjson`.
pub mod pyjson;
pub mod service;
mod unicode_tables;

pub use pyjson::Value;
pub use service::{handle, Fatal, Piece, Step};
