import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"

import { SITE_URL } from "@/lib/site"
import { InkFilter } from "@/components/ink"

import "./globals.css"

const anton = localFont({
  src: "./fonts/anton.woff2",
  variable: "--font-anton",
  weight: "400",
})
const mono = localFont({
  src: [
    { path: "./fonts/openmono-kinky-400.woff2", weight: "400" },
    { path: "./fonts/openmono-brand-700.woff2", weight: "700" },
  ],
  variable: "--font-openmono",
})

const title = "Gambit: a fast coding agent for the terminal"
const description =
  "Gambit is a coding agent written in Blood, which compiles to native code. One program of less than 20 MB that runs up to 1,000 agents in a workflow."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s · Gambit" },
  description,
  openGraph: {
    type: "website",
    siteName: "Gambit",
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark" }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${anton.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to the content
        </a>
        <InkFilter />
        {children}
      </body>
    </html>
  )
}
