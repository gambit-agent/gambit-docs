export type DocLink = {
  title: string
  href: string
  description?: string
}

export type DocGroup = {
  label: string
  items: DocLink[]
}

export const marketingNav: { title: string; href: string }[] = [
  { title: "Features", href: "/#features" },
  { title: "How it works", href: "/#how-it-works" },
  { title: "Docs", href: "/docs" },
  { title: "Changelog", href: "/docs/changelog" },
]

export const docsNav: DocGroup[] = [
  {
    label: "Getting Started",
    items: [
      {
        title: "Introduction",
        href: "/docs/introduction",
        description: "What Gambit is and the ideas behind it.",
      },
      {
        title: "Getting Started",
        href: "/docs/getting-started",
        description: "Install Gambit and run your first task.",
      },
      {
        title: "Commands",
        href: "/docs/commands",
        description: "CLI flags, REPL commands, shortcuts, and templates.",
      },
    ],
  },
  {
    label: "Core",
    items: [
      {
        title: "Core Concepts",
        href: "/docs/core-concepts",
        description: "Tools, permissions, memory, tasks, and plan mode.",
      },
      {
        title: "Tools",
        href: "/docs/tools",
        description: "The full built-in tool belt.",
      },
      {
        title: "Subagents",
        href: "/docs/subagents",
        description: "Delegate and run work in parallel.",
      },
      {
        title: "Workflows",
        href: "/docs/workflows",
        description: "Deterministic multi-agent orchestration.",
      },
    ],
  },
  {
    label: "Extending Gambit",
    items: [
      {
        title: "MCP Servers",
        href: "/docs/mcp",
        description: "Connect external tools and resources.",
      },
      {
        title: "Skills",
        href: "/docs/skills",
        description: "Reusable, installable agent capabilities.",
      },
      {
        title: "Memory",
        href: "/docs/memory",
        description: "Persistent context across turns.",
      },
      {
        title: "Changelog",
        href: "/docs/changelog",
        description:
          "Current release, recent changes, and source changelog status.",
      },
    ],
  },
]

export const allDocLinks: DocLink[] = docsNav.flatMap((g) => g.items)

export function getDocByPath(pathname: string): {
  prev?: DocLink
  next?: DocLink
} {
  const flat = allDocLinks
  const index = flat.findIndex((l) => l.href === pathname)
  if (index === -1) return {}
  return {
    prev: index > 0 ? flat[index - 1] : undefined,
    next: index < flat.length - 1 ? flat[index + 1] : undefined,
  }
}
