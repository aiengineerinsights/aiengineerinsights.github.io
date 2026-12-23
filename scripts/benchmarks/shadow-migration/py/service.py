"""A small stand-in for the front end of a model API.

It does what such a service does around the model call, at toy size:
validate the request, resolve its settings, build the prompt, then turn the
model's stream of events into content blocks and count usage.

Every step returns "pieces": a list of [label, text]. The shadow comparison
looks at these pieces, step by step, in both implementations.
"""
import json
import re

MODELS = {
    "small-1": {"max_output": 4096, "thinking": False},
    "large-1": {"max_output": 8192, "thinking": True},
}
ALIASES = {"small": "small-1", "large": "large-1", "latest": "large-1"}
TOOL_NAME = re.compile(r"^[a-zA-Z0-9_-]{1,64}$")
MAX_STOP = 4


class Invalid(Exception):
    def __init__(self, field, message):
        super().__init__(message)
        self.field = field
        self.message = message


def model_id(name):
    key = name.strip().lower()
    return ALIASES.get(key, key)


# ---------------------------------------------------------------- validate

def validate_content(content, where):
    if isinstance(content, str):
        if not content.strip():
            raise Invalid(where, "content must not be empty")
        return
    if not isinstance(content, list) or not content:
        raise Invalid(where, "content must be a string or a non-empty list of blocks")
    for i, block in enumerate(content):
        at = f"{where}.content[{i}]"
        if not isinstance(block, dict):
            raise Invalid(at, "block must be an object")
        kind = block.get("type")
        if kind == "text":
            if not isinstance(block.get("text"), str):
                raise Invalid(at, "text block needs a text string")
        elif kind == "tool_use":
            if not isinstance(block.get("id"), str) or not isinstance(block.get("name"), str):
                raise Invalid(at, "tool_use block needs id and name")
            if not isinstance(block.get("input"), dict):
                raise Invalid(at, "tool_use input must be an object")
        elif kind == "tool_result":
            if not isinstance(block.get("tool_use_id"), str):
                raise Invalid(at, "tool_result block needs tool_use_id")
            if "content" not in block:
                raise Invalid(at, "tool_result block needs content")
        else:
            raise Invalid(at, f"unknown block type: {kind!r}")


def validate(request):
    if not isinstance(request, dict):
        raise Invalid("request", "request must be an object")

    model = request.get("model")
    if not isinstance(model, str):
        raise Invalid("model", "model is required")
    if model_id(model) not in MODELS:
        raise Invalid("model", f"unknown model: {model!r}")
    limit = MODELS[model_id(model)]["max_output"]

    max_tokens = request.get("max_tokens")
    if not isinstance(max_tokens, int):
        raise Invalid("max_tokens", "max_tokens must be an integer")
    if not 1 <= max_tokens <= limit:
        raise Invalid("max_tokens", f"max_tokens must be between 1 and {limit}, got {max_tokens}")

    temperature = request.get("temperature")
    if temperature is not None:
        if not isinstance(temperature, (int, float)):
            raise Invalid("temperature", "temperature must be a number")
        if not 0 <= temperature <= 1:
            raise Invalid("temperature", f"temperature must be between 0 and 1, got {temperature}")

    system = request.get("system")
    if system is not None and not isinstance(system, str):
        raise Invalid("system", "system must be a string")

    messages = request.get("messages")
    if not isinstance(messages, list) or not messages:
        raise Invalid("messages", "messages must be a non-empty list")
    expected = "user"
    for i, message in enumerate(messages):
        where = f"messages[{i}]"
        if not isinstance(message, dict):
            raise Invalid(where, "message must be an object")
        role = message.get("role")
        if role not in ("user", "assistant"):
            raise Invalid(where, f"unknown role: {role!r}")
        if role != expected:
            raise Invalid(where, f"expected a {expected} message, got {role}")
        validate_content(message.get("content"), where)
        expected = "assistant" if role == "user" else "user"

    tools = request.get("tools")
    if tools is not None:
        if not isinstance(tools, list):
            raise Invalid("tools", "tools must be a list")
        seen = set()
        for i, tool in enumerate(tools):
            where = f"tools[{i}]"
            if not isinstance(tool, dict):
                raise Invalid(where, "tool must be an object")
            name = tool.get("name")
            if not isinstance(name, str) or not TOOL_NAME.match(name):
                raise Invalid(where, f"invalid tool name: {name!r}")
            if name in seen:
                raise Invalid(where, f"duplicate tool name: {name}")
            seen.add(name)
            if not isinstance(tool.get("input_schema"), dict):
                raise Invalid(where, "input_schema must be an object")
            if "description" in tool and not isinstance(tool["description"], str):
                raise Invalid(where, "description must be a string")

    stop = request.get("stop_sequences")
    if stop is not None:
        if not isinstance(stop, list) or not all(isinstance(s, str) for s in stop):
            raise Invalid("stop_sequences", "stop_sequences must be a list of strings")
        if len(clean_stop(stop)) > MAX_STOP:
            raise Invalid("stop_sequences", f"at most {MAX_STOP} stop sequences are allowed")


# ----------------------------------------------------------------- resolve

def clean_stop(stop):
    return sorted({s.strip() for s in stop} - {""})


def resolve(request):
    model = model_id(request["model"])
    temperature = request.get("temperature")
    metadata = request.get("metadata") or {}
    user = metadata.get("user_id") if isinstance(metadata, dict) else None
    return {
        "model": model,
        "max_tokens": request["max_tokens"],
        "temperature": 1.0 if temperature is None else round(float(temperature), 2),
        "stop": clean_stop(request.get("stop_sequences") or []),
        "thinking": bool(request.get("thinking")) and MODELS[model]["thinking"],
        "tool_choice": "auto" if request.get("tools") else "none",
        "user": str(user)[:16] if user is not None else None,
    }


# ------------------------------------------------------------ build prompt

def render_block(block):
    kind = block["type"]
    if kind == "text":
        return block["text"]
    if kind == "tool_use":
        return f"<tool_use id={block['id']} name={block['name']}>{json.dumps(block['input'])}</tool_use>"
    content = block["content"]
    body = content if isinstance(content, str) else json.dumps(content)
    return f"<tool_result id={block['tool_use_id']}>{body}</tool_result>"


def render_content(content):
    if isinstance(content, str):
        return content
    return "\n".join(render_block(block) for block in content)


def build_prompt(request, settings):
    pieces = [[
        "header",
        f"[model={settings['model']} max={settings['max_tokens']} temp={settings['temperature']}]\n",
    ]]
    system = request.get("system")
    if system and system.strip():
        pieces.append(["system", f"System: {system.strip()}\n\n"])
    tools = request.get("tools")
    if tools:
        lines = []
        for tool in tools:
            lines.append(json.dumps({
                "name": tool["name"],
                "description": " ".join(tool.get("description", "").split()),
                "parameters": tool["input_schema"],
            }, sort_keys=True))
        pieces.append(["tools", "Tools:\n" + "\n".join(lines) + "\n\n"])
    for message in request["messages"]:
        pieces.append(["message", f"{message['role'].capitalize()}: {render_content(message['content'])}\n\n"])
    pieces.append(["suffix", "Assistant:" + (" <thinking>" if settings["thinking"] else "")])
    return pieces


# ------------------------------------------------------------- parse reply

def parse_reply(script, settings):
    """Turn the model's events into content blocks. Returns (blocks, stop_reason)."""
    blocks = []
    stop_reason = "end_turn"
    tool = None
    for event in script:
        kind = event["t"]
        if kind in ("text", "think"):
            block_type = "text" if kind == "text" else "thinking"
            if blocks and blocks[-1]["type"] == block_type:
                blocks[-1]["text"] += event["v"]
            else:
                blocks.append({"type": block_type, "text": event["v"]})
        elif kind == "tool_start":
            tool = {"type": "tool_use", "id": event["id"], "name": event["name"], "raw": ""}
        elif kind == "tool_json" and tool is not None:
            tool["raw"] += event["v"]
        elif kind == "tool_end" and tool is not None:
            raw = tool.pop("raw")
            try:
                tool["input"] = json.loads(raw) if raw.strip() else {}
                if not isinstance(tool["input"], dict):
                    raise ValueError("not an object")
            except ValueError:
                tool["input"] = {}
                tool["invalid_json"] = raw
            blocks.append(tool)
            tool = None
        elif kind == "stop":
            stop_reason = event["reason"]

    # A stop sequence ends the reply at its first appearance in the text.
    for index, block in enumerate(blocks):
        if block["type"] != "text":
            continue
        cut = min((block["text"].find(s) for s in settings["stop"] if s in block["text"]), default=-1)
        if cut >= 0:
            block["text"] = block["text"][:cut]
            blocks = blocks[: index + 1]
            stop_reason = "stop_sequence"
            break

    for block in reversed(blocks):
        if block["type"] == "text":
            block["text"] = block["text"].rstrip()
            break
    blocks = [b for b in blocks if b["type"] == "tool_use" or b["text"]]
    return blocks, stop_reason


def usage(prompt, blocks):
    text = "".join(b["text"] for b in blocks if b["type"] == "text")
    return {
        "input_chars": sum(len(piece[1]) for piece in prompt),
        "output_chars": len(text),
        "output_words": len(text.split()),
        "tool_calls": sum(1 for b in blocks if b["type"] == "tool_use"),
    }


# ------------------------------------------------------------------ handle

def handle(request, script):
    """Run one request. Returns the steps as [name, pieces] in order."""
    try:
        validate(request)
    except Invalid as error:
        return [["validate", [["error", f"{error.field}: {error.message}"]]]]
    steps = [["validate", [["ok", "ok"]]]]
    settings = resolve(request)
    steps.append(["resolve", [["settings", json.dumps(settings, sort_keys=True)]]])
    prompt = build_prompt(request, settings)
    steps.append(["build_prompt", prompt])
    blocks, stop_reason = parse_reply(script, settings)
    pieces = [[b["type"], json.dumps(b, sort_keys=True)] for b in blocks]
    pieces.append(["stop", stop_reason])
    steps.append(["parse_reply", pieces])
    steps.append(["usage", [["usage", json.dumps(usage(prompt, blocks), sort_keys=True)]]])
    return steps
