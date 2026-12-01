# DegreeSign Skills

MIT-licensed Agent Skill that gives AI coding agents one entry point and seven reusable sub-skills for Material Symbols icons, npm package releases, showcase pages and architecture maps, house coding conventions, high-performance discoverable web apps, maintainable Node backends, task backlog management and LLM discovery files, with no runtime or lock-in.

[![npm version](https://img.shields.io/npm/v/@degreesign/skills.svg)](https://www.npmjs.com/package/@degreesign/skills)
[![npm downloads](https://img.shields.io/npm/dm/@degreesign/skills.svg)](https://www.npmjs.com/package/@degreesign/skills)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-6E56CF.svg)
[![Version](https://img.shields.io/badge/version-2.2.5-blue.svg)](ChangeLog.md)
[![Node](https://img.shields.io/badge/node-%3E%3D20.6-339933.svg)](https://nodejs.org)
[![Skills](https://img.shields.io/badge/skills-7-2ea44f.svg)](#skills)

## Table of Contents

- [Intro](#intro)
- [Why DegreeSign Skills](#why-degreesign-skills)
- [Demo](#demo)
- [Install](#install)
- [Quick Start](#quick-start)
- [Skills](#skills)
  - [`icons`](#icons)
  - [`npm`](#npm)
  - [`coding`](#coding)
  - [`webapp`](#webapp)
  - [`server`](#server)
  - [`todo`](#todo)
  - [`llms`](#llms)
- [FAQ](#faq)
- [Layout](#layout)
- [Architecture](#architecture)
- [Adding a Skill](#adding-a-skill)
- [Versioning](#versioning)
- [Keywords](#keywords)
- [Contributing](#contributing)
- [License](#license)

## Intro

DegreeSign Skills is a curated collection of Agent Skills: folder-based instructions and resources that AI coding agents load on demand. You bring the agent (Claude Code, Cursor, OpenCode, Gemini CLI, GitHub Copilot, Codex, and any other skills-compatible client); these skills bring the procedure.

Agent Skills use **progressive disclosure**: an agent reads only each skill's name and description until a task matches, then loads the full instructions. Here the root `degreesign` skill is the entry point; it routes a task to one of seven sub-skills, which the agent reads only when needed. That keeps context small while making complex, multi-step work repeatable and auditable.

This repository is the source of truth. The root `SKILL.md` is the entry skill and the `skills/<name>/` folders are its sub-skills, each with a `SKILL.md` plus any scripts, indexes or reference docs it needs.

## Why DegreeSign Skills

- **Repeatable workflows**: turn multi-step tasks (fetch and rasterize an icon, cut a release) into a consistent, auditable procedure.
- **Tiny context footprint**: progressive disclosure loads a sub-skill only when a task matches it.
- **Framework-agnostic**: plain Markdown and a `SKILL.md`; works with any skills-compatible agent, in any project language.
- **Nothing installed into your app**: the skills are instructions and optional Node helpers; no service, account or build step is added.
- **Version-pinned**: clone a stable tag and install it locally, then upgrade on your schedule.
- **Open and auditable**: MIT licensed, no account, no telemetry, and no network calls beyond the public sources a skill documents and the optional once-a-day update check.

## Demo

Open the [showcase page](https://degreesign.github.io/skills/) to build an install command and read the measured package facts, or the [architecture map](https://degreesign.github.io/skills/architecture.html) to inspect every file and function.

## Install

Use the bundled installer. It copies the `degreesign` skill into an agent skills directory so any skills-compatible agent can load it. The default target is `~/.agents/skills`, which is a global agent-compatible location for skills-aware agents such as OpenCode.

```bash
# from the published package
npx @degreesign/skills

# from a clone of this repository
node bin/install.mjs
```

Point it somewhere else or symlink instead of copying:

```bash
node bin/install.mjs --project          # install into ./.agents/skills
node bin/install.mjs --target /path     # install into a custom directory
node bin/install.mjs --link             # symlink the repo instead of copying
node bin/install.mjs --list             # list the bundled sub-skills
```

The default install lands in `~/.agents/skills/degreesign/`. Re-running replaces the folder the installer owns. A folder it does not own needs `--force`. Every install writes a marker at `<target>/.degreesign-skills.json` recording the version, source and sub-skills; the update check reads it.

### Configure agents

After installing, the installer can set up the coding agents it finds on your machine so they can read the skill. It shows a checklist of the agents it found with everything ticked; press enter to accept. With no terminal to draw a list, it asks `Update agent configs? [y/n]` and defaults to yes.

Most agents already read `~/.agents/skills` and need no change. Only OpenCode and Claude Code need a small settings update, which the installer applies for you and leaves your other settings alone. If a settings file cannot be read, it changes nothing and prints what to add by hand.

Skip the setup entirely or skip a single agent:

```bash
node bin/install.mjs --no-agents     # skip all agents
node bin/install.mjs --no-opencode   # skip one agent
```

### As a package

The skill also ships as a public npm package:

```bash
# npm
npm install @degreesign/skills

# yarn
yarn add @degreesign/skills

# pnpm
pnpm add @degreesign/skills
```

Then run the installed binary, which uses the same targets as the clone:

```bash
npx degreesign-skills
```

### Staying up to date

The root skill documents a daily update check. Run it directly with:

```bash
node ~/.agents/skills/degreesign/check.mjs
```

It queries the npm registry at most once every 24 hours, caches the timestamp under the XDG cache directory so every session on the machine shares one timestamp, and prints an update command when a newer version exists. The skill asks before it updates.

## Quick Start

Install the skill, then confirm what landed:

```bash
npx @degreesign/skills
node ~/.agents/skills/degreesign/check.mjs
```

Your agent now sees the `degreesign` entry skill and loads it on demand. It routes a task to a sub-skill, so ask for the task in plain language:

> Add a `search` icon to the toolbar and make sure it matches the other icons.

The `icons` sub-skill tells the agent to look up the real name in `icons.json`, fetch the official SVG, and save it where the project keeps icons. From a clone of this repo, that is equivalent to running:

```bash
# 1. Find the right icon name
grep -i "search" skills/icons/icons.json

# 2. Fetch the official Material Symbols Rounded SVG
curl -fsSL -o src/assets/icons/search.svg \
  https://raw.githubusercontent.com/google/material-design-icons/master/symbols/web/search/materialsymbolsrounded/search_24px.svg
```

For a PNG-only project, the bundled helper rasterizes it:

```bash
node skills/icons/scripts/svg_to_png.mjs input.svg output.png 24
```

Trigger the release workflow the same way:

> Cut a minor release, update the changelog and rewrite the README for discoverability.

The `npm` sub-skill walks the agent through versioning, the matching changelog header, build artifacts, the full showcase page, `npm pack --dry-run`, publish, and tag.

## Skills

The `degreesign` entry skill routes to these seven sub-skills. Each sub-skill is self-contained and lists its own supporting files.

| Skill | Description | Use when |
| ----- | ----------- | -------- |
| [`icons`](#icons) | Add, find, audit and rasterize Material Symbols Rounded icons. | A page, component or asset needs an icon; you need an icon name; referenced icons are missing; or a PNG-only project needs a raster. |
| [`npm`](#npm) | Release and maintain an npm package, its showcase page and its architecture map. | Creating, naming, versioning, publishing or tagging a package, rewriting its README, building its showcase page, or mapping its architecture. |
| [`coding`](#coding) | Apply house coding conventions when editing a repository. | Writing or changing code, styles or copy in a project that follows these conventions. |
| [`webapp`](#webapp) | Structure or restructure a TypeScript web app for performance and discoverability. | Setting up a layout, adding or moving pages, wiring the build, or improving SEO, PWA and caching. |
| [`server`](#server) | Structure or restructure a Node backend for performance and maintainability. | Creating or splitting a service, adding listeners, validating requests, persisting state, or building and deploying a backend. |
| [`todo`](#todo) | Manage a project's task backlog and ticket file. | Listing, adding, ordering or closing tasks, updating tickets or reporting what is done. |
| [`llms`](#llms) | Publish and audit `llms.txt` and Markdown page versions for AI agents. | Adding, auditing or repairing `llms.txt`, exposing Markdown versions, or fixing the Lighthouse agentic browsing audit. |

### `icons`

Search, fetch, add and audit [Material Symbols Rounded](https://fonts.google.com/icons) icons. The default output is SVG; produce PNG only when the target project uses PNG exclusively.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: trigger conditions, the source URL pattern, and the add / audit / codepoint / rasterize workflow. |
| `icons.json` | Index | Maps every Material Symbols Rounded icon name to its codepoint for keyword search and font-glyph lookups. |
| `scripts/svg_to_png.mjs` | Node CLI | Rasterize an SVG to PNG at an explicit size using `sharp`, a native renderer, or `npx sharp-cli`. Cross-platform. |
| `scripts/svg_to_png.sh` | POSIX CLI | macOS/Linux wrapper for the same rasterization pipeline. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Find an icon | Greps `icons.json` for the best matching name. |
| Add an icon | Fetches the real SVG from the Material Design source into the project icon directory. |
| Audit missing icons | Lists icon references in source and diffs them against files on disk. |
| Codepoints | Returns the hex codepoint when an icon is needed as a font glyph. |
| Rasterize | Converts SVG to PNG at a chosen size, preserving transparency and colour. |

### `npm`

Release and maintain an npm package: naming, semantic versioning, changelog, committed build output, publishing, tagging, README discoverability, the showcase page and the required architecture map.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: naming, versioning, changelog rules, build-artifact policy, the architecture and showcase requirements, minimal-diff guidance and the release checklist. |
| `architecture.md` | Guide | The data model, build procedure, worked example, verification and update checklist for `docs/architecture.html`. |
| `architecture.template.html` | Template | A self-contained interactive map with an empty data block, ready to copy into `docs/`. |
| `scripts/check_architecture.mjs` | Node CLI | Validates file paths, line counts, node and edge ids, the root, flows and self-containment. |
| `readme-seo.md` | Prompt | A ready-to-use prompt to rewrite a package README for SEO and AI discoverability. |
| `webpack.md` | Guide | Choosing browser, Node or dual targets, folder layout, `package.json` entry fields, `tsconfig.json`, and webpack configuration. |
| `showcase.template.html` | Template | Neutral markup scaffold: hero preview, facts, live demo, capabilities, specs, architecture, install, FAQ, footer and floating menu. |
| `showcase.template.css` | Template | The matching stylesheet, copied beside the page as `showcase.css`. |
| `showcase.template.js` | Template | The matching behaviour, copied beside the page as `showcase.js`. |
| `showcase.md` | Guide | The narrative spine, hero and demo contract, honest-copy rules, design system, metadata, template steps and verification checks. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Versioning | Applies semantic versioning with `package.json` as the source of truth. |
| Changelog | Keeps a changelog whose version header matches `package.json` exactly. |
| Build artifacts | Protects committed `dist/` output and never builds on a whim. |
| Release | Runs the checklist from version bump through `npm pack --dry-run`, publish and `git tag`. |
| README SEO | Rewrites documentation for search engines and AI agents. |
| Architecture map | Requires `docs/architecture.html` in every package and keeps it current with the source. |
| Showcase page | Requires a committed `docs/index.html`, `docs/showcase.css` and `docs/showcase.js` that argue the promise end to end, prove it with a live demo and state real limits. |
| Page template | Provides a full landing page split into markup, stylesheet and script, with a lazy demo, honest specs, metadata and a floating section menu. |
| Case study | Asks whether a production project uses the package, then uses its real logo, URL and screenshots. |
| Map check | Validates counts, lines, relations, flows and offline use. |

### `coding`

Apply the house coding conventions when editing a repository: TypeScript, CSS, DOM access, i18n and the release workflow. These rules sit on top of a project's own `AGENTS.md` and stay repo-agnostic, naming only the `@degreesign/ui` helper package they rely on.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: when to use, core principles and the topic index. |
| `typescript.md` | Reference | Types, functions, optimisation, strings, declarations, blocks, constants and imports. |
| `css.md` | Reference | Selectors, naming, placement and values. |
| `dom.md` | Reference | Element access through `@degreesign/ui`, null safety and events. |
| `i18n.md` | Reference | Translation source file, key naming, placeholders and hardcoded strings. |
| `workflow.md` | Reference | Build, deploy, translate, git index and changelog rules. |
| `ui-patterns.md` | Reference | Tooltips, the `icons` skill and vendored browser libraries. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| TypeScript | Keeps types, functions, strings, declarations, blocks and exports in the shared style, and removes pass-through helpers and duplicated logic. |
| CSS | Enforces class-only selectors, naming, placement and token values. |
| DOM access | Routes all element access through the `@degreesign/ui` helpers. |
| i18n | Keeps copy in the translation source file with consistent keys. |
| Workflow | Guards release, deploy, translate and the git index, and keeps changelog entries short. |

### `webapp`

Structure or restructure a TypeScript web app so it builds fast, ships small and is easy for search engines, social crawlers and AI agents to discover. The build is a single `build()` call from `@degreesign/webapp`; this skill defines the source layout and the config that drive it.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: when to use, core principles, the layout and config at a glance, workflow and checklist. |
| `structure.md` | Reference | The folder contract, the page triad, shared partials, assets, shared code and generated output. |
| `config.md` | Reference | Every `build()` field, `Page` fields, generated files, scripts and tsconfig. |
| `performance.md` | Reference | Hashing, splitting, CSS, minification, obfuscation, service worker, images and caching. |
| `discoverability.md` | Reference | Meta tags, Open Graph, canonical URLs, manifest, sitemap, robots, i18n and LLM files. |
| `restructure.md` | Guide | Migrating an existing app onto the layout and build, step by step. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Layout | Applies the one-folder-per-page contract and the shared-partial, assets and code directories. |
| Config | Wires `webpack.web.ts` and `webpack.server.ts` from typed options. |
| Performance | Enables content hashing, per-page splitting, inlined CSS, on-demand libraries and asset caching. |
| Discoverability | Generates per-page meta, Open Graph, canonical, manifest, sitemap and robots. |
| PWA | Configures the manifest, shortcuts, service worker and icons. |
| Restructure | Moves an existing app onto the layout without changing behaviour. |

### `server`

Structure or restructure a Node backend built on `@degreesign/server` and bundled with `@degreesign/webapp`. A backend is one or more long-running `node:http` services, each with a central request gate and an array of listeners; this skill defines the layout, the runtime and the deploy.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: when to use, core principles, the layout and the workflow. |
| `structure.md` | Reference | Folders, service boundaries, shared code, types, constants and the restructure steps. |
| `services.md` | Reference | The entry shape, `startListener`, listeners, the request gate and responses. |
| `security.md` | Reference | `setServerConfig`, request hardening, validation, crypto, codes and IP gating. |
| `state.md` | Reference | In-memory state, interval persistence, cache, disk paths, TTL sweeps and backup. |
| `build.md` | Reference | Bundling each service entry with `@degreesign/webapp`. |
| `deploy.md` | Guide | Copying bundles to a host, restarting the process and terminating TLS. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Layout | Splits the backend into services, feature modules and shared directories. |
| Services | Wires entries, `startListener`, listeners and the central `listenProcessor` gate. |
| Security | Configures hardening and applies validation, signatures, captcha and IP limits. |
| State | Keeps hot data in memory and persists on an interval with TTL sweeps. |
| Build | Produces one bundle per service from `filesList`. |
| Deploy | Copies a bundle to a host and restarts the matching service process. |

### `todo`

Manage a project's whole task backlog in a single ticket file: layout, status and category markers, ordering, line-number shorthand, detail docs and recording finished work from git history.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: when to use, the ticket file layout, status and category markers, legend, ordering and the done-work workflow. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Backlog | Keeps the full backlog in one ticket file with one line per task. |
| Markers | Applies fixed status markers and reusable category markers with a legend. |
| Ordering | Sorts open tickets by importance and done tickets latest first. |
| Shorthand | Resolves `L4`-style references to ticket file line numbers. |
| Detail docs | Links a ticket to one implementation reference per feature. |
| Done work | Derives done entries from commit history and merges repeats. |

### `llms`

Make a site easy for AI agents to discover and read with `llms.txt` and clean Markdown page versions. The skill follows the [llms.txt v2 proposal](https://llmstxt.org/) and the Lighthouse agentic browsing audit.

| Export | Type | Description |
| ------ | ---- | ----------- |
| `SKILL.md` | Instructions | Entry point: principles, workflow, file shape, placement, delivery, verification and common failures. |
| `format.md` | Reference | The v2 format, path scopes, relationships to other files and valid and invalid examples. |
| `markdown.md` | Reference | Markdown URL forms, content rules, link relations and HTTP `Link` headers. |
| `audit.md` | Guide | Lighthouse semantics, delivery, structure, coverage, link checks, agent testing and repair order. |
| `scripts/check_llms.mjs` | Node CLI | Validates structure, size, placeholders, links and delivery headers with no dependencies. |

Capabilities:

| Capability | What it does |
| ---------- | ------------ |
| Author | Writes a curated `llms.txt` in the v2 order with an H1, summary, detail and file lists. |
| Scope | Places root and path files and applies the most specific file. |
| Markdown | Publishes clean page versions in either `.md` URL form. |
| Discovery | Adds `alternate` and `describedby` links and HTTP `Link` headers. |
| Audit | Checks delivery, structure, coverage and the Lighthouse audit. |
| Validate | Runs the checker on a file or deployed URL with optional link and header probes. |

## FAQ

**What is DegreeSign Skills?**
A collection of Agent Skills: folder-based instructions that AI coding agents load on demand. The repository ships one entry skill, `degreesign`, that routes a task to seven self-contained sub-skills.

**Is it free?**
Yes. It is open source under the [MIT license](LICENSE). No account, subscription, or telemetry.

**Does it work in Node and the browser?**
The skills themselves are Markdown and JSON with no runtime, so they work anywhere. The icons helper (`skills/icons/scripts/svg_to_png.mjs`) needs Node 18+, and the installer, the update check and this package's `engines` require Node 20.6+. Cloning a pinned tag needs Git. Nothing runs in the browser, and no browser build is shipped.

**Are there dependencies?**
No required dependencies. The `icons` rasterizer opportunistically uses a project's existing `sharp`, then a native tool such as `rsvg-convert`, Inkscape or ImageMagick, and falls back to `npx sharp-cli`.

**Is TypeScript supported?**
Yes. Skills are language-agnostic, and the skill set covers TypeScript-friendly tasks such as npm packaging, `tsconfig.json` targets and `ts-loader` webpack builds. No type definitions are needed or shipped.

**Which frameworks and agents are supported?**
Any agent that discovers skills from a skills directory such as `.agents/skills/`, `.opencode/skills/`, project or global. The installer writes to the location you choose and defaults to the global `~/.agents/skills`. The skills are framework-agnostic, so they apply to any web or Node project.

## Layout

The root `SKILL.md` is the entry skill; each sub-skill lives in `skills/<name>/` with its own `SKILL.md` and supporting files beside it.

```text
.
├── SKILL.md                 # entry skill and sub-skill index
├── check.mjs                # once-a-day update check
├── docs/
│   └── architecture.html    # dependency map of this package
├── src/
│   ├── install.mts          # installer source
│   └── types.d.mts          # installer types
├── tsconfig.json            # TypeScript build config
├── webpack.config.ts        # bundled, minified installer build
├── bin/
│   └── install.mjs          # installer, generated by `yarn build`
└── skills/
    ├── coding/
    │   ├── SKILL.md
    │   ├── typescript.md
    │   ├── css.md
    │   ├── dom.md
    │   ├── i18n.md
    │   ├── workflow.md
    │   └── ui-patterns.md
    ├── icons/
    │   ├── SKILL.md
    │   ├── icons.json
    │   └── scripts/
    │       ├── svg_to_png.mjs
    │       └── svg_to_png.sh
    ├── llms/
    │   ├── SKILL.md
    │   ├── audit.md
    │   ├── format.md
    │   ├── markdown.md
    │   └── scripts/
    │       └── check_llms.mjs
    ├── npm/
    │   ├── SKILL.md
    │   ├── architecture.md
    │   ├── architecture.template.html
    │   ├── readme-seo.md
    │   ├── showcase.md
    │   ├── showcase.template.css
    │   ├── showcase.template.html
    │   ├── showcase.template.js
    │   ├── webpack.md
    │   └── scripts/
    │       └── check_architecture.mjs
    ├── server/
    │   ├── SKILL.md
    │   ├── structure.md
    │   ├── services.md
    │   ├── security.md
    │   ├── state.md
    │   ├── build.md
    │   └── deploy.md
    ├── todo/
    │   └── SKILL.md
    └── webapp/
        ├── SKILL.md
        ├── structure.md
        ├── config.md
        ├── performance.md
        ├── discoverability.md
        └── restructure.md
```

## Architecture

[`docs/architecture.html`](https://degreesign.github.io/skills/architecture.html) maps the package as bands of files and functions with the typed relations between them, the install flow, the update-check flow and the target folder lifecycle. It is one self-contained file: inline CSS and JavaScript, no network request and no build step, so it opens straight from disk.

The two public entries are the installer (`bin/install.mjs`, built from `src/install.mts`) and the once-a-day update check (`check.mjs`). Hover a node to brighten its neighbours, click to pin it, press `flow` to number a path, and run the checker after any change:

```bash
node skills/npm/scripts/check_architecture.mjs .
```

## Adding a Skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter.
2. Add any supporting files beside it.
3. Add the sub-skill to the index in the root `SKILL.md`.

## Versioning

`package.json` holds the current release in `version`, the only place a version number is written. Tag the release as `v` plus that version so consumers can pin it by cloning the tag and installing locally. See [ChangeLog.md](ChangeLog.md) for release notes.

## Keywords

agent skills, ai coding agent, claude code skills, cursor skills, opencode skills, gemini cli skills, github copilot skills, agent skills collection, agent skill installer, skills installer, skills cli, material symbols rounded, material design icons, icon finder, icon audit, svg to png, png icons, image rasterization, npm package release, npm publish, semantic versioning, changelog, git tag, webpack build, typescript package, architecture map, architecture diagram, code map, dependency map, code structure, technical documentation, readme seo, ai discoverability, showcase page, product showcase, case study, coding conventions, code style, typescript style, css conventions, dom helpers, i18n, translation keys, web app structure, webapp performance, progressive web app, pwa, seo, open graph, web manifest, sitemap, robots txt, service worker, code splitting, asset caching, server structure, node backend, rest api, api server, http server, request listeners, request validation, state persistence, caching, rate limiting, node deployment, process supervision, reverse proxy, tls termination, pm2, apache, task backlog, tickets, todo, issue tracking, llms.txt, llm discovery, llm friendly markdown, markdown page versions, link relations, describedby, agentic browsing, lighthouse audit

## Contributing

Issues and pull requests are welcome. Keep each sub-skill self-contained: a sub-skill must not read files from another sub-skill, and only the root `SKILL.md` references the sub-skills. Bump `version` in `package.json`, update [ChangeLog.md](ChangeLog.md), and refresh the README table when adding a sub-skill. Keep [`docs/architecture.html`](https://degreesign.github.io/skills/architecture.html) in step with the source. The installer is written in TypeScript; run `yarn build` (webpack bundles and minifies it) to regenerate `bin/install.mjs` after editing `src/install.mts`.

## License

[MIT](LICENSE) © DegreeSign
