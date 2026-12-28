import source from "@/content/source.json"

export const SITE_URL = "https://gambit-docs.vercel.app"
export const REPO_URL = "https://github.com/gambit-agent/gambit"
export const RELEASES_URL = `${REPO_URL}/releases/latest`
export const BLOOD_URL = "https://github.com/anomalyco/blood"
export const VERSION = source.version

export const INSTALL = [
  {
    id: "unix",
    label: "Linux / macOS",
    prompt: "$",
    command:
      "curl -fsSL https://raw.githubusercontent.com/gambit-agent/gambit/main/install | bash",
  },
  {
    id: "windows",
    label: "Windows PowerShell",
    prompt: ">",
    command:
      "irm https://raw.githubusercontent.com/gambit-agent/gambit/main/install.ps1 | iex",
  },
]
