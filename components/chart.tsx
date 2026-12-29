"use client"

import { useId, useState } from "react"

export type Line = {
  name: string
  /** The one the chart is about is red with a dotted ground, the others are grey. */
  main?: boolean
  points: [x: number, y: number][]
  /** Said in place of a value after the last point. */
  after?: string
}

type Props = {
  label: string
  lines: Line[]
  /** The largest values of the axes, and where they have marks. */
  x: { max: number; marks: number[]; unit: string; digits: number }
  y: { max: number; marks: number[]; unit: string }
  /** Where the cursor stands at first. */
  start: number
}

const STEPS = 100

function valueAt({ points }: Line, x: number) {
  const next = points.findIndex(([at]) => at >= x)
  if (next < 0) return undefined
  if (next === 0) return points[0][1]
  const [x1, y1] = points[next - 1]
  const [x2, y2] = points[next]
  return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)
}

export function Chart({ label, lines, x, y, start }: Props) {
  const [cursor, setCursor] = useState(start)
  const help = useId()
  const number = (value: number) => Math.round(value).toLocaleString("en")
  const time = `${cursor.toFixed(x.digits)} ${x.unit}`
  const read = lines.map((line) => {
    const value = valueAt(line, cursor)
    return {
      line,
      value,
      text: value === undefined ? line.after : `${number(value)} ${y.unit}`,
    }
  })

  const across = (at: number) => (at / x.max) * 100
  const up = (at: number) => (1 - at / y.max) * 100
  const move = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    setCursor(
      Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * x.max
    )
  }
  const onKey = (event: React.KeyboardEvent) => {
    const step = (x.max / STEPS) * (event.shiftKey ? 10 : 1)
    const to = {
      ArrowRight: cursor + step,
      ArrowUp: cursor + step,
      ArrowLeft: cursor - step,
      ArrowDown: cursor - step,
      Home: 0,
      End: x.max,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setCursor(Math.max(0, Math.min(x.max, to)))
  }

  return (
    <div className="chart">
      <p className="chart-read">
        <span>{time}</span>
        {read.map(({ line, text }) => (
          <span key={line.name} data-main={line.main}>
            <i aria-hidden /> {line.name} <b>{text}</b>
          </span>
        ))}
      </p>
      <div className="chart-body">
        <div
          className="chart-plot"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-describedby={help}
          aria-valuemin={0}
          aria-valuemax={x.max}
          aria-valuenow={Number(cursor.toFixed(2))}
          aria-valuetext={`${time}: ${read.map(({ line, text }) => `${line.name} ${text}`).join(", ")}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            move(event)
          }}
          onPointerMove={move}
          onKeyDown={onKey}
        >
          {y.marks.map((mark) => (
            <span
              key={mark}
              className="chart-grid"
              style={{ top: `${up(mark)}%` }}
            >
              <small>{mark.toLocaleString("en")}</small>
            </span>
          ))}
          <div className="chart-draw">
            {lines.map((line) => {
              const path = line.points.map(([a, b]) => `${across(a)} ${up(b)}`)
              const ends = [
                `${across(line.points.at(-1)![0])}% 100%`,
                "0% 100%",
              ]
              return (
                <div key={line.name} data-main={line.main}>
                  {line.main && (
                    <div
                      className="chart-dots"
                      style={{
                        clipPath: `polygon(${[...path.map((p) => p.replace(" ", "% ") + "%"), ...ends].join(",")})`,
                      }}
                    />
                  )}
                  <svg
                    aria-hidden
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    <path
                      d={`M${path.join("L")}`}
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              )
            })}
          </div>
          <span
            className="chart-cursor"
            style={{ left: `${across(cursor)}%` }}
          />
          {read.map(
            ({ line, value }) =>
              value !== undefined && (
                <span
                  key={line.name}
                  className="chart-point"
                  data-main={line.main}
                  style={{ left: `${across(cursor)}%`, top: `${up(value)}%` }}
                />
              )
          )}
        </div>
        <div className="chart-x" aria-hidden>
          {x.marks.map((mark) => (
            <small key={mark} style={{ left: `${across(mark)}%` }}>
              {mark.toLocaleString("en")} {x.unit}
            </small>
          ))}
        </div>
      </div>
      <p id={help} className="chart-help">
        <span aria-hidden>▸</span> drag or use ← → to read it
      </p>
    </div>
  )
}
