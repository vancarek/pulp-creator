# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

For the generic app structure this repo follows (folder layout, routing
pattern, naming conventions, testing split, CI/CD) see
[`maat-core/STRUCTURE.md`](https://github.com/maat-apps/maat-core/blob/main/STRUCTURE.md).
For the "verify each change exactly once" principle, see
[`maat-core/VERIFICATION.md`](https://github.com/maat-apps/maat-core/blob/main/VERIFICATION.md).
What follows here is what's specific to **pulp-creator**: a character
creator and sheet for Pulp Cthulhu (Polish edition), for one gaming group.
Product design and roadmap: [`docs/PLAN.md`](./docs/PLAN.md).

## Project Snapshot

- Vite + React + TypeScript, Tailwind v4, shadcn (`base-nova`, Base UI).
- Phones and desktops alike (no MobileGate); a PWA on GitHub Pages.
- UI copy is Polish only — no i18n layer (a deliberate deviation from
  STRUCTURE.md: one group, one language).

## Commands

| Purpose   | Command                 |
| --------- | ----------------------- |
| Dev       | `npm run dev`           |
| Build     | `npm run build`         |
| Lint      | `npm run lint:fix`      |
| Format    | `npm run format`        |
| Typecheck | `npm run typecheck`     |
| Unit test | `npm run test:coverage` |
| E2E test  | `npm run test:e2e`      |
| Validate  | `npm run validate`      |

## What we take from maat-core — and what not

- **Taken:** folder layout and conventions, `@maat-apps/config`
  (ESLint/Prettier/TS), `@maat-apps/core` (`/sw` now; `/github`, `/crypto`,
  `/validation` for the data repository), Valibot at trust boundaries,
  Vitest/Playwright split, the reusable CI/CD workflows.
- **Not taken:** `@maat-apps/ui` and its theme (true black on Outfit), the
  app lock (access here is a per-character password set by the keeper), i18n.

## Design

- The look follows the official Polish character sheet (Black Monk): paper
  `#f7dbb4`, navy `#41437e`, red `#d04f5a`, salmon band `#e8916b`. Tokens
  live in `src/app/globals.css` under shadcn's names, so generated
  components pick them up; don't hardcode colors in components.
- One theme only: no dark mode and no `dark:` variants, whatever the system
  prefers. The app icon and manifest use the same palette.
- Fonts (self-hosted via Fontsource, so they work offline): Barlow Condensed
  for names, labels and text (stands in for Verlag Condensed / Myriad Pro
  Bold Cond), Alfa Slab One for section titles (stands in for Archive Steeler),
  The header title follows
  the cover's logo: Amarante (`.pulp-logo`).
- `.pulp-heading` / `SectionHeading` for section titles, `ValueBox` for
  every value box (full value only, no half/fifth). Section names and skill names match the printed
  sheet exactly.
- Cards are framed like the sheet's sections: red by default, navy with
  `[--frame:var(--navy)]` (skills, weapons, money, equipment). Titles, speed
  lines and value boxes inside follow `--frame`.
- A page that is one choice between poster cards ("Kim jesteś?", "Bohaterowie") is a
  `ChoiceView`, so both keep the same places.
- "Zew Cthulhu" in the copy always has a non-breaking space in it.
- `src/components/ui/` holds shadcn-generated primitives. The shadcn
  registry may be unreachable from cloud sessions; generate with
  `npx shadcn add <component>` locally when possible.
- The PDF is the browser's printing (`PdfButton`, on the last step and on the sheet): both tabs
  print (see the `[hidden]` override in `globals.css`), app chrome is
  `print:hidden`.

## Data

- `src/lib/character.ts` is the stored format (Valibot schema). Skills and
  weapons parse entry by entry. Changing a field's meaning is a data
  migration for `pulp-data`.
- Rules data in `src/lib/rules/`. `skills.ts` matches the printed sheet;
  `archetypes.ts` and `talents.ts` are drafts to verify against the book.
  `occupations.ts` is taken from the book.

## Editing

- `src/lib/character-editor.ts` is the editor's reducer (pure, unit-tested):
  skills split into the CoC sheet's values and the archetype's bonus on top,
  capped at `ARCHETYPE_POINTS`. `finishEditing` rebuilds the stored skills.
- A core characteristic raised to 90 lifts the skills based on it (Język Ojczysty,
  Unik) at least to their new base, a veteran's written-in ones too; what they
  were is kept in `skillOriginals`.
- Everyone goes through one creator, `CreatorShell` (`src/views/edit/creator-shell.tsx`):
  the card's steps, then the Pulp ones. A veteran (from the keeper's JSON files)
  only looks at Metryka, Cechy and Umiejętności, and starts at Archetyp;
  "Opcjonalne" is theirs to change, save on its own, and restore to the keeper's
  version (`characterStore.original`).
- The pencils on the sheet (`EditLink`) name a part of it (`src/lib/edit-target.ts`);
  each creator maps the parts to its own steps (`STEP_OF`). A veteran's copied
  parts (Metryka, Cechy, Punkty, Walka, Umiejętności) have no pencil.
- Unsaved choices and the step are kept on the device (`src/lib/editor-draft.ts`)
  and dropped on save, or when the character they started from changes.
- A new hero (`src/views/new`) fills the card first, then goes through the
  same Pulp steps, ending with sending the sheet (`SendSheet`). The choices are plain data in `src/lib/new-character.ts`
  (one draft, kept on the device): characteristics from a fixed pool, then two
  pots of skill points: the occupation's (`work`, only on the skills its slots in
  `src/lib/rules/occupations.ts` allow) and the hobby ones (`spent`, INT×2, on anything).
  Majętność and Mity Cthulhu take neither (`GIVEN_IN_PLAY`); Majętność isn't shown in the creator at all. Weapons, history and belongings share one optional step; the portrait is optional too. The
  draft is kept after saving, so "Edytuj" reopens the creator on it.
- Wherever points are handed out, the value box can be typed in (`ValueInput`): the
  wanted value, cut down by the reducers to what the points left allow.
- Until stage 2, `characterStore` keeps edits in IndexedDB
  (`@maat-apps/core/storage`) over the bundled sample; stage 2 swaps the
  backing for the data repository without changing the views.
- A portrait is the player's own upload, from the portrait box on the sheet
  (`src/lib/portrait-image.ts` shrinks it to a data URL); there are no
  ready-made ones and no placeholder picture.
- Every sheet is the 1937 Pulp one. A missing archetype or talent shows as a
  button to the upgrade's step (`src/components/sheet/upgrade-link.tsx`);
  `src/lib/pulp.ts` says whether the upgrade has started.
- "Skopiuj link do karty" carries a changed sheet, minus the portrait, in the link's hash
  (`src/lib/share-link.ts`).

## Tests

- `e2e/veteran-flow.spec.ts` and `e2e/new-hero-flow.spec.ts` go the whole way,
  from the first question to the sheet the Game Master opens from the link.
  Their expected values are worked out by hand from the rules, not read from
  `src/`: a new keeper's character gets an entry in `VETERANS`.

## Workflow Rules

- Don't re-run the full validate gate locally before pushing once CI exists
  for it — see VERIFICATION.md.
- Never edit or commit directly on `main`.
- Standing permission from the repo owner, don't ask for any of these: once a
  change is committed and pushed, open its pull request, watch it, and merge it
  (merge commit) as soon as CI passes on its head. Still ask when CI is red for
  a reason you can't fix, or a review comment is waiting on the owner.
