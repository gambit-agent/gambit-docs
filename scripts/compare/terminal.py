"""A terminal for programs to run in: it draws what they write, and answers what they ask."""
import fcntl
import os
import pty
import re
import select
import signal
import struct
import termios
import time

import pyte

ROWS, COLUMNS = 40, 140

# Programs ask the terminal what it can do, and some wait for the answer. These are those of xterm.
ANSWERS = [
    (re.compile(rb"\x1b\[(?:0)?c"), b"\x1b[?62;22c"),
    (re.compile(rb"\x1b\[>(?:0)?c"), b"\x1b[>41;390;0c"),
    (re.compile(rb"\x1b\[5n"), b"\x1b[0n"),
    (re.compile(rb"\x1b\[\?u"), b"\x1b[?0u"),
    (re.compile(rb"\x1b\[>(?:0)?q"), b"\x1bP>|XTerm(390)\x1b\\"),
    (re.compile(rb"\x1b\]10;\?(?:\x07|\x1b\\)"), b"\x1b]10;rgb:e6e6/e6e6/e6e6\x1b\\"),
    (re.compile(rb"\x1b\]11;\?(?:\x07|\x1b\\)"), b"\x1b]11;rgb:1010/1010/1010\x1b\\"),
    (re.compile(rb"\x1b\[14t"), b"\x1b[4;800;1120t"),
    (re.compile(rb"\x1b\[16t"), b"\x1b[6;20;8t"),
    (re.compile(rb"\x1b\[18t"), b"\x1b[8;40;140t"),
]
CURSOR = re.compile(rb"\x1b\[6n")
MODE = re.compile(rb"\x1b\[\?(\d+)\$p")
# Sequences with letters for private use, which pyte would print or trip over.
UNKNOWN = re.compile(rb"\x1b\[[<>=?][0-9;:]*[a-zA-Z]|\x1b\[[0-9;:?]*\$[a-z]|\x1b[P_^X].*?\x1b\\|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-9;]*:[0-9;:]*m", re.S)
KEPT = re.compile(rb"\x1b\[\?[0-9;]*[hl]")


class Terminal:
    def __init__(self, command, env, folder):
        self.screen = pyte.Screen(COLUMNS, ROWS)
        self.stream = pyte.ByteStream(self.screen)
        # What came and when, and is not drawn yet. Drawing takes longer than reading, and must not be measured.
        self.waiting = []
        self.shown_at = 0.0
        self.began = time.perf_counter()
        self.pid, self.file = pty.fork()
        if self.pid == 0:
            os.chdir(folder)
            fcntl.ioctl(0, termios.TIOCSWINSZ, struct.pack("HHHH", ROWS, COLUMNS, 1120, 800))
            os.execve(command[0], command, env)

    def read(self, seconds):
        """Takes in what comes within so many seconds, or draws something when nothing is there. False when
        there was nothing to do either."""
        if not select.select([self.file], [], [], 0 if self.waiting else seconds)[0]:
            if self.waiting:
                self.draw()
                return True
            return False
        try:
            data = os.read(self.file, 1 << 16)
        except OSError:
            data = b""
        if not data:
            self.draw_all()
            raise EOFError("the program ended:\n" + self.text())
        self.waiting.append((time.perf_counter() - self.began, data))
        for pattern, answer in ANSWERS:
            for _ in pattern.findall(data):
                self.write(answer)
        for mode in MODE.findall(data):
            self.write(b"\x1b[?" + mode + b";0$y")
        for _ in CURSOR.findall(data):
            self.draw_all()
            self.write(b"\x1b[%d;%dR" % (self.screen.cursor.y + 1, self.screen.cursor.x + 1))
        return True

    def draw(self):
        self.shown_at, data = self.waiting.pop(0)
        self.stream.feed(UNKNOWN.sub(lambda m: m[0] if KEPT.fullmatch(m[0]) else b"", data))

    def draw_all(self):
        while self.waiting:
            self.draw()

    def write(self, data):
        os.write(self.file, data)

    def text(self):
        return "\n".join(line.rstrip() for line in self.screen.display)

    def wait_for(self, pattern, seconds):
        """Seconds from the start of the program until the screen showed this, or None."""
        end, seen = time.perf_counter() + seconds, -1.0
        while time.perf_counter() < end:
            self.read(0.02)
            if self.shown_at != seen:
                seen = self.shown_at
                if re.search(pattern, self.text()):
                    return seen
        return None

    def settle(self, seconds):
        end = time.perf_counter() + seconds
        while time.perf_counter() < end:
            self.read(0.05)

    def close(self):
        """Asks the program to end before it is killed. Some start more slowly after they were killed."""
        for kind in (signal.SIGTERM, signal.SIGHUP):
            os.kill(self.pid, kind)
            end = time.perf_counter() + 1.5
            while time.perf_counter() < end:
                try:
                    self.read(0.05)
                except EOFError:
                    end = 0
            if end == 0:
                break
        os.kill(self.pid, signal.SIGKILL)
        os.waitpid(self.pid, 0)
        os.close(self.file)
