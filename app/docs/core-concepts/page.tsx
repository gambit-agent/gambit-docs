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
  title: "Core Concepts",
  description:
    "Tools, permissions, memory, tasks, and plan mode — the building blocks of Gambit.",
}

export default function CoreConceptsPage() {
  return (
    <>
      <DocHeader
        eyebrow="core"
        title="Core Concepts"
        description="Five ideas explain almost everything Gambit does: tools, permissions, memory, tasks, and plan mode."
      />

      <H2 id="tools">Tools</H2>
      <P>
        Tools are Gambit&apos;s hands. Instead of producing text you have to
        copy-paste, it acts on the world directly — reading files, running
        searches, applying patches, executing shell commands, and delegating to
        other agents. Every action you see is a tool call, fully observable.
      </P>
      <P>
        Gambit prefers tools over guesses: it reads and searches for facts
        before editing, and verifies with your shell before reporting done.
      </P>

      <H2 id="permissions">Permissions</H2>
      <P>
        Gambit routes file writes, shell commands, task cancellation, and plan
        approval through its permission engine. The active mode controls when a
        confirmation is required.
      </P>
      <UL>
        <LI>
          <strong>Reads are cheap.</strong> Searching and reading rarely need
          confirmation.
        </LI>
        <LI>
          <strong>Writes are intentional.</strong> Edits and shell commands are
          shown clearly so you stay in control.
        </LI>
        <LI>
          <strong>Permission modes.</strong> Interactive and headless runs can
          use <InlineCode>Normal</InlineCode>, <InlineCode>Plan</InlineCode>,{" "}
          <InlineCode>Auto-accept</InlineCode>, or{" "}
          <InlineCode>acceptEdits</InlineCode>.
        </LI>
      </UL>

      <H2 id="memory">Memory</H2>
      <P>
        Gambit remembers. It writes durable, typed memory to{" "}
        <InlineCode>.gambit/memory/</InlineCode> so context that will matter in
        future turns — user preferences, project facts, feedback — survives
        across sessions.
      </P>
      <Callout variant="info" title="policy">
        Memory is curated, not dumped. Gambit saves only non-derivable context
        that will matter later. See the <InlineCode>Memory</InlineCode> guide
        for the types and policy.
      </Callout>

      <H2 id="tasks">Tasks</H2>
      <P>
        Long-running work — background shells, spawned subagents, workflows — is
        tracked as a task. Each task has a status and readable output, so you
        can check on or cancel work in flight instead of waiting blindly.
      </P>

      <H2 id="plan-mode">Plan mode</H2>
      <P>
        For broad or risky work, Gambit can enter Plan mode. It explores
        read-only, writes a concrete plan to a plan file, and waits for your
        approval before changing anything. This is the right tool for multi-file
        refactors, architectural decisions, and any task with several valid
        approaches.
      </P>
      <H3 id="when-to-plan">When to plan</H3>
      <UL>
        <LI>The task has multiple valid approaches</LI>
        <LI>It requires architectural decisions</LI>
        <LI>It touches many files at once</LI>
      </UL>
      <P>
        Once you approve a plan, Gambit executes it as a series of verified tool
        calls — and stays in control of each step.
      </P>
    </>
  )
}
