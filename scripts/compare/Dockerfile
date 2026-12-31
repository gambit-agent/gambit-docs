# The agents Gambit is compared with, each as its maker says to install it, in a folder of its own.
# Gambit is not in here: its programs are handed over when the measurement runs.
FROM node:24-bookworm-slim

RUN apt-get update -qq \
  && apt-get install -yqq --no-install-recommends python3 python3-pip git ca-certificates ripgrep fd-find >/dev/null \
  && pip3 install -q --break-system-packages pyte==0.8.2 \
  && ln -s /usr/bin/fdfind /usr/local/bin/fd \
  && rm -rf /var/lib/apt/lists/*

ARG CLAUDE CODEX OPENCODE PI
RUN npm install -g --silent --prefix /opt/claude "@anthropic-ai/claude-code@$CLAUDE" \
  && npm install -g --silent --prefix /opt/codex "@openai/codex@$CODEX" \
  && npm install -g --silent --ignore-scripts --prefix /opt/pi "@earendil-works/pi-coding-agent@$PI" \
  && npm cache clean --force >/dev/null 2>&1

# npm brings OpenCode five times, for other processors and libraries. Its own installer takes this archive.
RUN mkdir -p /opt/opencode/bin && node -e "fetch(process.argv[1]).then(async r => { if (!r.ok) throw r.status; require('fs').writeFileSync('/tmp/o.tgz', Buffer.from(await r.arrayBuffer())) })" \
    "https://github.com/anomalyco/opencode/releases/download/v$OPENCODE/opencode-linux-x64.tar.gz" \
  && tar -xzf /tmp/o.tgz -C /opt/opencode/bin && rm /tmp/o.tgz

WORKDIR /work
