"use client"

import { useEffect, useState } from "react"

/** Whether something was just copied, and a function that runs what copies it. */
export function useCopy() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  const copy = (write: () => Promise<void>) =>
    write().then(
      () => setState("copied"),
      () => setState("failed")
    )
  return [state, copy] as const
}

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string
  label?: string
}) {
  const [state, copy] = useCopy()

  return (
    <button
      type="button"
      className="copy"
      aria-label={state === "idle" ? label : undefined}
      onClick={() => copy(() => navigator.clipboard.writeText(text))}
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
