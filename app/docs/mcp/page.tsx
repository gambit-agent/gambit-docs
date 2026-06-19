import type { Metadata } from "next"

import {
  Callout,
  CodeBlock,
  DocHeader,
  H2,
  H3,
  InlineCode,
  LI,
  P,
  UL,
} from "@/components/docs/doc"

export const metadata: Metadata = {
  title: "MCP Servers",
  description:
    "Connect external tools and resources to Gambit with the Model Context Protocol.",
}

const configStdio = `{
  "servers": {
    "filesystem": {
      "name": "filesystem",
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/dev"],
      "enabled": true
    }
  }
}`

const configHttp = `{
  "servers": {
    "remote-tools": {
      "name": "remote-tools",
      "type": "streamable-http",
      "url": "https://mcp.example.com/mcp",
      "enabled": true,
      "auth": {
        "bearerToken": "token_xxx"
      }
    }
  }
}`

export default function McpPage() {
  return (
    <>
      <DocHeader
        eyebrow="extending gambit"
        title="MCP Servers"
        description="The Model Context Protocol lets Gambit talk to external systems — databases, APIs, design tools, and more — as first-class tools and resources."
      />

      <P>
        MCP (Model Context Protocol) is an open standard for connecting AI
        agents to external capabilities. Gambit can manage configured servers,
        list their tools and resources, and call them directly.
      </P>

      <H2 id="transports">Transports</H2>
      <UL>
        <LI>
          <InlineCode>stdio</InlineCode> — a local process Gambit spawns and
          talks to over standard input/output. Great for local tools.
        </LI>
        <LI>
          <InlineCode>streamable-http</InlineCode> — a remote HTTP endpoint.
          Authenticate with a bearer token or API key.
        </LI>
      </UL>

      <H2 id="config">Configuring a server</H2>
      <P>
        Gambit persists MCP config in{" "}
        <InlineCode>~/.gambit/mcp-servers.json</InlineCode>. The file is keyed
        by server name under <InlineCode>servers</InlineCode>.
      </P>
      <P>Stdio server — Gambit runs the command and communicates over stdio:</P>
      <CodeBlock filename="stdio" code={configStdio} />
      <P>Streamable-http server — point at a remote endpoint:</P>
      <CodeBlock filename="streamable-http" code={configHttp} />

      <Callout variant="info" title="enable/disable">
        New servers are enabled by default. Use{" "}
        <InlineCode>toggle-mcp-server</InlineCode> to enable or disable one
        without removing its config.
      </Callout>

      <H2 id="discovery">Discovery & calling</H2>
      <P>Once a server is configured, Gambit can:</P>
      <UL>
        <LI>
          <InlineCode>list-mcp-servers</InlineCode> — see all configured
          servers.
        </LI>
        <LI>
          <InlineCode>list-mcp-tools</InlineCode> — enumerate a server&apos;s
          tools, IDs, and schemas.
        </LI>
        <LI>
          <InlineCode>call-mcp-tool</InlineCode> — invoke a tool with matching
          arguments.
        </LI>
        <LI>
          <InlineCode>list-mcp-resources</InlineCode> /{" "}
          <InlineCode>read-mcp-resource</InlineCode> — discover and read
          resources.
        </LI>
      </UL>
      <P>
        When an auto-discovered namespaced tool is available, Gambit prefers
        calling it directly for better schema guidance.
      </P>

      <H2 id="management">Managing servers</H2>
      <P>
        You can add, remove, enable, and disable servers programmatically —
        useful for project-specific setups or temporary integrations. Use{" "}
        <InlineCode>add-mcp-server</InlineCode> and{" "}
        <InlineCode>remove-mcp-server</InlineCode>.
      </P>

      <H3 id="auth">Authentication</H3>
      <UL>
        <LI>
          <InlineCode>auth.bearerToken</InlineCode> — sent as an{" "}
          <InlineCode>Authorization: Bearer</InlineCode> header.
        </LI>
        <LI>
          <InlineCode>auth.apiKey</InlineCode> +{" "}
          <InlineCode>auth.headerName</InlineCode> — custom API-key header
          (defaults to <InlineCode>X-API-Key</InlineCode> when added through the
          tool).
        </LI>
        <LI>
          <InlineCode>auth.customHeaders</InlineCode> — extra headers for
          streamable-http servers.
        </LI>
      </UL>
      <P>
        The <InlineCode>add-mcp-server</InlineCode> tool accepts top-level{" "}
        <InlineCode>bearerToken</InlineCode>, <InlineCode>apiKey</InlineCode>,
        and <InlineCode>apiKeyHeader</InlineCode> inputs, then stores them under{" "}
        <InlineCode>auth</InlineCode> in the persisted config.
      </P>

      <Callout variant="warn" title="secrets">
        Never commit tokens to source control. Load them from environment
        variables or a local secrets manager.
      </Callout>
    </>
  )
}
