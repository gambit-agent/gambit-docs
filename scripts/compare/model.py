"""Stands in for every provider, and answers at once, so that a measurement shows what an agent itself needs.

    python3 model.py PORT

It speaks OpenAI's chat completions and responses, and Anthropic's messages. A prompt with "STEPS 50" is
answered with 50 calls of the agent's own shell tool, one after the other, and then with "done".
GET /stats says when requests came and how large they were.
"""
import asyncio
import json
import re
import sys
import time

requests = []
SHELLS = ["bash", "shell", "exec_command", "shell_command", "local_shell"]


def tools_of(body):
    """Name and parameters of each tool, in whatever form the provider's protocol has them."""
    for tool in body.get("tools") or []:
        inner = tool.get("function") or tool
        if inner.get("name"):
            yield inner["name"], inner.get("parameters") or inner.get("input_schema") or {}


def shell_call(body, number):
    for name, schema in tools_of(body):
        if name.lower() in SHELLS:
            fields = schema.get("properties") or {}
            command = f"echo step {number}"
            arguments = {}
            for field in schema.get("required") or []:
                kind = (fields.get(field) or {}).get("type")
                arguments[field] = 1 if kind in ("number", "integer") else False if kind == "boolean" else "step"
            key = "cmd" if "cmd" in fields else "command"
            arguments[key] = ["bash", "-c", command] if (fields.get(key) or {}).get("type") == "array" else command
            return name, arguments
    raise ValueError("the agent has no shell: " + ", ".join(name for name, _ in tools_of(body)))


def decide(body):
    """The next call of a tool, or None for the last answer."""
    messages = body.get("messages") or body.get("input") or []
    text = json.dumps(messages)
    asked = re.search(r"STEPS (\d+)", text)
    if not asked or not body.get("tools"):
        return None
    # Tool results so far, in any of the three protocols.
    done = sum(m.get("role") == "tool" or m.get("type") == "function_call_output" for m in messages if isinstance(m, dict))
    done += sum(part.get("type") == "tool_result" for m in messages if isinstance(m.get("content"), list) for part in m["content"] if isinstance(part, dict))
    return shell_call(body, done + 1) if done < int(asked[1]) else None


def sse(events):
    return "".join((f"event: {name}\n" if name else "") + f"data: {data if isinstance(data, str) else json.dumps(data)}\n\n" for name, data in events)


def chat(call, number):
    def chunk(delta, reason=None, **more):
        return None, {"id": "x", "object": "chat.completion.chunk", "created": 1, "model": "fake", "choices": [{"index": 0, "delta": delta, "finish_reason": reason}], **more}

    usage = {"prompt_tokens": 1000, "completion_tokens": 10, "total_tokens": 1010}
    if call:
        delta = {"role": "assistant", "tool_calls": [{"index": 0, "id": f"call_{number}", "type": "function", "function": {"name": call[0], "arguments": json.dumps(call[1])}}]}
    else:
        delta = {"role": "assistant", "content": "done"}
    return sse([chunk(delta), chunk({}, "tool_calls" if call else "stop", usage=usage), (None, "[DONE]")])


def responses(call, number):
    if call:
        item = {"type": "function_call", "id": f"fc_{number}", "call_id": f"call_{number}", "name": call[0], "arguments": json.dumps(call[1]), "status": "completed"}
    else:
        item = {"type": "message", "id": f"msg_{number}", "role": "assistant", "status": "completed", "content": [{"type": "output_text", "text": "done", "annotations": []}]}
    usage = {"input_tokens": 1000, "output_tokens": 10, "total_tokens": 1010, "input_tokens_details": {"cached_tokens": 0}, "output_tokens_details": {"reasoning_tokens": 0}}
    whole = {"id": f"resp_{number}", "object": "response", "status": "completed", "model": "fake", "output": [item], "usage": usage}
    events = [{"type": "response.created", "response": {**whole, "status": "in_progress", "output": [], "usage": None}},
              {"type": "response.output_item.added", "output_index": 0, "item": item}]
    if not call:
        events.append({"type": "response.output_text.delta", "item_id": item["id"], "output_index": 0, "content_index": 0, "delta": "done"})
    events += [{"type": "response.output_item.done", "output_index": 0, "item": item}, {"type": "response.completed", "response": whole}]
    return sse([(event["type"], event) for event in events])


def anthropic(call, number):
    usage = {"input_tokens": 1000, "output_tokens": 10, "cache_creation_input_tokens": 0, "cache_read_input_tokens": 0}
    message = {"id": f"msg_{number}", "type": "message", "role": "assistant", "model": "fake", "content": [], "stop_reason": None, "stop_sequence": None, "usage": usage}
    block = {"type": "tool_use", "id": f"toolu_{number}", "name": call[0], "input": {}} if call else {"type": "text", "text": ""}
    delta = {"type": "input_json_delta", "partial_json": json.dumps(call[1])} if call else {"type": "text_delta", "text": "done"}
    events = [
        {"type": "message_start", "message": message},
        {"type": "content_block_start", "index": 0, "content_block": block},
        {"type": "content_block_delta", "index": 0, "delta": delta},
        {"type": "content_block_stop", "index": 0},
        {"type": "message_delta", "delta": {"stop_reason": "tool_use" if call else "end_turn", "stop_sequence": None}, "usage": {"output_tokens": 10}},
        {"type": "message_stop"},
    ]
    return sse([(event["type"], event) for event in events])


async def serve(reader, writer):
    try:
        while True:
            head = (await reader.readuntil(b"\r\n\r\n")).decode("latin1")
            length = re.search(r"(?im)^content-length: *(\d+)", head)
            if re.search(r"(?im)^transfer-encoding: *chunked", head):
                data = b""
                while size := int((await reader.readuntil(b"\r\n")).split(b";")[0], 16):
                    data += await reader.readexactly(size)
                    await reader.readexactly(2)
                await reader.readuntil(b"\r\n")
            else:
                data = await reader.readexactly(int(length[1])) if length else b""
            method, path = head.split(" ")[:2]
            route = path.split("?")[0]
            kind, out = "application/json", None
            if method == "POST" and route.endswith(("/chat/completions", "/responses", "/messages")):
                body = json.loads(data)
                requests.append({"at": time.time(), "path": route, "bytes": len(data), "tools": len(body.get("tools") or [])})
                write = chat if route.endswith("completions") else responses if route.endswith("responses") else anthropic
                kind, out = "text/event-stream", write(decide(body), len(requests))
            elif route == "/stats":
                out = json.dumps(requests)
            elif route == "/reset":
                requests.clear()
                out = "{}"
            elif route.endswith("/count_tokens"):
                out = json.dumps({"input_tokens": 1000})
            else:
                model = {"id": "fake", "object": "model", "type": "llm", "state": "loaded", "max_context_length": 200000}
                out = json.dumps({"object": "list", "data": [model], "models": []})
            data = out.encode()
            writer.write(f"HTTP/1.1 200 OK\r\ncontent-type: {kind}\r\ncontent-length: {len(data)}\r\n\r\n".encode() + data)
            await writer.drain()
    except (asyncio.IncompleteReadError, ConnectionError):
        pass
    finally:
        writer.close()


async def main():
    server = await asyncio.start_server(serve, "127.0.0.1", int(sys.argv[1]), limit=2**26)
    async with server:
        await server.serve_forever()


asyncio.run(main())
