"""Measures two release programs of Gambit against each other on Linux, for the charts of the start page.

    python3 measure.py NEW OLD OUT.json [start] [starts] [waiting] [instant] [swarm]

NEW and OLD are the programs, such as gambit-linux-x64 of 0.27.0 and 0.25.0. Each run has a home folder of
its own and talks to model.py instead of a provider. Without names of parts, all are measured:

start    the first screen, `--version`, memory and size of the program
starts   how often the program can be opened within a second
waiting  1,000 agents, and 3,000, when the model takes half a second to answer
instant  1,000 agents when the model answers at once, so that only the work of Gambit is left
swarm    a swarm for 50,000 tasks, each done in a fifth of a second. OLD had none. Takes a few minutes

Whatever else the computer does disturbs the times. So the two programs take turns, every run is repeated,
and the middle one counts. Look at the load while it runs, and measure again if something big was going on.
"""
import fcntl
import json
import os
import pty
import re
import select
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import termios
import time
import urllib.request
from statistics import median

HERE = os.path.dirname(os.path.abspath(__file__))
POINTS = 120
# Straight after another start a program is there in half the time, but nobody starts Gambit like that.
REST = 0.05


class Program:
    """A copy of a program with an empty home, on a disk that is not slowed down by Windows."""

    def __init__(self, path):
        self.folder = tempfile.mkdtemp(prefix="gambit-measure-")
        self.path = os.path.join(self.folder, "gambit")
        self.work = os.path.join(self.folder, "work")
        shutil.copy(path, self.path)
        os.chmod(self.path, 0o755)
        os.mkdir(self.work)
        # Hundreds of starts are no reason to ask GitHub as often whether there is a newer release.
        os.mkdir(os.path.join(self.folder, "data"))
        with open(os.path.join(self.folder, "data", "config.json"), "w") as config:
            json.dump({"updateCheck": False}, config)
        self.env = {
            "PATH": os.environ["PATH"],
            "HOME": self.folder,
            "GAMBIT_DATA_HOME": os.path.join(self.folder, "data"),
            "GAMBIT_MODEL": "lmstudio:fake",
            "TERM": "xterm-256color",
            "COLORTERM": "truecolor",
        }

    def __enter__(self):
        return self

    def __exit__(self, *_):
        shutil.rmtree(self.folder, ignore_errors=True)


def start_once(program):
    """Seconds from the start of the program to its first screen in a terminal, and its memory in MB by then."""
    began = time.perf_counter()
    pid, terminal = pty.fork()
    if pid == 0:
        os.chdir(program.work)
        os.execve(program.path, ["gambit"], {**program.env, "LMSTUDIO_BASE_URL": "http://127.0.0.1:9"})
    fcntl.ioctl(terminal, termios.TIOCSWINSZ, struct.pack("HHHH", 40, 140, 0, 0))
    written, seconds = b"", None
    while seconds is None and time.perf_counter() - began < 5:
        if select.select([terminal], [], [], 0.05)[0]:
            written += os.read(terminal, 65536)
            text = re.sub(rb"\x1b\[[0-9;?:]*[ -/]*[@-~]", b"", written)
            if b"GAMBIT" in text or b"trust" in text.lower():
                seconds = time.perf_counter() - began
    # The most it had since it is this program. What wait4 says begins with the memory of Python, which forked it.
    with open(f"/proc/{pid}/status") as status:
        most = next(int(line.split()[1]) for line in status if line.startswith("VmHWM"))
    os.kill(pid, 9)
    os.waitpid(pid, 0)
    os.close(terminal)
    if seconds is None:
        raise RuntimeError("the program showed no screen")
    return seconds, most / 1024


def version_once(program):
    """Seconds that `gambit --version` takes."""
    began = time.perf_counter()
    subprocess.run([program.path, "--version"], cwd=program.work, env=program.env, stdout=subprocess.DEVNULL, check=True)
    return time.perf_counter() - began


def take_turns(paths, once, rounds):
    """What `once` returns for each program, round after round, after a few starts that do not count."""
    with Program(paths["new"]) as new, Program(paths["old"]) as old:
        for _ in range(3):
            start_once(new)
            start_once(old)
        found = {"new": [], "old": []}
        for _ in range(rounds):
            for name, program in (("new", new), ("old", old)):
                time.sleep(REST)
                found[name].append(once(program))
    return found


def first_start(paths):
    screens = take_turns(paths, start_once, 41)
    versions = take_turns(paths, version_once, 41)
    return {
        name: {
            "screen_ms": round(median(seconds for seconds, _ in screens[name]) * 1000, 2),
            "version_ms": round(median(versions[name]) * 1000, 2),
            "memory_mb": round(median(mb for _, mb in screens[name]), 1),
            "size_mb": round(os.path.getsize(path) / 1024**2, 1),
        }
        for name, path in paths.items()
    }


def starts_in_a_second(paths):
    """One start after the other for a second. The middle one of five tries, as [milliseconds, starts]."""

    def one_second(program):
        began, ends = time.perf_counter(), []
        while time.perf_counter() - began < 1:
            start_once(program)
            ends.append((time.perf_counter() - began) * 1000)
        return [end for end in ends if end <= 1000]

    tries = take_turns(paths, one_second, 5)
    curves = {}
    for name, found in tries.items():
        ends = sorted(found, key=len)[2]
        curves[name] = [[ms, sum(end <= ms for end in ends)] for ms in range(0, 1001, 10)]
    return curves


def memory_of(pid):
    """Memory in MB of a process and of all it started."""
    total = 0
    try:
        with open(f"/proc/{pid}/status") as status:
            total += next((int(line.split()[1]) for line in status if line.startswith("VmRSS")), 0) / 1024
        for thread in os.listdir(f"/proc/{pid}/task"):
            with open(f"/proc/{pid}/task/{thread}/children") as children:
                total += sum(memory_of(child) for child in children.read().split())
    except OSError:
        pass
    return total


def run_prompt(path, prompt, port, answer_seconds):
    """Runs a prompt until it ends. Answers with how it ended, samples of seconds and memory in MB, when
    each answer was sent, and what else the model has counted."""
    model = subprocess.Popen([sys.executable, "-I", os.path.join(HERE, "model.py"), str(port), str(answer_seconds)])
    try:
        time.sleep(0.6)
        with Program(path) as program:
            env = {**program.env, "LMSTUDIO_BASE_URL": f"http://127.0.0.1:{port}/v1"}
            command = [program.path, "-p", prompt, "--trust"]
            began = time.time()
            process = subprocess.Popen(command, cwd=program.work, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
            # It can end right after its last answer, long before the next look at its memory.
            ended = []
            waiter = threading.Thread(target=lambda: ended.append((process.wait(), time.time())))
            waiter.start()
            memory = []
            while not ended:
                memory.append((time.time() - began, memory_of(process.pid)))
                time.sleep(0.02)
            waiter.join()
            # Of a program that was ending, or had, nothing was left to see.
            most = next((mb for _, mb in reversed(memory) if mb > 0), 0)
            memory.append((ended[0][1] - began, most))
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/stats") as answer:
            stats = json.load(answer)
    finally:
        model.kill()
        model.wait()
    memory = [sample for sample in memory if sample[1] > 0]
    return process.returncode, memory, [at - began for at in stats["answered"]], stats


def run_agents(path, workflows, at_once, port, answer_seconds=0.5):
    """Points of [seconds, agents finished, memory in MB] while workflows of 1,000 agents run."""
    code, memory, answered, stats = run_prompt(path, f"RUN {workflows} {at_once}", port, answer_seconds)
    # Agents that are answered at once are hardly ever all at work in the same moment.
    too_few = answer_seconds > 0 and stats["most_working"] != workflows * at_once
    if code or len(answered) != workflows * 1000 or too_few:
        raise RuntimeError(f"incomplete run: {code}, {len(answered)}, {stats['most_working']}")
    end = memory[-1][0]
    points = []
    for i in range(POINTS + 1):
        at, before = end * i / POINTS, end * (i - 1) / POINTS
        # The most since the last point, so that no peak gets lost.
        most = max((mb for t, mb in memory if before < t <= at), default=0)
        points.append([round(at, 3), sum(t <= at for t in answered), round(most, 1)])
    return {"at_once": workflows * at_once, "points": points}


def swarm(path, tasks=50_000):
    code, memory, answered, stats = run_prompt(path, f"SWARM {tasks}", 18402, 0.2)
    # One more task sums up.
    if code or len(answered) != tasks + 1:
        raise RuntimeError(f"incomplete swarm: {code}, {len(answered)}")
    return {
        "tasks": tasks,
        "agents": stats["swarm_agents"],
        "at_once": stats["most_working"],
        "seconds": round(max(answered), 1),
        "peak_mb": round(max(mb for _, mb in memory)),
    }


def finished_at(run):
    points = run["points"]
    return next(at for at, agents, _ in points if agents == points[-1][1])


def instant(paths):
    """The middle one of nine runs of the new program and three of the old one."""
    runs = {"new": [], "old": []}
    for _ in range(3):
        runs["old"].append(run_agents(paths["old"], 1, 16, 18403, 0))
        runs["new"] += [run_agents(paths["new"], 1, 64, 18403, 0) for _ in range(3)]
    for name, found in runs.items():
        print("instant", name, "all runs", sorted(finished_at(run) for run in found))
    return {name: sorted(found, key=finished_at)[len(found) // 2] for name, found in runs.items()}


def main():
    new, old, out, *parts = sys.argv[1:]
    paths = {"new": new, "old": old}
    parts = parts or ["start", "starts", "waiting", "instant", "swarm"]
    result = {}
    if os.path.exists(out):
        with open(out) as file:
            result = json.load(file)
    with open("/proc/cpuinfo") as info:
        cpu = next((line.split(":")[1].strip() for line in info if line.startswith("model name")), "")
    result["machine"] = {"cpu": cpu, "threads": len(os.sched_getaffinity(0)), "system": "Linux x64"}
    if "start" in parts:
        result["start"] = first_start(paths)
        print("start", result["start"])
    if "starts" in parts:
        result["starts"] = starts_in_a_second(paths)
        print("starts", {name: curve[-1][1] for name, curve in result["starts"].items()})
    if "waiting" in parts:
        result["new"] = run_agents(new, 1, 64, 18401)
        result["session"] = run_agents(new, 3, 64, 18401)
        result["old"] = run_agents(old, 1, 16, 18401)
        for name in ("new", "session", "old"):
            peak = max(mb for _, _, mb in result[name]["points"])
            print("waiting", name, "done after", finished_at(result[name]), "s, peak", peak, "MB")
    if "instant" in parts:
        result["instant"] = instant(paths)
    if "swarm" in parts:
        result["swarm"] = swarm(new)
        print("swarm", result["swarm"])
    with open(out, "w") as file:
        json.dump(result, file, separators=(",", ":"))


main()
