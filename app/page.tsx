import Link from "next/link"

import { Bench } from "@/components/bench"
import { Clock } from "@/components/clock"
import { Crowd } from "@/components/crowd"
import { DemoVideo } from "@/components/demo-video"
import { Stamp } from "@/components/ink"
import { Install } from "@/components/install"
import { Knight, type Replay } from "@/components/knight"
import { RealRun } from "@/components/real-run"
import { Shot } from "@/components/shot"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Tabs } from "@/components/tabs"
import { featureCount, wall } from "@/lib/features"
import {
  FIRST_SCREEN,
  MACHINE,
  measured,
  SYSTEM,
  NEW,
  OLD,
  peakOf,
  TIMES_SOONER,
} from "@/lib/measured"
import { KNIGHT_HEIGHT, KNIGHT_WIDTH, knightDots } from "@/lib/knight"
import { BLOOD_URL, REPO_URL, VERSION } from "@/lib/site"

/** The new way and the old one, for the knight. */
const REPLAYS: Replay[] = [
  {
    id: "new",
    name: `${NEW} Blood`,
    color: "#e8324c",
    glow: ["#ffe1dc", "#ffa9ad", "#ff6b7a"],
    run: measured.instant.new,
  },
  {
    id: "old",
    name: `${OLD} TypeScript`,
    color: "#9a9791",
    glow: ["#f3efe6", "#d8d4cc", "#b8b4ad"],
    run: measured.instant.old,
  },
].map(({ run, ...more }) => ({
  ...more,
  atOnce: run.at_once,
  points: run.points.map(([seconds, agents]) => [seconds, agents]),
}))

const LOOKS = [
  {
    id: "work",
    label: "Work",
    name: "conversation.png",
    alt: "A conversation with two edits. The sidebar shows the todo list, the changed files and the cost",
  },
  {
    id: "agents",
    label: "Agents",
    name: "activity.png",
    alt: "Three agents at work, and what the first one is doing",
  },
  {
    id: "side",
    label: "On the side",
    name: "side.png",
    alt: "A question asked beside the conversation, and its answer, while the main work goes on",
  },
  {
    id: "changes",
    label: "Changes",
    name: "changes.png",
    alt: "The view of all changes, with one file open",
  },
  {
    id: "review",
    label: "Review",
    name: "review.png",
    alt: "The result of a review: one important problem, with the line, who it hits and why",
  },
  {
    id: "settings",
    label: "Settings",
    name: "settings.png",
    alt: "The settings: a model for each kind of agent, and how Gambit works and looks",
  },
]

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="page hero">
          <div className="min-w-0">
            <h1 className="display">
              Thousands <br />
              of agents. <br />
              <span className="whitespace-nowrap text-red">
                Starts in {FIRST_SCREEN} ms.
              </span>
            </h1>
            <p className="lead">
              Gambit is a coding agent for the terminal. It is written in Blood,
              a language that compiles to <Stamp>native code</Stamp> and has no
              garbage collector. So it is on your screen at once and has room
              for a crowd: <Stamp>1,000 agents</Stamp> in {peakOf(measured.new)}{" "}
              MB of memory.
            </p>
            <Install />
            <p className="hero-links">
              <Link href="/docs">Read the docs</Link>
              <a href={REPO_URL}>See the code on GitHub</a>
              <span>Version {VERSION}, MIT</span>
            </p>
          </div>
          <Knight
            dots={knightDots()}
            width={KNIGHT_WIDTH}
            height={KNIGHT_HEIGHT}
            replays={REPLAYS}
          />
        </section>

        <section className="page rail" aria-labelledby="speed">
          <div>
            <h2 id="speed" className="display">
              Close to the machine
            </h2>
            <p>
              Gambit is on your screen <Stamp>about {TIMES_SOONER} times</Stamp>{" "}
              sooner than it used to be.
            </p>
            <p>
              Gambit used to be TypeScript. Version 0.27 is a complete rewrite
              in <a href={BLOOD_URL}>Blood</a>, which compiles to native code
              and has no garbage collector. No JavaScript engine has to start
              first, and none sits in memory while you work.
            </p>
          </div>
          <div>
            <Bench />
            <p className="fine">
              Release programs on {SYSTEM} ({MACHINE}). The middle one of 41
              starts each, with a short rest between them and without the look
              for a newer release. On other systems {NEW} takes 12 to 15 MB on
              disk, and {OLD} took 149 to 173.
            </p>
          </div>
        </section>

        <section className="page rail" aria-labelledby="clock">
          <div>
            <h2 id="clock" className="display">
              Against the clock
            </h2>
            <p>
              The same computer and the same work, for Gambit in Blood and
              Gambit in TypeScript. Each version runs as many agents at once as
              it can.
            </p>
            <p>
              <a href="/measurements.json">Measurements as JSON</a>
            </p>
          </div>
          <div>
            <Clock />
            <p className="fine mt-6">
              Recorded on {SYSTEM} ({MACHINE}). A simulated model answers every
              agent after half a second, so this shows what Gambit itself needs,
              not how fast a real provider is.
            </p>
          </div>
        </section>

        <section className="page rail" aria-labelledby="real">
          <div>
            <h2 id="real" className="display">
              And for real
            </h2>
            <p>
              Then we asked a real model: one agent for each of 1,000 pieces of
              Gambit&apos;s own code. Each read its piece with a tool and said
              in one line what it does.
            </p>
            <p>
              <a href="/real-run.txt">All 1,000 answers</a>
            </p>
          </div>
          <div>
            <RealRun />
            <p className="fine">
              One run, with tiny tasks on a very fast host, so do not expect
              this from all real work. Gambit 0.28.0 on Windows, with
              deepseek/deepseek-v4.1-flash-1214:nitro through OpenRouter, for
              about $2. The pieces have up to 40 lines and come from 280 files.
              The check was a script: is the name in the answer really in the
              piece? It does not say that the whole answer is right.
            </p>
          </div>
        </section>

        <section className="page rail" aria-labelledby="scale">
          <div>
            <h2 id="scale" className="display">
              Bring a crowd
            </h2>
            <p>
              One agent on the side, a workflow that goes through every module
              you have, or a swarm that grows until the job is done. You keep
              talking to Gambit while they work.
            </p>
            <p>
              <Link href="/docs/agents">How agents work</Link>
            </p>
          </div>
          <div>
            <Crowd />
            <p className="fine">
              Every dot is one agent. Measured with a simulated model that
              answers within half a second, so the figures show what Gambit
              itself needs, not how fast a real provider is.
            </p>
          </div>
        </section>

        <section className="ink-band" aria-labelledby="look">
          <div className="page">
            <h2 id="look" className="display">
              This is it, running
            </h2>
            <DemoVideo />
          </div>
        </section>

        <section className="page looks" aria-label="Screenshots">
          <Tabs
            label="Screenshots"
            tabs={LOOKS.map(({ id, label, name, alt }) => ({
              id,
              label,
              content: <Shot name={name} alt={alt} />,
            }))}
          />
        </section>

        <section className="wall-section" aria-labelledby="features">
          <div className="page">
            <h2 id="features" className="display">
              {featureCount} things it can do
            </h2>
            <p className="lead">
              All of this is in one program of less than 20&nbsp;MB. Pick one to
              read how it works.
            </p>
          </div>
          <div className="wall">
            {wall.map(({ title, features }) => (
              <section key={title} aria-label={title} className="contents">
                <h3 className="display">{title}</h3>
                {features.map(({ name, detail, href }) => (
                  <Link key={name} href={href} prefetch={false}>
                    <b>{name}</b>
                    <span>{detail}</span>
                  </Link>
                ))}
              </section>
            ))}
          </div>
        </section>

        <section className="page rail" aria-labelledby="know">
          <div>
            <h2 id="know" className="display">
              Good to know
            </h2>
          </div>
          <ul className="know">
            <li>
              <b>It acts by itself in folders you trust.</b> There, Gambit
              starts in Auto mode: it edits files and runs commands without
              asking.{" "}
              <Link href="/docs/permissions">Other modes and rules</Link> hold
              it back. They are guard rails. On Linux, a{" "}
              <Link href="/docs/sandbox">sandbox</Link> can also confine what
              commands do, once you turn it on.
            </li>
            <li>
              <b>Blood is a young language.</b> Nobody has audited its
              encryption code, which protects your API keys on their way to the
              provider.
            </li>
            <li>
              <b>You bring the model.</b> Gambit is free. Your provider charges
              for what the agents use, and{" "}
              <Link href="/docs/using-gambit#costs">you can set a limit</Link>.
            </li>
          </ul>
        </section>

        <section className="ink-band ink-end" aria-labelledby="get">
          <div className="page">
            <div className="ink-card">
              <h2 id="get" className="display">
                Get Gambit
              </h2>
              <Install />
              <p>
                Then run <code>gambit</code> in your project.{" "}
                <Link href="/docs/install">All ways to install</Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
