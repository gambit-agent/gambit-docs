import { measured, NEW, OLD } from "@/lib/measured"

const { new: now, old: before } = measured.start

/** Gambit in Blood against Gambit in TypeScript, on Linux x64. Bars are drawn to scale. */
const ROWS = [
  { what: "First screen", key: "screen_ms", unit: "ms", digits: 1 },
  { what: "gambit --version", key: "version_ms", unit: "ms", digits: 1 },
  { what: "Memory at start", key: "memory_mb", unit: "MB", digits: 0 },
  { what: "Size on disk", key: "size_mb", unit: "MB", digits: 0 },
] as const

/** Rounded down, so that the page never promises more than was measured. */
const times = (ratio: number) =>
  ratio < 10 ? Math.floor(ratio * 10) / 10 : Math.floor(ratio)

export function Bench() {
  return (
    <div
      className="bench"
      role="table"
      aria-label={`Gambit ${NEW} in Blood against ${OLD} in TypeScript`}
    >
      <div role="row" className="bench-head">
        <span role="columnheader">less is better</span>
        <span role="columnheader" className="bench-scale">
          {OLD} (100%)
        </span>
        <span role="columnheader">gain</span>
        <span role="columnheader">{NEW}</span>
        <span role="columnheader">{OLD}</span>
      </div>
      {ROWS.map(({ what, key, unit, digits }) => (
        <div role="row" key={what}>
          <span role="rowheader">{what}</span>
          <span aria-hidden className="bench-bar">
            <i style={{ width: `${(now[key] / before[key]) * 100}%` }} />
          </span>
          <span role="cell" className="text-link">
            {times(before[key] / now[key])}×
          </span>
          <span role="cell">
            {now[key].toFixed(digits)} {unit}
          </span>
          <span role="cell" className="text-mute">
            {before[key].toFixed(0)} {unit}
          </span>
        </div>
      ))}
    </div>
  )
}
