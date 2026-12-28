/** Gambit 0.27.0 in Blood against 0.25.0 in TypeScript, on Linux x64. Bars are drawn to scale. */
const ROWS = [
  { what: "First screen", now: 1.5, before: 149, unit: "ms", times: "100×" },
  { what: "gambit --version", now: 0.9, before: 99, unit: "ms", times: "110×" },
  { what: "Memory at start", now: 13, before: 76, unit: "MB", times: "5.8×" },
  { what: "Size on disk", now: 13, before: 180, unit: "MB", times: "13×" },
]

export function Bench() {
  return (
    <div
      className="bench"
      role="table"
      aria-label="Gambit 0.27.0 in Blood against 0.25.0 in TypeScript"
    >
      <div role="row" className="bench-head">
        <span role="columnheader">less is better</span>
        <span role="columnheader" className="bench-scale">
          0.25 (100%)
        </span>
        <span role="columnheader">less</span>
        <span role="columnheader">0.27</span>
        <span role="columnheader">0.25</span>
      </div>
      {ROWS.map(({ what, now, before, unit, times }) => (
        <div role="row" key={what}>
          <span role="rowheader">{what}</span>
          <span aria-hidden className="bench-bar">
            <i style={{ width: `${(now / before) * 100}%` }} />
          </span>
          <span role="cell" className="text-link">
            {times}
          </span>
          <span role="cell">
            {now} {unit}
          </span>
          <span role="cell" className="text-mute">
            {before} {unit}
          </span>
        </div>
      ))}
    </div>
  )
}
