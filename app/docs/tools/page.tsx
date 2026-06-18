import type { Metadata } from "next"

import {
  Callout,
  DocHeader,
  H2,
  H3,
  InlineCode,
  LI,
  P,
  UL,
} from "@/components/docs/doc"

export const metadata: Metadata = {
  title: "Tools",
  description: "The built-in tool belt Gambit uses to read, edit, run, and verify.",
}

type Tool = {
  name: string
  summary: string
}

const tools: Tool[] = [
  {
    name: "readFile",
    summary: "Read a workspace-relative UTF-8 file. Large files are truncated.",
  },
  {
    name: "searchFiles",
    summary: "Search with ripgrep — text/regex, optional path and glob. Read-only.",
  },
  {
    name: "writeFile",
    summary: "Create or overwrite a file, creating parent dirs as needed.",
  },
  {
    name: "patchFile",
    summary: "Apply a git-style unified diff; supports multi-file create/delete/rename.",
  },
  {
    name: "executeShell",
    summary: "Run a bash command for inspection, tests, builds — optionally in the background.",
  },
  {
    name: "spawnAgent",
    summary: "Spawn one delegated agent for substantial independent work.",
  },
  {
    name: "runAgents",
    summary: "Run multiple delegated agents concurrently and wait for all results.",
  },
  {
    name: "workflow",
    summary: "Run a deterministic JS orchestrator that drives many subagents.",
  },
  {
    name: "list-mcp-servers",
    summary: "List configured MCP servers, including disabled ones.",
  },
  {
    name: "list-mcp-tools",
    summary: "List raw tools, namespaced IDs, descriptions, and schemas for an MCP server.",
  },
  {
    name: "call-mcp-tool",
    summary: "Call a tool on a configured MCP server with matching arguments.",
  },
  {
    name: "list-mcp-resources / read-mcp-resource",
    summary: "Discover and read resources exposed by an MCP server.",
  },
  {
    name: "activateSkill",
    summary: "Activate an installed Agent Skill matching a task.",
  },
  {
    name: "writeMemory",
    summary: "Write durable, typed memory to .gambit/memory for future turns.",
  },
]

export default function ToolsPage() {
  return (
    <>
      <DocHeader
        eyebrow="core"
        title="Tools"
        description="The built-in tool belt Gambit uses to do real work. Every action is one of these — observable, and verified before it reports done."
      />

      <P>
        Gambit never operates on guesswork alone. It reaches for the right tool,
        reads the result, and chains calls together the way you would.
      </P>

      <H2 id="reference">Tool reference</H2>
      <div className="overflow-hidden border border-border">
        <div className="grid grid-cols-[1fr_2fr] gap-px bg-border text-[11px] uppercase tracking-wider text-muted-foreground">
          <div className="bg-background px-3 py-2">tool</div>
          <div className="bg-background px-3 py-2">what it does</div>
        </div>
        <div className="grid gap-px bg-border">
          {tools.map((t) => (
            <div
              key={t.name}
              className="grid grid-cols-[1fr_2fr] gap-px bg-border"
            >
              <div className="bg-background px-3 py-2.5">
                <code className="text-xs font-medium text-primary">{t.name}</code>
              </div>
              <div className="bg-background px-3 py-2.5 text-xs text-muted-foreground">
                {t.summary}
              </div>
            </div>
          ))}
        </div>
      </div>

      <H2 id="reading">Reading & searching</H2>
      <P>
        <InlineCode>searchFiles</InlineCode> is the cheapest way to locate
        context — it&apos;s read-only and faster than broad reads. Use{" "}
        <InlineCode>readFile</InlineCode> once you know where to look.
      </P>
      <Callout variant="tip" title="search first">
        When locating context, search before you read. Gambit does this
        automatically to avoid pulling in large files unnecessarily.
      </Callout>

      <H2 id="editing">Editing</H2>
      <P>
        Prefer <InlineCode>patchFile</InlineCode> for small, targeted edits and{" "}
        <InlineCode>writeFile</InlineCode> for complete new files. Patches are
        surgical — they touch only what&apos;s needed and never silently rewrite
        unrelated code.
      </P>

      <H2 id="running">Running & verifying</H2>
      <P>
        <InlineCode>executeShell</InlineCode> runs your real tools — tests,
        typechecks, builds. Long-running commands can run in the background and
        be inspected later. Verification is what makes &quot;done&quot;
        trustworthy.
      </P>

      <H3 id="delegation">Delegation & orchestration</H3>
      <UL>
        <LI>
          <InlineCode>spawnAgent</InlineCode> — one agent for a substantial
          independent chunk of work.
        </LI>
        <LI>
          <InlineCode>runAgents</InlineCode> — several agents concurrently when
          you need every result before continuing.
        </LI>
        <LI>
          <InlineCode>workflow</InlineCode> — a deterministic JS harness for
          fan-out/fan-in, pipelines, tournaments, and structured outputs.
        </LI>
      </UL>
      <P>
        See the <InlineCode>Subagents</InlineCode> and{" "}
        <InlineCode>Workflows</InlineCode> guides for patterns.
      </P>
    </>
  )
}
