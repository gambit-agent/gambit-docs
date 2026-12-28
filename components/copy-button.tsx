"use client"

import { useEffect, useState } from "react"

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string
  label?: string
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <button
      type="button"
      className="copy"
      aria-label={state === "idle" ? label : undefined}
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("copied"),
          () => setState("failed")
        )
      }
    >
      <span aria-live="polite">
        {state === "copied" ? (
          <span className="stamp">copied</span>
        ) : state === "failed" ? (
          "select it"
        ) : (
          "copy"
        )}
      </span>
    </button>
  )
}
