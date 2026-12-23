# Rock: story-arc test notes, bullets 1–15

Date: 2026-12-23
Author: Rock (review and test)
Status: guest and public paths tested. Author studio clicks blocked. Social bullets not started. Not committed. Not deployed.

Read with [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md), [05-ROCK-PLAN-VALIDATION.md](05-ROCK-PLAN-VALIDATION.md), and [06-ASTRO-ARC-CHANGE-NOTES.md](06-ASTRO-ARC-CHANGE-NOTES.md).

## Overall verdict

**DO NOT SHIP.**

Author-studio bullets are **BLOCKED**. `.test-users.local` is missing. Rock did not invent credentials, did not read `.env.local`, and did not sign in. `/studio` redirects guests to `/login?next=/studio`. Login offers Discord only. No test-login route is present.

Guest public reading still works. A published series with published arc rows, **Static Hours** at `/stories/kairi-test-novel`, shows arc headings on desktop and mobile. Rifters still shows a flat chapter list. Interrogation still reads as a one-shot.

Ship gate from the checklist: PASS only if every applicable bullet passed on both viewports. Blocked author tests mean do not ship.

## Environment

- Host: `http://localhost:3000` only.
- Desktop: 1280 × 840.
- Mobile: visual viewport 390 × 844, then 390 × 667.
- Guest session. No author cookies.
- Awards voting was not opened or changed.
- No test series was created, so none needed unpublish or delete.

## Blocker

| Item | Result |
| --- | --- |
| `.test-users.local` | Missing from the workspace |
| Author login | Not attempted. No credentials available |
| `/studio` as guest | 307 to `/login?next=/studio` |
| Studio clicks for create, add arc, rename, move, delete, publish, spellcheck | Not run |

This is a ship blocker for every bullet that requires studio clicks.

## Public works used

| Work | URL | What Rock saw |
| --- | --- | --- |
| Rifters | `/stories/rifters-dyxtx` | 10 chapters, no arc heading. Chapter 1 reader says **Chapter 1** with no arc name. Comments still present. |
| Asmodeus 11:13 | `/stories/asmodeus-11-13-6ry38` | Short story, 1 part, no arc heading. |
| Interrogation | `/stories/interrogation-axxj6` | One-shot. Public page says **One-shot** and **Read this one-shot**. Reader `/23` says **One-shot**, not Chapter 1. No arc heading. |
| Static Hours | `/stories/kairi-test-novel` | Unlisted, reachable by direct URL. Not on `/stories` or the author profile. Two published arcs. |
| Locked series | none found | `/stories` lists no password-locked work. Rock could not open a lock form. |

Static Hours public contents:

- **Arc One: The Invite** — Chapter 1 Lobby (`/2`), Chapter 2 Countdown (`/3`)
- **Arc Two: Rain** — Chapter 3 The Door (`/5`)

Reader headers:

- Chapter 1: `Arc One: The Invite · Chapter 1`
- Chapter 3: `Arc Two: Rain · Chapter 3`

Next / Previous: Chapter 1 next is Countdown. Chapter 2 previous Lobby, next The Door. Chapter 3 previous Countdown, then caught up.

Arc reader URLs: `/stories/kairi-test-novel/1` and `/4` return 404. Chapter ids 2, 3, and 5 return 200. Ids 6–12 return 404.

`/stories` still reports Rifters as 10 chapters, so published arc rows are not inflating that count.

## Studio source review, clicks not run

Rock read the current studio and action source. This is not a click pass.

Present in source:

- Visible **Arcs** card: add at end, insert above a chosen chapter, help text for wrapping 1–5.
- Per-arc rename field and **Rename arc**. Blank rename redirects with `error=arc-title`. The rename input is also `required`.
- Arc up/down call `moveArc`. First named arc move-up and last named arc move-down are disabled from `splitArcBlocks`.
- **Delete arc** uses `ConfirmDelete` with: `Remove the arc “…”? This deletes the heading only. Chapters and episodes in this arc stay in the series.`
- **Add under {arc title}**.
- Chapter up/down still call `moveNode`. `moveNode` ignores arc rows.
- Novel rename stays in the writing editor. Visual rename stays in the title field.
- Chapter delete now asks for confirmation and says it removes that chapter only.
- One-shot studio page still hides contents, add-part, and the Arcs card.
- `deleteArc` deletes one `kind = arc` row. `deleteNode` refuses arc rows.
- `syncArcPublication` marks an arc published when it has a published chapter.
- Public loaders select published non-arc chapters plus arc metadata fields only.
- Locked series pages skip `loadPublicContentsNodes`.
- Reader metadata uses a node title only for a published non-arc episode.

Not proven by clicks: cancel delete, actual block move, insert-above wrapping, add-under-arc, rename persistence, publish/spellcheck, one-shot reject on submit.

## Bullet results

Each cell is desktop / mobile. Mobile includes the 390 × 844 pass and the short 390 × 667 check where noted.

| Bullet | Desktop | Mobile | Notes |
| --- | --- | --- | --- |
| 1. Keep current story functionality | BLOCKED | BLOCKED | Guest public read and comments work on Rifters and Static Hours. Studio create, publish, unpublish, chapter delete, and story delete were not signed in. |
| 2. Obvious author-configurable arcs | BLOCKED | BLOCKED | Public half passed: Static Hours shows obvious arc headings; Rifters shows none. Author add-arc and comic/webtoon studio checks were not run. Reader headers include the arc name. |
| 3. Chapters 1–5 as one arc | BLOCKED | BLOCKED | Needs a new test series. Static Hours has 2 chapters in arc one and 1 in arc two, which is grouping evidence, not the 1–5 wrap test. |
| 4. Zero, one, or many arcs | BLOCKED | BLOCKED | Public: Rifters is a flat 10-chapter list. Static Hours shows two distinct arcs. Author create of 0 / 1 / many was not run. |
| 5. Delete arcs | BLOCKED | BLOCKED | Source has a labeled **Delete arc** control and confirm text that chapters stay. Cancel and confirm clicks were not run. |
| 6. Delete arc keeps chapters | BLOCKED | BLOCKED | Needs a studio delete. Public chapters on Static Hours remain readable, but that does not prove delete-keeps-chapters. |
| 7. Rename arcs | BLOCKED | BLOCKED | Source has rename and blank-name rejection. Public rename check needs an author save. |
| 8. Rearrange arcs as a block | BLOCKED | BLOCKED | Source calls `moveArc` and disables first/last named-arc moves. No click proof that chapters travel with the heading. |
| 9. Rename chapters | BLOCKED | BLOCKED | Source still has prose editor title and visual title field. No signed-in rename. |
| 10. Rearrange chapters within/across arcs | BLOCKED | BLOCKED | Source keeps one-step chapter moves. No click proof of membership change. |
| 11. Full author suite | BLOCKED | BLOCKED | Source shows the suite on the series studio page. The sitting sequence was not run. |
| 12. Team process | BLOCKED | BLOCKED | Rock started bullets 1–15. Author tests are blocked, so this process bullet is not complete. |
| 13. One-shots still have no arcs | BLOCKED | BLOCKED | Public half passed on desktop and mobile: Interrogation is a one-shot with no arc heading and no Chapter 1 label. Studio hide and direct `addNode` reject were not clicked. |
| 14. Publish, spellcheck, delete story | BLOCKED | BLOCKED | Needs author studio. Not run. |
| 15. Studio and public grouping match | BLOCKED | BLOCKED | Public grouping on Static Hours is clear on desktop, 390 × 844, and 390 × 667. Studio vs public compare needs author login. Draft chapters staying off the public page was not checked from studio. |

No bullet earned a full PASS, because every bullet either needs studio clicks or, for bullet 12, needs those tests finished.

No public guest check failed. The failures for ship are blocked author tests, not a broken public arc heading on Static Hours.

## Exact failures and issues for Astro

### Ship blockers

1. Author studio was not testable. Restore `.test-users.local` for local fake login, or provide another approved local author session. Do not add a production test-login route.
2. Until Rock can click the studio suite on desktop and mobile, bullets 1–15 stay BLOCKED and the work must not ship.

### Public findings, not ship-pass by themselves

3. Rifters still has no public arc heading. That matches Astro’s note that existing draft arcs stay hidden until the next structure change. After author login, Rock needs to know whether Rifters actually has studio arcs. If it does, a structure save should make those headings public, or the fallback is incomplete.
4. Static Hours is unlisted, so guests do not see it on `/stories`. Direct URL works. That is existing unlisted behavior, not an arc-heading failure.
5. No password-locked series was available in the public archive. Locked-series hide-contents remains source-reviewed only.

### Aesthetic and accessibility issues

6. Public arc `h3` accessible name reads **Arc Arc One: The Invite** because the visible eyebrow **Arc** sits inside the heading. Sighted layout looks fine. Screen-reader name is doubled.
7. Static Hours desktop at 1280 × 840 has horizontal overflow (`scrollWidth` 1332). The overflowing node is `.series-hero-glow`, not the arc titles. Arc headings themselves fit. Still untidy on the series page.
8. Arc headings on mobile 390 × 844 and 390 × 667 stayed readable and above the dock after scroll. Chapter rows stayed tappable. No hover was required.

### Source risks still open until click tests

9. Sequential `sort_order` writes are still not one SQL transaction, as Astro noted.
10. Public arc query loads arc rows without a status filter and relies on RLS to hide drafts. Guest pages only showed published Static Hours arcs. Author-as-reader behavior was not checked.

## What passed on guest/public paths

- Rifters contents, chapter read, and comments still work.
- Interrogation remains a one-shot on the series page and reader, desktop and mobile.
- Static Hours public contents show two arc headings and the matching chapters, desktop and mobile.
- Reader headers show the arc name.
- Next / Previous follow published chapter order across arcs.
- Arc ids 404.
- Guest `/studio` does not open the author suite.
- `/stories` chapter count for Rifters stays 10.

## Ship gate

**DO NOT SHIP.**

Required before another Rock pass:

- Local author credentials available without printing secrets.
- Rock re-runs bullets 1–15 on desktop and mobile, including studio clicks.
- Rifters checked after author login to see whether hidden draft arcs should now be public.
- A locked series checked if one can be opened without changing live awards or publishing leftover test work.

Social bullets 16–25 were not started.
