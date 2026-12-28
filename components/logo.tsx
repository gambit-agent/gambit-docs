/** The logo of Gambit's start screen (LOGO in blood/tui/render.blood). */
const ROWS = ["█▀▀ ▄▀█ █▀▄▀█ █▄▄ █ ▀█▀", "█▄█ █▀█ █ ▀ █ █▄█ █  █ "]
const WIDTH = ROWS[0].length

function path() {
  let d = ""
  ROWS.forEach((row, r) => {
    ;[...row].forEach((cell, x) => {
      if (cell === "█") d += `M${x} ${r * 2}h1v2h-1z`
      if (cell === "▀") d += `M${x} ${r * 2}h1v1h-1z`
      if (cell === "▄") d += `M${x} ${r * 2 + 1}h1v1h-1z`
    })
  })
  return d
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 4`}
      role="img"
      aria-label="Gambit"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
    >
      <path d={path()} />
    </svg>
  )
}
