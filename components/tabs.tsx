"use client"

import { useId, useRef, useState } from "react"

export type Tab = { id: string; label: string; content: React.ReactNode }

export function Tabs({
  label,
  tabs,
  initial,
}: {
  label: string
  tabs: Tab[]
  initial?: string
}) {
  const [current, setCurrent] = useState(initial ?? tabs[0].id)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const base = useId()

  function move(event: React.KeyboardEvent) {
    const at = tabs.findIndex((tab) => tab.id === current)
    const next = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setCurrent(tabs[next].id)
    buttons.current.get(tabs[next].id)?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className="tabs" onKeyDown={move}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={(node) => {
              if (node) buttons.current.set(tab.id, node)
            }}
            type="button"
            role="tab"
            id={`${base}-${tab.id}`}
            aria-controls={`${base}-${tab.id}-panel`}
            aria-selected={tab.id === current}
            tabIndex={tab.id === current ? 0 : -1}
            onClick={() => setCurrent(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-${tab.id}-panel`}
          aria-labelledby={`${base}-${tab.id}`}
          hidden={tab.id !== current}
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
