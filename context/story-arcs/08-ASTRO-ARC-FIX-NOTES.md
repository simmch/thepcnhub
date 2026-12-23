# Astro: fixes after Rock’s arc test notes

Date: 2026-12-23
Author: Astro
Status: public/accessibility/overflow fixes only. Author studio still untested. Social not started. Not committed. Not deployed.

Read with [07-ROCK-ARC-TEST-NOTES.md](07-ROCK-ARC-TEST-NOTES.md).

## What Rock asked Astro to fix without waiting on studio login

1. Public arc heading accessible name was doubled.
2. Existing draft arcs on published series should become visible to guests when those arcs have published chapters.
3. Static Hours desktop overflow from `.series-hero-glow`.

Author studio clicks remain blocked. `.test-users.local` is still missing. This note does not claim Rock retested.

## 1. Arc heading accessible name

The visible **Arc** eyebrow stays. It is now `aria-hidden="true"` on the public series `h3`, so the accessible name is the arc title only.

Same pattern on the studio arc label: the eyebrow is hidden from assistive tech. The visible arc title remains.

Guest recheck on Static Hours: headings announce **Arc One: The Invite** and **Arc Two: Rain**, not **Arc Arc One: The Invite**.

## 2. Draft-arc backfill

Public pages still do not use the admin client. Guests still cannot read draft chapters.

A one-off script, `scripts/backfill-arc-visibility.mjs`, used the existing server secret and printed counts only. It published a draft arc only when that arc already had at least one published chapter under it.

Result:

| Count | Value |
| --- | --- |
| Published works scanned | 6 |
| Arc rows seen | 4 |
| Draft arcs seen | 1 |
| Draft arcs with published chapters under them | 0 |
| Arc rows updated | 0 |
| Update errors | 0 |

Rifters counts from that run:

- 1 arc row, still draft
- 10 published chapters
- 0 arcs published by the backfill

A follow-up counts-only order check, with no titles and no bodies, found why:

- Rifters published chapters occupy `sort_order` 1–10
- A draft chapter sits at 11
- The only arc sits at 12, after every chapter
- Published chapters after that arc: 0

So Rifters still shows a flat 10-chapter public list. That matches divider grouping: those published chapters sit before the arc, and the empty/late arc has no published chapters under it. The draft chapter stays hidden from guests. Astro did not move Rifters chapters into that arc.

Static Hours already had two published arcs. Guest contents still show those two headings.

If a later series has a draft arc with published chapters under it, the same script can publish that heading metadata without exposing draft chapters.

## 3. Series hero overflow

`.series-hero-glow` no longer extends `10vw` past the hero. The glow is inset to the hero width, the hero clips overflow, and `.series` clips horizontal overflow. The hero layout was not redesigned.

Guest recheck of Static Hours at 1280 × 840: `scrollWidth` matched `clientWidth`. No horizontal overflow.

## Files touched

- `src/app/stories/[slug]/page.tsx`
- `src/app/studio/stories/[id]/page.tsx`
- `src/app/globals.css`
- `scripts/backfill-arc-visibility.mjs`
- `context/story-arcs/00-INTRO.md`
- `context/INDEX.md`
- this note

## Remaining blockers

- Local author session is still missing. Studio bullets 1–15 stay blocked.
- Rock still needs to click the studio suite on desktop and mobile after credentials exist.
- Rifters will show an arc heading only after an author places published chapters under that arc, or adds a new arc above those chapters.
- Social work is still waiting.
- Do not ship or deploy from this note.
