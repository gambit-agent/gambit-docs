/** Every page under /docs, in the order of the side navigation. */
export type DocPage = {
  slug: string
  /** File in the Gambit repository the page is copied from. */
  source: string
  title: string
  description: string
}

export const docGroups: { label: string; pages: DocPage[] }[] = [
  {
    label: "Start",
    pages: [
      {
        slug: "install",
        source: "INSTALL.md",
        title: "Install",
        description:
          "Get Gambit on Linux, macOS or Windows, and keep it up to date.",
      },
      {
        slug: "using-gambit",
        source: "docs/guide.md",
        title: "Using Gambit",
        description:
          "Commands, keys, side conversations, undo, loops, memory, costs and images.",
      },
      {
        slug: "permissions",
        source: "docs/permissions.md",
        title: "Permissions",
        description:
          "Modes, rules, auto-review and trusted folders: what Gambit may do.",
      },
      {
        slug: "sandbox",
        source: "docs/sandbox.md",
        title: "Sandbox",
        description:
          "Confine commands to your project, and keep them off the network.",
      },
      {
        slug: "import",
        source: "docs/import.md",
        title: "Moving from Claude Code",
        description:
          "What /import brings along: servers, commands, rules, memories, chats.",
      },
    ],
  },
  {
    label: "Agents",
    pages: [
      {
        slug: "agents",
        source: "docs/agents.md",
        title: "Agents, teams, workflows",
        description:
          "Everything with more than one agent, and agents of your own.",
      },
      {
        slug: "review",
        source: "docs/review.md",
        title: "Reviewing changes",
        description: "What /review looks for, and what its findings mean.",
      },
    ],
  },
  {
    label: "Make it yours",
    pages: [
      {
        slug: "skills",
        source: "docs/skills.md",
        title: "Agent Skills",
        description: "Instructions the model loads when it needs them.",
      },
      {
        slug: "hooks",
        source: "docs/hooks.md",
        title: "Hooks",
        description: "Your own commands before and after what Gambit does.",
      },
      {
        slug: "plugins",
        source: "docs/plugins.md",
        title: "Plugins",
        description: "Tools, commands and reactions of your own, in Lua.",
      },
      {
        slug: "mcp",
        source: "docs/mcp.md",
        title: "MCP",
        description:
          "Connect servers that bring more tools, and sign in to them.",
      },
      {
        slug: "language-servers",
        source: "docs/lsp.md",
        title: "Language servers",
        description:
          "Errors right after a change, and finding code by meaning.",
      },
    ],
  },
  {
    label: "Beyond the terminal",
    pages: [
      {
        slug: "scripts",
        source: "docs/headless.md",
        title: "Scripts and CI",
        description: "gambit -p and its options.",
      },
      {
        slug: "pull-request-reviews",
        source: "docs/pull-request-reviews.md",
        title: "Reviewing pull requests",
        description: "The GitHub Actions workflow that reviews pull requests.",
      },
      {
        slug: "editors",
        source: "docs/acp.md",
        title: "Editors (ACP)",
        description: "Gambit in Zed, T3 Code and other editors.",
      },
    ],
  },
  {
    label: "Look up",
    pages: [
      {
        slug: "themes",
        source: "docs/themes.md",
        title: "Themes",
        description: "All 14 colour themes, with a picture of each.",
      },
      {
        slug: "configuration",
        source: "docs/configuration.md",
        title: "Configuration",
        description: "Providers, settings, variables, and where files are.",
      },
      {
        slug: "changelog",
        source: "CHANGELOG.md",
        title: "Changelog",
        description: "What is new in each version of Gambit.",
      },
    ],
  },
]

/** /docs itself. Its text comes from the README. */
export const overview: DocPage = {
  slug: "",
  source: "README.md",
  title: "First steps",
  description:
    "Connect a model, say what you want done, and know what Gambit may do.",
}

export const allDocs: DocPage[] = [
  overview,
  ...docGroups.flatMap((g) => g.pages),
]

export const docHref = (page: DocPage) =>
  page.slug ? `/docs/${page.slug}` : "/docs"

/** The page as Markdown. next.config.ts leads this address to app/markdown. */
export const markdownHref = (page: DocPage) => `${docHref(page)}.md`

/** Name of the page's Markdown and of its parsed form. */
export const contentName = (page: DocPage) => page.slug || "overview"
