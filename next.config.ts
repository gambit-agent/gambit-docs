import type { NextConfig } from "next"

/** Pages of the site for Gambit 0.11, and the names the guides have in the Gambit repository. */
const moved: Record<string, string> = {
  introduction: "",
  "getting-started": "/install",
  commands: "/using-gambit#commands",
  "core-concepts": "/using-gambit",
  tools: "/using-gambit#built-in-tools",
  memory: "/using-gambit#memory",
  subagents: "/agents",
  workflows: "/agents#batches-scripts-and-workflows",
  guide: "/using-gambit",
  lsp: "/language-servers",
  headless: "/scripts",
  acp: "/editors",
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  redirects: async () =>
    Object.entries(moved).map(([from, to]) => ({
      source: `/docs/${from}`,
      destination: `/docs${to}`,
      permanent: true,
    })),
  rewrites: async () => [
    { source: "/docs.md", destination: "/markdown/overview" },
    { source: "/docs/:slug.md", destination: "/markdown/:slug" },
  ],
}

export default nextConfig
