import type { Metadata, Viewport } from "next"
import { Geist, JetBrains_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const geistHeading = Geist({ subsets: ["latin"], variable: "--font-heading" })

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const siteUrl = "https://gambit.dev"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Gambit — A concise AI coding agent",
    template: "%s · Gambit",
  },
  description:
    "Gambit is a concise AI coding agent that works in your workspace — reading, searching, editing, running commands, orchestrating subagents, and calling MCP tools to ship real code.",
  keywords: [
    "Gambit",
    "AI coding agent",
    "coding agent",
    "developer tools",
    "MCP",
    "subagents",
    "code automation",
  ],
  authors: [{ name: "Gambit" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Gambit — A concise AI coding agent",
    description:
      "An AI coding agent that works in your workspace — tools, subagents, workflows, MCP, and memory.",
    siteName: "Gambit",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gambit — A concise AI coding agent",
    description:
      "An AI coding agent that works in your workspace — tools, subagents, workflows, MCP, and memory.",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontSans.variable,
        "font-mono",
        jetbrainsMono.variable,
        geistHeading.variable,
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
