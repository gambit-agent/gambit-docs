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

After a release of Gambit, `.github/workflows/update.yml` does this by itself and opens a pull request. It
looks every four hours, and says in the pull request which guides have no page here and which links are
broken. `bun run check-links` finds those, too. What is new does not get onto the start page by itself.

A new guide needs an entry in `lib/docs.ts`. Links between guides are turned into links on this site when
it is built, and links to other files lead to GitHub.

## For models

Every page is there as Markdown, too: `/docs/install.md` for `/docs/install`. `/llms.txt` lists the pages and
`/llms-full.txt` has all guides in one file. The button "Copy page" gives the same text. All of it is made from
`content/` and `lib/docs.ts` when the site is built, so there is nothing to keep up to date.

## Where things are

| | |
|---|---|
| `app/page.tsx` | Start page |
| `lib/features.ts` | The wall of features. Look through it after a release |
| `scripts/measure/`, `public/measurements.json` | Measures two release programs on Linux. All figures of speed and memory on the site come from its result, by way of `lib/measured.ts`, which also names the versions |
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
