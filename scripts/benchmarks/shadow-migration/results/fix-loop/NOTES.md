# Rust/Python divergences found
- Whitespace: Rust `is_py_space` was ASCII-only; Python str.strip/split/isspace use Unicode whitespace plus \x1c-\x1f (and \x0b). Fixed in value.rs. Affects validate (empty content), usage word count, stripping.
- usage.output_chars used byte length; Python counts code points. Now `chars().count()`.
- build_prompt: tool_use input was rendered with sorted keys; Python json.dumps has no sort_keys there. Now insertion order.
