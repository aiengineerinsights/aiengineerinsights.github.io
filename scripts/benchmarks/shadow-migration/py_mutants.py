"""The same nine changes as mutants.py, made to the Python service instead of the Rust port.

Usage: python3 py_mutants.py <corpus.jsonl> > results/py-mutants.json

This answers one question: do the original 49 Python tests catch a change that the ported
Rust tests miss? It runs the Python tests against each changed copy of service.py, and counts
how many requests give a different result from the unchanged service.
"""
import collections
import io
import json
import os
import sys
import types
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = open(os.path.join(HERE, "py", "service.py"), encoding="utf-8").read()
TESTS = open(os.path.join(HERE, "py", "test_service.py"), encoding="utf-8").read()
ASCII_WS = '" \\t\\n\\x0c\\r"'


def swap(old, new):
    def apply(text):
        assert old in text, old
        return text.replace(old, new)
    return apply


def ascii_whitespace(text):
    text = text.replace(".strip()", f".strip({ASCII_WS})").replace(".rstrip()", f".rstrip({ASCII_WS})")
    text = text.replace('tool.get("description", "").split()', f'[p for p in re.split("[" + {ASCII_WS} + "]+", tool.get("description", "")) if p]')
    return text.replace("len(text.split())", f'len([p for p in re.split("[" + {ASCII_WS} + "]+", text) if p])')


MUTANTS = {
    "json-non-ascii-as-is": lambda t: t.replace("json.dumps(", "_dumps(") + "\n\ndef _dumps(*a, **k):\n    return json.dumps(*a, ensure_ascii=False, **k)\n",
    "tool-input-keys-sorted": swap("json.dumps(block['input'])", "json.dumps(block['input'], sort_keys=True)"),
    "float-without-point": swap("temp={settings['temperature']}]", "temp={settings['temperature']:g}]"),
    "ascii-whitespace-only": ascii_whitespace,
    "length-in-bytes": swap('"output_chars": len(text),', '"output_chars": len(text.encode("utf-8")),'),
    "round-half-up": swap("round(float(temperature), 2)", "int(float(temperature) * 100 + 0.5) / 100"),
    "tool-name-strict": swap("TOOL_NAME.match(name)", "TOOL_NAME.fullmatch(name)"),
    "reply-trim-spaces-only": swap('block["text"].rstrip()', 'block["text"].rstrip(" ")'),
    "description-not-collapsed": swap('" ".join(tool.get("description", "").split())', 'tool.get("description", "").strip()'),
}


def load(source):
    module = types.ModuleType("service")
    exec(compile(source, "service.py", "exec"), module.__dict__)
    return module


def run_tests(module):
    sys.modules["service"] = module
    tests = types.ModuleType("test_service")
    exec(compile(TESTS, "test_service.py", "exec"), tests.__dict__)
    result = unittest.TextTestRunner(stream=io.StringIO()).run(unittest.defaultTestLoader.loadTestsFromModule(tests))
    failing = sorted(str(case).split()[0] for case, _ in result.failures + result.errors)
    return result.testsRun, failing


def main():
    cases = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8") if line.strip()]
    original = load(SOURCE)
    expected = [original.handle(c["request"], c.get("script") or []) for c in cases]
    out = []
    for name, change in MUTANTS.items():
        module = load(change(SOURCE))
        ran, failing = run_tests(module)
        differ = 0
        for case, want in zip(cases, expected):
            try:
                got = module.handle(case["request"], case.get("script") or [])
            except Exception:
                got = None
            differ += got != want
        out.append({"mutant": name, "python_tests_run": ran, "python_tests_failing": failing, "requests_differ": differ})
    json.dump(out, sys.stdout, indent=1)


if __name__ == "__main__":
    main()
