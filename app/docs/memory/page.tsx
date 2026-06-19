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
  title: "Memory",
  description:
    "Persistent, typed context that survives across turns and sessions.",
}

export default function MemoryPage() {
  return (
    <>
      <DocHeader
        eyebrow="extending gambit"
        title="Memory"
        description="Gambit writes durable, typed memory so the context that matters survives across turns — no re-explaining yourself every session."
      />

      <P>
        Memory lives in <InlineCode>.gambit/memory/</InlineCode> as typed
        markdown files, indexed by a <InlineCode>MEMORY.md</InlineCode> file.
        Gambit loads only the relevant memories for the current request instead
        of dumping everything into context.
      </P>

      <H2 id="types">Memory types</H2>
      <UL>
        <LI>
          <InlineCode>user</InlineCode> — who you are and how you like to work.
        </LI>
        <LI>
          <InlineCode>feedback</InlineCode> — corrections and preferences to
          honor going forward.
        </LI>
        <LI>
          <InlineCode>project</InlineCode> — facts about the codebase and
          conventions.
        </LI>
        <LI>
          <InlineCode>reference</InlineCode> — external docs, links, and lookup
          material.
        </LI>
      </UL>

      <H2 id="policy">The policy</H2>
      <P>
        Gambit is selective. It saves only non-derivable context that will
        matter in future turns — not a transcript of everything that happened.
      </P>
      <UL>
        <LI>Prefer specific, stable memory names over generic ones.</LI>
        <LI>One clear description line explaining why the memory matters.</LI>
        <LI>
          Full content stored for future turns; only relevant memories loaded
          per request.
        </LI>
      </UL>

      <Callout variant="tip" title="don't over-save">
        If something is easily derivable from the code or conversation, it
        doesn&apos;t belong in memory. Reserve memory for what genuinely
        persists and matters.
      </Callout>

      <H2 id="when">When Gambit remembers</H2>
      <P>
        Gambit decides what to persist based on what will help future work — a
        preference you express, a project convention it should follow, or a
        correction to its behavior. You can also ask it to remember something
        explicitly.
      </P>
      <P>
        In the REPL, use <InlineCode># &lt;memory entry&gt;</InlineCode> to save
        memory directly. During agent work, Gambit uses the{" "}
        <InlineCode>writeMemory</InlineCode> tool to persist typed records.
      </P>

      <H3 id="structure">Structure</H3>
      <P>
        Each memory is a markdown file with a type, a stable name, a one-line
        description, and its full content. The index keeps them discoverable so
        Gambit can pull the right slice into context at the right time.
      </P>
    </>
  )
}
