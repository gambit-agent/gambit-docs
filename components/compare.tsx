import {
  comparison,
  type FigureKey,
  ranked,
  show,
  valueOf,
} from "@/lib/comparison"

/** One figure of all agents as bars from zero, drawn to scale, the least first. */
export function Compare({
  figure,
  unit,
  label,
}: {
  figure: FigureKey
  unit: string
  label: string
}) {
  const rows = ranked(figure)
  const most = valueOf(rows.at(-1)!, figure)
  return (
    <div className="versus" role="table" aria-label={label}>
      {rows.map((row) => {
        const value = valueOf(row, figure)
        return (
          <div
            role="row"
            key={row.agent}
            data-main={row.agent === "gambit" || undefined}
          >
            <span role="rowheader">{row.title}</span>
            <span aria-hidden className="versus-bar">
              <i style={{ width: `${(value / most) * 100}%` }} />
            </span>
            <span role="cell">
              {show(value)} {unit}
            </span>
          </div>
        )
      })}
    </div>
  )
}

const HISTORY = [
  { key: "size_mb", label: "Size", unit: "MB" },
  { key: "screen_ms", label: "First screen", unit: "ms" },
  { key: "idle_mb", label: "Memory, idle", unit: "MB" },
  { key: "turn_ms", label: "Per step", unit: "ms" },
  { key: "request_kb", label: "First request", unit: "kB" },
] as const

/** The last releases of Gambit, measured in the same run, so that they can be held against each other. */
export function Versions() {
  return (
    <div className="versions">
      <table>
        <caption className="sr-only">Gambit from release to release</caption>
        <thead>
          <tr>
            <th scope="col">Version</th>
            {HISTORY.map(({ key, label, unit }) => (
              <th scope="col" key={key}>
                {label}, {unit}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.versions.toReversed().map((row) => (
            <tr key={row.version}>
              <th scope="row">
                {row.version} <small>{row.released}</small>
              </th>
              {HISTORY.map(({ key }) => (
                <td key={key}>{show(valueOf(row, key))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
