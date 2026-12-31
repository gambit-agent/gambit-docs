"""Measures agents against each other. Runs inside of the container; run.ts starts it.

    python3 compare.py OUT.json ROUNDS NAME=PROGRAM... [-- AGENT...]

NAME=PROGRAM are programs of Gambit, such as 0.30.0=/builds/gambit. AGENT are the others, all without names.

screen     milliseconds from the start of the program until its composer is on the screen
cold       the same for an agent that keeps a service running, when that is not there yet
typing     the same until a letter shows that was typed as soon as the composer was there
idle       memory of all its processes, and share of one core, when nobody has typed for four seconds
turn       50 steps with a model that answers at once, each a shell command: what the agent itself takes
request    size of the first request: instructions and tools, which the model reads before anything else
size       everything on disk that it needs to run

The agents take turns, so that whatever else the computer does hits all of them. The middle value counts,
and the quarter below and above it are kept as well.
"""
import json
import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.request
from statistics import median

import agents
from terminal import Terminal

HERE = os.path.dirname(os.path.abspath(__file__))
URL = "http://127.0.0.1:18500"
STEPS = 50
TICKS = os.sysconf("SC_CLK_TCK")
MINE = {1, os.getpid(), os.getppid()}


def processes():
    """All processes that belong to the agent. It has the container to itself, so also those it detached."""
    found = []
    for name in os.listdir("/proc"):
        if name.isdigit() and int(name) not in MINE:
            found.append(int(name))
    return found


def memory():
    """Memory in MB. What processes share is counted once."""
    total = 0
    for pid in processes():
        try:
            with open(f"/proc/{pid}/smaps_rollup") as file:
                total += next((int(line.split()[1]) for line in file if line.startswith("Pss:")), 0)
        except OSError:
            pass
    return total * 1024 / 1e6


def ticks():
    total = 0
    for pid in processes():
        try:
            with open(f"/proc/{pid}/stat") as file:
                fields = file.read().rsplit(")", 1)[1].split()
            total += int(fields[11]) + int(fields[12])
        except OSError:
            pass
    return total


def clean_up():
    """Ends what the agent left running, and gives it the time to do so in order."""
    for kind, seconds in ((signal.SIGTERM, 3), (signal.SIGKILL, 1)):
        end = time.perf_counter() + seconds
        for pid in processes():
            try:
                os.kill(pid, kind)
            except OSError:
                pass
        while processes() and time.perf_counter() < end:
            try:
                os.waitpid(-1, os.WNOHANG)
            except ChildProcessError:
                pass
            time.sleep(0.02)
    time.sleep(0.1)


def environment(agent):
    return {"PATH": os.environ["PATH"], "HOME": agent.home, "TERM": "xterm-256color", "COLORTERM": "truecolor",
            "LANG": "C.UTF-8", **agent.env}


def open_it(agent, settle=0):
    """Milliseconds until its composer was on the screen, and until a letter that was typed then."""
    terminal = Terminal(agent.command(), environment(agent), agents.WORK)
    try:
        screen = terminal.wait_for(agent.ready, 20)
        terminal.write(b"zq7")
        typing = terminal.wait_for("zq7", 10) if screen else None
        if typing is None:
            raise RuntimeError(f"{agent.name} did not get ready:\n{terminal.text()}")
        terminal.settle(settle)
        return screen * 1000, typing * 1000
    finally:
        terminal.close()


def measured(once):
    """Has the service of an agent running before, and nothing after."""

    def run(agent):
        try:
            first = open_it(agent, 0.5) if agent.has_service else None
            if first:
                time.sleep(0.3)
                agent.without_service.append(first[0])
            return once(agent)
        finally:
            clean_up()

    return run


@measured
def open_once(agent):
    return open_it(agent)


@measured
def idle_once(agent):
    terminal = Terminal(agent.command(), environment(agent), agents.WORK)
    try:
        terminal.wait_for(agent.ready, 20)
        terminal.settle(4)
        used, before, began = memory(), ticks(), time.perf_counter()
        terminal.settle(3)
        cpu = (ticks() - before) / TICKS / (time.perf_counter() - began) * 100
        return used, cpu
    finally:
        terminal.close()


@measured
def turn_once(agent):
    urllib.request.urlopen(f"{URL}/reset").read()
    # The time of a service that is running already is not in that of the command.
    before, service = os.times(), ticks()
    began = time.perf_counter()
    process = subprocess.Popen(agent.ask(f"STEPS {STEPS} please"), cwd=agents.WORK, env=environment(agent),
                               stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    peak = 0.0
    while process.poll() is None:
        peak = max(peak, memory())
        time.sleep(0.01)
        if time.perf_counter() - began > 120:
            process.kill()
            raise RuntimeError(f"{agent.name} did not finish")
    seconds = time.perf_counter() - began
    after, service = os.times(), ticks() - service
    said = process.stdout.read().decode(errors="replace")
    with urllib.request.urlopen(f"{URL}/stats") as answer:
        requests = [request for request in json.load(answer) if request["tools"]]
    if process.returncode or "done" not in said or len(requests) != STEPS + 1:
        raise RuntimeError(f"{agent.name}: incomplete turn, {process.returncode}, {len(requests)} requests: {said[-300:]}")
    cpu = after.children_user + after.children_system - before.children_user - before.children_system + service / TICKS
    return seconds, cpu, peak, requests[0]["bytes"] / 1000


def spread(values, digits):
    ordered = sorted(values)
    last = len(ordered) - 1
    return {"mid": round(median(ordered), digits), "low": round(ordered[round(last * 0.25)], digits), "high": round(ordered[round(last * 0.75)], digits)}


def version_of(agent):
    said = subprocess.run([agent.program, "--version"], env=environment(agent), capture_output=True, text=True).stdout
    return next(word.lstrip("v") for word in said.split() if word.lstrip("v")[:1].isdigit())


def main():
    out, rounds, *rest = sys.argv[1:]
    rounds = int(rounds)
    split = rest.index("--") if "--" in rest else len(rest)
    entrants = []
    for pair in rest[:split]:
        label, path = pair.split("=", 1)
        copy = f"/tmp/gambit-{label}"
        shutil.copy(path, copy)
        os.chmod(copy, 0o755)
        agent = agents.Gambit(copy)
        agent.label = label
        entrants.append(agent)
    wanted = rest[split + 1:]
    for agent in agents.others():
        if not wanted or agent.name in wanted:
            agent.label = agent.name
            entrants.append(agent)

    os.makedirs(agents.WORK, exist_ok=True)
    model = subprocess.Popen([sys.executable, "-I", os.path.join(HERE, "model.py"), "18500"])
    MINE.add(model.pid)
    time.sleep(0.7)
    found = {}
    try:
        for agent in entrants:
            agent.home = f"/home/node/{agent.label}"
            os.makedirs(agent.home)
            agent.set_up(agent.home, URL)
            found[agent.label] = {"starts": [], "idle": [], "turns": []}
            # What an agent does only once, such as making its folders, is not measured.
            agent.without_service = []
            open_it(agent, 3)
            open_it(agent, 1)
            turn_once(agent)
            agent.without_service.clear()
        for kind, once, times in (("starts", open_once, rounds), ("turns", turn_once, max(3, rounds // 3)), ("idle", idle_once, max(3, rounds // 5))):
            for turn in range(times):
                # Nobody is always first.
                for i in range(len(entrants)):
                    agent = entrants[(i + turn) % len(entrants)]
                    found[agent.label][kind].append(once(agent))
            print(kind, "done, load", os.getloadavg()[0], flush=True)
    finally:
        model.kill()

    result = {}
    for agent in entrants:
        runs = found[agent.label]
        screens, typings = zip(*runs["starts"])
        used, share = zip(*runs["idle"])
        seconds, cpu, peak, request = zip(*runs["turns"])
        result[agent.label] = {
            "agent": agent.name, "title": agent.title, "version": version_of(agent),
            "size_mb": round(agents.size_of(agent.parts) / 1e6, 1),
            "screen_ms": spread(screens, 1), "typing_ms": spread(typings, 1),
            "idle_mb": spread(used, 1), "idle_cpu": spread(share, 1),
            "turn_ms": spread([s * 1000 / STEPS for s in seconds], 2), "turn_cpu_ms": spread([s * 1000 / STEPS for s in cpu], 2),
            **({"cold_ms": spread(agent.without_service, 1)} if agent.has_service else {}),
            "peak_mb": spread(peak, 1), "request_kb": round(median(request), 1),
        }
    with open(out, "w") as file:
        json.dump({"rounds": rounds, "threads": os.cpu_count(), "load": round(os.getloadavg()[0], 1), "results": result}, file)


main()
