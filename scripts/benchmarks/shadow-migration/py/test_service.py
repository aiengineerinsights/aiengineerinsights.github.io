"""Tests for the Python service. Run: python3 -m unittest test_service -v"""
import json
import unittest

from service import handle


def req(**overrides):
    base = {
        "model": "small-1",
        "max_tokens": 100,
        "messages": [{"role": "user", "content": "Hello"}],
    }
    base.update(overrides)
    return base


def step(steps, name):
    for step_name, pieces in steps:
        if step_name == name:
            return pieces
    raise AssertionError(f"no step {name}")


def error_of(request):
    steps = handle(request, [])
    assert len(steps) == 1, steps
    label, text = steps[0][1][0]
    assert label == "error"
    return text


def settings_of(request):
    return json.loads(step(handle(request, []), "resolve")[0][1])


def prompt_of(request):
    return step(handle(request, []), "build_prompt")


def reply_of(script, **overrides):
    return step(handle(req(**overrides), script), "parse_reply")


WEATHER = {
    "name": "get_weather",
    "description": "Get the weather for a city",
    "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}},
}


class Validate(unittest.TestCase):
    def test_ok(self):
        self.assertEqual(step(handle(req(), []), "validate"), [["ok", "ok"]])

    def test_request_must_be_object(self):
        self.assertEqual(error_of([]), "request: request must be an object")

    def test_model_required(self):
        self.assertEqual(error_of(req(model=None)), "model: model is required")

    def test_unknown_model(self):
        self.assertEqual(error_of(req(model="huge-9")), "model: unknown model: 'huge-9'")

    def test_model_alias_and_case(self):
        self.assertEqual(settings_of(req(model=" Large "))["model"], "large-1")

    def test_max_tokens_required(self):
        self.assertEqual(error_of({"model": "small-1", "messages": [{"role": "user", "content": "x"}]}),
                         "max_tokens: max_tokens must be an integer")

    def test_max_tokens_not_a_string(self):
        self.assertEqual(error_of(req(max_tokens="100")), "max_tokens: max_tokens must be an integer")

    def test_max_tokens_too_big(self):
        self.assertEqual(error_of(req(max_tokens=5000)),
                         "max_tokens: max_tokens must be between 1 and 4096, got 5000")

    def test_max_tokens_zero(self):
        self.assertEqual(error_of(req(max_tokens=0)),
                         "max_tokens: max_tokens must be between 1 and 4096, got 0")

    def test_large_model_limit(self):
        self.assertEqual(settings_of(req(model="large-1", max_tokens=8192))["max_tokens"], 8192)

    def test_temperature_out_of_range(self):
        self.assertEqual(error_of(req(temperature=1.5)),
                         "temperature: temperature must be between 0 and 1, got 1.5")

    def test_temperature_not_a_number(self):
        self.assertEqual(error_of(req(temperature="hot")), "temperature: temperature must be a number")

    def test_system_must_be_string(self):
        self.assertEqual(error_of(req(system=["x"])), "system: system must be a string")

    def test_messages_required(self):
        self.assertEqual(error_of(req(messages=[])), "messages: messages must be a non-empty list")

    def test_first_message_must_be_user(self):
        self.assertEqual(error_of(req(messages=[{"role": "assistant", "content": "Hi"}])),
                         "messages[0]: expected a user message, got assistant")

    def test_roles_alternate(self):
        messages = [{"role": "user", "content": "a"}, {"role": "user", "content": "b"}]
        self.assertEqual(error_of(req(messages=messages)), "messages[1]: expected a assistant message, got user")

    def test_unknown_role(self):
        self.assertEqual(error_of(req(messages=[{"role": "system", "content": "a"}])),
                         "messages[0]: unknown role: 'system'")

    def test_empty_content(self):
        self.assertEqual(error_of(req(messages=[{"role": "user", "content": "   "}])),
                         "messages[0]: content must not be empty")

    def test_unknown_block_type(self):
        messages = [{"role": "user", "content": [{"type": "video"}]}]
        self.assertEqual(error_of(req(messages=messages)), "messages[0].content[0]: unknown block type: 'video'")

    def test_tool_use_needs_object_input(self):
        messages = [{"role": "user", "content": "a"},
                    {"role": "assistant", "content": [{"type": "tool_use", "id": "t1", "name": "x", "input": "no"}]}]
        self.assertEqual(error_of(req(messages=messages)),
                         "messages[1].content[0]: tool_use input must be an object")

    def test_invalid_tool_name(self):
        tool = dict(WEATHER, name="get weather")
        self.assertEqual(error_of(req(tools=[tool])), "tools[0]: invalid tool name: 'get weather'")

    def test_duplicate_tool_name(self):
        self.assertEqual(error_of(req(tools=[WEATHER, WEATHER])), "tools[1]: duplicate tool name: get_weather")

    def test_tool_needs_schema(self):
        self.assertEqual(error_of(req(tools=[{"name": "x"}])), "tools[0]: input_schema must be an object")

    def test_stop_sequences_must_be_strings(self):
        self.assertEqual(error_of(req(stop_sequences=["a", 1])),
                         "stop_sequences: stop_sequences must be a list of strings")

    def test_too_many_stop_sequences(self):
        self.assertEqual(error_of(req(stop_sequences=["a", "b", "c", "d", "e"])),
                         "stop_sequences: at most 4 stop sequences are allowed")


class Resolve(unittest.TestCase):
    def test_defaults(self):
        self.assertEqual(settings_of(req()), {
            "model": "small-1", "max_tokens": 100, "temperature": 1.0, "stop": [],
            "thinking": False, "tool_choice": "none", "user": None,
        })

    def test_temperature_is_rounded(self):
        self.assertEqual(settings_of(req(temperature=0.123))["temperature"], 0.12)

    def test_stop_sequences_cleaned(self):
        self.assertEqual(settings_of(req(stop_sequences=[" END ", "END", "", "abc"]))["stop"], ["END", "abc"])

    def test_thinking_only_on_large(self):
        self.assertFalse(settings_of(req(thinking=True))["thinking"])
        self.assertTrue(settings_of(req(model="large-1", thinking=True))["thinking"])

    def test_tool_choice_with_tools(self):
        self.assertEqual(settings_of(req(tools=[WEATHER]))["tool_choice"], "auto")

    def test_user_id_is_cut(self):
        self.assertEqual(settings_of(req(metadata={"user_id": "abcdefghijklmnopqrstuvwxyz"}))["user"],
                         "abcdefghijklmnop")


class BuildPrompt(unittest.TestCase):
    def test_simple(self):
        self.assertEqual(prompt_of(req()), [
            ["header", "[model=small-1 max=100 temp=1.0]\n"],
            ["message", "User: Hello\n\n"],
            ["suffix", "Assistant:"],
        ])

    def test_system_is_trimmed(self):
        self.assertEqual(prompt_of(req(system="  Be brief.  "))[1], ["system", "System: Be brief.\n\n"])

    def test_blank_system_is_left_out(self):
        self.assertEqual([p[0] for p in prompt_of(req(system="   "))], ["header", "message", "suffix"])

    def test_tools(self):
        self.assertEqual(prompt_of(req(tools=[WEATHER]))[1], [
            "tools",
            'Tools:\n{"description": "Get the weather for a city", "name": "get_weather", '
            '"parameters": {"properties": {"city": {"type": "string"}}, "type": "object"}}\n\n',
        ])

    def test_tool_description_whitespace(self):
        tool = dict(WEATHER, description="Get the\n   weather  ")
        self.assertIn('"description": "Get the weather"', prompt_of(req(tools=[tool]))[1][1])

    def test_conversation_with_tool_blocks(self):
        messages = [
            {"role": "user", "content": "Weather in Paris?"},
            {"role": "assistant", "content": [
                {"type": "text", "text": "Checking."},
                {"type": "tool_use", "id": "t1", "name": "get_weather", "input": {"city": "Paris"}},
            ]},
            {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t1", "content": {"temp": 18}}]},
        ]
        prompt = prompt_of(req(messages=messages))
        self.assertEqual(prompt[2], ["message", 'Assistant: Checking.\n<tool_use id=t1 name=get_weather>{"city": "Paris"}</tool_use>\n\n'])
        self.assertEqual(prompt[3], ["message", 'User: <tool_result id=t1>{"temp": 18}</tool_result>\n\n'])

    def test_tool_result_string(self):
        messages = [{"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t9", "content": "done"}]}]
        self.assertEqual(prompt_of(req(messages=messages))[1], ["message", "User: <tool_result id=t9>done</tool_result>\n\n"])

    def test_accented_text_passes_through(self):
        self.assertEqual(prompt_of(req(messages=[{"role": "user", "content": "Café?"}]))[1],
                         ["message", "User: Café?\n\n"])

    def test_thinking_suffix(self):
        self.assertEqual(prompt_of(req(model="large-1", thinking=True))[-1], ["suffix", "Assistant: <thinking>"])


class ParseReply(unittest.TestCase):
    def test_text_is_merged(self):
        script = [{"t": "text", "v": "Hel"}, {"t": "text", "v": "lo"}, {"t": "stop", "reason": "end_turn"}]
        self.assertEqual(reply_of(script), [["text", '{"text": "Hello", "type": "text"}'], ["stop", "end_turn"]])

    def test_thinking_then_text(self):
        script = [{"t": "think", "v": "Hmm."}, {"t": "text", "v": "Yes."}]
        self.assertEqual([p[0] for p in reply_of(script)], ["thinking", "text", "stop"])

    def test_tool_call(self):
        script = [
            {"t": "tool_start", "id": "t1", "name": "get_weather"},
            {"t": "tool_json", "v": '{"city": '},
            {"t": "tool_json", "v": '"Paris"}'},
            {"t": "tool_end"},
            {"t": "stop", "reason": "tool_use"},
        ]
        self.assertEqual(reply_of(script), [
            ["tool_use", '{"id": "t1", "input": {"city": "Paris"}, "name": "get_weather", "type": "tool_use"}'],
            ["stop", "tool_use"],
        ])

    def test_tool_call_without_arguments(self):
        script = [{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_end"}]
        self.assertEqual(json.loads(reply_of(script)[0][1])["input"], {})

    def test_tool_call_with_broken_json(self):
        script = [{"t": "tool_start", "id": "t1", "name": "ping"}, {"t": "tool_json", "v": '{"a": '}, {"t": "tool_end"}]
        block = json.loads(reply_of(script)[0][1])
        self.assertEqual(block["input"], {})
        self.assertEqual(block["invalid_json"], '{"a": ')

    def test_stop_sequence_cuts_the_reply(self):
        script = [{"t": "text", "v": "one END two"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]
        self.assertEqual(reply_of(script, stop_sequences=["END"]),
                         [["text", '{"text": "one", "type": "text"}'], ["stop", "stop_sequence"]])

    def test_trailing_whitespace_removed(self):
        self.assertEqual(reply_of([{"t": "text", "v": "Done.\n\n"}])[0][1], '{"text": "Done.", "type": "text"}')

    def test_empty_text_dropped(self):
        self.assertEqual(reply_of([{"t": "text", "v": "   "}]), [["stop", "end_turn"]])


class Usage(unittest.TestCase):
    def test_counts(self):
        script = [{"t": "text", "v": "Hello there friend"}, {"t": "tool_start", "id": "t1", "name": "x"}, {"t": "tool_end"}]
        counts = json.loads(step(handle(req(), script), "usage")[0][1])
        self.assertEqual(counts, {"input_chars": 56,"output_chars": 18, "output_words": 3, "tool_calls": 1})


if __name__ == "__main__":
    unittest.main()
