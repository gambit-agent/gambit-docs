/**
 * The wall of features on the landing page. Every entry is described in the guide it links to,
 * so check it there after `bun run sync`.
 */
export type Feature = { name: string; detail: string; href: string }

const from =
  (page: string) =>
  (name: string, detail: string, anchor = ""): Feature => ({
    name,
    detail,
    href: `/docs/${page}${anchor && `#${anchor}`}`,
  })

const guide = from("using-gambit")
const agents = from("agents")
const review = from("review")
const rules = from("permissions")
const sandbox = from("sandbox")
const moving = from("import")
const config = from("configuration")
const themes = from("themes")
const skills = from("skills")
const hooks = from("hooks")
const plugins = from("plugins")
const mcp = from("mcp")
const lsp = from("language-servers")
const scripts = from("scripts")
const pulls = from("pull-request-reviews")
const editors = from("editors")
const install = from("install")
const news = from("changelog")

const batches = "batches-scripts-and-workflows"

export const wall: { title: string; features: Feature[] }[] = [
  {
    title: "Agents",
    features: [
      agents("Workflows", "Up to 1,000 agents in steps", batches),
      agents("Batches", "An agent for each file, up to 1,000", batches),
      agents(
        "Teams",
        "A shared task list, and members that talk",
        "agent-teams"
      ),
      agents("/swarm", "As many agents as the job takes", "swarms"),
      agents(
        "64 at work",
        "The most in a batch or workflow, 16 unless you say so",
        batches
      ),
      agents(
        "Write to any agent",
        "Steer it while it works",
        "writing-to-an-agent"
      ),
      agents(
        "Pick one up again",
        "It still knows all it knew, even after a restart",
        "writing-to-an-agent"
      ),
      agents("Own worktrees", "Parallel edits cannot collide", batches),
      agents(
        "Custom agents",
        "One Markdown file sets tools, model and limits",
        "custom-agents"
      ),
      config(
        "A model for each kind",
        "A careful one for reviews, a fast one for searching",
        "models-for-agents"
      ),
      agents(
        "@reviewer",
        "Name an agent in a message to pick it",
        "custom-agents"
      ),
      agents(
        "Claude Code agents",
        "Its agent files work here, too",
        "claude-code-agents"
      ),
      agents(
        "Run as an agent",
        "gambit --agent auditor",
        "run-a-conversation-as-an-agent"
      ),
      agents(
        "Reports come to you",
        "Finished agents tell the conversation",
        "writing-to-an-agent"
      ),
      agents(
        "Lua workflows",
        "The model writes the script, you can change it",
        batches
      ),
      guide("Activity view", "Every agent and command, live", "keys"),
    ],
  },
  {
    title: "Getting it done",
    features: [
      guide("/goal", "Keeps working until it is reached", "commands"),
      guide(
        "/loop",
        "Repeats a prompt every ten minutes, or when it fits",
        "loops"
      ),
      guide(
        "Free waiting",
        "A command watches; the model wakes on a change",
        "loops"
      ),
      guide("Reminders", "“Remind me at 15:00 to call Ana”", "loops"),
      guide(
        "Never blocked",
        "Write at any time and get an answer right away",
        "several-jobs-at-once"
      ),
      guide(
        "Background jobs",
        "Tests, builds and servers run on the side",
        "several-jobs-at-once"
      ),
      guide(
        "No waiting for commands",
        "After two minutes they go on in the background",
        "several-jobs-at-once"
      ),
      guide(
        "Long output",
        "The beginning, the end, and a file with the rest",
        "long-output-of-commands"
      ),
      guide(
        "/side",
        "Ask something else while the work goes on",
        "side-conversations"
      ),
      guide(
        "Programs that ask",
        "It types into a debugger, or answers npm init",
        "programs-that-ask-for-something"
      ),
      rules("Plan mode", "Looks around, then hands you a plan", "modes"),
      guide("Todo list", "See the steps and where it is", "what-you-see"),
      guide(
        "Good questions",
        "Choices with previews when a decision is yours",
        "what-you-see"
      ),
      guide("Next steps", "Tab takes the suggested one", "keys"),
      news(
        "Calls side by side",
        "Commands and searches run at the same time",
        "0310--2026-12-30"
      ),
      agents(
        "Scripts for tools",
        "Any number of tool calls in one turn of the model",
        batches
      ),
      guide("Web pages", "Loads them as text, localhost included", "web"),
      guide("Web search", "With any model, for under a cent", "web"),
      guide(
        "Undo and redo",
        "Takes back a message with its file changes",
        "undo"
      ),
      guide(
        "Fork",
        "Try another way in a copy of the conversation",
        "commands"
      ),
      guide(
        "/recap",
        "What was asked, what is done and what is open",
        "titles-recaps-and-exports"
      ),
      guide(
        "/export",
        "The conversation as Markdown, with its diffs",
        "titles-recaps-and-exports"
      ),
      guide("Memory", "Remembers you, your wishes and the project", "memory"),
      guide(
        "Long conversations",
        "Summarized before the window is full",
        "long-conversations"
      ),
    ],
  },
  {
    title: "Code",
    features: [
      lsp("Errors at once", "Language servers check each edit"),
      lsp("Find by meaning", "Definitions, uses, types and symbols"),
      lsp(
        "Six set up already",
        "TypeScript, Python, Go, Rust, C and C++, Blood",
        "servers"
      ),
      lsp(
        "Add your own",
        "Any server that speaks over standard input",
        "servers"
      ),
      guide(
        "Regex search",
        "Through files and whole folders",
        "built-in-tools"
      ),
      guide("Patches", "One diff for many files", "built-in-tools"),
      guide(
        "AGENTS.md",
        "Rules that everyone on a repository shares",
        "memory"
      ),
    ],
  },
  {
    title: "Review",
    features: [
      review("/review", "Fresh eyes on a change before it goes in"),
      review(
        "It doubts itself",
        "Other agents try to refute each finding",
        "how-it-works"
      ),
      review(
        "Proof or nothing",
        "A command with its output, or the code path",
        "how-it-works"
      ),
      review(
        "/review deep",
        "Five reviewers that look further",
        "what-to-review"
      ),
      review(
        "/review fix",
        "Fixes what was confirmed, then checks it",
        "what-to-review"
      ),
      review(
        "REVIEW.md",
        "Your rules, read from the default branch",
        "what-reviewers-look-for"
      ),
      review(
        "/review #12",
        "A pull request on GitHub. Your files stay as they are",
        "pull-requests"
      ),
      pulls("Reviews on GitHub", "One comment, kept up to date"),
    ],
  },
  {
    title: "Control",
    features: [
      rules("Four modes", "Normal, Accept edits, Plan, Auto", "modes"),
      rules(
        "Allow, ask, deny",
        "For commands, files, sites, tools and agents",
        "rules"
      ),
      rules(
        "Deny means deny",
        "Found in chains, in $(…) and behind sudo",
        "rules"
      ),
      rules(
        "Trusted folders",
        "A project's hooks wait until you say yes",
        "trusted-folders"
      ),
      rules("Always allow", "Press A, and see the exact rule first", "rules"),
      rules("Team rules", "Commit them, and the whole team has them", "rules"),
      rules(
        "Auto-review",
        "A model clears the harmless calls, when you turn it on",
        "auto-review"
      ),
      rules(
        "Hidden keys",
        "For keys Gambit knows, the model gets marks",
        "hidden-keys"
      ),
      sandbox(
        "Sandbox",
        "Commands write only in your project. For Linux, off at first"
      ),
      sandbox(
        "No network",
        "Sandboxed commands stay offline unless you say so",
        "what-a-command-may-do"
      ),
      hooks("Hooks", "Your commands before and after its own"),
      hooks("19 events", "From SessionStart to PostConnect", "events"),
      hooks("Claude Code hooks", "Same format, and /import brings them"),
      hooks(
        "Swap the model",
        "Choose another one for a single request",
        "what-a-hook-gets-and-gives"
      ),
    ],
  },
  {
    title: "Models and money",
    features: [
      config("OpenRouter", "One key for the models it lists", "providers"),
      config("Anthropic and OpenAI", "With your own key", "providers"),
      config(
        "ChatGPT Plus and Pro",
        "Log in with the plan you have",
        "providers"
      ),
      editors(
        "Login of Codex",
        "In your editor, when its program is signed in",
        "settings-of-a-session"
      ),
      config("Z.AI Coding Plan", "Works with the plan, too", "providers"),
      config("Amazon Bedrock", "With a Bedrock or AWS key", "amazon-bedrock"),
      config(
        "Ollama and LM Studio",
        "Models on your own computer, no key",
        "models-on-your-own-computer"
      ),
      config(
        "Custom provider",
        "Any OpenAI-compatible server, by its address",
        "custom-provider"
      ),
      guide("Cost in view", "By conversation, agent and model", "costs"),
      guide("Spending limit", "Everything waits until you decide", "costs"),
      guide("/context", "What fills the window, and what to drop", "context"),
      guide(
        "gambit trace",
        "Each request to the model, and its cost",
        "what-was-sent-to-the-model"
      ),
      guide(
        "Cheap summaries",
        "Give that job to a smaller model",
        "long-conversations"
      ),
      config(
        "Warm cache",
        "Kept for Claude during long jobs, when that is cheaper",
        "keeping-the-cache"
      ),
      scripts("--max-cost", "A limit for one run"),
    ],
  },
  {
    title: "Make it yours",
    features: [
      config("/settings", "All you can choose, in one list", "settings"),
      plugins("Lua plugins", "One file, no build"),
      plugins("Your own tools", "A function the model can call", "tools"),
      plugins("Dialogs", "Plugins can ask you things", "dialogs"),
      plugins("Kept data", "A store that survives restarts", "keeping-things"),
      plugins(
        "Your own theme",
        "Start from one and change some colours",
        "themes"
      ),
      guide(
        "Your own commands",
        "Markdown files, called with a slash",
        "your-own-commands"
      ),
      skills("Agent Skills", "The open format of agentskills.io"),
      skills(
        "It knows itself",
        "Ask Gambit how Gambit works",
        "where-they-are-found"
      ),
      moving(
        "/import",
        "Brings servers, commands, rules and chats from Claude Code"
      ),
      mcp("MCP servers", "Programs on your computer, or over HTTP"),
      mcp(
        "Sign in to servers",
        "In the browser, with /mcp login",
        "signing-in"
      ),
      mcp(
        "Tools on demand",
        "Big servers do not fill every request",
        "tools-on-demand"
      ),
      mcp(
        "Long MCP tasks",
        "Waits for them, and can cancel them",
        "protocol-support"
      ),
      mcp(
        "Hide a tool",
        "Keep a server, drop its dangerous parts",
        "hooks-and-plugins"
      ),
    ],
  },
  {
    title: "In the terminal",
    features: [
      themes("14 themes", "Starts in Dark Blood. Dracula, Nord and more"),
      guide(
        "All changes",
        "Full screen, one column or side by side",
        "what-you-see"
      ),
      guide("Sidebar", "Todos, files, jobs and cost", "what-you-see"),
      guide(
        "Notifications",
        "Calls you when it asks or is done",
        "what-you-see"
      ),
      guide("Paste a picture", "Or drop a file on the terminal", "images"),
      rules(
        "It looks, too",
        "Opens plots and screenshots, wherever they are",
        "images-outside-of-the-folder"
      ),
      guide(
        "Sharp images",
        "With Kitty graphics or Sixel, when you ask for them",
        "images"
      ),
      guide("Long pastes", "Fold into one piece you can move", "what-you-see"),
      guide(
        "Copy over SSH",
        "To the clipboard of your own computer",
        "what-you-see"
      ),
      guide("Search old prompts", "Ctrl+R, also from earlier sessions", "keys"),
      guide("Set a draft aside", "Ctrl+S, and again to bring it back", "keys"),
      guide("Resume", "Go on where you stopped, days later", "start"),
    ],
  },
  {
    title: "Everywhere",
    features: [
      scripts("gambit -p", "One prompt, one answer, done"),
      scripts("JSON out", "One result, or a line for each event"),
      scripts("Pictures too", "Attach an image to gambit -p"),
      scripts("--max-minutes", "It knows how much time is left"),
      editors("Zed", "And other editors that speak ACP", "configure-zed"),
      editors(
        "T3 Code",
        "Every agent has a thread of its own",
        "configure-t3-code"
      ),
      editors(
        "Models in the editor",
        "The most used first, each also on its fastest host",
        "settings-of-a-session"
      ),
      pulls("GitHub Actions", "One workflow file to add", "set-it-up"),
      install("Linux, macOS, Windows", "And WSL"),
      install(
        "Homebrew and Scoop",
        "One command, and updates like your other programs",
        "package-managers"
      ),
      install("x64 and arm64", "Also Linux with musl", "update"),
      install(
        "Updates",
        "A notice tells you, and Ctrl+N installs them",
        "update"
      ),
      install("One file", "Nothing else to install but Git on Windows"),
    ],
  },
]

export const featureCount = wall.reduce(
  (sum, part) => sum + part.features.length,
  0
)
