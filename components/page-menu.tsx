"use client"

import { useEffect, useRef, useState } from "react"

import { SITE_URL } from "@/lib/site"

import { useCopy } from "./copy-button"

/** Copies the Markdown of a page, or a message about it for Gambit, and leads to its other forms. `markdown` is its address on this site. */
export function PageMenu({ markdown }: { markdown: string }) {
  const [state, copy] = useCopy()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  const items = () => [
    ...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []),
  ]

  useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointer)
    return () => document.removeEventListener("pointerdown", onPointer)
  }, [open])

  function onKey(event: React.KeyboardEvent) {
    if (event.key === "Escape" || event.key === "Tab") {
      // Tab goes on from the button, as if the menu had never been there.
      toggle.current?.focus()
      setOpen(false)
      return
    }
    const all = items()
    const at = all.indexOf(document.activeElement as HTMLElement)
    const next = {
      ArrowDown: (at + 1) % all.length,
      ArrowUp: (Math.max(at, 0) - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    all[next].focus()
  }

  function run(write: () => Promise<void>) {
    if (open) {
      toggle.current?.focus()
      setOpen(false)
    }
    void copy(write)
  }
  const copyPage = () => run(() => copyFrom(markdown))
  // A page cannot start a program in a terminal, so the message is there to paste.
  const askGambit = () =>
    run(() =>
      navigator.clipboard.writeText(
        `Read ${SITE_URL}${markdown} so that I can ask you about it. ` +
          `${SITE_URL}/llms.txt lists the other pages of the Gambit docs.`
      )
    )

  const links = [
    {
      href: markdown,
      icon: icons.markdown,
      label: "View as Markdown",
      about: "This page as plain text",
    },
    {
      href: "/llms.txt",
      icon: icons.file,
      label: "llms.txt",
      about: "All pages, for a model",
    },
    {
      href: "/llms-full.txt",
      icon: icons.files,
      label: "llms-full.txt",
      about: "All guides in one file",
    },
  ]

  return (
    <div ref={box} className="page-menu">
      <button type="button" onClick={copyPage}>
        {state === "idle" && icons.copy}
        <span aria-live="polite">
          {state === "copied" ? (
            <span className="stamp">copied</span>
          ) : state === "failed" ? (
            "Not copied"
          ) : (
            "Copy page"
          )}
        </span>
      </button>
      <button
        ref={toggle}
        type="button"
        aria-label="More ways to use this page"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div
          ref={menu}
          role="menu"
          aria-label="Use this page"
          onKeyDown={onKey}
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={copyPage}
          >
            {icons.copy}
            <span>
              Copy page
              <small>As Markdown, for a model</small>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={askGambit}
          >
            {icons.gambit}
            <span>
              Ask in Gambit
              <small>Copies a message to paste there</small>
            </span>
          </button>
          {links.map(({ href, icon, label, about }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              role="menuitem"
              tabIndex={-1}
              onClick={() => setOpen(false)}
            >
              {icon}
              <span>
                {label} <span aria-hidden>↗</span>
                <small>{about}</small>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

async function copyFrom(address: string) {
  const load = async () => {
    const answer = await fetch(address)
    if (!answer.ok) throw new Error(`${address}: ${answer.status}`)
    return answer.text()
  }
  // Safari only lets a click write to the clipboard at once, so it gets a promise of the text.
  if (typeof ClipboardItem === "undefined")
    return navigator.clipboard.writeText(await load())
  const text = load().then((text) => new Blob([text], { type: "text/plain" }))
  return navigator.clipboard.write([new ClipboardItem({ "text/plain": text })])
}

const drawn = (path: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden
  >
    <path d={path} />
  </svg>
)

const icons = {
  copy: drawn("M8 5H4v17h16V5h-4M8 2h8v6H8z"),
  markdown: drawn("M1 5h22v14H1zM5 16V9l3 3.5L11 9v7M17 8v7m-3-3 3 3.5 3-3.5"),
  file: drawn("M5 2h9l5 5v15H5zM14 2v6h5"),
  files: drawn("M8 2h8l5 5v11H8zM15 2v6h6M4 6v16h13"),
  /** The G of app/icon.svg. */
  gambit: (
    <svg
      viewBox="-1 -0.5 5 5"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path d="M0 0h3v1H1v2h1V2h1v2H0z" />
    </svg>
  ),
}
