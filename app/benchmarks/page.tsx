import type { Metadata } from "next"

import { Compare, Versions } from "@/components/compare"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import {
  comparison,
  type FigureKey,
  gambit,
  others,
  ranked,
  show,
  standing,
  valueOf,
} from "@/lib/comparison"

const names = others.map(({ title }) => title)
const listed = `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`

export const metadata: Metadata = {
  title: "Benchmarks",
  description: `What Gambit takes of your computer, next to ${listed}. Measured with a script you can run.`,
  alternates: { canonical: "/benchmarks" },
}

const opencode = others.find((agent) => agent.agent === "opencode")

/** One figure of every agent in a sentence, for what has no bars of its own. */
const each = (key: FigureKey, unit: string) =>
  ranked(key)
    .map((agent) => `${agent.title} ${show(valueOf(agent, key))} ${unit}`)
    .join(", ")

const SECTIONS = [
  {
    id: "memory",
    title: "Memory",
    text: "All processes of the agent together, with its start screen open and nobody typing.",
    figure: "idle_mb",
    unit: "MB",
    note: `Meanwhile each takes this much of one processor core: ${[gambit, ...others].map((agent) => `${agent.title} ${agent.idle_cpu.mid}%`).join(", ")}. The start page has less for Gambit, because it measures the very first screen, before anything else is loaded.`,
  },
  {
    id: "size",
    title: "Size on disk",
    text: "Everything it needs to run. For pi that includes Node, which it does not bring itself.",
    figure: "size_mb",
    unit: "MB",
  },
  {
    id: "screen",
    title: "First screen",
    text: "From the start of the program until you see where to type, in a folder you trust.",
    figure: "screen_ms",
    unit: "ms",
    note: `A letter that you type at once shows a little later: ${each("typing_ms", "ms")}.${
      opencode && "cold_ms" in opencode && opencode.cold_ms
        ? ` OpenCode keeps a service running after you close it. This is with that service there. Without it, the first screen takes ${show(opencode.cold_ms.mid)} ms.`
        : ""
    }`,
  },
  {
    id: "work",
    title: "Overhead at work",
    text: "50 shell commands in a row, asked for by a simulated model that answers at once. So this is the time each step costs on top of the model and the command.",
    figure: "turn_ms",
    unit: "ms",
    note: "With a real model, a step takes seconds, and a few milliseconds do not show. They add up when many agents work at the same time.",
  },
  {
    id: "request",
    title: "First request",
    text: "Instructions and tools that go to the model before your first word. Less leaves more room and costs less.",
    figure: "request_kb",
    unit: "kB",
    note: "More is not only waste: it also says what an agent can do. Codex is measured with GPT-5.5 here and sends more with GPT-6.",
  },
] as const

export default function Benchmarks() {
  const { machine, measured, rounds } = comparison
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="page versus-hero">
          <h1 className="display">Side by side</h1>
          <p className="lead">
            What a coding agent takes of your computer before the model has said
            a word: Gambit next to {listed}. Less is better everywhere on this
            page.
          </p>
        </section>

        {SECTIONS.map(({ id, title, text, figure, unit, ...more }) => (
          <section key={id} className="page rail" aria-labelledby={id}>
            <div>
              <h2 id={id} className="display">
                {title}
              </h2>
              <p>{text}</p>
            </div>
            <div>
              <Compare figure={figure} unit={unit} label={title} />
              <p className="fine mt-6">
                {standing(figure)} {"note" in more && more.note}
              </p>
            </div>
          </section>
        ))}

        <section className="page rail" aria-labelledby="versions">
          <div>
            <h2 id="versions" className="display">
              Release to release
            </h2>
            <p>
              The same figures for the last versions of Gambit, so that you see
              when one gets worse.
            </p>
          </div>
          <Versions />
        </section>

        <section className="page rail" aria-labelledby="how">
          <div>
            <h2 id="how" className="display">
              How it was measured
            </h2>
            <p>
              <a href="/comparison.json">Measurements as JSON</a>
            </p>
          </div>
          <ul className="know">
            <li>
              <b>The versions.</b> Gambit {gambit.version},{" "}
              {others
                .map(({ title, version }) => `${title} ${version}`)
                .join(", ")}
              : the newest of each on {measured}.
            </li>
            <li>
              <b>The same for all.</b> One container on one computer (
              {machine.cpu}, {machine.threads} threads, {machine.system}). Each
              agent has been opened before, trusts the folder and does not look
              for updates.
            </li>
            <li>
              <b>Many times.</b> Each is started {rounds} times. They take
              turns, and the middle value counts.
            </li>
            <li>
              <b>What this does not say.</b> Nothing here tells how well an
              agent solves a task. That depends on the model above all, and is
              not part of this page.
            </li>
            <li>
              <b>Try it yourself.</b>{" "}
              <a href="https://github.com/gambit-agent/gambit-docs/tree/master/scripts/compare">
                The scripts
              </a>{" "}
              need only Docker and Bun. If an agent could be set up better, tell
              us.
            </li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
