import { Stamp } from "./ink"

/** Gambit 0.27.0 in Blood against 0.25.0 in TypeScript. Bars are drawn to scale. */
const ROWS = [
  {
    what: "Interface on screen",
    now: 1.5,
    before: 149,
    unit: "ms",
    note: "100 times faster",
  },
  { what: "gambit --version", now: 0.9, before: 99, unit: "ms" },
  { what: "Memory after the start", now: 13, before: 76, unit: "MB" },
  {
    what: "Size of the program",
    now: 14,
    before: 180,
    unit: "MB",
    nowText: "11 to 14",
    beforeText: "149 to 180",
  },
]

export function Bench() {
  return (
    <div
      className="bench"
      role="table"
      aria-label="Gambit 0.27.0 in Blood against 0.25.0 in TypeScript"
    >
      <div role="row" className="bench-head">
        <span role="columnheader">0.27.0 against 0.25.0</span>
        <span role="columnheader" className="text-link">
          Blood
        </span>
        <span role="columnheader">TypeScript</span>
      </div>
      {ROWS.map(({ what, now, before, unit, note, nowText, beforeText }) => (
        <div role="row" key={what}>
          <span role="rowheader">
            {what}
            {note && <Stamp>{note}</Stamp>}
          </span>
          <span role="cell" className="bench-now">
            {nowText ?? now} {unit}
          </span>
          <span role="cell" className="bench-before">
            {beforeText ?? before} {unit}
          </span>
          <span aria-hidden className="bench-bar">
            <i style={{ width: `${(now / before) * 100}%` }} />
          </span>
        </div>
      ))}
    </div>
  )
}
