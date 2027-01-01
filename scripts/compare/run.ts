/**
 * Compares Gambit with other agents, and with earlier versions of itself. Needs Docker.
 *
 *   bun run compare                      the last releases and the newest of every other agent, for the site
 *   bun run compare --build PATH         a build of your own (Linux x64) against the last release. Changes nothing
 *   --rounds N                           how often each is started (21)
 *
 * What is measured, and how, stands at the top of compare.py.
 */
import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
} from "node:fs"
import { homedir, tmpdir } from "node:os"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const HERE = dirname(fileURLToPath(import.meta.url))
const SITE_DATA = resolve(HERE, "../../public/comparison.json")
const IMAGE = "gambit-compare"
/** The first one written in Blood. Before that Gambit was another program. */
const OLDEST = "0.27.1"
const MOST_VERSIONS = 6

const PACKAGES = {
  CLAUDE: "@anthropic-ai/claude-code",
  CODEX: "@openai/codex",
  OPENCODE: "@opencode/cli",
  PI: "@earendil-works/pi-coding-agent",
}

type Spread = { mid: number; low: number; high: number }
type Result = Record<string, string | number | Spread>
type Measured = {
  rounds: number
  threads: number
  load: number
  results: Record<string, Result>
}

const { values: options } = parseArgs({
  options: {
    build: { type: "string" },
    rounds: { type: "string", default: "21" },
  },
})

function run(command: string[], quiet = false) {
  return new Promise<string>((done, fail) => {
    const child = spawn(command[0], command.slice(1), {
      stdio: ["ignore", quiet ? "pipe" : "inherit", "inherit"],
    })
    let out = ""
    child.stdout?.on("data", (data) => (out += data))
    child.on("error", fail)
    child.on("close", (code) =>
      code === 0
        ? done(out.trim())
        : fail(new Error(`failed: ${command.slice(0, 4).join(" ")} ...`))
    )
  })
}

/** Without a limit, a connection that got stuck would hold up everything. */
async function load(url: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      // Without signing in, everybody at the same address shares 60 requests an hour. In CI those are used up.
      const token = process.env.GITHUB_TOKEN
      const headers: Record<string, string> =
        token && url.startsWith("https://api.github.com/")
          ? { Authorization: `Bearer ${token}` }
          : {}
      const answer = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(60_000),
      })
      if (!answer.ok) throw new Error(`answered ${answer.status}`)
      return await answer.arrayBuffer()
    } catch (error) {
      if (attempt === 3) throw new Error(`${url}: ${error}`)
    }
  }
}

async function json<T>(url: string): Promise<T> {
  return JSON.parse(new TextDecoder().decode(await load(url))) as T
}

/** Negative when `a` is the older one. */
function byVersion(a: string, b: string) {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number))
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

type Release = { version: string; released: string }

async function releases(): Promise<Release[]> {
  const all = await json<{ tag_name: string; published_at: string }[]>(
    "https://api.github.com/repos/gambit-agent/gambit/releases?per_page=50"
  )
  return all
    .map(({ tag_name, published_at }) => ({
      version: tag_name.replace(/^v/, ""),
      released: published_at.slice(0, 10),
    }))
    .filter(
      ({ version }) =>
        /^\d+\.\d+\.\d+$/.test(version) && byVersion(version, OLDEST) >= 0
    )
    .sort((a, b) => byVersion(a.version, b.version))
}

/** The program of a release, checked against the hash that came with it. */
async function download(version: string) {
  const folder = join(homedir(), ".cache", "gambit-compare")
  const path = join(folder, `gambit-${version}`)
  if (existsSync(path)) return path
  mkdirSync(folder, { recursive: true })
  const from = `https://github.com/gambit-agent/gambit/releases/download/v${version}`
  const [program, sums] = await Promise.all(
    ["gambit-linux-x64", "SHA256SUMS"].map((name) => load(`${from}/${name}`))
  )
  const hash = createHash("sha256")
    .update(new Uint8Array(program))
    .digest("hex")
  const wanted = new TextDecoder()
    .decode(sums)
    .split("\n")
    .find((line) => /\s\*?gambit-linux-x64$/.test(line.trim()))
  if (!wanted?.startsWith(hash)) throw new Error(`${version}: wrong hash`)
  writeFileSync(path, new Uint8Array(program))
  return path
}

async function buildImage() {
  const versions = await Promise.all(
    Object.entries(PACKAGES).map(async ([name, source]) => {
      const { version } = await json<{ version: string }>(
        `https://registry.npmjs.org/${source}/latest`
      )
      return ["--build-arg", `${name}=${version}`]
    })
  )
  await run(["docker", "build", "-q", "-t", IMAGE, ...versions.flat(), HERE])
}

async function measure(programs: Record<string, string>, others: boolean) {
  const shared = mkdtempSync(join(tmpdir(), "gambit-compare-"))
  chmodSync(shared, 0o755)
  const pairs = Object.entries(programs).map(([label, path]) => {
    copyFileSync(path, join(shared, `gambit-${label}`))
    // The user in the container is not always the one who runs this.
    chmodSync(join(shared, `gambit-${label}`), 0o755)
    return `${label}=/builds/gambit-${label}`
  })
  // "-- none" is no agent's name, so only Gambit is measured.
  const command = [
    ...["docker", "run", "--rm", "-u", "node"],
    ...["-e", "PYTHONDONTWRITEBYTECODE=1"],
    ...["-v", `${HERE}:/compare:ro`, "-v", `${shared}:/builds:ro`],
    ...["-w", "/compare", IMAGE, "sh", "-c"],
    `python3 compare.py /tmp/out.json ${Number(options.rounds)} ${pairs.join(" ")}${others ? "" : " -- none"} >&2 && cat /tmp/out.json`,
  ]
  return JSON.parse(await run(command, true)) as Measured
}

/** Less is better in all of them. Differences below `least` are only noise. */
const FIGURES: [key: string, label: string, least: number][] = [
  ["size_mb", "size, MB", 0.1],
  ["screen_ms", "first screen, ms", 0.5],
  ["typing_ms", "ready to type, ms", 1],
  ["idle_mb", "memory when idle, MB", 1],
  ["idle_cpu", "CPU when idle, %", 1],
  ["turn_ms", "time per step, ms", 0.3],
  ["turn_cpu_ms", "CPU per step, ms", 0.3],
  ["peak_mb", "most memory in a turn, MB", 1],
  ["request_kb", "first request, kB", 0.1],
]

const middle = (value: Result[string]) =>
  typeof value === "object" ? value.mid : Number(value)

function print(results: Record<string, Result>) {
  console.table(
    Object.fromEntries(
      FIGURES.map(([key, label]) => [
        label,
        Object.fromEntries(
          Object.entries(results).map(([name, r]) => [name, middle(r[key])])
        ),
      ])
    )
  )
}

/** Says what got better or worse, where the difference is larger than what runs differ by anyway. */
function judge(before: Result, now: Result) {
  let worse = 0
  for (const [key, label, least] of FIGURES) {
    const [a, b] = [before[key], now[key]]
    const [x, y] = [middle(a), middle(b)]
    const apart =
      typeof a === "object" && typeof b === "object"
        ? b.low > a.high || b.high < a.low
        : x !== y
    const change = ((y - x) / x) * 100
    if (!apart || Math.abs(y - x) < least || Math.abs(change) < 3) continue
    if (change > 0) worse++
    console.log(
      `${change > 0 ? "WORSE " : "better"} ${label}: ${x} -> ${y} (${change > 0 ? "+" : ""}${change.toFixed(0)}%)`
    )
  }
  return worse
}

const known = await releases()
const latest = known.at(-1)!
await buildImage()

if (options.build) {
  const programs = {
    [latest.version]: await download(latest.version),
    build: resolve(options.build),
  }
  console.log(`${basename(options.build)} against ${latest.version}`)
  const { results } = await measure(programs, false)
  print(results)
  const worse = judge(results[latest.version], results.build)
  if (!worse) console.log("Nothing got worse.")
  process.exit(worse ? 1 : 0)
}

const chosen = known.slice(-MOST_VERSIONS)
const programs = Object.fromEntries(
  await Promise.all(
    chosen.map(async ({ version }) => [version, await download(version)])
  )
)
const { results, ...about } = await measure(programs, true)
print(results)
const cpu = await run(
  [
    "docker",
    "run",
    "--rm",
    IMAGE,
    "sh",
    "-c",
    "grep -m1 'model name' /proc/cpuinfo | cut -d: -f2",
  ],
  true
)
const data = {
  measured: new Date().toISOString().slice(0, 10),
  machine: { cpu, threads: about.threads, system: "Linux x64 in Docker" },
  rounds: about.rounds,
  // Every agent once, Gambit with its last release.
  agents: Object.values(results).filter(
    ({ agent, version }) => agent !== "gambit" || version === latest.version
  ),
  versions: chosen.map((release) => ({
    ...release,
    ...results[release.version],
  })),
}
writeFileSync(SITE_DATA, JSON.stringify(data, null, 1) + "\n")
console.log(`written to ${SITE_DATA}, load at the end ${about.load}`)
