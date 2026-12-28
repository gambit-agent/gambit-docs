"""Stands in for a model provider, so that a measurement shows what Gambit itself needs.

    python3 model.py PORT SECONDS

A prompt "RUN 3 64" is answered with three workflows of 1,000 agents, 64 at once in each. Every agent
is answered "ok" after so many seconds. GET /stats says when each answer was sent.
"""
import asyncio
import json
import re
import sys
import time

ANSWER_SECONDS = float(sys.argv[2])

# 0.27 takes workflows in Lua, 0.25 took them in JavaScript.
LUA = """
local items = {}
for i = 1, 1000 do items[i] = i end
local results = pipeline(items, function(n) return ask('Say ok. Item ' .. n) end)
local ok = 0
for _, result in ipairs(results) do if result.ok then ok = ok + 1 end end
return ok .. ' of 1000 done'
"""
JAVASCRIPT = """export const meta = { name: 'bench', description: 'bench' }
const items = Array.from({ length: 1000 }, (_, i) => i + 1)
const results = await parallel(items.map((n) => () => agent('Say ok. Item ' + n, { label: 'item ' + n })))
return results.filter((x) => typeof x === 'string' && x.includes('ok')).length + ' of 1000 done'
"""

answered = []
working = 0
most_working = 0


def workflow_call(index, workflows, at_once, tools):
    if "workflow" in tools:
        return "workflow", {"script": JAVASCRIPT, "concurrency": at_once}
    arguments = {"name": f"bench {index}", "description": "bench", "script": LUA, "concurrency": at_once}
    if workflows > 1:
        arguments["background"] = True
    return "useTool", {"name": "workflow", "arguments": arguments}


async def reply(request):
    """The next message of the model, and why it ends."""
    global working, most_working
    messages = request["messages"]
    said = [json.dumps(m) for m in messages if m["role"] == "user"]
    run = re.search(r"RUN (\d+) (\d+)", said[-1]) if said else None
    if run and messages[-1]["role"] != "tool":
        workflows, at_once = int(run[1]), int(run[2])
        tools = [tool["function"]["name"] for tool in request.get("tools", [])]
        calls = []
        for i in range(workflows):
            name, arguments = workflow_call(i, workflows, at_once, tools)
            function = {"name": name, "arguments": json.dumps(arguments)}
            calls.append({"index": i, "id": f"call{i}", "type": "function", "function": function})
        return {"role": "assistant", "tool_calls": calls}, "tool_calls"
    if said and "Item" in said[-1]:
        working += 1
        most_working = max(most_working, working)
        await asyncio.sleep(ANSWER_SECONDS)
        working -= 1
        answered.append(time.time())
    return {"role": "assistant", "content": "ok"}, "stop"


def stream(delta, reason):
    def event(choice, **more):
        chunk = {"id": "x", "object": "chat.completion.chunk", "model": "fake", "choices": [choice], **more}
        return f"data: {json.dumps(chunk)}\n\n"

    usage = {"prompt_tokens": 10, "completion_tokens": 1, "total_tokens": 11}
    return (
        event({"index": 0, "delta": delta, "finish_reason": None})
        + event({"index": 0, "delta": {}, "finish_reason": reason}, usage=usage)
        + "data: [DONE]\n\n"
    )


async def serve(reader, writer):
    try:
        while True:
            head = (await reader.readuntil(b"\r\n\r\n")).decode("latin1")
            length = re.search(r"(?im)^content-length: *(\d+)", head)
            body = await reader.readexactly(int(length[1])) if length else b""
            kind = "application/json"
            if " /stats " in head:
                out = json.dumps({"answered": answered, "most_working": most_working})
            elif "chat/completions" in head.split("\r\n")[0]:
                kind = "text/event-stream"
                out = stream(*await reply(json.loads(body)))
            else:
                model = {"id": "fake", "object": "model", "type": "llm", "state": "loaded", "max_context_length": 200000}
                out = json.dumps({"object": "list", "data": [model]})
            data = out.encode()
            writer.write(f"HTTP/1.1 200 OK\r\ncontent-type: {kind}\r\ncontent-length: {len(data)}\r\n\r\n".encode() + data)
            await writer.drain()
    except (asyncio.IncompleteReadError, ConnectionError):
        pass
    finally:
        writer.close()


async def main():
    server = await asyncio.start_server(serve, "127.0.0.1", int(sys.argv[1]), limit=2**24, backlog=4000)
    async with server:
        await server.serve_forever()


asyncio.run(main())
