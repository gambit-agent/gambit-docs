import { Fragment } from "react"

import { INSTALL } from "@/lib/site"

import { CopyButton } from "./copy-button"
import { Tabs } from "./tabs"

export function Install() {
  return (
    <Tabs
      label="Install Gambit on"
      tabs={INSTALL.map(({ id, label, prompt, command }) => ({
        id,
        label,
        content: (
          <div className="command">
            <code>
              <span aria-hidden className="text-red select-none">
                {prompt}{" "}
              </span>
              {/* Lets a long address break after a slash and nowhere else. */}
              {command.split(/(?<=\/)/).map((part, i) => (
                <Fragment key={i}>
                  {part}
                  <wbr />
                </Fragment>
              ))}
            </code>
            <CopyButton text={command} label="Copy the install command" />
          </div>
        ),
      }))}
    />
  )
}
