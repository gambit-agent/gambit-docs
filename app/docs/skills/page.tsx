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
  title: "Skills",
  description:
    "Reusable, installable agent capabilities defined by SKILL.md files.",
}

const skillMd = `---
name: my-deploy-skill
description: Guides deploys to our internal platform. Use when the user asks to ship, deploy, or release.
---

# Deploy skill

1. Run \`bun run build\` and confirm it succeeds.
2. Push the resulting artifact to the registry.
3. Trigger a rolling deploy and watch the health check.

Keep the changelog in sync after a successful deploy.`

export default function SkillsPage() {
  return (
    <>
      <DocHeader
        eyebrow="extending gambit"
        title="Skills"
        description="Skills are reusable instructions packaged as SKILL.md files and exposed through Gambit's skill catalog."
      />

      <P>
        A skill is a bundle of instructions — and optionally resources — that
        teaches Gambit how to handle a specific kind of task. Skills are
        discoverable and scoped to your project or your user account.
      </P>

      <H2 id="where">Where skills live</H2>
      <UL>
        <LI>
          <InlineCode>./.gambit/skills/</InlineCode> — project-scoped skills,
          usually shared with your team.
        </LI>
        <LI>
          <InlineCode>./.agents/skills/</InlineCode> — additional project-scoped
          skills.
        </LI>
        <LI>
          <InlineCode>~/.gambit/skills/</InlineCode> and{" "}
          <InlineCode>~/.agents/skills/</InlineCode> — personal skills available
          across projects.
        </LI>
      </UL>
      <Callout variant="info" title="precedence">
        Project skills are loaded before user skills. If a project skill and
        user skill share the same name, the project skill wins.
      </Callout>

      <H2 id="anatomy">Anatomy of a skill</H2>
      <P>
        Each skill is a <InlineCode>SKILL.md</InlineCode> with frontmatter
        describing when to use it, plus the instructions Gambit follows:
      </P>
      <CodeBlock filename="SKILL.md" code={skillMd} />

      <H2 id="activation">Activation</H2>
      <P>
        Gambit activates a skill when a task matches its catalog description.
        Activating returns the skill&apos;s instructions and bundled resource
        paths, which Gambit reads only as needed.
      </P>
      <P>
        You can also force a skill from the REPL with{" "}
        <InlineCode>/skill &lt;name&gt; [prompt]</InlineCode>. When at least one
        skill is installed, the model also gets the{" "}
        <InlineCode>activateSkill</InlineCode> tool.
      </P>
      <Callout variant="tip" title="write good descriptions">
        The <InlineCode>description</InlineCode> is what Gambit matches against.
        Be specific about <em>when</em> the skill applies — vague descriptions
        lead to false activations.
      </Callout>
      <H3 id="frontmatter">Supported frontmatter</H3>
      <UL>
        <LI>
          <InlineCode>name</InlineCode> — optional override for the skill name.
        </LI>
        <LI>
          <InlineCode>description</InlineCode> — required catalog description.
        </LI>
        <LI>
          <InlineCode>license</InlineCode> and{" "}
          <InlineCode>compatibility</InlineCode> — optional metadata.
        </LI>
        <LI>
          <InlineCode>allowed-tools</InlineCode> — optional comma or
          newline-separated tool list.
        </LI>
      </UL>

      <H2 id="why">Why skills</H2>
      <UL>
        <LI>Encode team conventions and runbooks once, reuse everywhere</LI>
        <LI>Share expertise without re-explaining it each session</LI>
        <LI>Keep Gambit&apos;s behavior consistent across contributors</LI>
      </UL>

      <H3 id="discovering">Discovering skills</H3>
      <P>
        Ask Gambit to find or install a skill when you need functionality that
        might exist as one — it can search available skills and walk you through
        installation.
      </P>
    </>
  )
}
