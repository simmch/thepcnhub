# Astro: change plan for arcs and author series controls

Date: 2026-12-23
Author: Astro
Status: plan only. Do not treat this file as implemented work.

Read with [01-ASTRO-CURRENT-FUNCTIONALITY.md](01-ASTRO-CURRENT-FUNCTIONALITY.md) and Rock’s checklist in [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md). Social detail also lives in [04-ASTRO-SOCIAL-PLAN.md](04-ASTRO-SOCIAL-PLAN.md).

## Goal

Keep every current story path. Make series arcs obvious and fully editable. After that, fix ratings, favorites, and follows. One-shots stay a single piece with no arcs.

Owner requirements this plan covers:

1. Keep all current story functionality.
2. Long-form series: obvious author-configurable arcs. Chapters 1–5 in one arc display as one arc. Authors may have 0..N arcs.
3. Delete an arc without deleting the chapters or episodes inside it.
4. Rename arcs, rearrange arcs, rename chapters, rearrange chapters.
5. Full author suite on the series studio page.
6. After story work: ratings, following, and favoriting work, look finished, and give click feedback on desktop and mobile.

## Data model recommendation

**Keep divider rows.** Do not add `arc_id` in this pass.

Why keep dividers:

- Studio, public contents, and the reader already group with `groupByArc`.
- `parent_id` is unused. Introducing `arc_id` needs a migration, backfill, and a rewrite of grouping. This repo has no SQL migration folder.
- Existing series already store reading order in `sort_order`.

Rules that make dividers match the owner request:

- An arc is a category heading, not a chapter. Deleting the arc node deletes that one row. Chapters stay, keep status, keep bodies/pages, and keep relative order.
- After delete, those chapters join the nearest remaining arc above them, or the ungrouped start if none remains. They do not jump into the next arc below. This matches Rock bullet 6.
- Rearranging an arc moves the **whole block**: the arc row plus every chapter until the next arc row. Chapters stay with their arc. Internal chapter order stays the same. This matches Rock’s intended rearrange behavior.
- Rearranging a chapter still swaps or relocates that one chapter. Crossing an arc divider changes membership because membership is “nearest arc above.”
- Chapters may sit before the first arc. Zero arcs stays valid.
- Empty named arcs stay visible in studio. Public contents hide an arc that has no published chapters, unless a later note changes that.

Optional later: store `parent_id` as a cache of the arc id. Do not do that unless grouping bugs appear. Order remains the source of truth while dividers stay.

## Public readers must see arc headings

Today public queries load published nodes only, so a draft arc row never reaches `groupByArc`.

**Plan:** keep arc rows as metadata. Do not publish empty arc content as if it were a chapter.

Public series and reader queries should load:

1. Published non-arc nodes for the work.
2. Arc rows for the same work even when `status` is still `draft`.

Then group that combined list with the existing `groupByArc`, and drop groups that have no published chapters for public contents.

Why this is the right visibility rule:

- Readers see the heading the author set.
- Arc rows have no reader URL. The chapter route already 404s for ids that are not published episodes.
- `/stories` episode counts keep counting published nodes. If arcs stay unpublished, counts stay chapter counts.
- `unpublishNode` “last published node” logic stays about real chapters.

RLS implication: anonymous and guest readers must be allowed to `SELECT` arc rows (`kind = 'arc'`) for works they can already open. Today they appear to read published nodes only. Implementation must verify the live policies in the Supabase dashboard or SQL editor and add a read policy if draft arcs are hidden. Do not print keys.

If a policy change is blocked, fallback: when a chapter under an arc is published, mark that arc row `published` as metadata only, and exclude `kind = 'arc'` from episode counts, reader next/prev, unpublish-last-node counts, and chapter URLs. Prefer the draft-metadata query if RLS can allow it, so publish stays a chapter action.

Password-locked works: same grouping after unlock. Do not leak chapter bodies. Arc titles on a locked series page already sit behind the lock form today because contents render only when unlocked.

Unlisted works: same as public for anyone with the link.

## Studio author suite

Make arcs obvious. Replace the collapsed afterthought with a visible **Arcs** block: add, list, and help text that chapters under a heading belong to that arc.

On each arc heading in contents:

- Rename field or inline edit that saves the arc title.
- Move arc up / move arc down, moving the whole block.
- Delete arc, with confirmation: removing the heading keeps every chapter.

On each chapter row:

- Keep open-to-edit, publish state, and up/down.
- Chapter rename stays available: prose editor title, visual title field. Also allow rename from the contents row if that stays simple on mobile.
- Chapter delete stays, with confirmation so it is distinct from arc delete.

Add chapter:

- Keep add-at-end.
- Also allow “Add under this arc” so chapters 1–5 can land in one arc without a long move sequence.
- New chapters still default to the latest arc when added at the end, matching current copy.

Insert arc:

- Keep add at end.
- Allow placing a new arc above a chosen chapter so authors can wrap existing chapters 1–5.

Move helpers, all author-owned:

- `renameArc` or reuse `updateNodeDetails` with title, scoped to `kind = 'arc'`.
- `deleteArc`: confirm it is an arc, delete only that node, do not cascade.
- `moveArc`: rebuild `sort_order` with the block moved as a unit.
- `moveNode` for chapters: keep one-step moves; optionally add “move to arc” later if one-step across many chapters is too slow. One-step within and across arcs is enough for Rock bullet 10 if it is reliable.
- After every structure change, revalidate `/studio/stories/[id]`, `/stories/[slug]`, and `/stories/[slug]/[nodeId]` for affected published chapters.

`moveNode`, `deleteNode`, `deleteArc`, `addNode`, and rename actions must call the same ownership check as publish: author or admin of that work.

Empty arc rename: reject blank titles or keep the previous title, and show the rule. Do not save a blank heading.

First arc move-up and last arc move-down: no-op, chapters unchanged.

One-shots: hide the suite. Server actions still reject extra nodes and arc inserts.

## What must not change

- Series create and one-shot create on `/studio`.
- Cover upload, series details, visibility, password lock.
- Prose editor, autosave, spelling review, publish pending labels, Published confirmation.
- Visual page upload and visual publish.
- Chapter unpublish, chapter delete of a real chapter, whole-story delete, art delete.
- Public reading, comments, password unlock, signed media URLs.
- Awards voting window, tallies, `results_public`, and award results.
- One-shots remain single pieces with no arcs.
- Demo edition routes stay read-only samples.
- Do not deploy or commit from this planning step.

## Files to change

Story / arcs:

- `src/lib/story-formats.ts` — keep `groupByArc`; add block-move helpers if they belong next to grouping. Public grouping input may be published chapters plus arc rows.
- `src/app/actions.ts` — arc delete/rename/block move; chapter move revalidation; ownership checks; public node queries stay in the pages.
- `src/app/studio/stories/[id]/page.tsx` — obvious arc UI, rename, delete, block move, add-under-arc.
- `src/app/stories/[slug]/page.tsx` — load arc headings for readers.
- `src/app/stories/[slug]/[nodeId]/page.tsx` — reader header arc name from the same visibility rule.
- `src/app/stories/page.tsx` — keep counting published chapters only if arcs ever become published metadata.
- `src/app/globals.css` — studio arc controls, public arc titles, tap targets, wrapping long names.
- `src/lib/types.ts` — only if a node kind union is added.
- Optional new studio client bits if rename needs local state. Prefer server forms to match the rest of studio.

Social, after story work:

- `src/components/rating-form.tsx`
- New small client controls for favorite and follow, or upgraded forms with pending/state.
- `src/app/actions.ts` — `rateTarget`, `toggleFavorite`, `toggleFollow`
- `src/app/stories/[slug]/page.tsx`
- `src/app/art/[id]/page.tsx`
- `src/app/me/page.tsx` if the count display needs a clearer favorites summary
- `src/lib/session.ts` / guest cookie read path if first-visit rating still fails
- `src/app/globals.css`

RLS / SQL: apply in the Supabase project, then record the policy change in this folder. No secrets in the note.

## Ratings, follows, favorites (summary)

Owner report: no click feedback and no working functionality. Code matches that: stars never show the current rating, Favorite/Follow labels never change, pages never load the viewer’s row, writes ignore errors, and revalidation names only `/`.

Fix after arcs, on story and art pages:

- Save the action, surface errors, revalidate the current page and `/me`.
- Show selected stars and the updated average, including after reload.
- Favorite and Follow show on/off labels and survive reload.
- Guests can rate. Guild members can favorite and follow. Others see no dead control, or a clear sign-in/membership message.
- Desktop and mobile: 44px targets, obvious state, pending copy, dock clearance.

Full social plan: [04-ASTRO-SOCIAL-PLAN.md](04-ASTRO-SOCIAL-PLAN.md).

## Implementation order

1. Arc visibility on public series and reader, still using dividers.
2. Studio rename, delete-arc-keeps-chapters, whole-block arc move, chapter rename/reorder kept and checked.
3. Obvious add-arc / add-under-arc suite. Confirm one-shots unchanged.
4. Then social functionality, state, and look.
5. Write change notes for Rock in this folder before review.

## Desktop and mobile acceptance tests

Use Rock’s checklist as the pass/fail source. Local author tests use `http://127.0.0.1:3311` and one host only. Desktop about 1280×840. Mobile 390×844, then 390×667.

Story tests Rock will run: bullets 1–15 in `03-ROCK-OWNER-REQUIREMENTS.md`.

Astro’s extra checks while building:

- Series with zero arcs: public contents stay a flat list.
- Arc `The First Five` with chapters 1–5: one heading, five chapters, studio and public match after those chapters are published, even if the arc row itself stays draft.
- Delete that arc: five chapters remain published and readable, order unchanged, heading gone.
- Rename arc: studio, public contents, and reader header all show the new name.
- Move arc C above arc A: C’s chapters travel with it. Public Next/Previous match.
- Move a chapter across arcs: membership and numbers follow reading order.
- Novel and visual chapter rename still reach studio, public contents, and the reader.
- One-shot studio has no arc controls. Direct `addNode` for an arc on a one-shot still fails.
- Publish, spelling review, unpublish, chapter delete, story delete still work.
- After publish tests, unpublish or delete the test work.

Social tests Rock will run: bullets 16–25.

## Risks

- Live RLS may hide draft arc rows from guests even after the page query changes. Verify with a signed-out public read after implementation.
- Publishing arc rows as a fallback can inflate `/stories` counts and keep a work published after the last chapter unpublish unless every count filters `kind <> 'arc'`.
- Whole-block arc moves must rewrite `sort_order` in one owned action so a partial failure cannot split a block.
- Chapter one-step moves that cross a divider change arc membership. That is intended. Studio should make the new grouping obvious immediately.
- Ignoring Supabase errors today can hide social failures. New actions must throw or return a visible error.
- Guest cookie on first request can still break rating if left unchanged.
- Shared database: test series must be unpublished or deleted after checks.
- Mobile studio contents already scroll in a 60svh pane. New arc buttons must remain tappable and must not trap rename fields under the dock.
- Do not change award flows while touching `actions.ts`.

## Out of scope for this plan

- Nested arcs, named volumes as a separate table, or migrating to `arc_id`.
- Follow buttons on art or profile pages, unless a later owner request asks for them.
- Notification fan-out when someone follows or a chapter publishes.
- Production deploy. That waits for Rock’s desktop and mobile tests and a ship request.
