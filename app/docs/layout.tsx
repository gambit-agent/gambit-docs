import type { Metadata } from "next"

import { DocsChrome } from "@/components/docs/docs-chrome"

export const metadata: Metadata = {
  title: "Docs",
  description:
    "Gambit documentation — tools, subagents, workflows, MCP, skills, and memory.",
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DocsChrome>{children}</DocsChrome>
}
