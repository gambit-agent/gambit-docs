export const gambitRelease = {
  version: "0.11.5",
  tag: "v0.11.5",
  date: "June 18, 2026",
  url: "https://github.com/gambit-agent/gambit/releases/tag/v0.11.5",
  compareUrl:
    "https://github.com/gambit-agent/gambit/compare/v0.11.4...v0.11.5",
}

export const gambitRepositoryUrl = "https://github.com/gambit-agent/gambit"

export const installCommands = {
  powershell:
    "irm https://raw.githubusercontent.com/gambit-agent/gambit/main/install.ps1 | iex",
  bash: "curl -fsSL https://raw.githubusercontent.com/gambit-agent/gambit/main/install | bash",
}

export const supportedPlatforms = [
  "linux-x64",
  "linux-x64-musl",
  "linux-arm64",
  "linux-arm64-musl",
  "darwin-x64",
  "darwin-arm64",
  "windows-x64",
]

export const coreToolCount = 26
export const builtInThemeCount = 13
export const runAgentsLimit = 20
export const workflowConcurrencyLimit = 16
export const defaultDelegationDepth = 5
