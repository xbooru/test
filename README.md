# open-obsidian

**A local-first, open source Markdown knowledge base that runs entirely in your browser — an independent, MIT-licensed alternative to Obsidian with wikilinks, backlinks, a link graph, tags, properties and a plugin API.**

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![platform: browser / PWA](https://img.shields.io/badge/platform-browser%20%2F%20PWA-lightgrey.svg)](docs/ARCHITECTURE.md)
[![build: passing](https://img.shields.io/badge/build-passing-success.svg)](#verify-it-yourself)
[![tests: 116 passing](https://img.shields.io/badge/tests-116%20passing-success.svg)](#verify-it-yourself)
[![reverse-engineered with REA](https://img.shields.io/badge/reverse--engineered%20with%20REA-purple.svg)](docs/REVERSE_ENGINEERING.md)
[![stars](https://img.shields.io/badge/stars-please%20star%20it-yellow.svg)](#contributing)

> **Not affiliated with Obsidian.** open-obsidian is an independent clean-room
> reimplementation. "Obsidian" is a trademark of Obsidian.md Inc., used here only
> for comparison. This project contains none of its code, assets, or resources,
> and is not endorsed by it. See [NOTICE.md](NOTICE.md).

---

## What this is

open-obsidian is a **self-hostable markdown knowledge base** that stores your
notes as plain `.md` files in a folder you choose. It is an **open source
alternative to Obsidian** for people who want the same core experience —
`[[wikilinks]]`, backlinks, tags, YAML properties and a link graph — without an
account, without a monthly bill, and without a proprietary core.

It is **local-first and privacy-preserving by construction**: the app makes no
network requests at all. There is no telemetry, no crash reporting, and no
update checker. Your notes never leave the folder on your disk.

It is also genuinely **open source** under MIT, with two runtime dependencies
(`react` and `react-dom`) and a **74 KB gzipped** production bundle. That is the
whole app — you can read every line that decides what happens to your files.

| | |
| --- | --- |
| Install | Open a URL. ~74 KB gzipped, served as static files. |
| Runtime dependencies | 2 (`react`, `react-dom`) |
| Network requests | **0** |
| Vault format | Plain `.md` files in a folder you own |
| Licence | MIT |

---

## Feature comparison

| Feature | open-obsidian | Obsidian | Notes |
| --- | --- | --- | --- |
| Markdown editor + live preview | ✅ | ✅ | Source-first; split either direction |
| `[[wikilinks]]` with autocomplete | ✅ | ✅ | Resolves by exact path, then unique basename |
| Link aliases, heading links, embeds | ✅ | ✅ | `[[note\|alias]]`, `[[note#Heading]]`, `![[note]]` |
| Backlinks panel | ✅ | ✅ | Live reverse-link index |
| Graph view | ✅ | ✅ | Canvas force layout; zoom, pan, drag, hover highlight |
| Tags (`#tag`, nested `#a/b`) | ✅ | ✅ | Inline and frontmatter tags merged |
| YAML properties panel | ✅ | ✅ | Own YAML-subset parser (see limits below) |
| Full-text search | ✅ BM25, incremental | ✅ | `word`, `"phrase"`, `tag:`, `path:`, `-exclude` |
| Plugin API | ✅ Small, designed here | ✅ Large, mature | **Not** API-compatible — rewrite required |
| Import / export `.zip` | ✅ | ✅ | Own ZIP writer/reader, no dependency |
| Local-first, no account | ✅ | ✅ | |
| Telemetry | **None** | Analytics, crash reports | open-obsidian makes 0 network requests |
| Core is open source | **MIT** | Closed source | |
| Desktop install size | **~74 KB** gzipped | ~200 MB per platform | No Electron shell |
| Mobile apps (iOS/Android) | ❌ | ✅ | |
| Canvas / whiteboard | ❌ | ✅ | |
| Bases / database views | ❌ | ✅ | |
| Community plugins | ❌ 0 published | ✅ 1,800+ | The biggest practical difference |
| Sync | ❌ | Paid add-on | Use Syncthing/Dropbox/git instead |

**Gaps are real and listed first.** The full breakdown, including plugin-API
differences and Markdown renderer limitations, is in
[docs/COMPARISON.md](docs/COMPARISON.md).

---

## Why it was built, and how it was reverse engineered

Obsidian is a good product with a closed-source core. open-obsidian exists to
ask a narrower question: **how much of a Markdown knowledge base can be written
in a browser tab that you can read in an afternoon, and audit completely?**

Before writing anything, the shipped artifact of Obsidian 1.14.4 was analysed
statically with the **REA** reverse-engineering CLI — as inert data, never
executed. The surprising finding shaped the whole architecture: the `app.asar`
contains a **13,535-byte main process, zero BrowserWindows and zero preload
scripts**. The application UI is not in that archive at all.

What *is* there is a thin native shell: a generic name-dispatched IPC bridge,
an update checker, and two native modules (a date helper and a font
enumerator). Both native capabilities already exist in a browser, which is why
open-obsidian ships no Electron and no update checker.

Full method, evidence IDs, commands, and limitations — including the analysis
that **failed** — are in [docs/REVERSE_ENGINEERING.md](docs/REVERSE_ENGINEERING.md).

---

## Quick start

```bash
git clone https://github.com/your-org/open-obsidian.git
cd open-obsidian
npm install
npm run dev            # http://localhost:5173
```

The app opens on a **demo vault** with 7 interlinked notes, a working plugin and
a link graph — so you can click everything before you commit your own notes.

```bash
npm run build          # type-check (tsc --noEmit) + bundle (vite)
npm test               # 116 tests across 7 files
npm run preview        # serve the production build
npm run screenshots    # regenerate docs/images/ via headless Chrome
```

**Opening your own vault:** click **Open folder…** and pick any directory of
Markdown files. In Chromium browsers this reads and writes the files directly.
In Firefox and Safari, which lack the File System Access API, the app runs an
in-memory vault instead — every feature works, and **Export .zip** saves your
files.

---

## Screenshots

Split editor with live preview, properties, tags and backlinks:

![open-obsidian editor with split Markdown editor, live preview, properties panel and backlinks](docs/images/app-editor.png)

Force-directed graph view — notes are nodes, resolved wikilinks are edges, and
links to notes that do not exist appear as dashed "ghost" nodes:

![open-obsidian graph view showing 7 notes, 8 links and 1 unresolved link as a dashed ghost node](docs/images/app-graph.png)

Incremental BM25 search with `tag:` and `path:` filters, matching terms
highlighted in each snippet:

![open-obsidian search panel showing BM25 ranked results with highlighted matches and tag filters](docs/images/app-search.png)

Plugin manager — a plugin loaded from the vault, its registered command, and
the sidebar view it rendered through the host API:

![open-obsidian plugin panel showing a loaded plugin, its registered command and its live sidebar view](docs/images/app-plugins.png)

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│ components/   React views: Editor, Preview, GraphView…   │
├──────────────────────────────────────────────────────────┤
│ services/     NoteStore (state + indexes), PluginManager │
│               vaultAdapter: FileSystemVault|MemoryVault  │
├──────────────────────────────────────────────────────────┤
│ core/         pure, DOM-free logic — fully unit tested   │
│               markdown · frontmatter · wikilinks         │
│               searchIndex · graph · pluginHost · zip     │
└──────────────────────────────────────────────────────────┘
```

The layering rule is that **`core/` has no DOM dependency**, which is why all
116 tests cover it without a browser. `NoteStore` is the single source of truth
and is consumed by React through `useSyncExternalStore` — no global state
library. Full module map and data flow: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**Plugin pipeline:** `manifest.json` is validated → `main.js` is compiled with
dangerous globals (`window`, `document`, `fetch`, …) shadowed → `onload()` runs
under a 5 s timeout → commands and sidebar views are registered. A plugin that
throws shows a red error card; it never takes the app down.

---

## Roadmap

Honest list. Shipped items are struck through.

- [x] Vault with File System Access API + in-memory fallback
- [x] Split Markdown editor with live preview
- [x] Wikilink autocomplete, aliases, heading links, embeds
- [x] Backlinks and outgoing-links panels
- [x] Tag index with nested tags and counts
- [x] YAML properties panel
- [x] Incremental BM25 full-text search with highlighting
- [x] Force-directed graph view with ghost nodes
- [x] Plugin API with sandbox, commands and sidebar views
- [x] Zip import / export
- [x] Light and dark themes
- [ ] **Unlinked mentions** — find notes that reference a title without `[[ ]]`
- [ ] **CommonMark-correct renderer** — the current one is a deliberate subset
- [ ] **Live filesystem watching** — notice files changed by another app
- [ ] **Mobile / narrow-viewport layout**
- [ ] **Property editor** — currently read-only
- [ ] **Command palette** and keyboard shortcuts
- [ ] **Plugin theme contributions** via CSS custom properties
- [ ] **Search operators** — regex, fuzzy, property-value search
- [ ] Undo/redo stack beyond native textarea behaviour
- [ ] Canvas / whiteboard *(large; may never happen)*

---

## FAQ

### Is open-obsidian an open source Obsidian alternative?

Yes — free software under MIT that does the same core job: a local-first
Markdown knowledge base with wikilinks, backlinks, a link graph, tags,
properties and a plugin API. It is **not** a drop-in replacement — no mobile
app, no sync, no canvas, and an empty plugin ecosystem.

### Does it send my notes anywhere?

No. open-obsidian makes **zero network requests**: no telemetry, no crash
reporting, no update checker, no remote fonts. You can check the built bundle
yourself — after `npm run build`, there is no analytics host, CDN or update
endpoint in `dist/assets/*.js`.

### What is a vault?

A folder of Markdown files. No database, no proprietary format. Point the app at
any directory and it indexes the `.md` files it finds. Leave, and your notes are
still readable by anything else.

### Which browsers can open a real folder?

Chrome, Edge and Opera. They implement the File System Access API, so notes are
read and written directly on disk. Firefox and Safari do not, so the app runs an
in-memory vault there — all features work, and **Export .zip** gets the files out.

### Will my existing Obsidian vault open?

Mostly. Your `.md` files, wikilinks, tags and frontmatter all work. Two caveats:
links written as `[text](Note.md)` render but do **not** populate backlinks
(backlinks come from `[[wikilinks]]`), and the `.obsidian/` workspace directory
is ignored.

### How does search work?

An **incremental inverted index** with BM25 ranking, so rare words outrank common
ones, and editing a note updates only that note. The query language is small:

| Query | Meaning |
| --- | --- |
| `word` | term match — multiple terms are ANDed |
| `"two words"` | phrase match |
| `tag:project` | only notes with that tag (`*` wildcards allowed) |
| `path:notes/` | only notes whose path contains this |
| `-draft` | exclude notes containing the term |

There is no regex, fuzzy matching or property-value search.

### Is the plugin sandbox a security guarantee?

**No.** Plugins run with no `window`, `document`, `fetch`, `localStorage` or
`Function` in scope, which prevents accidental damage and casual escapes — but a
determined script can still reach the real global object. Treat plugins like any
locally installed program: install only what you trust. open-obsidian repeats
this warning inside its own plugin panel.

### Why a web app rather than a desktop app?

Reverse engineering the reference artifact showed its shell is a ~13 KB main
process whose only unique capabilities are a native date module and a font
enumerator — both already in a browser — plus an update checker open-obsidian
opts out of. The result is a 74 KB bundle you open from a URL instead of a
multi-hundred-megabyte install. The cost: folder access depends on the File
System Access API, so non-Chromium browsers fall back to the in-memory vault.

### How do I sync between devices?

open-obsidian has no built-in sync, by design. Because a vault is just a folder,
use Syncthing, Dropbox, iCloud Drive, OneDrive or git. No server, no account,
no vendor lock-in.

### Why is a frontmatter value showing as a raw string?

The YAML parser is a deliberate subset: scalars, flow and block sequences, nested
maps and block scalars. Anchors (`&`), aliases (`*`) and custom tags (`!`) are
not supported, so those values stay as strings and a warning appears in the note
details panel.

### Can I self-host it?

Yes — `npm run build` produces static files with no backend. Host them anywhere.
Anyone who visits gets their own in-memory vault in their own browser; vaults are
never shared over HTTP.

### What is the licence?

MIT. Dependencies are MIT/ISC/BSD — no copyleft. That licence covers
open-obsidian only.

Full answers: [docs/FAQ.md](docs/FAQ.md).

---

## Verify it yourself

Every feature claim above is checkable from this repository:

```bash
npm install
npm run build     # tsc --noEmit, then vite build
npm test          # 116 tests across 7 files
```

The suite covers frontmatter parsing, wikilink extraction and backlink indexing,
the search index, plugin manifest validation, graph construction, the Markdown
renderer and ZIP round-tripping. Screenshots in `docs/images/` are generated
from the real build by `npm run screenshots`.

---

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
The most useful contributions right now are a CommonMark-correct Markdown
renderer, mobile layout support, and example plugins that exercise the API.
Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first.

## Licence

MIT — see [LICENSE](LICENSE). No copyleft dependencies.

## Disclaimer

open-obsidian is **not affiliated with, endorsed by, or sponsored by** Obsidian
or Obsidian.md Inc. It is an independent clean-room reimplementation that
contains no code, assets, or resources from Obsidian. Obsidian is a trademark of
Obsidian.md Inc., used here only to describe what this project is comparable to.
Markdown is a project of the Markdown Community. See [NOTICE.md](NOTICE.md) for
the full statement.