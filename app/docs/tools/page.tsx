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
import { coreToolCount, runAgentsLimit } from "@/lib/gambit"

export const metadata: Metadata = {
  title: "Tools",
  description:
    "The built-in tool belt Gambit uses to read, edit, run, and verify.",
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
    summary:
      "Search with ripgrep — text/regex, optional path and glob. Read-only.",
  },
  {
    name: "writeFile",
    summary: "Create or overwrite a file, creating parent dirs as needed.",
  },
  {
    name: "patchFile",
    summary:
      "Apply a git-style unified diff; supports multi-file create/delete/rename.",
  },
  {
    name: "executeShell",
    summary:
      "Run a bash command for inspection, tests, builds — optionally in the background.",
  },
  {
    name: "slashCommand",
    summary:
      "Execute a project or user slash-command file by name with arguments.",
  },
  {
    name: "readTaskOutput",
    summary: "Read persisted stdout or agent output for a runtime task.",
  },
  {
    name: "listTasks",
    summary: "List shell and agent runtime tasks with status summaries.",
  },
  {
    name: "getTaskStatus",
    summary: "Read status metadata for a single runtime task.",
  },
  {
    name: "waitForTasks",
    summary:
      "Wait for background shell or agent tasks to finish without polling.",
  },
  {
    name: "cancelTask",
    summary:
      "Cancel a pending or running runtime task after permission approval.",
  },
  {
    name: "spawnAgent",
    summary: "Spawn one delegated agent for substantial independent work.",
  },
  {
    name: "runAgents",
    summary: `Run up to ${runAgentsLimit} delegated agents concurrently and wait for every result.`,
  },
  {
    name: "workflow",
    summary: "Run a deterministic JS orchestrator that drives many subagents.",
  },
  {
    name: "writeMemory",
    summary: "Write durable, typed memory to .gambit/memory for future turns.",
  },
  {
    name: "enterPlanMode / exitPlanMode",
    summary:
      "Switch into read-only planning and return after an approved plan.",
  },
  {
    name: "askUserQuestion",
    summary:
      "Ask the user 1-4 multiple-choice questions when a decision is required.",
  },
  {
    name: "list-mcp-servers",
    summary: "List configured MCP servers, including disabled ones.",
  },
  {
    name: "add-mcp-server",
    summary: "Persist a stdio or streamable-http MCP server configuration.",
  },
  {
    name: "remove-mcp-server",
    summary: "Remove a persisted MCP server configuration.",
  },
  {
    name: "toggle-mcp-server",
    summary: "Enable or disable a configured MCP server without deleting it.",
  },
  {
    name: "list-mcp-tools",
    summary:
      "List raw tools, namespaced IDs, descriptions, and schemas for an MCP server.",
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
    summary: "Optional: appears when project or user skills are installed.",
  },
]

export default function ToolsPage() {
  return (
    <>
      <DocHeader
        eyebrow="core"
        title="Tools"
        description={`The ${coreToolCount} baseline built-in tools Gambit uses to read, edit, run, delegate, manage tasks, and call MCP servers.`}
      />

      <P>
        Gambit never operates on guesswork alone. It reaches for the right tool,
        reads the result, and chains calls together the way you would.
      </P>

      <H2 id="reference">Tool reference</H2>
      <div className="overflow-hidden border border-border">
        <div className="grid grid-cols-1 gap-px bg-border text-[11px] tracking-wider text-muted-foreground uppercase sm:grid-cols-[minmax(11rem,1fr)_2fr]">
          <div className="bg-background px-3 py-2">tool</div>
          <div className="bg-background px-3 py-2">what it does</div>
        </div>
        <div className="grid gap-px bg-border">
          {tools.map((t) => (
            <div
              key={t.name}
              className="grid grid-cols-1 gap-px bg-border sm:grid-cols-[minmax(11rem,1fr)_2fr]"
            >
              <div className="bg-background px-3 py-2.5">
                <code className="text-xs font-medium text-primary">
                  {t.name}
                </code>
              </div>
              <div className="bg-background px-3 py-2.5 text-xs text-muted-foreground">
                {t.summary}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Callout variant="info" title="dynamic tools">
        Direct MCP tools can also appear as{" "}
        <InlineCode>mcp__server__tool</InlineCode> when discovery is enabled.
        The <InlineCode>activateSkill</InlineCode> tool appears only when Gambit
        finds installed project or user skills.
      </Callout>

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
