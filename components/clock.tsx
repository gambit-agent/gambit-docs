import {
  agentsOf,
  axisFor,
  measured,
  peakOf,
  secondsOf,
  type Run,
} from "@/lib/measured"

import { Chart, type Line } from "./chart"
import { Stamp } from "./ink"
import { Tabs } from "./tabs"

const NEW = "0.27"
const OLD = "0.25"

/** Points of a run: time and finished agents, or time and memory. */
const line = (
  name: string,
  run: Run,
  column: 1 | 2,
  more?: Partial<Line>
): Line => ({
  name,
  points: run.points.map((point) => [point[0], point[column]]),
  after: "done",
  ...more,
})
const starts = (points: number[][]) => points.at(-1)![1]
const number = (value: number) => value.toLocaleString("en")

const { new: now, old: before, session, instant } = measured
/** The time axis ends where the longest run does. */
const until = (...runs: Run[]) => {
  const longest = Math.max(...runs.map((run) => run.points.at(-1)![0]))
  const { marks } = axisFor(longest)
  return {
    max: longest,
    marks: marks.filter((mark) => mark <= longest),
    unit: "s",
    digits: 1,
  }
}

export function Clock() {
  const newStarts = starts(measured.starts.new)
  const oldStarts = starts(measured.starts.old)
  const tabs = [
    {
      id: "starts",
      label: "Starts",
      text: (
        <>
          <Stamp>{newStarts} starts</Stamp> in one second, one after the other,
          each until the first screen is there. {OLD} managed {oldStarts}.
        </>
      ),
      chart: (
        <Chart
          label="Starts within one second"
          start={500}
          x={{
            max: 1000,
            marks: [0, 250, 500, 750, 1000],
            unit: "ms",
            digits: 0,
          }}
          y={{ ...axisFor(newStarts), unit: "starts" }}
          lines={[
            {
              name: NEW,
              main: true,
              points: measured.starts.new as Line["points"],
            },
            { name: OLD, points: measured.starts.old as Line["points"] },
          ]}
        />
      ),
    },
    {
      id: "agents",
      label: "1,000 agents",
      text: (
        <>
          <Stamp>{Math.round(secondsOf(now))} seconds</Stamp> for a workflow of
          1,000 agents, with {now.at_once} at work at once. {OLD} could have{" "}
          {before.at_once} at once and took {Math.round(secondsOf(before))}{" "}
          seconds. When the model answers at once, only the work of Gambit is
          left: {secondsOf(instant.new).toFixed(1)} against{" "}
          {secondsOf(instant.old).toFixed(1)} seconds.
        </>
      ),
      chart: (
        <Chart
          label="Agents finished over time"
          start={secondsOf(now) * 0.75}
          x={until(now, before)}
          y={{ ...axisFor(agentsOf(now)), unit: "agents" }}
          lines={[line(NEW, now, 1, { main: true }), line(OLD, before, 1)]}
        />
      ),
    },
    {
      id: "memory",
      label: "Memory",
      text: (
        <>
          <Stamp>{peakOf(now)} MB</Stamp> at most for the same 1,000 agents,
          with four times as many at work at once. {OLD} needed {peakOf(before)}{" "}
          MB.
        </>
      ),
      chart: (
        <Chart
          label="Memory while 1,000 agents work"
          start={secondsOf(now) * 0.9}
          x={until(now, before)}
          y={{ ...axisFor(peakOf(before)), unit: "MB" }}
          lines={[line(NEW, now, 2, { main: true }), line(OLD, before, 2)]}
        />
      ),
    },
    {
      id: "session",
      label: "3,000 agents",
      text: (
        <>
          <Stamp>{number(agentsOf(session))} agents</Stamp> in{" "}
          {Math.round(secondsOf(session))} seconds and {peakOf(session)} MB:
          three workflows side by side, with {session.at_once} agents at work at
          once.
        </>
      ),
      chart: (
        <Chart
          label="Agents finished over time, in three workflows"
          start={secondsOf(session) / 2}
          x={until(session)}
          y={{ ...axisFor(agentsOf(session)), unit: "agents" }}
          lines={[line(NEW, session, 1, { main: true })]}
        />
      ),
    },
  ]
  return (
    <Tabs
      label="Measurements"
      tabs={tabs.map(({ id, label, text, chart }) => ({
        id,
        label,
        content: (
          <>
            <p className="clock-text">{text}</p>
            {chart}
          </>
        ),
      }))}
    />
  )
}
