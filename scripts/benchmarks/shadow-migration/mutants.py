"""Plant one wrong line at a time in the Rust port and see what notices.

Usage (inside a container): python3 mutants.py <rs dir> <corpus.jsonl> <work dir> > mutants.json

Each mutant is a change a line-by-line port could plausibly make. For each one this runs the
port's own tests, then the traffic through Python and the mutated Rust, and counts the
difference records and the groups they fall into.
"""
import collections
import json
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MUTANTS = [
    ("json-non-ascii-as-is", "src/json.rs",
     "c if ensure_ascii && (c as u32) > 0x7e", "c if false && ensure_ascii && (c as u32) > 0x7e",
     "JSON written with emoji and accents as they are, not as \\u codes"),
    ("tool-input-keys-sorted", "src/service.rs",
     'dumps(block.get("input").unwrap_or(&Value::Null), false)', 'dumps(block.get("input").unwrap_or(&Value::Null), true)',
     "Tool call arguments in the prompt written with sorted keys, not in the order given"),
    ("float-without-point", "src/service.rs",
     "float_repr(settings.temperature)", 'format!("{}", settings.temperature)',
     "Temperature 1.0 printed as 1 in the prompt header"),
    ("ascii-whitespace-only", "src/value.rs",
     "c.is_whitespace() || matches!(c, '\\u{1c}'..='\\u{1f}')", "c.is_ascii_whitespace()",
     "Only ASCII whitespace is trimmed and split on"),
    ("length-in-bytes", "src/service.rs",
     '("output_chars".into(), Value::int(text.chars().count() as i64))', '("output_chars".into(), Value::int(text.len() as i64))',
     "Reply length counted in bytes, not characters"),
    ("round-half-up", "src/service.rs",
     'format!("{:.2}", x).parse().unwrap()', "(x * 100.0).round() / 100.0",
     "Temperature rounded half away from zero"),
    ("tool-name-strict", "src/service.rs",
     "name.strip_suffix('\\n').unwrap_or(name)", "name",
     "A tool name ending in a newline is rejected"),
    ("reply-trim-spaces-only", "src/service.rs",
     "t.trim_end_matches(crate::value::is_py_space).len()", "t.trim_end_matches(' ').len()",
     "Only trailing spaces are removed from the reply, not newlines"),
    ("description-not-collapsed", "src/service.rs",
     'py_split(desc).collect::<Vec<_>>().join(" ")', "desc.trim().to_string()",
     "Runs of whitespace inside a tool description are kept"),
]


def evaluate(rs_dir, corpus, work, py_out):
    tests = subprocess.run(["cargo", "test"], cwd=rs_dir, capture_output=True, text=True)
    passed = failed = 0
    failing = []
    for line in tests.stdout.splitlines():
        if line.startswith("test result:"):
            parts = line.split()
            passed += int(parts[3])
            failed += int(parts[5])
        elif line.startswith("test ") and line.endswith("FAILED"):
            failing.append(line.split()[1])
    build = subprocess.run(["cargo", "build", "--release", "--quiet"], cwd=rs_dir, capture_output=True, text=True)
    if build.returncode != 0:
        return {"build": "failed", "stderr": build.stderr[-400:]}
    rs_out = os.path.join(work, "rs.out.jsonl")
    with open(corpus) as src, open(rs_out, "w") as dst:
        subprocess.run([os.path.join(rs_dir, "target/release/shadow-rs")], stdin=src, stdout=dst, stderr=subprocess.DEVNULL)
    records = os.path.join(work, "diffs.jsonl")
    line = subprocess.run(["python3", os.path.join(HERE, "compare.py"), corpus, py_out, rs_out, "--records", records],
                          capture_output=True, text=True).stdout
    summary = json.loads(line)
    coarse, fine, exact = collections.Counter(), collections.Counter(), collections.Counter()
    for row in map(json.loads, open(records)):
        delta = row.get("rs_len", 0) - row.get("py_len", 0)
        coarse[(row["step"], row.get("label"))] += 1
        fine[(row["step"], row.get("label"), delta)] += 1
        exact[(row["step"], row.get("piece"), row.get("first_diff"), delta)] += 1
    return {"tests_passed": passed, "tests_failed": failed, "failing_tests": failing,
            "requests_differ": summary["differ"], "compared": summary["compared"],
            "places": [{"step": k[0], "label": k[1], "requests": v} for k, v in coarse.most_common()],
            "groups_by_place_and_size": len(fine),
            "groups_with_piece_number_and_first_byte": len(exact)}


def main():
    rs_src, corpus, work = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(work, exist_ok=True)
    py_out = os.path.join(work, "py.out.jsonl")
    with open(corpus) as src, open(py_out, "w") as dst:
        subprocess.run(["python3", "run_py.py"], cwd=os.path.join(HERE, "py"), stdin=src, stdout=dst, check=True)
    rs_dir = os.path.join(work, "rs")
    shutil.copytree(rs_src, rs_dir, ignore=shutil.ignore_patterns("target"), dirs_exist_ok=True)
    originals = {}
    for _, path, _, _, _ in MUTANTS:
        originals[path] = open(os.path.join(rs_dir, path), encoding="utf-8").read()
    results = []
    todo = [(m[0], [m]) for m in MUTANTS] + [("all-nine-together", MUTANTS)]
    for name, group in todo:
        texts = dict(originals)
        for _, path, old, new, _ in group:
            assert texts[path].count(old) == 1, (name, old, texts[path].count(old))
            texts[path] = texts[path].replace(old, new)
        for path, text in texts.items():
            open(os.path.join(rs_dir, path), "w", encoding="utf-8").write(text)
        result = evaluate(rs_dir, corpus, work, py_out)
        result.update({"mutant": name, "what": group[0][4] if len(group) == 1 else "All nine changes at once"})
        results.append(result)
        sys.stderr.write(f"{name}: tests_failed={result.get('tests_failed')} differ={result.get('requests_differ')} groups={result.get('groups_by_place_and_size')}\n")
        if name == "all-nine-together":
            shutil.copytree(rs_dir, os.path.join(work, "rs-all-nine"), ignore=shutil.ignore_patterns("target"), dirs_exist_ok=True)
            shutil.copy(records_path(work), os.path.join(work, "diffs-all-nine.jsonl"))
    json.dump(results, sys.stdout, indent=1)


def records_path(work):
    return os.path.join(work, "diffs.jsonl")


if __name__ == "__main__":
    main()
