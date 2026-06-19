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
import {
  builtInThemeCount,
  gambitRelease,
  gambitRepositoryUrl,
} from "@/lib/gambit"

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Current Gambit release, recent changes, and source changelog status.",
}

const recentChanges = [
  "/themes command with a live-preview color theme picker.",
  `${builtInThemeCount} built-in coding themes, including Gambit, GitHub, Dracula, One Dark, Monokai Pro, Solarized, Nord, Tokyo Night, Gruvbox, and Catppuccin Mocha variants.`,
  "Theme selection persists in ~/.gambit/config.json.",
  "Ctrl+T cycles and persists the active theme.",
  "Footer shows the active theme name.",
  "AI dependency updates and refreshed theme colors.",
]

const historical = [
  {
    version: "0.7.0",
    date: "2026-05-30",
    summary:
      "Productionized the open-source repository, release build scripts, local install targets, and the extensionless GitHub installer.",
  },
  {
    version: "0.6.0",
    date: "2025-05-17",
    summary:
      "Added real-time reasoning display, patchFile robustness fixes, and richer stream logging.",
  },
  {
    version: "0.5.0",
    date: "2025-05-10",
    summary:
      "Added skills, MCP support, headless mode, plan mode, permissions, background tasks, compaction, and installer work.",
  },
  {
    version: "0.4.0",
    date: "2025-04-28",
    summary:
      "Added conversation forking, tree visualization, slash commands, plugins, memory, tasks, and spawnAgent.",
  },
  {
    version: "0.3.0",
    date: "2025-04-15",
    summary:
      "Added model picker, session picker, keyboard shortcuts, and OpenRouter provider integration.",
  },
  {
    version: "0.2.0",
    date: "2025-04-01",
    summary:
      "Added core file/shell tools, askUserQuestion, the interactive REPL, and the .gambit runtime directory.",
  },
  {
    version: "0.1.0",
    date: "2025-03-20",
    summary:
      "Initial Bun, TypeScript, React, and OpenTUI project scaffold with a basic conversation loop.",
  },
]

export default function ChangelogPage() {
  return (
    <>
      <DocHeader
        eyebrow="extending gambit"
        title="Changelog"
        description={`The current public release is ${gambitRelease.tag}, published ${gambitRelease.date}.`}
      />

      <H2 id="latest">Latest release</H2>
      <P>
        <InlineCode>{gambitRelease.tag}</InlineCode> is the latest GitHub
        release for Gambit. The package version in the release is{" "}
        <InlineCode>{gambitRelease.version}</InlineCode>.
      </P>
      <UL>
        <LI>
          Release:{" "}
          <a
            className="text-primary underline-offset-4 hover:underline"
            href={gambitRelease.url}
          >
            {gambitRelease.url}
          </a>
        </LI>
        <LI>
          Full compare:{" "}
          <a
            className="text-primary underline-offset-4 hover:underline"
            href={gambitRelease.compareUrl}
          >
            v0.11.4...v0.11.5
          </a>
        </LI>
      </UL>

      <H3 id="v0115">What changed in v0.11.5</H3>
      <UL>
        {recentChanges.map((change) => (
          <LI key={change}>{change}</LI>
        ))}
      </UL>

      <Callout variant="info" title="source of truth">
        GitHub Releases and tags are the source of truth for versions after{" "}
        <InlineCode>0.7.0</InlineCode>. The repository{" "}
        <InlineCode>CHANGELOG.md</InlineCode> currently documents formal notes
        through <InlineCode>0.7.0</InlineCode> plus an Unreleased Windows
        installer section.
      </Callout>

      <H2 id="formal-changelog">Formal changelog entries</H2>
      <P>
        These entries come from the repository changelog at{" "}
        <a
          className="text-primary underline-offset-4 hover:underline"
          href={gambitRepositoryUrl}
        >
          gambit-agent/gambit
        </a>
        .
      </P>
      <div className="grid gap-3">
        {historical.map((entry) => (
          <section
            key={entry.version}
            className="border border-border bg-card/40 p-4"
          >
            <p className="text-sm font-semibold">
              {entry.version}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {entry.date}
              </span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {entry.summary}
            </p>
          </section>
        ))}
      </div>
    </>
  )
}
