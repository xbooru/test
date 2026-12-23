# NOTICE

## Non-affiliation

**open-obsidian is not affiliated with, endorsed by, sponsored by, or connected
in any way to Obsidian, Obsidian.md Inc., or any of their products,
employees, or affiliates.**

open-obsidian is an independent, clean-room reimplementation of a *category of
software* — a local-first Markdown knowledge base. It was written from a
behavioural specification and from static analysis of a shipped binary, using
the process described in [`docs/REVERSE_ENGINEERING.md`](docs/REVERSE_ENGINEERING.md).

## Trademarks

"Obsidian" is a trademark of Obsidian.md Inc. This project uses that name
**only** to describe what it is comparable to, in documentation, in the user
interface of the welcome screen, and for the purpose of making the comparison
searchable. This is nominative fair use.

The trademark is not used as:

- the name of this product (`open-obsidian` is),
- part of any package, binary, class, or file identifier in the shipped source,
- a claim of origin, sponsorship, or compatibility.

If you are the trademark holder and believe an usage here is inaccurate,
please open an issue and it will be corrected promptly.

## No derived code

This repository contains **no code, source, decompiled output, disassembly,
strings, assets, icons, fonts, images, themes, styles, documentation, or other
resources** taken from Obsidian or from any Obsidian.md Inc. product.

Specifically, open-obsidian does **not** contain:

- any portion of an Obsidian `app.asar` bundle or its minified sources,
- any portion of the Obsidian renderer or Electron main process,
- Obsidian application icons, splash screens, or themes,
- Obsidian UI copy, marketing text, or documentation,
- the Obsidian plugin API specification text or its TypeScript definitions.

Every line in `src/` was written for this project. Where open-obsidian
reimplements behaviour that a user of a Markdown knowledge base would
recognise — the `[[wikilink]]` syntax, YAML frontmatter, a tag index, a
link graph — that is a reimplementation of a **file-format convention** and a
**generic interaction pattern**, not of protected expression.

`[[wikilinks]]` in particular predate Obsidian and are used by several
unrelated note-taking tools; `#tags` and YAML frontmatter are general Markdown
ecosystem conventions.

## Third-party dependencies

open-obsidian depends at runtime on `react` and `react-dom`, both MIT
licensed. Development dependencies are likewise MIT/ISC/BSD. There are no
copyleft (GPL/LGPL/AGPL) dependencies. See `package.json`.

## Third-party brands mentioned

Markdown is a project of the Markdown Community / John Gruber. Firefox,
Chrome, Chromium, Edge, Opera and Safari are trademarks of their respective
owners. None of these projects endorse open-obsidian.

## Your content

Your notes belong to you. open-obsidian reads and writes `.md` files in a
folder that you select. It makes no network requests, contains no telemetry,
and has no account system. See [`SECURITY.md`](SECURITY.md) for the details,
including what happens when you install a third-party plugin.