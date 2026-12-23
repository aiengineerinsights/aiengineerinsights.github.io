# Shadow migration test (22 Dec 2026)

The harness behind the post "Shadow Testing: How Anthropic Verified a Python-to-Rust Rewrite of Its API"
(Teardown No. 3). It rebuilds, at toy size, the comparison Anthropic describes in
"Migrating our Messages API to Rust" (25 Nov 2026): run the same requests through the old code and
the new code, compare at checkpoints, and record where they first differ without recording the text.

Claude Code 2.1.337, model Claude Sonnet 5.5, Rust 1.100.1, Python 3.11.2, in throwaway containers
(`Dockerfile`, built on the `factory-test:base` image from `../software-factory`). Each run happened once.

## Files

- `py/service.py`: the "old" service, 282 lines of Python with no dependencies. It validates a request,
  resolves settings, builds a prompt, turns a scripted model reply into content blocks and counts usage.
  Each step returns pieces, `[label, text]`.
- `py/test_service.py`: its 49 tests. `py/run_py.py`: reads requests as JSON lines, writes the steps.
- `gen_corpus.py`: the stand-in for production traffic. `python3 gen_corpus.py 2000` gives the 2,000
  requests used here (seed 20261222, MD5 `04c76190f8d627d29c95e62c3c5f6d0f`). Of these, 131 are rejected
  by the Python service, 806 define tools and 1,352 contain at least one non-ASCII character.
- `compare.py`: walks the steps of both outputs and stops at the first piece that differs. A record
  holds the step, the piece, its label, the first differing byte and both lengths, plus which features
  the request used. It holds no text unless `--show` is passed.
- `summarise.py`: groups records by step, label and size difference, with counts of the features the
  affected requests used. This summary is what a fixing agent gets.
- `check.sh`: runs cases the agent wrote itself through both versions and prints both texts.
- `mutants.py`: plants one wrong line at a time in a port, then runs the port's tests and the traffic.
- `py_mutants.py`: makes the same nine changes to the Python service and runs the original Python tests.
- `run.sh`, `prompt-port.txt`, `prompt-port-noexec.txt`, `prompt-fix.txt`: the container runs and the prompts.
- `results/`: both ports, the agents' closing messages and cost, the mutation results, the fix loop
  before and after, and the edge cases with their outcomes. Run transcripts and the traffic file are not kept here.

## 1. The port, twice

The agent got `py/` and one instruction: port it to Rust, port the tests, behave exactly the same.
It never saw the traffic file. `compare.py` and `check.sh` were in its working folder in both runs;
the prompt did not mention them.

| | Run A: Python can be run | Run B: Python locked away |
|---|---|---|
| Rust tests | 53 of 53 pass | 51 of 51 pass |
| Traffic matched | 2,000 of 2,000 | 2,000 of 2,000 |
| Hand-written edge cases, same behaviour (10) | 10 | 8 |
| Time, cost | 9 minutes, $1.14 | 5 minutes, $0.75 |
| Rust written, tests included | 2,439 lines, no crates | 1,764 lines, no crates |

In run A the agent wrote its own request generator and comparison script
(`results/run-a/agent-fuzz/`), ran generated requests through both versions and, by its closing
message, fixed three mismatches before it finished. In run B, `python3` and `uv` were made
unreadable for the agent's user and the prompt said Python was not installed; the agent worked from
the source.

Both ports wrote their own JSON parser and printer to copy Python's `json` module. Both ported all
49 tests (a few were renamed) and added their own: four in run A, two in run B.

The 10 edge cases (`results/edge/*.jsonl`, outcomes in `results/edge/results.jsonl`) were written by
hand after reading both agents' closing messages, which listed where each port could still differ.
"Same behaviour" means the same steps when Python succeeds, or both stopping with an error when
Python 3.11 does (four cases; the error text differs). Run B's port differs on two: a lone
surrogate in a message (Python stops with an error, the port carries on) and an unassigned
character in an unknown model name (the error message quotes it differently). Its closing message
named both. None of the 2,000 generated requests contains either input.

## 2. What notices a wrong line?

Nine single-line changes to run B's port, each one something a line-by-line port could do
(`mutants.py` lists them). Run B's test file has the 49 ported tests and two the agent added.

| Planted change | The 49 tests | Agent's two extra tests | Requests that differ | Groups, coarse | Groups, with byte position |
|---|---|---|---|---|---|
| JSON non-ASCII written as-is | pass | 1 fails | 861 | 16 | 135 |
| Tool arguments with sorted keys | pass | pass | 107 | 1 | 54 |
| Temperature 1.0 printed as 1 | 2 fail | 1 fails | 1,199 | 1 | 2 |
| ASCII whitespace only | pass | pass | 5 | 1 | 1 |
| Reply length in bytes | pass | pass | 361 | 2 | 6 |
| Round half away from zero | pass | 1 fails | 86 | 1 | 12 |
| Tool name ending in newline rejected | pass | 1 fails | 10 | 1 | 1 |
| Only trailing spaces trimmed from reply | 1 fails | pass | 434 | 3 | 24 |
| Tool description whitespace kept | 1 fails | pass | 172 | 1 | 38 |

- The 49 tests catch 3 of 9. This is the suite's own coverage, not a loss in porting:
  `py_mutants.py` makes the same changes to the Python service, and the original Python tests fail on
  the same three and pass on the other six (`results/py-mutants.json`; the request counts also agree).
- One of the agent's two extra tests (`python_quirks`) catches 3 more. Three get past every test.
- The generated requests show all 9. That is partly by construction: the changes were chosen with the
  generator known, and some of its inputs are the only trigger for one change (a tool name ending in
  a newline; a temperature of 0.125).
- "Coarse" groups records by step, piece label and size difference, which is what `summarise.py`
  does. "With byte position" groups by step, piece number, first differing byte and size difference,
  closer to the fingerprint Anthropic describes. One group per bug holds for 6 of 9 coarse and 2 of 9
  with the byte position.
- With all nine planted at once, 1,650 requests differ (29 coarse groups, 143 with byte position),
  and 1,063 of them show the prompt header as the first difference, because the comparison stops at
  the first piece that differs. The nine counts above add up to 3,235.

## 3. Fixing from the records

The three changes no test catches were planted together (`results/fix-loop/rs-before`). All 51 tests
passed and 1,549 of 2,000 requests matched. A fresh agent session got
`results/fix-loop/summary-given-to-agent.json` (4 groups, feature counts, no text), both codebases and
`check.sh`. Its closing message says it reproduced each cause with a request it wrote. The diff from
`rs-before` to `rs-after` restores the three planted lines and adds three tests: 42 seconds, 9 turns,
$0.18. After it, 2,000 of 2,000 matched and 54 tests passed. It said it had not run the new tests
against the old code.

## Limits

- The Python service is 282 lines with no dependencies, no network calls and no model. Anthropic's
  service had about 700 integration tests, internal services behind it and live customers.
- I wrote the service, its tests, the traffic generator and the planted changes after reading
  Anthropic's post, so I knew which kinds of difference it describes. The traffic mix is made up, and
  the match rates and per-change counts are a function of that mix.
- The planted changes are single lines and independent of each other.
- The agent could run both versions on its own requests in every step except the run B port.
  Anthropic's agents could not read production requests; here there is no real traffic at all.
- Each run happened once, on one model. Costs are the `total_cost_usd` Claude Code reports ($2.06 in total).
- The tests were not audited assertion by assertion. The number of assertions did not fall (52 in
  Python, 67 and 66 in Rust).
- What the agents did during a session is known only from their closing messages and the files they left.
- Timing was not measured in a way worth reporting. `rust-anything` and `fast-anything`, the two
  open-source tools named in the post, were not run.

Treat this as a worked example, not a benchmark.

## Run it

```sh
docker build -t factory-test:rust .
mkdir -p out && python3 gen_corpus.py 2000 > out/corpus.jsonl
ARM=a ./run.sh port && ARM=a ./run.sh measure port
ARM=b ./run.sh port-noexec && ARM=b ./run.sh measure port
python3 py_mutants.py out/corpus.jsonl
```

The other steps were run by hand and are not scripted here:

- Mutation run: a separate container from the same image with `mutants.py`, `compare.py`, `py/`, the
  traffic file and run B's `rs/` copied in, then `python3 mutants.py <rs dir> <corpus> <work dir>`.
- Fix loop: a third container (`ARM=c`) with `results/fix-loop/rs-before` copied in as `rs/`, then
  `ARM=c ./run.sh measure start`, `ARM=c ./run.sh fix 1 start`, `ARM=c ./run.sh measure fix1`.
- Edge cases: each file in `results/edge/` through `py/run_py.py` and each port's `shadow-rs`, then `compare.py`.

`run.sh` expects a sign-in token for Claude Code in an env file outside the repository. Inside the
container that token is visible to everything the agent runs, including `cargo` build scripts, so
the prompt limits the agent to well-known crates. Both ports ended up using none.
