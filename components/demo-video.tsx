"use client"

import { useEffect, useRef } from "react"

/** Plays by itself while it is in view, unless the visitor prefers less motion. */
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const node = video.current
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let stoppedByUser = false
    let stoppedByUs = false
    const onPause = () => {
      if (!stoppedByUs) stoppedByUser = true
      stoppedByUs = false
    }
    const onPlay = () => (stoppedByUser = false)
    node.addEventListener("pause", onPause)
    node.addEventListener("play", onPlay)
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stoppedByUser) node.play().catch(() => {})
        if (!entry.isIntersecting && !node.paused) {
          stoppedByUs = true
          node.pause()
        }
      },
      { threshold: 0.35 }
    )
    watch.observe(node)
    return () => {
      watch.disconnect()
      node.removeEventListener("pause", onPause)
      node.removeEventListener("play", onPlay)
    }
  }, [])

  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      controls
      preload="none"
      poster="/media/demo-poster.webp"
      width={1272}
      height={796}
      aria-label="Gambit in a terminal: the start screen, a question and its answer, the model list and /context. There is no sound."
    >
      <source src="/media/demo.webm" type="video/webm" />
      <source src="/media/demo.mp4" type="video/mp4" />
    </video>
  )
}
