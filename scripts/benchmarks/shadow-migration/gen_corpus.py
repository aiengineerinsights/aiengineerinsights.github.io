"""Generate the stand-in for production traffic: requests plus a scripted model reply.

Usage: python3 gen_corpus.py [count] [seed] > corpus.jsonl

The mix is made up. It is meant to look like varied real use (several languages, emoji,
tool calls with assorted arguments, a share of bad requests), not to match any real service.
"""
import json
import random
import sys

COUNT = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 20261222
rng = random.Random(SEED)

ENGLISH = [
    "Summarise this ticket in two lines.",
    "What is the capital of Australia?",
    "Write a SQL query that returns the ten newest orders.",
    "Explain the difference between a mutex and a semaphore.",
    "Draft a polite reply declining the meeting.",
    "Convert 72 degrees Fahrenheit to Celsius.",
    "Why is my Docker build cache not being used?",
    "List three risks of this plan.",
    "Translate 'good morning' into French and German.",
    "Refactor this function so it has no side effects.",
    "Is 2027 a leap year?",
    "Give me a regex for a UK postcode.",
]
OTHER = [
    "¿Cuál es el horario de la tienda mañana?",
    "Résume ce document en trois points, s'il te plaît.",
    "इस संदेश का हिंदी में सारांश दें।",
    "この文章を英語に翻訳してください。",
    "اكتب ردا قصيرا على هذا البريد.",
    "Wie groß ist die Datei – ungefähr?",
    "Ship it 🚀 and tell the team 🎉",
    "Is the build green? ✅ or ❌",
    "Price is 40 € per seat, naïve estimate.",
    "Thanks 🙏🏽 that fixed it",
    "Привет, проверь отчёт до пятницы.",
    "Use “smart quotes” here… or don’t.",
]
SYSTEMS = [
    "You are a helpful assistant.",
    "  Answer briefly.  ",
    "You are a support agent for Acme. Be polite.\n",
    "Réponds toujours en français.",
    "Reply in plain text only. No emoji 🙅.",
    "\tUse metric units.",
    "   ",
]
TOOLS = [
    {"name": "get_weather", "description": "Get the weather for a city",
     "input_schema": {"type": "object", "properties": {"city": {"type": "string"}, "units": {"enum": ["c", "f"]}}, "required": ["city"]}},
    {"name": "search_orders", "description": "Search orders by customer.\n  Returns at most 20.",
     "input_schema": {"type": "object", "properties": {"customer_id": {"type": "integer"}, "since": {"type": "string"}}}},
    {"name": "send-email", "description": "Send an email ✉️ to one person",
     "input_schema": {"type": "object", "properties": {"to": {"type": "string"}, "subject": {"type": "string"}, "body": {"type": "string"}}}},
    {"name": "convert_currency", "description": "Convert an amount between two currencies",
     "input_schema": {"type": "object", "properties": {"amount": {"type": "number", "minimum": 0.01}, "from": {"type": "string"}, "to": {"type": "string"}}}},
    {"name": "run_sql", "description": "Run a read-only SQL query",
     "input_schema": {"type": "object", "zeta": True, "properties": {"query": {"type": "string"}, "limit": {"type": "integer", "default": 100}}, "additionalProperties": False}},
    {"name": "calendar_lookup", "description": "Find free time slots in a calendar",
     "input_schema": {"type": "object", "properties": {"day": {"type": "string"}, "tz": {"type": "string", "default": "UTC"}}}},
    {"name": "ping", "input_schema": {"type": "object", "properties": {}}},
    {"name": "translate", "description": "Translate text. Example: \"hello\" → «bonjour»",
     "input_schema": {"type": "object", "properties": {"text": {"type": "string"}, "target": {"type": "string"}}}},
]
ARGS = {
    "get_weather": ['{"city": "Paris"}', '{"units": "c", "city": "São Paulo"}', '{"city": "東京", "units": "c"}', '{"city":"Leeds"}'],
    "search_orders": ['{"customer_id": 4411}', '{"since": "2026-12-01", "customer_id": 90071992547409931}', '{"customer_id": 12, "customer_id": 13}'],
    "send-email": ['{"to": "ops@example.com", "subject": "Deploy done", "body": "All green ✅"}',
                   '{"to": "a@example.com", "subject": "Hi", "body": "Line one\\nLine two"}'],
    "convert_currency": ['{"amount": 10.50, "from": "EUR", "to": "USD"}', '{"amount": 1e3, "from": "USD", "to": "INR"}',
                         '{"to": "GBP", "from": "USD", "amount": 100}', '{"amount": 0.1, "from": "USD", "to": "JPY"}'],
    "run_sql": ['{"query": "select * from orders limit 5"}', '{"query": "select 1", "limit": 1.0}', '{"query": "select \'é\'", "limit": 10}'],
    "calendar_lookup": ['{"day": "2026-12-24"}', '{"tz": "Asia/Kolkata", "day": "2026-12-31"}'],
    "ping": ["", "{}", " "],
    "translate": ['{"text": "bonjour", "target": "en"}', '{"target": "hi", "text": "thank you 🙏"}', '{"text": "a/b", "target": "de"}'],
}
BROKEN_ARGS = ['{"city": ', '["Paris"]', '{"amount": NaN}', '{"a": 1,}']
REPLIES = [
    "Sure. Here is the answer.", "Canberra.", "It is 22.2 C.", "No, 2027 is not a leap year.",
    "Done ✅", "Voici le résumé :\n- un\n- deux\n- trois", "Here you go:\n\n```sql\nselect 1;\n```\n",
    "I could not find that order.", "Bonjour and Guten Morgen.", "はい、翻訳しました。", "Three risks: cost, time, scope.  \n",
    "Step one, then step two.", "One moment while I check.",
]
STOPS = ["END", "\n\n", " STOP ", "###", "。", "then", "risks"]


def text():
    return rng.choice(OTHER) if rng.random() < 0.15 else rng.choice(ENGLISH)


def split(value):
    """Cut a string into 1 to 4 parts, the way a stream delivers it."""
    if len(value) < 2:
        return [value]
    cuts = sorted(rng.sample(range(1, len(value)), min(rng.randint(0, 3), len(value) - 1)))
    return [value[a:b] for a, b in zip([0] + cuts, cuts + [len(value)])]


def tool_call_events(tool_name, call_id):
    raw = rng.choice(BROKEN_ARGS) if rng.random() < 0.04 else rng.choice(ARGS[tool_name])
    events = [{"t": "tool_start", "id": call_id, "name": tool_name}]
    events += [{"t": "tool_json", "v": part} for part in split(raw) if raw]
    events.append({"t": "tool_end"})
    return events


def make_request():
    large = rng.random() < 0.5
    request = {"model": rng.choice(["large-1", "large", "latest", "Large-1"] if large else ["small-1", "small", " small-1"]),
               "max_tokens": rng.choice([256, 512, 1024, 2048, 4096])}
    if rng.random() < 0.6:
        request["temperature"] = rng.choice([0, 1, 0.0, 1.0, 0.2, 0.7, 0.5, 0.25, 0.125, 0.333, 0.675, 0.005, 0.999])
    if rng.random() < 0.55:
        request["system"] = rng.choice(SYSTEMS)
    tools = rng.sample(TOOLS, rng.randint(1, 3)) if rng.random() < 0.4 else []
    if tools:
        request["tools"] = tools
    if rng.random() < 0.2:
        request["stop_sequences"] = rng.sample(STOPS, rng.randint(1, 3))
    if rng.random() < 0.3:
        request["thinking"] = rng.choice([True, False, 1, "yes", {"budget": 1024}])
    if rng.random() < 0.3:
        request["metadata"] = {"user_id": rng.choice(["u_1842", 99120, "customer-0000000000004471", "名前-ユーザー-0123456789abcdef", None])}

    messages = [{"role": "user", "content": text()}]
    turns = rng.choice([0, 0, 0, 1, 1, 2])
    for turn in range(turns):
        if tools and rng.random() < 0.6:
            tool = rng.choice(tools)["name"]
            call_id = f"toolu_{turn}{rng.randint(100, 999)}"
            args = [a for a in ARGS[tool] if a.strip()] or ["{}"]
            messages.append({"role": "assistant", "content": [
                {"type": "text", "text": rng.choice(REPLIES)},
                {"type": "tool_use", "id": call_id, "name": tool, "input": json.loads(rng.choice(args))},
            ]})
            result = rng.choice(["ok", {"status": "ok", "rows": 3}, {"temp": 18.5, "sky": "☁️"}, ["a", "b"], {"z": 1, "a": 2}, 42, None])
            messages.append({"role": "user", "content": [{"type": "tool_result", "tool_use_id": call_id, "content": result}]})
        else:
            messages.append({"role": "assistant", "content": rng.choice(REPLIES)})
            messages.append({"role": "user", "content": [{"type": "text", "text": text()}] if rng.random() < 0.3 else text()})
    request["messages"] = messages
    return request, tools


def break_request(request):
    """Turn a good request into one of the bad requests a service sees."""
    kind = rng.choice(["model", "max_big", "max_float", "max_bool", "temp", "temp_str", "empty", "role", "tool_name",
                       "tool_name_nl", "blank", "stops", "no_max", "system"])
    if kind == "model":
        request["model"] = rng.choice(["gpt-4", "large-2", "Größe-1", ""])
    elif kind == "max_big":
        request["max_tokens"] = rng.choice([8193, 100000, 0, -5])
        request["model"] = "small-1"
    elif kind == "max_float":
        request["max_tokens"] = rng.choice([512.0, 100.5])
    elif kind == "max_bool":
        request["max_tokens"] = True
    elif kind == "temp":
        request["temperature"] = rng.choice([1.5, 2, -0.1, 1.0000001])
    elif kind == "temp_str":
        request["temperature"] = rng.choice(["0.5", True])
    elif kind == "empty":
        request["messages"] = []
    elif kind == "role":
        request["messages"] = [{"role": rng.choice(["system", "assistant", "User"]), "content": "Hi"}]
    elif kind == "tool_name":
        request["tools"] = [{"name": rng.choice(["get weather", "naïve_tool", "x" * 65, ""]), "input_schema": {"type": "object"}}]
    elif kind == "tool_name_nl":
        request["tools"] = [{"name": "get_weather\n", "input_schema": {"type": "object"}}]
    elif kind == "blank":
        request["messages"] = [{"role": "user", "content": rng.choice(["", "  ", " ", "　 "])}]
    elif kind == "stops":
        request["stop_sequences"] = rng.choice([["a", "b", "c", "d", "e"], ["a", 1], ["a", " a", "b", "c", "d"]])
    elif kind == "no_max":
        del request["max_tokens"]
    elif kind == "system":
        request["system"] = rng.choice([["Be brief"], 7])
    return request


def make_script(request, tools):
    events = []
    if request.get("thinking") and rng.random() < 0.7:
        events += [{"t": "think", "v": part} for part in split("Let me think about this. " + rng.choice(REPLIES))]
    if rng.random() < 0.85:
        events += [{"t": "text", "v": part} for part in split(rng.choice(REPLIES) + rng.choice(["", "", " ", "\n", " END of answer"]))]
    reason = "end_turn"
    if tools and rng.random() < 0.6:
        for n in range(rng.choice([1, 1, 2])):
            events += tool_call_events(rng.choice(tools)["name"], f"toolu_r{n}{rng.randint(100, 999)}")
        reason = "tool_use"
    elif rng.random() < 0.05:
        reason = "max_tokens"
    events.append({"t": "stop", "reason": reason})
    return events


for index in range(COUNT):
    request, tools = make_request()
    if rng.random() < 0.08:
        request = break_request(request)
    case = {"id": f"r{index:05d}", "request": request, "script": make_script(request, tools)}
    sys.stdout.write(json.dumps(case, ensure_ascii=False) + "\n")
