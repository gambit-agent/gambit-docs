"""Measures two release programs of Gambit against each other on Linux, for the charts of the start page.

    python3 measure.py NEW OLD OUT.json

NEW and OLD are the programs, such as gambit-linux-x64 of 0.27.0 and 0.25.0. Each run has a home folder of
its own and talks to model.py instead of a provider. Takes about a minute.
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
import termios
import threading
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
POINTS = 120


class Program:
    """A copy of a program with an empty home, on a disk that is not slowed down by Windows."""

    def __init__(self, path):
        self.folder = tempfile.mkdtemp(prefix="gambit-measure-")
        self.path = os.path.join(self.folder, "gambit")
        self.work = os.path.join(self.folder, "work")
        shutil.copy(path, self.path)
        os.chmod(self.path, 0o755)
        os.mkdir(self.work)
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
    """Seconds from the start of the program to its first screen in a terminal."""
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
    os.kill(pid, 9)
    os.waitpid(pid, 0)
    os.close(terminal)
    if seconds is None:
        raise RuntimeError("the program showed no screen")
    return seconds


def starts_in_a_second(path):
    """One start after the other for a second. The middle one of five tries, as [milliseconds, starts]."""
    tries = []
    with Program(path) as program:
        for _ in range(3):
            start_once(program)
        for _ in range(5):
            began, ends = time.perf_counter(), []
            while time.perf_counter() - began < 1:
                start_once(program)
                ends.append((time.perf_counter() - began) * 1000)
            tries.append([end for end in ends if end <= 1000])
    ends = sorted(tries, key=len)[2]
    return [[ms, sum(end <= ms for end in ends)] for ms in range(0, 1001, 10)]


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


def run_agents(path, workflows, at_once, port):
    """Points of [seconds, agents finished, memory in MB] while workflows of 1,000 agents run."""
    model = subprocess.Popen([sys.executable, "-I", os.path.join(HERE, "model.py"), str(port)])
    try:
        time.sleep(0.6)
        with Program(path) as program:
            env = {**program.env, "LMSTUDIO_BASE_URL": f"http://127.0.0.1:{port}/v1"}
            command = [program.path, "-p", f"RUN {workflows} {at_once}", "--trust"]
            began = time.time()
            process = subprocess.Popen(command, cwd=program.work, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
            memory = []
            while process.poll() is None:
                memory.append((time.time() - began, memory_of(process.pid)))
                time.sleep(0.02)
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/stats") as answer:
            stats = json.load(answer)
    finally:
        model.kill()
        model.wait()
    answered = [at - began for at in stats["answered"]]
    if process.returncode or len(answered) != workflows * 1000 or stats["most_working"] != workflows * at_once:
        raise RuntimeError(f"incomplete run: {process.returncode}, {len(answered)}, {stats['most_working']}")
    memory = [sample for sample in memory if sample[1] > 0]
    end = memory[-1][0]
    points = []
    for i in range(POINTS + 1):
        at, before = end * i / POINTS, end * (i - 1) / POINTS
        # The most since the last point, so that no peak gets lost.
        most = max((mb for t, mb in memory if before < t <= at), default=0)
        points.append([round(at, 2), sum(t <= at for t in answered), round(most, 1)])
    return {"at_once": workflows * at_once, "points": points}


def main():
    new, old, out = sys.argv[1:]
    result = {"starts": {"new": starts_in_a_second(new), "old": starts_in_a_second(old)}}
    # 0.25 mostly waits for half a minute, so the others run beside it on a computer with cores to spare.
    beside = threading.Thread(target=lambda: result.update(old=run_agents(old, 1, 16, 18402)))
    beside.start()
    result["new"] = run_agents(new, 1, 64, 18401)
    result["session"] = run_agents(new, 3, 64, 18401)
    beside.join()
    with open(out, "w") as file:
        json.dump(result, file, separators=(",", ":"))
    for name in ("new", "old", "session"):
        points = result[name]["points"]
        print(name, points[-1], "peak", max(p[2] for p in points), "MB")
    print("starts", result["starts"]["new"][-1][1], "against", result["starts"]["old"][-1][1])


main()
