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

A new guide needs an entry in `lib/docs.ts`. Links between guides are turned into links on this site when
it is built, and links to other files lead to GitHub.

## Where things are

| | |
|---|---|
| `app/page.tsx` | Start page |
| `lib/features.ts` | The wall of features. Look through it after a release |
| `components/bench.tsx`, `components/crowd.tsx` | Measured figures. Change them only for new measurements |
| `scripts/measure/`, `public/measurements.json` | Measures two release programs on Linux; the charts are drawn from its result |
| `lib/docs.ts` | Pages and side navigation |
| `lib/markdown.ts` | From Markdown to a page: headings, links, code, text for the search |
| `next.config.ts` | Where old addresses lead |
| `app/globals.css` | Colours, type, layout |
| `public/media/` | The demo, cut from `docs/images/demo.webp` in the Gambit repository, and the ink photo |

## Licences

Anton and OpenMono are under the SIL Open Font License, see `app/fonts/OFL.txt`. The ink photo is by Cassi
Josh on Unsplash.
