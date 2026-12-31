"""The agents that are compared: where they are, and how each is set up to open at its composer.

All get the same: an empty home that has been used once, a trusted folder, a model at a local address, and
no looking for updates. What a program needs to run counts as part of it, such as Node for pi.
"""
import glob
import json
import os

WORK = "/home/node/work"
CODEX = "/opt/codex/lib/node_modules/@openai/codex/node_modules/@openai/codex-linux-x64/vendor/x86_64-unknown-linux-musl"


def put(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as file:
        file.write(content if isinstance(content, str) else json.dumps(content))


class Agent:
    name = ""
    title = ""
    #: Files and folders it needs to run.
    parts = []
    #: What the screen shows when its composer is there.
    ready = r""
    #: It leaves a service running when it is closed, which the next start uses.
    has_service = False
    env = {}

    def command(self):
        """Opens it in the terminal."""
        return [self.program]

    def ask(self, prompt):
        """Answers one prompt without a user interface."""
        raise NotImplementedError

    def set_up(self, home, url):
        pass


class Gambit(Agent):
    name, title = "gambit", "Gambit"
    ready = r"Ask anything|›"

    def __init__(self, program):
        self.program = program
        self.parts = [program]

    def set_up(self, home, url):
        put(f"{home}/.gambit/trusted-folders.json", {"folders": [WORK]})
        self.env = {"GAMBIT_MODEL": "lmstudio:fake", "LMSTUDIO_BASE_URL": f"{url}/v1"}

    def ask(self, prompt):
        return [self.program, "-p", prompt]


class Claude(Agent):
    name, title = "claude", "Claude Code"
    program = "/opt/claude/bin/claude"
    parts = [os.path.realpath(program)]
    ready = r"(?m)^\W*❯|\? for shortcuts"

    def set_up(self, home, url):
        key = "sk-ant-api03-0000000000000000000000000000000000000000"
        put(f"{home}/.claude.json", {
            "hasCompletedOnboarding": True, "theme": "dark", "lastOnboardingVersion": "99.0.0",
            "customApiKeyResponses": {"approved": [key[-20:]], "rejected": []},
            "projects": {WORK: {"hasTrustDialogAccepted": True, "hasCompletedProjectOnboarding": True}},
        })
        self.env = {"ANTHROPIC_API_KEY": key, "ANTHROPIC_BASE_URL": url, "DISABLE_AUTOUPDATER": "1",
                    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"}

    def ask(self, prompt):
        return [self.program, "-p", prompt, "--dangerously-skip-permissions"]


class Codex(Agent):
    name, title = "codex", "Codex"
    program = f"{CODEX}/bin/codex"
    parts = [CODEX]
    ready = r"(?m)^\W*›"

    def set_up(self, home, url):
        put(f"{home}/.codex/config.toml", f"""
model = "gpt-6-sol"
model_provider = "local"
check_for_update_on_startup = false
[model_providers.local]
name = "local"
base_url = "{url}/v1"
wire_api = "responses"
env_key = "LOCAL_KEY"
[projects."{WORK}"]
trust_level = "trusted"
""")
        self.env = {"LOCAL_KEY": "x"}

    def ask(self, prompt):
        # With GPT-6 it writes JavaScript instead of calling a shell, which model.py does not do. The first
        # request is smaller with this model, so nothing is held against it.
        return [self.program, "exec", "-m", "gpt-5.5", "--skip-git-repo-check", "--dangerously-bypass-approvals-and-sandbox", prompt]


class OpenCode(Agent):
    name, title = "opencode", "OpenCode"
    program = "/opt/opencode/bin/opencode"
    parts = [program]
    ready = r"Ask anything"
    has_service = True

    def set_up(self, home, url):
        model = {"name": "fake", "limit": {"context": 200000, "output": 32000}}
        put(f"{home}/.config/opencode/opencode.json", {
            "$schema": "https://opencode.ai/config.json", "autoupdate": False, "model": "local/fake",
            "providers": {"local": {"package": "@opencode/ai/providers/openai-compatible",
                                    "settings": {"baseURL": f"{url}/v1", "apiKey": "x"}, "models": {"fake": model}}},
        })
        self.env = {"OPENCODE_DISABLE_AUTOUPDATE": "1", "OPENCODE_DISABLE_MODELS_FETCH": "1"}

    def ask(self, prompt):
        return [self.program, "run", prompt]


class Pi(Agent):
    name, title = "pi", "pi"
    program = "/opt/pi/bin/pi"
    parts = ["/opt/pi", "/usr/local/bin/node"]
    ready = r"fake"

    def set_up(self, home, url):
        put(f"{home}/.pi/agent/models.json", {"providers": {"local": {
            "baseUrl": f"{url}/v1", "api": "openai-completions", "apiKey": "x",
            "models": [{"id": "fake", "contextWindow": 200000, "maxTokens": 32000}]}}})
        put(f"{home}/.pi/agent/settings.json", {"defaultProvider": "local", "defaultModel": "fake"})
        self.env = {"PI_OFFLINE": "1", "PI_SKIP_VERSION_CHECK": "1"}

    def ask(self, prompt):
        return [self.program, "-p", prompt]


def others():
    return [Claude(), Codex(), OpenCode(), Pi()]


def size_of(parts):
    """Bytes on disk of all files, each counted once however many names it has."""
    seen = {}
    for part in parts:
        for path in [part] + glob.glob(f"{part}/**", recursive=True, include_hidden=True):
            if os.path.isfile(path) and not os.path.islink(path):
                info = os.stat(path)
                seen[(info.st_dev, info.st_ino)] = info.st_size
    return sum(seen.values())
