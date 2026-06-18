import type { Metadata } from "next"

import {
  Callout,
  CodeBlock,
  DocHeader,
  H2,
  InlineCode,
  LI,
  P,
  Step,
  Steps,
  UL,
} from "@/components/docs/doc"

export const metadata: Metadata = {
  title: "Getting Started",
  description: "Install Gambit and run your first task in under a minute.",
}

const installSh = `# macOS / Linux
curl -fsSL https://gambit.dev/install | sh

# or with npm
npm install -g @gambit/cli`

export default function GettingStartedPage() {
  return (
    <>
      <DocHeader
        eyebrow="getting started"
        title="Getting Started"
        description="Install Gambit, point it at a project, and watch it do real work in your terminal."
      />

      <H2 id="install">1. Install</H2>
      <P>
        Gambit ships as a single binary with no required account. Pick whichever
        installer you prefer:
      </P>
      <CodeBlock filename="install" code={installSh} />

      <Callout variant="info" title="verify">
        Run <InlineCode>gambit --version</InlineCode> to confirm it&apos;s on your{" "}
        <InlineCode>PATH</InlineCode>.
      </Callout>

      <H2 id="first-run">2. First run</H2>
      <P>
        Open a project folder and launch Gambit. It scopes itself to your current
        workspace and writes a small <InlineCode>.gambit/</InlineCode> directory
        for memory, tasks, and config.
      </P>
      <CodeBlock
        filename="terminal"
        code={`cd my-project
gambit`}
      />

      <H2 id="first-task">3. Your first task</H2>
      <P>Describe what you want in plain language. For example:</P>
      <CodeBlock
        filename="terminal"
        code={`> find every place we read env vars and centralize them in a single config module, then run typecheck`}
      />
      <P>
        Gambit will search, read, plan, and edit — streaming each tool call as it
        works. When it finishes, you get a short summary of what changed and what
        to verify.
      </P>

      <H2 id="core-loop">The core loop</H2>
      <P>Every task follows the same tight loop:</P>
      <Steps>
        <Step n={1} title="Understand">
          Gambit reads the relevant files and searches the codebase so it acts on
          facts, not assumptions.
        </Step>
        <Step n={2} title="Plan (when needed)">
          For complex or multi-file work it enters Plan mode and writes a plan
          you approve before any edits.
        </Step>
        <Step n={3} title="Execute">
          Changes land as targeted patches via <InlineCode>patchFile</InlineCode>{" "}
          — never blowing away unrelated code.
        </Step>
        <Step n={4} title="Verify">
          Tests, typechecks, and builds run in your shell. Gambit confirms the
          result before reporting done.
        </Step>
      </Steps>

      <H2 id="next-steps">Next steps</H2>
      <UL>
        <LI>
          Learn the full <InlineCode>tool belt</InlineCode> Gambit uses.
        </LI>
        <LI>
          Delegate work with <InlineCode>subagents</InlineCode> and{" "}
          <InlineCode>workflows</InlineCode>.
        </LI>
        <LI>
          Extend Gambit with <InlineCode>MCP servers</InlineCode> and{" "}
          <InlineCode>skills</InlineCode>.
        </LI>
      </UL>
    </>
  )
}
