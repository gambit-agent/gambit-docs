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
import { workflowConcurrencyLimit } from "@/lib/gambit"

export const metadata: Metadata = {
  title: "Workflows",
  description:
    "Orchestrate multi-agent work with a deterministic JavaScript harness.",
}

export default function WorkflowsPage() {
  return (
    <>
      <DocHeader
        eyebrow="core"
        title="Workflows"
        description="For decomposable, multi-agent work, Gambit runs a deterministic JavaScript orchestrator — fan-out/fan-in, pipelines, tournaments, and structured outputs."
      />

      <P>
        A workflow is a script that drives subagents. Because the orchestration
        logic is plain JavaScript, it&apos;s reproducible and easy to reason
        about — no hidden nondeterminism in how agents are scheduled.
      </P>

      <H2 id="building-blocks">Building blocks</H2>
      <UL>
        <LI>
          <InlineCode>agent(prompt, opts)</InlineCode> — run a subagent; returns
          its output (or a structured object when a schema is given).
        </LI>
        <LI>
          <InlineCode>parallel(thunks)</InlineCode> — run thunks concurrently;
          takes functions, not promises.
        </LI>
        <LI>
          <InlineCode>pipeline(items, ...stages)</InlineCode> — pass items
          through a series of stages.
        </LI>
        <LI>
          <InlineCode>phase(title)</InlineCode> — mark a named phase of the
          workflow.
        </LI>
        <LI>
          <InlineCode>log(message)</InlineCode> — emit a durable log line.
        </LI>
        <LI>
          <InlineCode>args</InlineCode>, <InlineCode>cwd</InlineCode>,{" "}
          <InlineCode>process.cwd()</InlineCode>,{" "}
          <InlineCode>budget</InlineCode> — input, workspace path, and token
          budget.
        </LI>
      </UL>
      <Callout variant="info" title="limits">
        Workflow concurrency defaults to available CPU minus two, capped at{" "}
        <InlineCode>{workflowConcurrencyLimit}</InlineCode>. The tool input also
        accepts <InlineCode>args</InlineCode>,{" "}
        <InlineCode>concurrency</InlineCode>, and{" "}
        <InlineCode>tokenBudget</InlineCode>.
      </Callout>

      <Callout variant="warn" title="deterministic">
        <InlineCode>Date.now()</InlineCode>, <InlineCode>new Date()</InlineCode>
        , and <InlineCode>Math.random()</InlineCode> are unavailable in workflow
        scripts. The orchestrator must be deterministic.
      </Callout>

      <H2 id="structure">Structure</H2>
      <P>
        A workflow script must be raw JavaScript with no Markdown fences. It
        starts with a metadata export and must call{" "}
        <InlineCode>agent()</InlineCode> at least once:
      </P>
      <CodeBlock
        filename="workflow.js"
        code={`export const meta = {
  name: 'audit_codebase',
  description: 'Fan out read-only audits and synthesize findings.',
}

await phase('research')
const findings = await parallel(
  modules.map((m) => () =>
    agent(\`Audit \${m} for security issues. Report only real problems.\`, {
      label: 'audit-' + m,
      role: 'explorer',
    }),
  ),
)

await phase('synthesize')
const report = await agent(
  'Synthesize these audit findings into one prioritized report:\\n' +
    findings.join('\\n---\\n'),
  { label: 'synthesize', role: 'explorer' },
)

log('audit complete')
return { report }`}
      />

      <H2 id="structured-outputs">Structured outputs</H2>
      <P>
        Pass a JSON Schema via <InlineCode>opts.schema</InlineCode> and the
        subagent must produce a structured object — so{" "}
        <InlineCode>agent()</InlineCode> returns typed data you can act on
        programmatically.
      </P>

      <H2 id="when-to-use">When to use a workflow</H2>
      <UL>
        <LI>Fan-out/fan-in research or migration across many files</LI>
        <LI>Adversarial verification — implement, then attack the result</LI>
        <LI>Tournaments — generate options, then rank them</LI>
        <LI>Repeated checks where every result is needed before continuing</LI>
      </UL>
      <H3 id="not-for">Not for</H3>
      <P>
        A single quick file read or edit doesn&apos;t need a workflow — a direct
        tool call is simpler. Reach for workflows when work genuinely decomposes
        across agents.
      </P>
    </>
  )
}
