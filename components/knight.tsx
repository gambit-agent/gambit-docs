"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import type { Dot } from "@/lib/knight"

export type Replay = {
  id: string
  name: string
  atOnce: number
  /** The colour of finished agents, and those they have while they cool down from white. */
  color: string
  glow: string[]
  /** The measured run: seconds, and agents finished by then. */
  points: [seconds: number, agents: number][]
}

const IDLE = "#4a1f28"
const WORKING = "#fff3ec"
/** How long a finished agent takes to cool down from white, in seconds. */
const GLOW = 0.2
/** How long the full picture stays before the run starts again, in seconds. */
const REST = 2.5

/** When each agent was finished, in seconds, read off the measured curve. */
function finishTimes(points: Replay["points"], count: number) {
  const times: number[] = []
  for (let i = 1; i < points.length; i++) {
    const [t0, n0] = points[i - 1]
    const [t1, n1] = points[i]
    for (let n = n0 + 1; n <= n1 && times.length < count; n++) {
      times.push(t0 + ((t1 - t0) * (n - n0)) / (n1 - n0))
    }
  }
  return times
}

type Props = { dots: Dot[]; width: number; height: number; replays: Replay[] }

/** Replays measured runs of a workflow in real time: every dot is an agent. */
export function Knight({ dots, width, height, replays }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const seconds = useRef(0)
  const [chosen, setChosen] = useState(replays[0].id)
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)
  const replay = replays.find(({ id }) => id === chosen)!
  const finish = useMemo(
    () => finishTimes(replay.points, dots.length),
    [replay, dots]
  )
  const end = finish.at(-1)!

  // From the foot to the ear, a little ragged. Fixed numbers, so that every run fills it the same way.
  const order = useMemo(
    () =>
      dots
        .map((dot, i) => ({
          dot,
          key: dot.y + (((i * 0.618) % 1) - 0.5) * height * 0.14,
        }))
        .sort((a, b) => b.key - a.key)
        .map(({ dot }) => dot),
    [dots, height]
  )

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)")
    const read = () => setStill(query.matches)
    read()
    query.addEventListener("change", read)
    return () => query.removeEventListener("change", read)
  }, [])

  useEffect(() => {
    const node = canvas.current
    const paint = node?.getContext("2d")
    if (!node || !paint) return

    const draw = () => {
      const now = still ? Infinity : seconds.current
      const scale = node.width / width
      const layers = new Map<string, [Dot, number][]>()
      const put = (color: string, dot: Dot, grow: number) => {
        const layer = layers.get(color)
        if (layer) layer.push([dot, grow])
        else layers.set(color, [[dot, grow]])
      }
      // While the program starts, its first agents come to life one after the other.
      const awake = Math.ceil(replay.atOnce * Math.min(1, now / finish[0]))
      let done = 0
      order.forEach((dot, i) => {
        const cooling = (now - finish[i]) / GLOW
        if (cooling >= 1) put(replay.color, dot, 1)
        else if (cooling >= 0)
          put(
            replay.glow[Math.floor(cooling * replay.glow.length)],
            dot,
            1.25 - cooling * 0.25
          )
        else if (i < done + awake) put(WORKING, dot, 1.05)
        else put(IDLE, dot, 0.72)
        if (cooling >= 0) done++
      })
      paint.clearRect(0, 0, node.width, node.height)
      for (const [color, layer] of layers) {
        paint.fillStyle = color
        paint.beginPath()
        for (const [{ x, y, r }, grow] of layer) {
          paint.moveTo((x + r * grow) * scale, y * scale)
          paint.arc(x * scale, y * scale, r * grow * scale, 0, Math.PI * 2)
        }
        paint.fill()
      }
      if (clock.current)
        clock.current.textContent = `${Math.min(now, end).toFixed(2)} s`
      if (count.current) count.current.textContent = done.toLocaleString("en")
    }

    const sizes = new ResizeObserver(() => {
      const pixels = Math.min(devicePixelRatio, 2)
      node.width = Math.round(node.clientWidth * pixels)
      node.height = Math.round((node.width * height) / width)
      draw()
    })
    sizes.observe(node)

    let frame = 0
    let before = 0
    const tick = (now: number) => {
      // A run is shown at the speed it had, also when the browser drops frames.
      seconds.current += (now - before) / 1000
      before = now
      if (seconds.current > end + REST) seconds.current = 0
      draw()
      frame = requestAnimationFrame(tick)
    }
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting || paused || still) return
      before = performance.now()
      frame = requestAnimationFrame(tick)
    })
    watch.observe(node)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      sizes.disconnect()
    }
  }, [order, finish, end, replay, width, height, paused, still])

  const run = (id: string) => {
    seconds.current = 0
    setPaused(false)
    setChosen(id)
  }

  const results = replays
    .map(
      ({ name, points }) =>
        `${name}: ${finishTimes(points, dots.length).at(-1)!.toFixed(1)} seconds`
    )
    .join(", ")
  return (
    <figure className="knight">
      <canvas
        ref={canvas}
        role="img"
        aria-label={`A chess knight of 1,000 dots, one for each agent of a workflow. The dots light up as the agents finish. ${results}.`}
        style={{ aspectRatio: `${width} / ${height}` }}
      />
      <figcaption>
        <p aria-hidden className="knight-clock">
          <span ref={clock}>0.00 s</span>
          <small>
            <b ref={count}>0</b> of 1,000 agents done
            <br />
            {replay.atOnce} at once
          </small>
        </p>
        <div className="knight-controls">
          {replays.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosen}
              onClick={() => run(id)}
            >
              {name}
            </button>
          ))}
          {!still && (
            <span className="ml-auto flex gap-[1.2rem]">
              <button type="button" onClick={() => run(chosen)}>
                again
              </button>
              <button
                type="button"
                className="min-w-10"
                onClick={() => setPaused(!paused)}
              >
                {paused ? "play" : "pause"}
              </button>
            </span>
          )}
        </div>
        <p>
          Real runs at real speed. The simulated model answers at once, so what
          you see is Gambit alone.
        </p>
      </figcaption>
    </figure>
  )
}
