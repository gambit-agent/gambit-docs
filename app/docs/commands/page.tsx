import type { Metadata } from "next"

import {
  Callout,
  CodeBlock,
  DocHeader,
  H2,
  H3,
  InlineCode,
  LI,
  P,
  UL,
} from "@/components/docs/doc"

export const metadata: Metadata = {
  title: "Commands",
  description:
    "CLI flags, REPL commands, shortcuts, slash commands, and templates.",
}

type Row = {
  command: string
  summary: string
}

const cliRows: Row[] = [
  { command: "gambit", summary: "Launch a new interactive TUI session." },
  { command: "gambit -c", summary: "Continue the most recent conversation." },
  {
    command: "gambit -r [id|query]",
    summary:
      "Resume by conversation id, or open the session picker with an optional query.",
  },
  {
    command: 'gambit -p "prompt"',
    summary: "Run one headless prompt and print the result.",
  },
  {
    command: "gambit install",
    summary: "Run the installer flow for the local CLI.",
  },
  {
    command: "gambit update [latest|VERSION]",
    summary: "Update the installed CLI from GitHub Releases.",
  },
  { command: "gambit --version", summary: "Print the installed version." },
  { command: "gambit --help", summary: "Print CLI help." },
]

const headlessRows: Row[] = [
  {
    command: "--output-format <text|json|stream-json>",
    summary: "Choose headless output format. Defaults to text.",
  },
  { command: "--events", summary: "Shortcut for stream-json events." },
  {
    command: "--verbose",
    summary: "Include intermediate events in headless output.",
  },
  {
    command: "--include-partial-messages",
    summary: "Emit in-progress deltas for stream-json output.",
  },
  {
    command: "--allowed-tools <a,b,c>",
    summary: "Restrict a headless run to specific tool ids.",
  },
  {
    command: "--system-prompt <text>",
    summary: "Replace the default system prompt.",
  },
  {
    command: "--append-system-prompt <text>",
    summary: "Append text to the system prompt. Repeatable.",
  },
  {
    command: "--append-system-prompt-file <path>",
    summary: "Append file contents to the system prompt. Repeatable.",
  },
  {
    command: "--permission-mode <mode>",
    summary: "Use Normal, Plan, Auto-accept, or acceptEdits.",
  },
  {
    command: "--mcp-config <path>",
    summary: "Use an MCP server config JSON for the run.",
  },
]

const replRows: Row[] = [
  { command: "/help", summary: "Show interactive help." },
  { command: "/clear", summary: "Start a fresh conversation." },
  {
    command: "/goal [set|run|clear] <goal>",
    summary: "Manage or run the conversation goal.",
  },
  {
    command: "/workflow [help|clear|stop|edit] <task>",
    summary: "Create, revise, clear, or stop guidance for dynamic workflows.",
  },
  { command: "/model [query]", summary: "Open the model picker." },
  { command: "/resume [query]", summary: "Open saved conversations." },
  {
    command: "/skill <name> [prompt]",
    summary: "Trigger an installed skill for a task.",
  },
  {
    command: "/key <OPENROUTER_API_KEY>",
    summary: "Save the OpenRouter API key to user config.",
  },
  { command: "/reset", summary: "Start a fresh conversation." },
  { command: "/mcp", summary: "Open MCP server management." },
  { command: "/compact", summary: "Compact the current conversation." },
  { command: "/themes", summary: "Open the live-preview color theme picker." },
  { command: "/fork [title]", summary: "Fork the current conversation." },
  { command: "/tree", summary: "Show the conversation tree." },
  { command: "!<command>", summary: "Run a shell command." },
  { command: "# <memory entry>", summary: "Save a memory entry." },
  { command: "@template [args]", summary: "Run a prompt template." },
]

const shortcutRows: Row[] = [
  { command: "Ctrl+M", summary: "Open the model picker." },
  { command: "Ctrl+T", summary: "Cycle and persist the active color theme." },
  { command: "Ctrl+B", summary: "Open or close the background task drawer." },
  { command: "Ctrl+O", summary: "Toggle transcript mode." },
  { command: "Tab", summary: "Toggle thinking display." },
  { command: "Shift+Tab", summary: "Cycle permission mode." },
  { command: "Ctrl+R", summary: "Search prompt history." },
  { command: "Ctrl+S", summary: "Stash the current prompt." },
  { command: "PageUp / PageDown", summary: "Scroll the transcript by page." },
  {
    command: "Ctrl+Home / Ctrl+End",
    summary: "Jump to transcript start or end.",
  },
  { command: "Ctrl+C", summary: "Abort the active run." },
  { command: "Ctrl+D", summary: "Exit the session." },
]

const slashCommandExample = `---
description: Run the project validation suite.
argument-hint: [area]
allowed-tools: executeShell, readFile, searchFiles
---

Run the checks for $ARGUMENTS.

1. Inspect package scripts.
2. Run the narrowest relevant lint, typecheck, and test command.
3. Report failures with exact commands and files.`

function CommandTable({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-hidden border border-border">
      <div className="grid grid-cols-1 gap-px bg-border text-[11px] tracking-wider text-muted-foreground uppercase sm:grid-cols-[minmax(13rem,1fr)_2fr]">
        <div className="bg-background px-3 py-2">command</div>
        <div className="bg-background px-3 py-2">behavior</div>
      </div>
      <div className="grid gap-px bg-border">
        {rows.map((row) => (
          <div
            key={row.command}
            className="grid grid-cols-1 gap-px bg-border sm:grid-cols-[minmax(13rem,1fr)_2fr]"
          >
            <div className="bg-background px-3 py-2.5">
              <code className="text-xs font-medium text-primary">
                {row.command}
              </code>
            </div>
            <div className="bg-background px-3 py-2.5 text-xs text-muted-foreground">
              {row.summary}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CommandsPage() {
  return (
    <>
      <DocHeader
        eyebrow="getting started"
        title="Commands"
        description="Gambit v0.11.5 uses slash commands in the REPL, plus shell, memory, and template prefixes. Colon commands are not part of the current command router."
      />

      <H2 id="cli">CLI</H2>
      <CommandTable rows={cliRows} />

      <H3 id="headless">Headless mode</H3>
      <P>
        Headless mode starts when you pass <InlineCode>-p</InlineCode>,{" "}
        <InlineCode>--prompt</InlineCode>, or <InlineCode>--print</InlineCode>.
      </P>
      <CommandTable rows={headlessRows} />

      <H2 id="repl">Interactive REPL</H2>
      <CommandTable rows={replRows} />
      <Callout variant="warn" title="syntax">
        Current Gambit commands are slash commands. Older colon forms such as{" "}
        <InlineCode>:model</InlineCode> or <InlineCode>:resume</InlineCode> are
        stale and should not be documented as current behavior.
      </Callout>

      <H2 id="custom-slash-commands">Custom slash commands</H2>
      <P>
        Project commands live in <InlineCode>./.gambit/commands/</InlineCode>.
        User commands live in <InlineCode>~/.gambit/commands/</InlineCode>.
        Markdown filenames become command names, and nested folders become
        namespaces such as <InlineCode>/deploy/prod</InlineCode>.
      </P>
      <CodeBlock
        filename=".gambit/commands/check.md"
        code={slashCommandExample}
      />
      <UL>
        <LI>
          <InlineCode>description</InlineCode> describes the command in help and
          tool context.
        </LI>
        <LI>
          <InlineCode>argument-hint</InlineCode> shows expected arguments.
        </LI>
        <LI>
          <InlineCode>allowed-tools</InlineCode> restricts tools for that
          command.
        </LI>
        <LI>
          <InlineCode>model</InlineCode> selects a model for the command.
        </LI>
        <LI>
          <InlineCode>disable-model-invocation</InlineCode> makes the command
          user-only.
        </LI>
      </UL>

      <H2 id="shortcuts">Shortcuts</H2>
      <CommandTable rows={shortcutRows} />
    </>
  )
}
