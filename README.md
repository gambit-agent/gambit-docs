# Gambit website

The website and docs of [Gambit](https://github.com/gambit-agent/gambit), a coding agent for the
terminal: <https://gambit-docs.vercel.app/>

```bash
bun install
bun dev          # http://localhost:3000
bun run typecheck && bun run lint && bun run build
```

## The docs come from the Gambit repository

Do not edit `content/` or `public/images/` by hand. Change the guide in the Gambit repository, then:

```bash
bun run sync                 # reads ../gambit
bun run sync ~/code/gambit   # reads another checkout
```

This copies the README parts, `INSTALL.md`, `CHANGELOG.md` and the guides with their images. Commit the
result: the site is built without the Gambit repository. The version on the start page comes from the
changelog.

After a release of Gambit, `.github/workflows/update.yml` does all of this by itself. It looks every 15 minutes,
or as often as GitHub lets it,
copies the guides, measures all figures again on machines of GitHub and Blacksmith, has Claude go through the
start page as `.agents/skills/update-site` says, and merges its pull request when everything passes. What does
not pass waits as an open pull request that says what to do. `gh workflow run update.yml -f again=true` does it
once more for the release the site has already. `bun run check-links` finds broken links.

A new guide needs an entry in `lib/docs.ts`. Links between guides are turned into links on this site when
it is built, and links to other files lead to GitHub.

## For models

Every page is there as Markdown, too: `/docs/install.md` for `/docs/install`. `/llms.txt` lists the pages and
`/llms-full.txt` has all guides in one file. The button "Copy page" gives the same text. All of it is made from
`content/` and `lib/docs.ts` when the site is built, so there is nothing to keep up to date.

## Benchmarks

`/benchmarks` shows Gambit next to Claude Code, Codex, OpenCode and pi, and its last releases next to each
other. All of it comes from `public/comparison.json`. This needs Docker:

```bash
bun run compare                                  # measure again and write the file
bun run compare --build ../gambit/out/gambit     # a build of your own against the last release
```

- **After a release of Gambit**, run the first one and commit the file. It takes the newest of every agent.
  The order of the bars and the sentences below them follow the figures, also where Gambit is not first.
- **Before a release**, or after a change that could cost speed, use the second one. The build has to be for
  Linux x64. It changes no file, names what got better or worse, and exits with 1 if something got worse.
- Leave the computer alone meanwhile. Whatever else it does shows in the times.

An agent that suddenly takes seconds is a reason to look at its screen, not a result. `scripts/compare/agents.py`
says how each one is set up. What has gone wrong before: a question in front of the composer, no network, and a
service that was killed instead of asked to end.

## Where things are

| | |
|---|---|
| `app/page.tsx` | Start page |
| `lib/features.ts` | The wall of features. Look through it after a release |
| `scripts/measure/`, `public/measurements.json` | Measures two release programs on Linux. All figures of speed and memory on the site come from its result, by way of `lib/measured.ts`, which also names the versions |
| `scripts/compare/`, `public/comparison.json` | Measures Gambit against other agents and its own releases, for `/benchmarks` |
| `lib/docs.ts` | Pages and side navigation |
| `lib/markdown.ts` | From Markdown to a page: headings, links, code, text for the search |
| `lib/llms.ts` | The pages as Markdown, `llms.txt` and `llms-full.txt` |
| `components/page-menu.tsx` | The button "Copy page" and its menu |
| `next.config.ts` | Where old addresses lead, and `/docs/<page>.md` |
| `app/globals.css` | Colours, type, layout |
| `public/media/` | The demo, cut from `docs/images/demo.webp` in the Gambit repository, and the ink photo |

## Licences

Anton and OpenMono are under the SIL Open Font License, see `app/fonts/OFL.txt`. The ink photo is by Cassi
Josh on Unsplash.
