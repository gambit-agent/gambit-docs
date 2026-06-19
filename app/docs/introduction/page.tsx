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
  title: "Introduction",
  description: "What Gambit is, the ideas behind it, and when to reach for it.",
}

export default function IntroductionPage() {
  return (
    <>
      <DocHeader
        eyebrow="getting started"
        title="Introduction"
        description="Gambit is a concise AI coding agent that works in your workspace. It reads, searches, edits, runs commands, orchestrates subagents, and calls MCP tools — then reports only what matters."
      />

      <P>
        Most AI assistants live in a chat window, far from your code. Gambit
        lives where your code is: your terminal, your files, your shell. It acts
        on the world directly through tools, verifies its work, and keeps its
        answers short.
      </P>

      <H2 id="philosophy">The philosophy</H2>
      <UL>
        <LI>
          <strong>Tools before guesses.</strong> Gambit reads files and searches
          the codebase for facts before it writes a line of code.
        </LI>
        <LI>
          <strong>Verify, then report.</strong> Edits land as targeted patches;
          tests and commands run in your shell. Done means verified.
        </LI>
        <LI>
          <strong>Concise by default.</strong> It reports what matters — not a
          wall of text.
        </LI>
        <LI>
          <strong>Permission-aware.</strong> File writes, shell commands, and
          plan approval follow the active permission mode.
        </LI>
      </UL>

      <H2 id="what-it-can-do">What it can do</H2>
      <P>Gambit ships with a built-in tool belt and is endlessly extensible:</P>
      <UL>
        <LI>Read, search, and edit files with surgical patches</LI>
        <LI>Run shell commands, tests, and builds</LI>
        <LI>
          Delegate to parallel subagents for research, implementation, and
          review
        </LI>
        <LI>Orchestrate deterministic multi-agent workflows</LI>
        <LI>Connect MCP servers over stdio or streamable-http</LI>
        <LI>Install composable skills and persist typed memory across turns</LI>
      </UL>

      <H3 id="a-quick-look">A quick look</H3>
      <CodeBlock
        filename="terminal"
        code={`❯ gambit
> add input validation to the contact form and run the tests

→ searchFiles  "contact"
→ readFile     app/contact/form.tsx
→ patchFile    app/contact/form.tsx
✓ patched 1 file (+24 / −3)
→ executeShell  bun test
✓ 18 passed · 0 failed

done — validation added, all tests green.`}
      />

      <Callout variant="tip" title="first time?">
        Head to <InlineCode>Getting Started</InlineCode> to install Gambit and
        run your first task in under a minute.
      </Callout>

      <H2 id="when-to-use-it">When to reach for Gambit</H2>
      <UL>
        <LI>Implementing a feature that spans several files</LI>
        <LI>Refactoring with confidence — search, patch, test, repeat</LI>
        <LI>Hunting down a bug across an unfamiliar codebase</LI>
        <LI>Fanning out parallel research or review across a large task</LI>
      </UL>
      <P>
        For anything that benefits from exploration before action, Gambit can
        enter Plan mode — read-only investigation, a written plan, and your
        approval before it changes anything.
      </P>
    </>
  )
}
