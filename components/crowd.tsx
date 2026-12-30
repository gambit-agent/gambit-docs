/** Agents drawn one dot each, all at the same size, so that the rows can be compared by eye. */
import { agentsOf, measured, peakOf, secondsOf } from "@/lib/measured"

const { new: workflow, session, swarm } = measured

const COLUMNS = 100
const RUNS = [
  {
    count: 50,
    size: 3,
    name: "A batch",
    text: "Up to 50 different tasks, 16 at once, or 32 that only read.",
  },
  {
    count: 1000,
    size: 4.2,
    name: "A list",
    text: "Ask for something about every file. Each gets an agent of its own, up to 1,000, and you get the finished list.",
  },
  {
    count: 1000,
    size: 4.2,
    name: "A workflow",
    text: "Up to 1,000 agents in steps, 16 at once by default and 64 at most.",
    measured: `${peakOf(workflow)} MB of memory at peak with 1,000 agents, ${workflow.at_once} at once`,
  },
  {
    count: 3000,
    size: 5.6,
    name: "A session",
    text: "Workflows run side by side. Here are three of 1,000, with 192 agents at work at once.",
    measured: `${peakOf(session)} MB of memory at peak, all ${agentsOf(session).toLocaleString("en")} done in ${Math.round(secondsOf(session))} seconds`,
  },
  {
    count: 10000,
    size: 7,
    name: "/swarm",
    text: "A lead plans the job and starts specialists that write to each other. More come with every task they find, and others check the result. There is no limit: your computer decides how many work at once.",
    measured: `${swarm.peak_mb} MB of memory at peak with 10,000 agents and ${swarm.tasks.toLocaleString("en")} tasks, ${swarm.at_once} at once`,
  },
]

export function Crowd() {
  return (
    <ul className="crowd">
      {RUNS.map(({ count, size, name, text, measured }) => (
        <li key={name}>
          <div>
            <h3>
              <b style={{ fontSize: `${size}rem` }}>
                {count.toLocaleString("en")}
              </b>{" "}
              {name}
            </h3>
            <p>{text}</p>
            {measured && <p className="text-gold">{measured}</p>}
          </div>
          <Dots count={count} />
        </li>
      ))}
    </ul>
  )
}

function Dots({ count }: { count: number }) {
  const rows = Math.ceil(count / COLUMNS)
  const id = `dots-${count}`
  return (
    <svg aria-hidden viewBox={`0 0 ${COLUMNS} ${rows}`} className="w-full">
      <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
        <circle cx="0.5" cy="0.5" r="0.32" fill="#e8324c" />
      </pattern>
      <rect
        width={Math.min(count, COLUMNS)}
        height={rows}
        fill={`url(#${id})`}
      />
    </svg>
  )
}
