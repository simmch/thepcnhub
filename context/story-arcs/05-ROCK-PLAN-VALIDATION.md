# Rock: plan validation

Date: 2026-12-23
Author: Rock (review and test)
Status: plan review only. Product code is not changed in this note. Nothing here is a ship or deploy.

Read with [01-ASTRO-CURRENT-FUNCTIONALITY.md](01-ASTRO-CURRENT-FUNCTIONALITY.md), [02-ASTRO-CHANGE-PLAN.md](02-ASTRO-CHANGE-PLAN.md), [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md), and [04-ASTRO-SOCIAL-PLAN.md](04-ASTRO-SOCIAL-PLAN.md).

## Verdict

**APPROVED WITH CHANGES**

Astro’s inventory matches the code. Keeping divider rows, deleting only the arc heading, moving a whole arc block, and fixing public arc visibility are the right shape for the owner request.

Astro may start building the story-arc suite first, then social, after the required plan changes below are treated as part of the plan. Social work still waits until the arc suite is in place.

This is not a reject. The blocking items are implementation constraints, not a wrong data model.

## Go / no-go

**GO** for Astro to start story-arc work first.

Conditions:

- Follow the required plan changes in this note while building.
- Do not start social controls until the arc suite is ready for Rock’s story bullets.
- Do not deploy or commit from this planning step.
- After arc work, send Rock change notes, then do social.

**NO-GO** only if Astro switches to `arc_id`, publishes draft chapter bodies to guests, or opens RLS so guests can read draft chapters.

## What Rock confirmed in code

Checked on 2026-12-23 against the current source. Live Supabase policies were not dumped. No secrets were read.

### Arcs and grouping

- `src/lib/story-formats.ts` `groupByArc` sorts by `sort_order`. `kind === "arc"` starts a new group. Every other node belongs to the nearest arc above it. Chapters before the first arc stay in the ungrouped start group. Empty start groups drop. Empty named arc groups stay.
- `parent_id` is on `WorkNode` and unused by grouping, studio, or public pages.
- Studio series page `src/app/studio/stories/[id]/page.tsx` loads all nodes, groups with `groupByArc`, shows arc titles as display-only headings, and uses the same up/down `NodeControls` on arcs and chapters.
- Studio can add a chapter at the end and add an arc through a collapsed **Start a new arc** card. There is no arc rename, no arc delete, and no add-under-this-arc control.
- One-shot studio pages hide contents, add-part, and add-arc. `addNode` throws if `works.structure === "oneshot"`. `createWork` for a one-shot inserts one non-arc node.

### Public published-only queries

- Series page `src/app/stories/[slug]/page.tsx` loads `work_nodes` with `.eq("status", "published")`, then `groupByArc`, then drops groups with zero episodes.
- Reader `src/app/stories/[slug]/[nodeId]/page.tsx` loads published nodes only, builds `episodeList`, and finds the arc with `groupByArc(published)`. The header prints the arc title only when that published list still contains the arc row.
- Because `addNode` does not set `status`, new arcs keep the table default. If that default is `draft`, readers never see the heading. That matches Astro’s public-visibility bug.
- `/stories` counts `work_nodes` with `status = published`. Publishing arc rows as a fallback would inflate those counts unless every count filters `kind`.
- Reader `generateMetadata` selects a node title by id with no `status` or `kind` filter. The page itself 404s unpublished ids, but metadata can still read a title if RLS returns the row.
- Password-locked series pages still query published nodes, then hide contents behind the lock form. Locked reader URLs 404.

### Node actions

| Action | Confirmed behavior |
| --- | --- |
| `addNode` | Author check only. No `requireOwnedWork`. Always appends `sort_order = last + 1`. Rejects one-shots. Blank arc title becomes `New arc`. |
| `moveNode` | Author check only. Swaps one row with its neighbor and rewrites `sort_order`. Revalidates studio only, not the public story path. |
| `deleteNode` | Deletes that node’s drafts, then that one `work_nodes` row. Does not cascade to sibling chapters. Studio uses this for chapter delete, with no confirmation. There is still no arc delete control. |
| `updateNodeDetails` | Saves summary. Saves title when the form sends title. Blank title becomes `Untitled`. Arcs have no form. Novel titles save through `saveDraft`. |
| `publishNode` | Uses `requireOwnedWork`. Publishes the node and the work. Revalidates studio, `/stories`, `/`, and the public story paths. |
| `unpublishNode` | Uses `requireOwnedWork`. Counts every published node. A published arc row would keep the work published after the last chapter unpublish. |

Deleting an arc row with today’s one-row `deleteNode` would already leave chapters in place. After that delete, `groupByArc` would attach those chapters to the nearest remaining arc above, or to the ungrouped start. They would not jump into the next arc below. That matches Rock bullet 6, once a safe arc-only delete control exists.

Moving an arc heading with today’s `moveNode` would leave its chapters behind. That fails Rock bullet 8 until block move exists.

### Ratings, favorites, follows, guest cookie

- `RatingForm` is five submit buttons labeled 1–5. It shows the average when ratings exist. It does not receive the current rater’s stars. There is no selected style, `aria-pressed`, pending label, or saved confirmation. Hover can strengthen the border.
- Story page shows Favorite and Follow author only when `profile?.is_guild_member` is true. Art page shows Favorite under the same rule. Guests therefore see stars only. That matches the coordinator’s Rifters guest browse.
- Pages do not load the viewer’s rating, favorite, or follow row.
- `rateTarget` upserts by `user_id`, or by `guest_id` through the admin client. Stars are not checked as 1–5. Insert/update errors are ignored. Only `revalidatePath("/")` runs.
- `toggleFavorite` and `toggleFollow` call `requireMember`, ignore write errors, and only revalidate `/`.
- `getGuestId()` in `src/lib/session.ts` reads the incoming `pcn_guest` cookie.
- `src/lib/supabase/proxy.ts` sets `pcn_guest` on the response when the request has no cookie. `src/proxy.ts` runs that on page routes.
- Coordinator observation, factored in: on a guest browse of Rifters at `localhost:3000`, clicking 5 stars **did** update the average from 3.0 to 3.7, and the 5 button got a slightly stronger ring. Favorite and Follow were hidden for the guest, as expected.

Social is therefore not “writes never happen.” Guest rating can save after the guest cookie exists. The owner-facing failures that remain are missing selected state, weak click confirmation, pages that do not load viewer state, ignored write errors, revalidation that names only `/`, Favorite/Follow that never show on/off, and role-gated buttons. The slightly stronger ring is not durable selected state.

The first-visit cookie race is real in code: the first request that has no cookie cannot read `pcn_guest` yet. A later click on the same browser can succeed, which matches the coordinator’s average update. Guest selected state on first paint still needs the guest id, so the cookie timing still has to be fixed.

Astro’s claim that the first guest rating POST can throw is possible. It is not the whole social bug.

### RLS

The repo has no SQL migrations and no policy dump. README says guests can read public work and RLS keeps inserts tied to the signed-in author. Rock could not confirm whether guests can `SELECT` draft `kind = 'arc'` rows. Astro must verify live policies during implementation without printing keys.

## Plan checks against the owner request

| Topic | Plan | Rock finding |
| --- | --- | --- |
| Keep divider rows vs `arc_id` | Keep dividers | Confirmed. Grouping, studio, and public pages already use divider rows. `arc_id` would need a migration this repo does not have. Keep dividers. |
| Public readers seeing draft arc titles, including RLS risk | Load published chapters plus arc rows even if draft | Correct visibility goal. Unsafe unless queries, metadata, locks, and RLS stay limited to arc metadata. See required changes. |
| Delete arc keeps chapters; they join the previous group | Delete only the arc row; chapters join nearest remaining arc above, or ungrouped start | Matches current `groupByArc` and Rock bullet 6. Must not reuse a cascade, and must confirm the row is an arc. |
| Whole-arc-block rearrange | Move arc row plus chapters until the next arc | Matches Rock’s intended behavior. Current UI still calls one-row `moveNode` on arcs. First/last arc rules need a tighter definition. |
| Rename arcs / chapters, rearrange chapters | Rename on arc heading; keep chapter rename; one-step chapter moves across dividers | Enough for Rock bullets 7, 9, and 10 if public paths revalidate and blank arc titles are rejected. |
| Add-under-arc / wrap existing chapters 1–5 | Add under arc; place a new arc above a chosen chapter | Required for an obvious suite. Current `addNode` only appends, so wrapping 1–5 today needs a long move sequence. |
| One-shots unchanged | Hide the suite; keep server reject | Confirmed current one-shot path. New insert/move/delete arc actions must keep the same reject. |
| Social selected state, errors, revalidation, guest first visit | Load viewer state, show on/off, surface errors, revalidate current page, fix guest cookie | Right fix list. Diagnosis must include the coordinator finding that guest rating can already save. |
| Anything missing or unsafe | See below | Public draft-arc reads, metadata leak, arc `moveNode`, ownership gaps, and count filters if arcs are published. |

## Required plan changes before or during the arc build

These are required. They do not change the verdict to rejected, because Astro can fold them into the first build.

1. **Public arc reads must stay metadata-only.** Public series and reader queries may load published non-arc nodes plus arc rows. They must not `select *` draft chapters. Do not send draft `body`, `body_html`, `pages`, or summaries to guests. Prefer selecting only the arc fields grouping needs: `id`, `work_id`, `kind`, `title`, `sort_order`, `status`.
2. **RLS change, if needed, must be arc-only.** A new guest/anon read policy may allow `kind = 'arc'` on works the reader can already open. It must not allow draft chapters. Do not use the admin client to render public contents. Record the policy result in this folder. No secrets.
3. **Do not render arc titles on a locked series page.** Contents already wait for unlock. Keep that. Locked reader URLs stay 404.
4. **Fix reader metadata while arc rows become readable.** `generateMetadata` on `/stories/[slug]/[nodeId]` must not publish a title for a draft chapter or an arc id. Use the work title, or 404, unless the node is a published episode.
5. **If the publish-arc fallback is used,** every published-node count and the `unpublishNode` last-node check must exclude `kind = 'arc'`. Reader URLs for arc ids must 404. Prefer the draft-metadata query so publish stays a chapter action.
6. **Arc up/down must not keep calling today’s `moveNode`.** Arc controls call a block move. Chapter controls keep one-step moves. Leaving the current arc `NodeControls` in place would fail bullet 8.
7. **Define first and last arc against named arc blocks, not the first and last node.** Ungrouped chapters before the first arc stay outside that first block. Moving the first named arc up is a no-op even when a prologue sits above it. Moving the last arc down is a no-op. Today studio enables arc move-up whenever the arc is not `all[0]`, so a prologue would let the first arc swap with that prologue and swallow it.
8. **Add-under-arc and “insert arc above this chapter” are required, not optional.** Authors must be able to wrap existing chapters 1–5 without moving each chapter many times. Insert must rewrite `sort_order` for the owned work, not only append.
9. **Arc rename cannot reuse the current `updateNodeDetails` blank-title fallback.** A blank arc title must be rejected or keep the previous title, with a visible rule. It must not become `Untitled`.
10. **`deleteArc` must verify `kind = 'arc'` and delete only that row.** Chapter delete stays a chapter action. Arc delete needs confirmation that says chapters stay. Confirm during implementation that deleting an arc row does not cascade through `parent_id` or another foreign key.
11. **Ownership checks land before the new structure controls.** `addNode`, `moveNode`, `deleteNode`, `updateNodeDetails`, and the new arc actions must use the same author-or-admin ownership check as publish. Today add/move/delete/rename only check `is_author`.
12. **Revalidate public story paths after every structure change,** including move, rename, delete-arc, and insert. `moveNode` currently revalidates studio only.
13. **One-shot server rejects stay in force** for add chapter, add arc, insert under arc, and arc delete/rename/move aimed at a one-shot.
14. **Social diagnosis in 02 and 04 must be updated before social build.** Guest rating can persist. The work is selected state, click feedback, loading viewer state, visible errors, current-path revalidation, Favorite/Follow on/off, role rules, and guest-id timing. Do not rebuild rating as if every write currently fails.
15. **Follow state on a second story by the same author** needs more than revalidating the current slug. After follow or unfollow, refresh the other public story paths for that author, or an equivalent cache path, so Rock bullet 20 step 6 can pass.

## What the plan already gets right

- Keep all current story paths and leave awards alone.
- Keep divider rows and `groupByArc`.
- Public readers must see the author’s arc headings.
- Delete arc as a category only.
- Whole-block arc rearrange.
- Zero, one, and many arcs, including chapters before the first arc.
- Empty arcs stay in studio and stay off public contents when they have no published chapters.
- One-shots stay single pieces.
- Story work first, social second.
- Rock’s checklist remains the pass/fail source.
- No deploy in the planning step.

## Risks Astro must handle during implementation

- Live RLS may hide draft arc rows from signed-out readers even after the page query changes. Verify with a guest public read after the query change.
- Broadening node reads without a `kind = 'arc'` limit would leak draft chapters. That is the main safety risk in this plan.
- Reader metadata can leak a title for a guessed node id if RLS starts returning draft arcs or drafts.
- Password-locked series pages already fetch published nodes before unlock. Do not add draft chapter fields to that fetch.
- Publishing arc rows as a fallback can inflate `/stories` counts and keep a work published after the last chapter unpublish.
- Whole-block moves must rewrite `sort_order` in one owned action. A partial failure must not split an arc from its chapters.
- First-arc move-up must not absorb ungrouped prologue chapters.
- Chapter one-step moves that cross a divider change arc membership. That is intended. Studio must show the new grouping immediately.
- `moveNode`, `addNode`, `deleteNode`, and `updateNodeDetails` currently lack `requireOwnedWork`. RLS may be the only backstop. Add the ownership check anyway.
- Studio contents sit in a `60svh` scroller. `.icon-btn` is 2.25rem, under the 44px test bar. New arc rename, delete, and move controls must stay tappable above the dock at 390 × 844 and 390 × 667.
- Guest cookie timing can still break first-request rating or first-paint selected state if left unchanged.
- Social writes that ignore Supabase errors will still look like “nothing happened” when RLS blocks a role.
- Revalidating only `/` is unreliable as the selected-state strategy, even though a coordinator click did refresh the Rifters average.
- Shared database: unpublish or delete test works after checks.
- Do not change award flows while editing `actions.ts`.

## Social plan note, for the later pass

04 is good enough to keep for after arcs, with the diagnosis correction above. Rock will still test bullets 16–25 on desktop and mobile: working, obvious, and click feedback. Guest rating, guild-member favorite/follow, hidden or explained guest/non-member buttons, and art rating/favorite stay in scope. Follow stays on the story page unless a later request adds it.

## Story-arc go

Astro may build the story-arc suite first, then social.

Rock will test story bullets 1–15 after Astro’s change notes. Social bullets wait until that suite is in place.
