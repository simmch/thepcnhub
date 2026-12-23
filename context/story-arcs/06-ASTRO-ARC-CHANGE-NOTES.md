# Astro: story-arc suite change notes

Date: 2026-12-23
Author: Astro
Status: implemented in the local tree. Not committed. Not deployed. Rock has not tested this yet.

Read with [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md) bullets 1–15 and [05-ROCK-PLAN-VALIDATION.md](05-ROCK-PLAN-VALIDATION.md). Social ratings, follows, and favorites were not started.

## What changed

Divider rows stay. There is no `arc_id`. A chapter still belongs to the nearest arc above it. Chapters before the first arc stay in the ungrouped prologue.

### Studio author suite

The series studio page now has a visible **Arcs** card, not a collapsed afterthought.

Authors can:

- Add an arc at the end.
- Insert an arc above a chosen chapter, which wraps following chapters until the next arc. That is the path for putting chapters 1–5 in one arc.
- Rename an arc. A blank name is rejected. The previous name stays. The page shows: an arc needs a name.
- Move an arc up or down as a **block**: heading plus every chapter until the next arc. Prologue chapters are not swallowed. First named arc move-up is a no-op. Last named arc move-down is a no-op.
- Delete an arc with confirmation that chapters stay. Only the arc row is deleted. Those chapters join the previous group.
- Add a chapter under a chosen arc.
- Add a chapter at the end, as before.
- Move a chapter one step within or across arcs.
- Rename chapters the same way as before: prose editor title, visual title field.
- Delete a chapter with confirmation, distinct from arc delete.

Move buttons are 2.75rem (44px). Studio contents no longer sit in a 60svh nested scroller.

One-shot studio pages still hide contents, add-part, and arcs.

### Public reading

Public series and reader pages load:

- published non-arc nodes
- arc rows, selecting only `id, work_id, kind, title, sort_order, status`

They do not `select *` draft chapters. Contents pages do not request chapter bodies. Reader pages request bodies only for published chapters.

Locked series pages do not load or render contents, so arc titles stay hidden until unlock. Locked reader URLs still 404.

Reader `generateMetadata` uses a node title only when the node is a published non-arc episode. Draft chapters and arc ids fall back to the work title.

`/stories` chapter counts exclude `kind = arc`. `unpublishNode` last-node check also excludes arcs.

### Server actions

`addNode`, `moveNode`, `deleteNode`, `updateNodeDetails`, `saveDraft`, and the new arc actions check author-or-admin ownership of the work.

One-shots still reject extra nodes. Arc rename, move, and delete also reject one-shots.

`moveNode` ignores arc rows. Arc controls call `moveArc`.

`deleteNode` refuses arc rows. `deleteArc` requires `kind = arc` and deletes that one row.

Structure changes revalidate studio, `/stories`, `/`, the public series path, and `/stories/[slug]/[nodeId]`.

## RLS result

Live policies were checked with counts only. No keys, titles of draft chapters, or secrets were printed.

On published works:

| Reader | Arc rows | Draft arcs | Published arcs | Draft chapters |
| --- | --- | --- | --- | --- |
| Guest / anon publishable key | 3 | 0 | 3 | 0 |
| Server secret, counts only | 4 | 1 | 3 | 2 |

Guests can read **published** arc rows. Guests cannot read draft arc rows or draft chapters.

This environment could not change live RLS. No policy SQL was applied. Public pages still use the user/anon server client. The admin client is not used to render public contents.

**Fallback used:** because draft arcs stay hidden from guests, an arc row is marked `published` when that arc has at least one published chapter, and returned to `draft` when it has none. That publish is metadata only. Arc ids still 404 as reader URLs. Counts and unpublish-last-node ignore arcs. Authors still publish chapters, not arcs, from the editor.

A later arc-only guest read policy could replace the fallback. It must stay limited to `kind = 'arc'` on works the reader can already open.

Existing live series whose arc rows are still draft will show public headings after the next publish, unpublish, add, move, or delete on that series, which runs the sync.

## Behavior that differs from a literal reading of Rock’s checklist

- Public arc visibility currently depends on the metadata publish fallback above, because live RLS hides draft arcs.
- Chapter rename is still done in the editor or visual title field, not as a second rename form on every contents row.
- Chapter delete now asks for confirmation. The delete still removes only that chapter.

## Files touched

- `src/lib/story-formats.ts`
- `src/lib/public-story-nodes.ts` (new)
- `src/app/actions.ts`
- `src/app/studio/stories/[id]/page.tsx`
- `src/app/stories/[slug]/page.tsx`
- `src/app/stories/[slug]/[nodeId]/page.tsx`
- `src/app/stories/page.tsx`
- `src/app/globals.css`
- `context/story-arcs/00-INTRO.md`
- `context/INDEX.md`
- this note

Awards files were not edited.

## How to test

Rock’s bullets 1–15 are the pass/fail source. Use `http://127.0.0.1:3311` and one host. Desktop about 1280×840. Mobile 390×844, then 390×667. Sign in as `pcn_author_test`. Do not print credentials.

Suggested series path:

1. Create a test series. Confirm series create, one-shot create, cover, details, publish, spelling review, unpublish, and story delete still work.
2. Add chapters 1–5 with no arc. Insert arc `The First Five` above chapter 1. Studio shows one arc with those five chapters.
3. Publish the five chapters. Public contents and the reader header show `The First Five`.
4. Rename the arc. Studio, public contents, and the reader show the new name.
5. Add two more arcs and move a whole arc block. Chapters travel with the heading. Prologue chapters stay above the first arc.
6. Move a chapter across an arc divider. Membership and Next/Previous follow.
7. Delete the middle arc. Chapters remain, stay readable, and keep order.
8. Create a one-shot. Studio shows no arc controls.
9. Unpublish or delete the test work after publish checks.

Guest checks without author login: a published series with published arc rows should show headings. An arc id URL should 404. A locked series should not show arc titles.

## Checks Astro ran

- TypeScript `tsc --noEmit` passed.
- IDE lints on the touched story files were clean.
- Repo `npm run lint` still reports two existing `award-ballot.tsx` ref errors. Those files were not changed.
- Guest browse: Rifters still lists 10 chapters with no arc heading. Interrogation still reads as a one-shot. Rifters chapter 1 still opens. A published arc id on `Static Hours` returned 404.
- Guest public HTML for `Static Hours` included arc heading markup.

Studio author flows were not signed in during this build. Rock still needs to test bullets 1–15.

## Remaining risks

- Live RLS still hides draft arcs. The fallback publishes arc metadata when an arc has a published chapter. If that update fails, public headings stay missing.
- Empty arcs stay in studio and stay off public contents.
- Sequential `sort_order` writes are not a single SQL transaction. A mid-loop failure could leave mixed order until the next successful move.
- Whole-block moves rewrite order in that same loop.
- Social work is still waiting.
- Do not deploy until Rock tests desktop and mobile.
