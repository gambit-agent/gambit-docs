import measured from "@/public/measurements.json"

import { Chart, type Line } from "./chart"
import { Stamp } from "./ink"
import { Tabs } from "./tabs"

const NEW = "0.27"
const OLD = "0.25"

type Run = (typeof measured)["new"]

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
const agents = (run: Run) => run.points.at(-1)![1]
const peak = (run: Run) =>
  Math.round(Math.max(...run.points.map((point) => point[2])))
const doneIn = (run: Run) =>
  Math.round(run.points.find((point) => point[1] === agents(run))![0])
const exact = (run: Run) =>
  run.points.find((point) => point[1] === agents(run))![0].toFixed(1)
const starts = (points: number[][]) => points.at(-1)![1]
const number = (value: number) => value.toLocaleString("en")

const { new: now, old: before, session, instant } = measured
const half = (max: number) => [0, max / 4, max / 2, (max * 3) / 4, max]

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
          y={{ max: 700, marks: [0, 200, 400, 600], unit: "starts" }}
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
          <Stamp>{doneIn(now)} seconds</Stamp> for a workflow of 1,000 agents,
          with {now.at_once} at work at once. {OLD} could have {before.at_once}{" "}
          at once and took {doneIn(before)} seconds. When the model answers at
          once, only the work of Gambit is left: {exact(instant.new)} against{" "}
          {exact(instant.old)} seconds.
        </>
      ),
      chart: (
        <Chart
          label="Agents finished over time"
          start={7}
          x={{ max: 34, marks: [0, 10, 20, 30], unit: "s", digits: 1 }}
          y={{ max: 1000, marks: half(1000), unit: "agents" }}
          lines={[line(NEW, now, 1, { main: true }), line(OLD, before, 1)]}
        />
      ),
    },
    {
      id: "memory",
      label: "Memory",
      text: (
        <>
          <Stamp>{peak(now)} MB</Stamp> at most for the same 1,000 agents, with
          four times as many at work at once. {OLD} needed {peak(before)} MB.
        </>
      ),
      chart: (
        <Chart
          label="Memory while 1,000 agents work"
          start={9}
          x={{ max: 34, marks: [0, 10, 20, 30], unit: "s", digits: 1 }}
          y={{ max: 300, marks: [0, 100, 200, 300], unit: "MB" }}
          lines={[line(NEW, now, 2, { main: true }), line(OLD, before, 2)]}
        />
      ),
    },
    {
      id: "session",
      label: "3,000 agents",
      text: (
        <>
          <Stamp>{number(agents(session))} agents</Stamp> in {doneIn(session)}{" "}
          seconds and {peak(session)} MB: three workflows side by side, with{" "}
          {session.at_once} agents at work at once.
        </>
      ),
      chart: (
        <Chart
          label="Agents finished over time, in three workflows"
          start={5}
          x={{ max: 11, marks: [0, 2, 4, 6, 8, 10], unit: "s", digits: 1 }}
          y={{ max: 3000, marks: [0, 1000, 2000, 3000], unit: "agents" }}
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
