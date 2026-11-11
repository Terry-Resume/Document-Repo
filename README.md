# Document Hub — a searchable library for studio documents

A React single-page app for finding, naming and tracking the documents a game studio lives on: design docs, art bibles,
agreements, runbooks, briefs. It has table, board and gallery layouts, search, status filters, document editing, taxonomy
management and a naming guide that builds each file name for you (`LL_DSGN_REF_GDD_v05`).

> Part of the **Kato.8 internal-tools suite** (ten tools plus the [`central-command`](https://github.com/Terry-Resume/central-command)
> hub), all built on [`@kato8/core`](https://github.com/Terry-Resume/kato8-core). Titles, owners and the link back to
> Central Command come from the suite's shared fictional studio, so the library lines up with HR, the Scheduler and the hub.

## Try it

```sh
cd hub
npm install
npm run dev        # http://localhost:5173
```

The library opens with 20 invented documents across the studio and its three titles (*Last Light*, *Corebound*,
*Big Boss Cleanup*). Owners are people from the suite roster, shown by name. Seed ages are stored as "days ago", so the
library always looks current.

## How it is built

- **Naming is the point.** Every document gets `GAME_DEPT_TYPE_ShortName_vNN` from the taxonomy, a live preview in the
  editor, and a refusal to save a second document with the same file name unless you bump the version.
- **Owners come from the suite roster** (`@kato8/core`), with a picker in the editor. An id that is not on the roster is shown as
  typed rather than hidden.
- **Stored data is treated as untrusted.** React escapes all text, and links are only rendered as hrefs when they start with
  `http://` or `https://`, so a tampered record cannot become a `javascript:` link.
- **Pure logic is separate** (`hub/src/lib.js`: naming, slugs, relative time, safe links, owners, seed ages) so it is tested
  without a browser.

## Tests

```sh
cd hub
npm test     # naming rules, link safety, roster owners, seed integrity, and the real app in jsdom
```

The jsdom tests bundle the app with esbuild and drive it like a user: browse, switch layouts, search by owner or file name,
create a document, hit the duplicate-name rule, and load hostile stored data in all three layouts. CI runs the tests, the
build and a production dependency audit.

## Known limits

- **Browser-local only.** Documents and edits live in one browser's `localStorage`. There is no shared database, so two
  people do not see each other's changes, and there are no accounts or permissions. The suite's sign-in is deliberately
  not bolted on: a login in front of data that is already in the page would only look like protection. Sharing needs a
  server-side store first.
- The documents are records *about* files (name, owner, status, link); the files themselves live wherever the link points.
- Pages load Bricolage Grotesque, Instrument Sans and JetBrains Mono from Google Fonts and fall back to system fonts.
- A returning browser keeps its own stored library; clear site data to see the current seed.

## License

MIT — see [LICENSE](LICENSE).
