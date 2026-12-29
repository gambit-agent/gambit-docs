/**
 * One run with real agents, on 2026-12-28. It is not part of scripts/measure: a real provider is a little
 * faster or slower every time.
 */
const FACTS = [
  { value: "34 s", what: "until all 1,000 were done, 64 at once" },
  { value: "$1.50", what: "about, for all of them together" },
  { value: "127 MB", what: "of memory at most" },
  { value: "998", what: "answers passed a simple check" },
]

export function RealRun() {
  return (
    <dl className="real-run">
      {FACTS.map(({ value, what }) => (
        <div key={value}>
          <dt className="display">{value}</dt>
          <dd>{what}</dd>
        </div>
      ))}
    </dl>
  )
}
