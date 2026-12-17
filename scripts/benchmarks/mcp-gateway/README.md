# MCP gateway test

Code and results behind the post [MCP Gateway: How PayPal and Snap Put Thousands of Tools Behind One Endpoint](https://aiengineerinsights.com/blog/mcp-gateway/).

A small MCP gateway that sits in front of the servers in `servers.json`. It is test code, not something to deploy: the caller's identity comes from two environment variables, where a real gateway would verify a signed token.

Run on 16 December 2026 with MCP SDK 1.32.2, Claude Code 2.1.337 and Claude Sonnet 5.5, in a throwaway Docker container.

## Files

| File | What it is |
|---|---|
| `gateway.mjs` | The gateway. `MODE=passthrough` lists every tool the caller may use; `MODE=search` lists `tool_search` and `execute_tool` |
| `core.mjs` | Tool classification, the access decision, and BM25 tool search over server name, tool name (counted twice) and description. No I/O |
| `upstream.mjs` | Starts the upstream servers and collects their tools |
| `policy.json` | Two people, two agents, grants, and hand classification of 28 tools |
| `policy.test.mjs` | Eight tests of the access rules against the real catalog (`node --test`) |
| `catalog.json` | The 140 tool definitions returned by 12 servers, as returned |
| `tasks.json` | 40 tasks in plain words, each with the tool or tools that fit |
| `search-eval.mjs` | Keyword search on the task text, no model |
| `measure.sh` | Prompt tokens on the first request under each setup |
| `select-eval.mjs` | Asks the model for the first tool to call, per task, in either mode |
| `results-*.json` | Results of the runs |

## Results

- 13 servers configured, 12 loaded, 140 tools. The GitLab reference server's tool list was rejected by the SDK client because its input schemas did not declare `type: "object"`.
- 34 of 140 tools carry no MCP annotations (GitHub 26, Slack 8).
- Prompt tokens on the first request: 2,696 with no MCP servers, 67,038 with all 140 tools loaded, 3,293 with the two search tools.
- Tool choice over 40 tasks: 28 exact and 39 on the right server with all tools loaded; 34 exact and 37 on the right server through search. The prompt asked for the "first tool to call", and the answer key holds only the action tool, so look-up steps count as inexact. Treat the exact scores as skewed by that.
- Keyword search on the user's own words: right tool first in 13 of 40, in the first five in 25 of 40.
- Mean prompt tokens per task: 67,067 loaded, 10,326 through search. Mean cost reported by Claude Code: $0.0091 loaded (prompt cache hits across back-to-back sessions), $0.0135 through search.

## Limits

- One run of each measurement, one model, one client.
- The tasks and the answer key were written by the author after seeing the tool list.
- Tool search is keyword search (BM25), not semantic search.
- Claude Code's own tool search was not measured.
- No tool was executed in the selection test; the model only named a tool.
- In the search arm the model was told to use `tool_search`.
- The caller in every measurement was a person with access to all servers, so the access rules filtered nothing there. They are exercised only by the tests.
- Classification still trusts server annotations for the 104 tools that have them and no hand override.
- During the runs the gateway passed its whole environment to every upstream server. That was a mistake: any secret in the gateway's environment is readable by third-party server code. It now passes only the SDK's default safe variables plus the ones named per server. Package versions in `servers.json` are still not pinned.
- After the runs, two small fixes were made and not re-measured: a server that fails while listing tools is now closed, and `tool_search` returns at most 10 tools.

## Run it

```bash
npm install
node dump-catalog.mjs      # starts the servers, writes catalog.json
node --test                # access rules
node search-eval.mjs       # keyword search
bash measure.sh            # needs Claude Code signed in
node select-eval.mjs search
node select-eval.mjs passthrough
```

The servers are started with `npx` and `uvx`, so run this in a container. Tokens in `servers.json` are placeholders; listing tools does not need real ones.
