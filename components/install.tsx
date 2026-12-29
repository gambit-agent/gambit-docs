import { Fragment } from "react"

import { INSTALL } from "@/lib/site"

import { CopyButton } from "./copy-button"
import { Tabs } from "./tabs"

export function Install() {
  return (
    <Tabs
      label="Install Gambit with"
      tabs={INSTALL.map(({ id, label, prompt, commands }) => ({
        id,
        label,
        content: (
          <div className="command">
            <code>
              {commands.map((command) => (
                <span key={command} className="block">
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
                </span>
              ))}
            </code>
            <CopyButton
              text={commands.join("\n")}
              label={
                commands.length > 1
                  ? "Copy the install commands"
                  : "Copy the install command"
              }
            />
          </div>
        ),
      }))}
    />
  )
}
