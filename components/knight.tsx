"use client"

import { useEffect, useRef, useState } from "react"

import type { Dot } from "@/lib/knight"

const IDLE = "#4a1f28"
const DONE = "#e8324c"
const WORKING = "#fff3ec"
/** How long the picture stays full before it starts again, in seconds. */
const REST = 4
/** Where the picture stands still for people who do not want motion. */
const STILL = 0.62

type Run = {
  /** Dots in the order they get their turn: from the foot to the ear. */
  queue: number[]
  next: number
  working: { dot: number; age: number; needs: number }[]
  done: number[]
  rest: number
}

function start(dots: Dot[], height: number): Run {
  const queue = dots
    .map((dot, i) => ({
      i,
      key: dot.y + (Math.random() - 0.5) * height * 0.14,
    }))
    .sort((a, b) => b.key - a.key)
    .map(({ i }) => i)
  return { queue, next: 0, working: [], done: [], rest: 0 }
}

function step(run: Run, atOnce: number, seconds: number) {
  run.working = run.working.filter((work) => {
    work.age += seconds
    if (work.age < work.needs) return true
    run.done.push(work.dot)
    return false
  })
  while (run.working.length < atOnce && run.next < run.queue.length) {
    run.working.push({
      dot: run.queue[run.next++],
      age: 0,
      needs: 0.5 + Math.random() * 1.1,
    })
  }
}

export function Knight({
  dots,
  width,
  height,
}: {
  dots: Dot[]
  width: number
  height: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const run = useRef<Run | null>(null)
  const [atOnce, setAtOnce] = useState(64)
  const [paused, setPaused] = useState(false)
  const [still, setStill] = useState(false)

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
    run.current ??= start(dots, height)

    const draw = () => {
      const state = run.current!
      const scale = node.width / width
      paint.clearRect(0, 0, node.width, node.height)
      const circle = (i: number, grow: number) => {
        const { x, y, r } = dots[i]
        paint.moveTo((x + r * grow) * scale, y * scale)
        paint.arc(x * scale, y * scale, r * grow * scale, 0, Math.PI * 2)
      }
      paint.fillStyle = IDLE
      paint.beginPath()
      for (let q = state.next; q < state.queue.length; q++)
        circle(state.queue[q], 0.72)
      paint.fill()
      paint.fillStyle = DONE
      paint.beginPath()
      for (const i of state.done) circle(i, 1)
      paint.fill()
      paint.fillStyle = WORKING
      paint.beginPath()
      for (const work of state.working) {
        circle(
          work.dot,
          0.9 + 0.45 * Math.sin((work.age / work.needs) * Math.PI)
        )
      }
      paint.fill()
      if (count.current)
        count.current.textContent = state.done.length.toLocaleString("en")
    }

    const fit = () => {
      const pixels = Math.min(devicePixelRatio, 2)
      node.width = Math.round(node.clientWidth * pixels)
      node.height = Math.round((node.width * height) / width)
      draw()
    }
    const sizes = new ResizeObserver(fit)
    sizes.observe(node)

    if (still) {
      const state = (run.current = start(dots, height))
      state.done = state.queue.slice(0, Math.round(dots.length * STILL))
      state.next = state.done.length
      step(state, atOnce, 0)
      for (const work of state.working) work.age = work.needs / 2
      draw()
      return () => sizes.disconnect()
    }

    let frame = 0
    let before = 0
    let visible = false
    const tick = (now: number) => {
      const seconds = Math.min(0.1, (now - before) / 1000)
      before = now
      const state = run.current!
      step(state, atOnce, seconds)
      if (state.done.length === dots.length && (state.rest += seconds) > REST) {
        run.current = start(dots, height)
      }
      draw()
      frame = requestAnimationFrame(tick)
    }
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      visible = entry.isIntersecting
      if (visible && !paused) {
        before = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    watch.observe(node)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      sizes.disconnect()
    }
  }, [dots, width, height, atOnce, paused, still])

  return (
    <figure className="knight">
      <canvas
        ref={canvas}
        role="img"
        aria-label="A chess knight made of 1,000 dots. The dots light up a few at a time, as agents of a workflow do their work."
        style={{ aspectRatio: `${width} / ${height}` }}
      />
      <figcaption>
        <p>
          <span
            ref={count}
            aria-hidden
            className="font-bold text-text tabular-nums"
          >
            0
          </span>
          <span aria-hidden> of </span>1,000 dots, one for each agent a workflow
          can have. How many work at once is up to you:
        </p>
        <div className="knight-controls">
          {[16, 64].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={atOnce === n}
              onClick={() => setAtOnce(n)}
            >
              {n} at once
            </button>
          ))}
          {!still && (
            <button
              type="button"
              className="ml-auto"
              onClick={() => setPaused(!paused)}
            >
              {paused ? "play" : "pause"}
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  )
}
