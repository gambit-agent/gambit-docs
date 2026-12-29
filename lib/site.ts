import source from "@/content/source.json"

export const SITE_URL = "https://gambit-docs.vercel.app"
export const REPO_URL = "https://github.com/gambit-agent/gambit"
export const RELEASES_URL = `${REPO_URL}/releases/latest`
export const BLOOD_URL = "https://github.com/anomalyco/blood"
export const VERSION = source.version

/** Several commands are run one after the other, each on a line of its own. */
export const INSTALL = [
  {
    id: "unix",
    label: "Linux / macOS",
    prompt: "$",
    commands: [
      "curl -fsSL https://raw.githubusercontent.com/gambit-agent/gambit/main/install | bash",
    ],
  },
  {
    id: "homebrew",
    label: "Homebrew",
    prompt: "$",
    commands: ["brew install gambit-agent/tap/gambit-agent"],
  },
  {
    id: "windows",
    label: "Windows PowerShell",
    prompt: ">",
    commands: [
      "irm https://raw.githubusercontent.com/gambit-agent/gambit/main/install.ps1 | iex",
    ],
  },
  {
    id: "scoop",
    label: "Scoop",
    prompt: ">",
    commands: [
      "scoop bucket add gambit https://github.com/gambit-agent/scoop-bucket",
      "scoop install gambit/gambit",
    ],
  },
]
