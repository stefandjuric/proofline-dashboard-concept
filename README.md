# Proposed review dashboard

Independent concept for reading one completed public review. This is not a Proofline product, and it is not affiliated with Proofline. It does not call the Proofline API.

The notes are a local paraphrase of the 18 warnings on this public run:

https://proofline.sh/orgs/github/stefandjuric/reviews/pr/northline-proofline-demo/2/runs/1

Connection strings are omitted. The nine cause groups are relationships added in the fixture so the layout can be tried. They are not a Proofline API field, and notes that describe different consequences stay as separate records.

## What it demonstrates

- Review, code, and environment status above the notes, including on a narrow viewport.
- A count of 18 findings and 9 proposed groups, plus how many notes the current filters leave visible.
- Search, a file filter, clear, and reset. The query string stores `q`, `file`, `open`, and `closed`.
- Collapsible groups. Each note keeps its id, file, lines, and a Warning label, because every note in this fixture is a warning.
- A link and a copy action for one note.
- Impact and recommended action loaded with `React.lazy` only after the note is opened. Each section can close on its own.
- Visible `:focus-visible` outlines and accessible names that include the file, lines, and claim.

## Architecture

One page. There is no backend and no router. `history.replaceState` writes the filters, so a refresh keeps the view and a static host does not need a rewrite for deep links.

`groupFindings` and `filterFindings` are pure functions of the fixture. A production review should group only when the payload supplies the link. Until then, search and the file filter are the safer additions.

`React.lazy` loads `FindingDetail` after Show impact. Vite emits that module as its own file. The production `base` is `./`, so the chunk URL is relative to the page and works when the site is served from a project subdirectory.

`createRoot` is used because this page has no server HTML to preserve. That is a local choice. It is not a recommendation for the Proofline console.

## Run

Requires Node 20 or newer.

```bash
npm install
npm test
npm run typecheck
npm run build
npm run dev
```

`npm run dev` prints a local URL, usually `http://127.0.0.1:5173/`.

`npm run build` writes `dist/`. Any static file host can serve that directory. GitHub Pages is the straightforward option: the app keeps its state in the query string, and the included workflow builds and deploys `dist` after tests pass. Do not deploy until you intend to publish.

Screenshots of this concept, taken locally, are in `screenshots/`.
