"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"

import type { SearchEntry } from "@/app/search-index.json/route"

const MOST = 12

function find(entries: SearchEntry[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return entries
    .map((entry) => {
      const heading = entry.heading.toLowerCase()
      const text = entry.text.toLowerCase()
      const page = entry.page.toLowerCase()
      let score = 0
      for (const word of words) {
        const here =
          (heading.startsWith(word) ? 12 : heading.includes(word) ? 8 : 0) +
          (page.includes(word) ? 3 : 0) +
          Math.min(3, text.split(word).length - 1)
        if (!here) return { entry, score: 0 }
        score += here
      }
      if (words.length > 1 && text.includes(words.join(" "))) score += 8
      // Old release notes mention everything, so they come after the guides.
      return {
        entry,
        score: entry.href.startsWith("/docs/changelog") ? score / 4 : score,
      }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MOST)
    .map(({ entry }) => ({ ...entry, excerpt: excerpt(entry.text, words[0]) }))
}

function excerpt(text: string, word: string) {
  const at = Math.max(0, text.toLowerCase().indexOf(word) - 40)
  return (
    (at ? "…" : "") +
    text.slice(at, at + 130) +
    (text.length > at + 130 ? "…" : "")
  )
}

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [entries, setEntries] = useState<SearchEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState("")
  const results = useMemo(
    () => (entries ? find(entries, query) : []),
    [entries, query]
  )

  function open() {
    dialog.current?.showModal()
    if (entries) return
    setFailed(false)
    fetch("/search-index.json")
      .then((answer) =>
        answer.ok ? answer.json() : Promise.reject(answer.status)
      )
      .then(setEntries, () => setFailed(true))
  }
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.(
        "input, textarea, [contenteditable]"
      )
      const slash =
        event.key === "/" && !typing && !event.ctrlKey && !event.metaKey
      const k =
        event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)
      if (!slash && !k) return
      event.preventDefault()
      openRef.current()
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])

  function move(event: React.KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const links = [...(list.current?.querySelectorAll("a") ?? [])]
    if (!links.length) return
    event.preventDefault()
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = at + (event.key === "ArrowDown" ? 1 : -1)
    if (next < 0) dialog.current?.querySelector("input")?.focus()
    else links[Math.min(next, links.length - 1)].focus()
  }

  return (
    <>
      <button
        type="button"
        className="search-button"
        onClick={open}
        aria-label="Search the docs"
      >
        Search
        <kbd aria-hidden className="max-sm:hidden">
          /
        </kbd>
      </button>
      <dialog
        ref={dialog}
        className="search"
        aria-label="Search the docs"
        onKeyDown={move}
        onClick={(event) =>
          event.target === dialog.current && dialog.current?.close()
        }
      >
        <div>
          <form
            method="dialog"
            onSubmit={(event) => {
              event.preventDefault()
              list.current?.querySelector("a")?.click()
            }}
          >
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the docs"
              aria-label="Search the docs"
              autoFocus
            />
            <button type="button" onClick={() => dialog.current?.close()}>
              Esc<span className="sr-only"> closes the search</span>
            </button>
          </form>
          <p role="status" className="search-status">
            {failed
              ? "The search could not be loaded. Close it and try again."
              : query.trim() && entries && !results.length
                ? `Nothing found for “${query.trim()}”.`
                : ""}
          </p>
          <ul ref={list}>
            {results.map((result) => (
              <li key={result.href}>
                <Link
                  href={result.href}
                  onClick={() => dialog.current?.close()}
                >
                  <strong>{result.heading}</strong>
                  {result.heading !== result.page && (
                    <span> in {result.page}</span>
                  )}
                  <p>{result.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  )
}
