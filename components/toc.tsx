"use client"

import { useEffect, useState } from "react"

import type { Heading } from "@/lib/markdown"

export function Toc({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState("")

  useEffect(() => {
    const read = () => {
      let last = ""
      for (const { id } of headings) {
        const top =
          document.getElementById(id)?.getBoundingClientRect().top ?? Infinity
        if (top > 140) break
        last = id
      }
      setCurrent(last)
    }
    read()
    addEventListener("scroll", read, { passive: true })
    return () => removeEventListener("scroll", read)
  }, [headings])

  if (headings.length < 2) return <div />
  return (
    <nav aria-label="On this page" className="toc">
      <p>On this page</p>
      <ul>
        {headings.map(({ id, text, level }) => (
          <li key={id} data-level={level}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
