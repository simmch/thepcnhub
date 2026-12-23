# Astro: current story, arc, and social functionality

Date: 2026-12-23
Author: Astro (learn and plan)
Status: inventory only. Product code is not changed in this note.

Read with [00-INTRO.md](00-INTRO.md) and [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md).

This note records what the code and public pages do today, including bugs. Guest browsing used `http://localhost:3000`. Studio author paths were read from source, not signed in. No credentials were used.

## What a series is today

A work lives in `works`. Pieces of that work live in `work_nodes`.

- `works.structure` is `series` or `oneshot`.
- Formats: novel, light novel, short story, comic, manga, webtoon.
- Series hold cover, details, chapters/issues/episodes, and optional arc divider rows.
- One-shots create one node at insert time. Studio hides contents, add-part, and add-arc. `addNode` rejects extra nodes on a one-shot.
- Comics, manga, and webtoons store page paths on the node. Prose stores TipTap JSON in `body` and HTML in `body_html`.
- Drafts for prose live in `drafts`, keyed by author and node.

`work_nodes` fields that matter here: `id`, `work_id`, `parent_id`, `kind`, `title`, `sort_order`, `status` (`draft` | `published`), `published_at`, `pages`, `summary`.

`parent_id` exists on the type and is unused by grouping, studio, or public pages. Arcs are not stored as `arc_id` on chapters.

## How arcs work today

Arcs are divider rows: `work_nodes.kind === "arc"`.

`groupByArc` in `src/lib/story-formats.ts` sorts by `sort_order`. A chapter belongs to the nearest arc above it. Chapters with no arc above them sit in an ungrouped start group. Empty start groups are dropped. Empty named arc groups stay in studio grouping; the public series page then filters groups with zero published episodes.

New nodes, including arcs, append at the end: `sort_order = last + 1`.

`addNode` default arc title is `New arc` when the name is blank. The studio form requires a name, so authors usually send one.

Arc rows are inserted with the table default status, which is draft unless a later publish writes them. There is no studio control to publish an arc. Chapters publish independently.

### Studio series page

File: `src/app/studio/stories/[id]/page.tsx`

What authors can do now:

- Edit cover and series details.
- See contents grouped by `groupByArc`.
- Add a chapter/issue/episode/part. New parts go to the end, under the latest arc.
- Open **Start a new arc**, a collapsed `<details>` card, and add an arc name.
- Move any node, including an arc heading, one step up or down with `moveNode`.
- Select a chapter, rename visual parts in the title field, rename prose parts in the writing editor, save summary, upload pages, publish, unpublish, delete that chapter.
- Delete the whole story.

What authors cannot do now:

- Rename an arc. The heading is display-only. Arc rows are not selectable as the editor target.
- Delete an arc from the contents list. Chapter delete is on the open chapter. There is no arc delete control.
- Move an arc as a block. `moveNode` swaps one row with its neighbor.
- Add a chapter into a chosen arc except by adding at the end or moving chapter-by-chapter.
- See pending or success copy on arc add, chapter move, or details save.

Studio CSS: `.studio-arc` is a dashed divider with the arc title and the same up/down icon buttons used on chapters. `.studio-contents` is a max-height scroll list.

### Public series page

File: `src/app/stories/[slug]/page.tsx`

The page loads `work_nodes` with `status = published` only, then runs `groupByArc`. Arc headings render only when that published list still contains the arc row.

Because arc rows can stay draft, readers may never see arc headings even when studio shows them. Chapters 1–5 under a draft arc then appear as a flat list. `groupByArc` treats those chapters as the ungrouped start group.

Guest browse of live stories on 2026-12-23:

- `/stories/rifters-dyxtx` listed 10 chapters with no arc heading. The contents region aria-label was `Episodes`.
- `/stories/asmodeus-11-13-6ry38` listed one part, no arc.
- `/stories/interrogation-axxj6` is a one-shot: one piece, no arc heading, **Read this one-shot**.

Whether Rifters has studio arc rows was not checked, because that needs an author session.

Rating, Favorite, and Follow author sit on the series hero. Guests see stars only. Favorite and Follow author render only when `profile.is_guild_member` is true. Guests on that page saw no Favorite or Follow buttons.

### Chapter reader

File: `src/app/stories/[slug]/[nodeId]/page.tsx`

The reader loads published nodes, builds `episodeList`, and finds the current chapter’s arc with `groupByArc(published)`. The header prints `arc.title · Chapter N` when that published list still has the arc row.

Rifters chapter 1 (`/stories/rifters-dyxtx/27`) showed **Chapter 1** and no arc name.

Previous / Next follow published episode order. Arc rows are skipped because `episodeList` only keeps non-arc nodes.

### Archive counts

`/stories` counts published `work_nodes`. If arc rows were published as content, those counts would include the dividers. Today unpublished arc rows stay out of that count.

## Current node actions

File: `src/app/actions.ts`

| Action | What it does now | Gaps |
| --- | --- | --- |
| `addNode` | Author insert at the end. One-shots rejected. | No insert into a chosen arc. No ownership helper like `requireOwnedWork`. |
| `moveNode` | Swap one node one step. Rewrites `sort_order` 1..n. | Moves an arc heading without its chapters. Does not revalidate the public story path. No `requireOwnedWork`. |
| `deleteNode` | Deletes drafts for that node, then deletes that one node. Redirects to studio. | One-row delete is already the right shape for “arc is only a category,” but studio never offers this on an arc. No confirm on the chapter delete form. |
| `updateNodeDetails` | Updates summary, and title when the form sends title. | Visual chapters send title. Prose titles save through `saveDraft`. Arc titles have no form. |
| `publishNode` | Publishes the node and the work. | Never runs for arcs in the current UI. |
| `unpublishNode` | Sets the node to draft. If no published nodes remain, the work returns to draft. | Count uses every published node. Published arc rows would keep a work “published” after the last chapter is unpublished. |

## Ratings, favorites, and follows today

### Where the controls appear

- Story page: `RatingForm`, Favorite, Follow author.
- Art page `src/app/art/[id]/page.tsx`: `RatingForm`, Favorite. No Follow.
- `/me`: favorites **count** only. No favorite list. No following list.
- Profile `/u/[username]`: stories and art. No follow control.

`src/components/rating-form.tsx` is five submit buttons labeled 1–5 with a small star icon. Hover can turn the border gold. There is no selected state, no `aria-pressed`, no pending label, and no “Saved” message. The form does not receive the current rater’s stars.

Favorite is a ghost button whose label stays **Favorite**. Follow author stays **Follow author**. Neither button shows on or off.

### Actions

`rateTarget`:

- Signed-in users upsert `ratings` by `user_id`.
- Guests need the `pcn_guest` cookie and the admin client. Missing either throws `Guest rating is unavailable.`
- Insert/update errors are ignored.
- Stars are not checked as 1–5.
- Only `revalidatePath("/")` runs. The story or art path is not named.

`toggleFavorite` and `toggleFollow`:

- `requireMember` throws if the user is not a guild member.
- Toggle insert/delete. Errors are ignored.
- Only `revalidatePath("/")` runs.

Pages never load the current user’s rating, favorite, or follow row, so even a successful save can leave the UI looking unchanged.

### Guest cookie timing

`src/lib/supabase/proxy.ts` sets `pcn_guest` on the response when the request has no cookie. `getGuestId()` reads cookies on that same first request, so the first guest rating POST can still see no guest id and throw. Later visits can rate if the admin client and RLS/admin path work.

### Homepage average copy vs owner report

The story page does compute an average from `ratings.stars` when rows exist. Rifters guest browse showed that an average string was present. The owner still reports that clicking does nothing visible. That matches missing selected state, missing pending feedback, ignored write errors, and revalidation that does not refresh the page the reader is on.

Comments on the same pages do refresh a count after post, because `addComment` also revalidates `/` and the current route can still re-render from the server action. Social controls still lack state even when a write succeeds.

## One-shots

Keep as they are:

- Studio create form says a one-shot has no arcs or extra parts.
- Studio story page hides arc and extra-part UI.
- `addNode` throws `A one-shot stays a single piece.`
- Public page says **One-shot**, not Chapter 1.

## Schema and RLS notes

The repo has no SQL migrations and no policy dump. README says row level security keeps inserts tied to the signed-in author, and guests can read published work.

Implications to verify during implementation, without printing secrets:

- Public pages can read published nodes today, which is why unpublished arcs disappear for readers.
- Author studio can read draft nodes for the owner.
- Rating, favorite, and follow writes must be allowed for the intended roles, or the ignored errors look exactly like “no functionality.”

## CSS already in place

- `.series-arc-title` on public contents.
- `.studio-arc` on studio contents.
- Buttons and pills use `min-height: 44px` in the shared `.btn` / `.pill` rules. Rating star buttons use `min-h-11`.
- Mobile dock: `--dock-height` below 64rem. New studio and social controls must stay tappable above it.

## Bug list for this request

1. Arc headings can stay studio-only because public queries require `status = published` and arcs are not published as content.
2. Studio can add an arc and nudge the heading one row. Rename and delete-arc controls are missing.
3. Moving an arc heading does not carry its chapters.
4. Moving a chapter one step can cross an arc divider, which is useful, but there is no clearer chapter reorder UI.
5. Public Rifters contents currently show no arc headings.
6. Rating has no selected state, no click confirmation, and does not revalidate the story or art page.
7. Favorite and Follow author labels never change. Pages do not load current state. `/me` only shows a count.
8. Social writes ignore database errors.
9. First guest visit can fail rating because the guest cookie is not readable yet.
10. One-shot path is already correct and must stay that way.
11. `moveNode`, `deleteNode`, and `addNode` should gain the same ownership checks as publish/unpublish before they grow more structure controls.

## Files inspected

- `src/lib/story-formats.ts`
- `src/lib/types.ts`
- `src/lib/session.ts`
- `src/lib/supabase/proxy.ts`
- `src/app/studio/stories/[id]/page.tsx`
- `src/app/studio/page.tsx`
- `src/app/stories/[slug]/page.tsx`
- `src/app/stories/[slug]/[nodeId]/page.tsx`
- `src/app/stories/page.tsx`
- `src/app/art/[id]/page.tsx`
- `src/app/me/page.tsx`
- `src/app/u/[username]/page.tsx`
- `src/app/actions.ts`
- `src/components/rating-form.tsx`
- `src/components/rich-editor.tsx`
- `src/components/confirm-delete.tsx`
- `src/app/globals.css`
- `README.md` Stories section
- `CHANGELOG.md`
- `context/STANDING-CONSTRAINTS.md`
