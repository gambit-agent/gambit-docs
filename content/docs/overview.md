# First steps

## Start

```bash
cd your-project
gambit
```

1. `/connect` adds a provider. Keys in variables such as `OPENROUTER_API_KEY` work, too.
2. `/model` picks a model.
3. Say what you want done. `@` mentions a file or an agent, `!` runs a command yourself, and `/` lists all commands.

| Try | To |
|---|---|
| `Shift+Tab` | Change how much Gambit may do without asking. Plan mode only looks around and hands you a plan |
| `Esc`, `Esc Esc` | Stop; undo the last message with its file changes |
| `/review` | Have your changes checked before you commit |
| `/goal make all tests pass` | Keep working until it is done |
| `/swarm`, `/team`, `/workflow` | Have several agents work |
| `/loop 10m check the build` | Repeat something |
| `/side what does this function do?` | Ask beside the conversation, while Gambit works on |
| `/recap`, `/export` | See where things stand; write the conversation to a file |
| `Ctrl+G`, `Ctrl+B` | See what changed, and what is running |
| `gambit -c`, `gambit -r` | Go on with the last conversation, or pick one |

Without the terminal UI:

```bash
gambit -p "Find out why the build fails and fix it" --max-cost 0.50
gambit -p "Write a commit message for what is staged" --permission-mode Plan
```

## What Gambit may do

**In a folder you trust, Gambit starts in Auto mode: it edits files and runs commands without asking.** It asks whether you trust a folder when you first open it. If you say no, it starts in Normal mode and asks first. `gambit -p` also runs in Auto unless you pass `--permission-mode`.

Rules allow, ask about or forbid single commands, files, sites and tools in every mode, such as `/permissions deny Bash(git push:*) everywhere`. They are guard rails: a script can still do what a rule forbids typing. More in [Permissions](docs/permissions.md).

Keys that Gambit knows, such as those in your `.env` files, are [hidden from the model](docs/permissions.md#hidden-keys).

Two more things are off until you turn them on:

- [Auto-review](docs/permissions.md#auto-review) is for the modes that ask. A model looks at each call first, so that only the doubtful ones reach you: `/auto-review on`.
- [The sandbox](docs/sandbox.md) lets commands write only in your project and in temporary folders, and keeps them off the network: `"sandbox": true` in `~/.gambit/config.json`. It is for Linux and WSL, hardly tested on macOS, and there is none for Windows.

For code you do not trust, use a container or a separate account.

## Good to know

- Version 0.27 is a rewrite of the TypeScript version, 0.25. `gambit update` brings you from there to here. Conversations, settings, rules and memories in `~/.gambit` go on working. Plugins and workflow scripts in JavaScript do not: both are Lua now. The [changelog](CHANGELOG.md) lists everything.
- Blood is a young language, and nobody has audited its encryption code, which protects your API keys on their way to the provider.
- New and little tried: the sandbox on macOS, Ollama, Amazon Bedrock and [custom providers](docs/configuration.md#custom-provider), and [sharp images](docs/guide.md#images). Tell us [how they work for you](https://github.com/gambit-agent/gambit/issues).
