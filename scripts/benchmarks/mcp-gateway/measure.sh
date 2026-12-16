#!/bin/bash
# Tokens Claude Code sends on its first request under each setup.
# Run inside the test container, from this folder. Built-in tools are switched off so the
# difference between rows is the MCP tool definitions and nothing else.
cd "$(dirname "$0")" && mkdir -p out
MODEL=${MODEL:-claude-sonnet-5-5}
P='Reply with the single word ok. Do not call any tool.'

cfg() { # mode -> MCP config with the gateway as the only server
  printf '{"mcpServers":{"gateway":{"command":"node","args":["%s/gateway.mjs"],"env":{"MODE":"%s","CALLER_PERSON":"priya"}}}}' "$PWD" "$1"
}

run() { # name, MCP config, ENABLE_TOOL_SEARCH value
  ENABLE_TOOL_SEARCH=$3 MCP_TIMEOUT=240000 claude -p "$P" --model "$MODEL" --tools "" \
    --strict-mcp-config --mcp-config "$2" --output-format stream-json --verbose \
    > "out/$1.jsonl" 2> "out/$1.err"
  jq -c --arg name "$1" 'select(.type=="system" and .subtype=="init") | {name:$name, mcp:[.mcp_servers[]?|"\(.name):\(.status)"], toolsListed:(.tools|length)}' "out/$1.jsonl"
  jq -c --arg name "$1" 'select(.type=="result") | {name:$name, turns:.num_turns, input:.usage.input_tokens, cacheWrite:.usage.cache_creation_input_tokens, cacheRead:.usage.cache_read_input_tokens, promptTokens:(.usage.input_tokens+.usage.cache_creation_input_tokens+.usage.cache_read_input_tokens), output:.usage.output_tokens, cost:.total_cost_usd}' "out/$1.jsonl"
}

run none '{"mcpServers":{}}' false
run passthrough-all-loaded "$(cfg passthrough)" false
run passthrough-client-search "$(cfg passthrough)" true
run gateway-search "$(cfg search)" false
