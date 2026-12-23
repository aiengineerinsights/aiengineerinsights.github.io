"""Compare what the Python and Rust versions did with the same requests.

Usage: python3 compare.py corpus.jsonl py.out.jsonl rs.out.jsonl [--records diffs.jsonl] [--show]

For every request it walks the steps in order and stops at the first piece that differs.
The record it writes holds where the difference is and how big, never the text:

    {"step": "build_prompt", "piece": 2, "label": "tools", "first_diff": 17, "py_len": 190, "rs_len": 182, ...}

--show also prints the two texts. That is only for requests you wrote yourself.
"""
import collections
import json
import sys


def load(path):
    rows = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
                rows[row["id"]] = row
            except (ValueError, KeyError, TypeError):
                continue
    return rows


def features(request):
    """Facts about a request that are safe to log: which features it used, not what it said."""
    if not isinstance(request, dict):
        return {"shape": "not_object"}
    messages = request.get("messages") if isinstance(request.get("messages"), list) else []
    return {
        "model": str(request.get("model")).strip().lower()[:10],
        "tools": bool(request.get("tools")),
        "system": "system" in request,
        "stop": "stop_sequences" in request,
        "thinking": "thinking" in request,
        "temperature": "temperature" in request,
        "turns": len(messages),
    }


def first_difference(py_steps, rs_steps):
    for index in range(max(len(py_steps), len(rs_steps))):
        if index >= len(py_steps) or index >= len(rs_steps):
            name = (py_steps[index] if index < len(py_steps) else rs_steps[index])[0]
            return {"step": name, "kind": "missing_step"}
        (py_name, py_pieces), (rs_name, rs_pieces) = py_steps[index], rs_steps[index]
        if py_name != rs_name:
            return {"step": py_name, "kind": "step_name"}
        for piece in range(max(len(py_pieces), len(rs_pieces))):
            if piece >= len(py_pieces) or piece >= len(rs_pieces):
                return {"step": py_name, "piece": piece, "kind": "piece_count",
                        "py_pieces": len(py_pieces), "rs_pieces": len(rs_pieces)}
            (py_label, py_text), (rs_label, rs_text) = py_pieces[piece], rs_pieces[piece]
            if py_label != rs_label:
                return {"step": py_name, "piece": piece, "kind": "label", "label": py_label, "rs_label": rs_label}
            if py_text != rs_text:
                a, b = py_text.encode("utf-8"), rs_text.encode("utf-8")
                at = next((i for i in range(min(len(a), len(b))) if a[i] != b[i]), min(len(a), len(b)))
                return {"step": py_name, "piece": piece, "kind": "text", "label": py_label,
                        "first_diff": at, "py_len": len(a), "rs_len": len(b),
                        "_py": py_text, "_rs": rs_text}
    return None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    show = "--show" in sys.argv
    records_path = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else None
    if records_path:
        args.remove(records_path)
    corpus, py, rs = load(args[0]), load(args[1]), load(args[2])

    records = []
    matched = 0
    by_step = collections.Counter()
    for request_id, case in corpus.items():
        if request_id not in py:
            continue
        if request_id not in rs:
            diff = {"step": "none", "kind": "no_output"}
        else:
            try:
                diff = first_difference(py[request_id]["steps"], rs[request_id]["steps"])
            except (KeyError, TypeError, ValueError, IndexError):
                diff = {"step": "none", "kind": "bad_output"}
        if diff is None:
            matched += 1
            continue
        py_text, rs_text = diff.pop("_py", None), diff.pop("_rs", None)
        diff["id"] = request_id
        diff["features"] = features(case.get("request"))
        records.append(diff)
        by_step[diff["step"]] += 1
        if show:
            print(json.dumps(diff, ensure_ascii=False))
            if py_text is not None:
                print("  python:", json.dumps(py_text, ensure_ascii=False))
                print("  rust:  ", json.dumps(rs_text, ensure_ascii=False))

    total = len([i for i in corpus if i in py])
    summary = {"compared": total, "matched": matched, "differ": len(records),
               "match_rate": round(matched / total, 4) if total else None,
               "first_difference_by_step": dict(by_step)}
    print(json.dumps(summary))
    if records_path:
        with open(records_path, "w", encoding="utf-8") as handle:
            for record in records:
                handle.write(json.dumps(record, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
