# Extending Presentations

How to develop an adopted Presentations module (or this template) without
unplanned migrations. Only two kinds of stack change exist: a **profile
release** (tool versions inside one generation) and a **generation change**
(the data layer). Everything else stays within the pinned stack.

This release follows the stack profile `app@2027.04` ([Lazurio stack
profiles](https://github.com/Lazurio/LazurioPlatform/blob/main/docs/stack-profiles.md#app)):
TypeScript 7.0.2, Biome 2.6.4, Vite 8.3.5, React 19.3.1 and
`@lazurio/module-kit` v0.7.0.

Release 2027.04 adds the DEV frame of `@lazurio/module-kit` v0.7.0:
`app/v1/bunfig.toml` registers `app/v1/src/dev-frame.ts` (`bunDevFramePlugin`) for
the page Bun bundles in a development run. Only a run started with
`LAZURIO_RUNTIME_SHELL_SCRIPT`, an agent's DEV run from a worktree, gets
Lazurio's shell and `<lazurio-buddy version="dev">`; Lazurio removes the
variable from every run it starts, so STAGING, production and the build in
`dist/` get nothing.

## Within generation v1

`app/v1` has no data layer of its own: decks are Git files in
`data/v1/decks/`. Typical changes that stay in v1:

- **New decks and slides.** Use the skills `deck-from-sources`,
  `deck-add-slide` and `deck-personal-version`; the format is in
  [slide-types.md](slide-types.md). Each deck needs its first-slide previews
  in `app/v1/public/previews/`.
- **The look.** Change the design system (a newer release, a new pin, see
  [The design system](#the-design-system)) and run `bun run deck:build`. The
  layout of the slide types is `app/v1/src/deck/deck.css`, the library's
  `app/v1/src/ui-app/index.css`; both name only design system tokens.
- **Words of the App.** `app/v1/src/ui-app/i18n.ts` (the library) and
  `app/v1/src/deck/messages.ts` (deck controls), always in both languages;
  a test fails when one language misses a text.
- **The Organization's default language**: `app/v1/src/instance.ts`.
- UI and API changes in `app/v1/src`, with tests in `app/v1/tests`.
- **Tools for agents.** A tool is defined once in
  `app/v1/src/agent-tools.ts`, calls the library's API (`app/v1/src/api.ts`)
  and is offered on `/mcp` and to the page. Its description goes into
  `TOOL_MESSAGES` in both languages and its contract into
  `app/v1/tests/agent-tools.test.ts`. Generation v1 changes nothing, so a
  tool only reads (`effect: "read"`); writing decks stays a pull request.
- Security patch versions of a dependency, exact pin, with `bun.lock`.

Every change: task worktree, `bun run check` green, a look in the browser
at the affected screens in both languages, pull request.

## Adding a slide type

A new type is a code change of the module, reviewed like any other. Add one
only when no existing type fits; never stretch a type to mean something
else.

1. `app/v1/src/deck/source.ts`: the type (`…Slide`), its place in `Slide`
   and `SLIDE_TYPES`, and its reader in `readers`: every field validated,
   lists with their limits, text through `text()`, media through `media()`.
2. `app/v1/src/deck/slides.ts`: its renderer, every text through `t()` (it
   escapes), and its default tone in `DEFAULT_TONE`. Fixed words of the
   slide go into `DeckMessages` in both languages.
3. `app/v1/src/deck/deck.css`: its layout, with roles and scales only
   (`var(--accent)`, `var(--space-8)`, `var(--type-h2-size)`), never a
   literal colour. Check the print rules.
4. `docs/slide-types.md`: a row in the table with its fields and limits.
5. Tests: add the type to the first test of `tests/deck-source.test.ts`,
   errors for its limits, and use it in a deck with a source (the sample
   deck uses every type, and `tests/deck-build.test.ts` checks that).
6. `bun run deck:build`, then `bun run check`, then look at the slide in the
   browser in both languages and in the print preview.
7. A line in `CHANGELOG.md`.

## Profile releases

Tool versions (TypeScript, Biome, Vite, React) change only when a new release
of the stack profile appears. The template then ships a new release with the
new pins; an adopted module takes it by merging that release's tag (see
below). Do not raise major or minor versions on your own between profile
releases; your module would drift away from the template and later merges
would conflict.

Bun moves on its own, not with a profile release: `packageManager` in
`app/v1/package.json` is its version, with `@types/bun` at the same one, and
the CI reads it from there.

## Changing generation

A generation is the data layer, not quality:

| Generation | Data |
| --- | --- |
| v1 / v2 | no data layer of their own (this template: decks as files) |
| v3 | records in repository-db, shapes defined once with Zod |
| v4 | Dolt database in the services Environment of the server (or hosted elsewhere as a v4 connection variant) |

Presentations needs v3 only when it gets structured records of its own, for
example review states, comments or a publishing workflow stored as data.
The change then goes like this:

1. Create `app/v3/` next to `app/v1/` from the profile "app with data"
   (repository-db, Zod 4). Keep `app/v1` working.
2. Define the records as Zod schemas, put data access behind a store
   interface and write a migration script that reads the v1 files,
   validates them and writes the v3 records. Verify counts and a round
   trip.
3. Add `app/v3/package.json` to `apps` in `lazurio.module.json`. Switch
   `default_app` to it only on the person's (or the Organization Steward's)
   instruction. `app/v1` stays as the way back until it is retired in its
   own reviewed change.

Pure UI, deck or slide-type changes never need a new generation.

## Taking template updates

The template stays an ancestor of your module, so updates are ordinary Git
merges of a release tag, in a task worktree:

```sh
git fetch https://github.com/LazurioTemplates/presentations.git "refs/tags/v<version>"
test "$(git rev-parse 'FETCH_HEAD^{commit}')" = "<commit from the Marketplace registry>"
git merge --no-ff -m "Presentations: take template release v<version>" 'FETCH_HEAD^{commit}'
```

Keep your decks, identity, lease and `app/v1/src/instance.ts`; resolve
conflicts in your own code consciously; run `bun run deck:build` and
`bun run check`. Read the release's CHANGELOG entry first. Open a pull
request; declining it keeps your current version.

### From 0.3.1 to 0.4.0

Release 0.4.0 moves the App onto the stack profile `app@2027.02`, with
`@lazurio/module-kit` v0.6.0, and gives agents the library's tools on the
server: `list_decks` and `get_deck`, offered on `/mcp` of the Application and
to the page. Decks, slides and the look do not change:

1. **Merge `v0.4.0`.** It changes:
   - `app/v1/package.json` and `bun.lock`: `@lazurio/module-kit` v0.6.0;
   - `app/v1/src/api.ts` (new): the read-only API of the library
     (`/api/decks`, `/api/decks/<id>`), moved out of `app/v1/src/server.ts`
     with the same answers;
   - `app/v1/src/agent-tools.ts` (new): the tools for agents over that API;
   - `app/v1/src/server.ts`: `/mcp` and `/api/agent-tools` answered before the
     content check, the library routes through `api.ts`;
   - `app/v1/src/dev-client.ts`: `/mcp` served by the App in a development run;
   - `app/v1/src/ui-app/main.tsx`: the page registers the tools
     (`registerAgentTools` of `@lazurio/module-kit/webmcp`);
   - `app/v1/tsconfig.node.json`: the server project takes the `DOM` library,
     which the module kit's tool types need;
   - tests: `app/v1/tests/agent-tools.test.ts` (new), `start.test.ts`,
     `template.test.ts`;
   - `AGENTS.md`, `ARCHITECTURE.md`, `README.md`, `docs/extending.md` (this
     guide), the skill `deck-personal-version` (`.agents/skills/` and
     `.claude/skills/`) and `CHANGELOG.md`.

   Run `bun install --frozen-lockfile`; decks need no rebuild.
2. **Conflicts.** Only in a file of step 1 that you changed yourself:
   - `app/v1/package.json`: keep your own dependencies, among them the pin of
     your design system, and take the template's module-kit and `version`.
   - `app/v1/src/server.ts`: keep your own routes and checks and take the
     template's order: Host check, then `/mcp` and `handlePage` of the tools,
     then the content check and your routes. A route of your own under
     `/api/decks` now belongs in `api.ts`, so the tools see it too.
   - `app/v1/src/ui-app/main.tsx`: keep your own start of the page and add the
     template's `registerAgentTools` call after it.
   - `app/v1/src/dev-client.ts` and `tsconfig.node.json`: take the template's
     lines and keep yours.
   - `AGENTS.md` and the skill: keep your Organization's own sections and take
     the template's stack line and the section "Tools for agents".
   - `docs/extending.md`, `ARCHITECTURE.md` and `README.md`: keep the sections
     you wrote yourself and take the template's sections as they are, among
     them this migration section. When you rewrote a template section, keep
     your text and add what the template's new text says that yours does not.
   - `CHANGELOG.md`: keep your own entries and take the template's release
     section.
   - A deck or a test of your own: nothing of the template touches it.
3. `bun run check`, pull request, and after the merge open the library and a
   deck in Lazurio. In the Environment browser `agent-browser webmcp list`
   lists `list_decks` and `get_deck`.

A module on 0.2.x follows [From 0.2.1 to 0.3.0](#from-021-to-030) with the
tag `v0.4.0` instead of `v0.3.0`; it brings these changes too.

### From 0.3.0 to 0.3.1

Release 0.3.1 changes two things people see. A deck's date is written in the
interface's language ("2. 11. 2026"), and on a phone the deck's detail no
longer drags the library behind it:

1. **Merge `v0.3.1`.** It changes `app/v1/src/ui-app/format.ts`,
   `app/v1/src/ui-app/components/DeckCard.tsx`, `DeckDrawer.tsx` and
   `app/v1/src/ui-app/index.css`, adds `app/v1/tests/format.test.ts` and sets
   `version` in `app/v1/package.json`. No dependency, data or deck changes,
   so `bun install` and `deck:build` have nothing to do.
2. **Conflicts.** Only in a file of step 1 that you changed yourself. In
   `package.json` keep your own dependencies and take the template's
   `version`. In `format.ts`, the card and the detail, a deck's date goes
   through `formatDay(value, language)`. In `index.css`, `.drawer-panel`
   keeps `overscroll-behavior: contain`.
3. `bun run check`, pull request, and after the merge open a deck's detail
   in Lazurio and check its dates.

A module on 0.2.x follows [From 0.2.1 to 0.3.0](#from-021-to-030) with the
tag `v0.3.1` instead of `v0.3.0`; it brings these changes too.

### From 0.2.1 to 0.3.0

Release 0.3.0 makes the App ready as an Application of an Organization on the
stack profile `app@2026.12`. Decks, slides and the look do not change:

1. **Merge `v0.3.0`.** It takes `@lazurio/module-kit` v0.4.0 in
   `app/v1/package.json` and `bun.lock`, checks the application role on every
   request for content (`app/v1/src/server.ts`, `app/v1/src/content-path.ts`)
   and adds tests. Run `bun install --frozen-lockfile`; decks need no
   rebuild.
2. **Conflicts.** Only if you changed the routes of `server.ts` yourself: a
   path that serves decks, exports, previews or the API stays behind the role
   check, decided on the path as it is read (`isContentPath`).
3. `bun run check`, pull request, and after the merge open the module at its
   address in Lazurio: the library and a deck open for a person with a role
   in the Application.

### From 0.2.0 to 0.2.1

Release 0.2.1 fixes one fault: hosted by Lazurio, the module refused its own
address with `403 foreign_host`, so the library did not open there although
the module looked started. Take it in every module adopted from 0.1.0,
0.1.1 or 0.2.0:

1. **Merge `v0.2.1`.** It changes `app/v1/src/server.ts`, adds
   `app/v1/src/host.ts`, `app/v1/src/dev-client.ts` and
   `app/v1/tests/host.test.ts`, extends `app/v1/tests/start.test.ts` and
   sets `version` in `app/v1/package.json`. No dependency, data or deck
   changes, so `bun install` and `deck:build` have nothing to do.
2. **Conflicts.** Only if you changed the host check or the development
   routes in `server.ts` yourself: keep `hostAllowed(req, hosts)` with
   `hosts` from `allowedHosts("web")`, and never accept a `Host` because a
   forwarded header names it. A path your module answers itself in a
   development run belongs in `appPaths()`; every other path goes to Bun's
   bundler behind the listener.
3. `bun run check`, pull request, and after the merge open the module at its
   address in Lazurio: the library and a deck open, in a development run
   too.

A module still on 0.1.x follows [From 0.1.x to 0.2.0](#from-01x-to-020)
with the tag `v0.2.1` instead of `v0.2.0`; it brings this fix too.

### From 0.1.x to 0.2.0

Release 0.2.0 adds decks built from source, the eleven slide types, video,
personal versions, Czech and English, and moves the look onto the design
system package. What the merge does and what to decide:

1. **Take 0.1.1 first** if you have not: it brings the built version from
   `main` (`start_script`, `build_output`), which 0.2.0 keeps.
2. **Merge `v0.2.0`.** It adds the dependency `design-system`
   (`github:LazurioTemplates/design-system#v2.0.0`), `.agents/skills/`,
   `.claude/skills/`, `app/v1/src/deck/`, the sample deck
   `data/v1/decks/2026-11-02-example-office-coffee/` and its previews, and
   deletes the 0.1 starter `2026-10-11-project-proposal` with its preview
   and the Lazurio snapshot `app/v1/public/lazurio/` with its
   `vendor.lock.json` (the library now imports `design-system/styles.css`).
   If you changed the starter and want to keep it, restore it in the merge
   (`git checkout HEAD -- <paths>`); it keeps working as a hand-written
   deck. Run `bun install` after the merge: `bun.lock` gains the package.
3. **Conflicts.** `app/v1/package.json`: keep your `lazurio.runtime` `id`,
   `company` and `module`; take the rest, and keep your own design system's
   dependency line if your module already has one. If you changed the
   library's look in `app/v1/src/ui-app/index.css` against the snapshot's
   `--lz-*` variables, move those changes to `--ds-*` tokens.
   `app/v1/tests/template-seed.test.ts` (the 0.1 starter's checks) is
   deleted in 0.2.0 together with the starter:
   when Git reports it as modified on your side, delete it. Files of your own
   decks never conflict.
4. **The language.** Set `app/v1/src/instance.ts` `language` to the
   language of your Lazurio (the `locale` of the Folder profile, Settings →
   General) and confirm it with the person.
5. **Your decks.** Hand-written decks from 0.1 keep working unchanged. To
   give one the new slide types, video and both languages, convert it into
   a `deck.source.json` with the skill `deck-from-sources` (same slides,
   same sources) in its own pull request.
6. **The sample deck.** The merge adds it even when your module started
   empty. Keep it, or delete
   `data/v1/decks/2026-11-02-example-office-coffee/`,
   `app/v1/public/previews/2026-11-02-example-office-coffee.jpg`,
   `app/v1/public/previews/2026-11-02-example-office-coffee.en.jpg` and
   `app/v1/tests/sample-deck.test.ts`, exactly as an empty start does
   ([adoption.md](adoption.md)). No other test names the sample, so your own
   decks need no test changes either way; `data/v1/decks/.gitkeep` keeps the
   library's directory.
7. `bun run deck:build`, `bun run check`, a look at the library and a deck
   in both languages, pull request.

## The design system

The library and the decks wear the package `design-system`, a dependency of
the App on a released tag ([design](design-system.md)). Never copy its files
into the module or import it by a relative path.

- **A newer release** of `LazurioTemplates/design-system` (or of the
  Organization's own): change the tag in `app/v1/package.json`, then
  `bun install`, `bun run deck:build` and `bun run check`; read the release's
  CHANGELOG for what the module must change and look at the library and
  every deck in both languages before the pull request.
- **The Organization's own design system**, once it has adopted the template
  and released it: change the line to
  `"design-system": "git+ssh://git@github.com/<Organization>/design-system.git#v<version>"`.
  The imports stay the same, because both packages are named
  `design-system`. A new brand is a new release of that design system and a
  new pin here; this module changes nothing else.
- **Known limit:** Bun installs a private repository only over SSH, so the
  module's GitHub Actions cannot install the Organization's private design
  system without a read key for it. Until Lazurio/LazurioPlatform#915
  decides how, the check runs on the Environment (`bun run check`) and the
  pull request says so.

`deck:build` refuses a design system whose type roles, spacing or radii are
not in px, or whose stylesheet imports something other than its own files;
then adapt `app/v1/src/deck/theme.ts` in the same pull request.

## Releasing the template

See [release.md](release.md). The registry checks that this file names the
stack profile `app@2027.04`.
