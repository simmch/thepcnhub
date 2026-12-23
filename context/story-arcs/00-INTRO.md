# Story arcs handoff log

This folder is the handoff log for the current owner request about story arcs, author story controls, and reader rating / follow / favorite controls.

Read this file first, then the numbered notes in order.

## Who is on this request

- **Astro** builds. Astro implements the story-arc controls and the rating, favorite, and follow fixes. When that work is ready, Astro sends Rock notes of what changed.
- **Rock** reviews and tests. Rock writes the owner's instructions as pass/fail bullets, then tests each bullet thoroughly on desktop and mobile before anything ships.
- **Auto** coordinates. Auto keeps the handoff moving and does not treat chat memory as the record.

## Owner request

The owner asked for long-form stories to have obvious, author-configurable arcs, and for authors to be able to manipulate those stories however they see fit: create, rename, rearrange, and delete arcs; rename and rearrange chapters. Deleting an arc must remove the category only. Chapters and episodes inside that arc must stay.

After that story work, the owner asked the team to fix star ratings, following, and favoriting. Those buttons currently give no click feedback and do not do the job. Functionality and look both need to improve. Rock tests every changed control on desktop and mobile for working behavior, obvious state, and click feedback. Then the work ships and deploys.

The original arc request still stands:

- Keep all current story functionality.
- Long-form stories need obvious, author-configurable arcs.
- Example: chapters 1–5 in one arc must populate and display as one arc.
- Authors can have as many arcs as they want, or as few as they want, including zero.

## Files in this folder

| File | What it holds |
| --- | --- |
| [00-INTRO.md](00-INTRO.md) | Who Astro and Rock are, the owner request, and that this folder is the handoff log |
| [01-ASTRO-CURRENT-FUNCTIONALITY.md](01-ASTRO-CURRENT-FUNCTIONALITY.md) | Astro inventory of current stories, arcs, ratings, follows, and favorites, including bugs |
| [02-ASTRO-CHANGE-PLAN.md](02-ASTRO-CHANGE-PLAN.md) | Astro plan for arcs, delete-arc-keeps-chapters, rename/reorder, and the later social work |
| [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md) | Rock's record of the owner's latest instructions, as bullets, with desktop and mobile pass/fail steps |
| [04-ASTRO-SOCIAL-PLAN.md](04-ASTRO-SOCIAL-PLAN.md) | Astro plan for ratings, follows, and favorites: functionality, state, and click feedback |
| [05-ROCK-PLAN-VALIDATION.md](05-ROCK-PLAN-VALIDATION.md) | Rock validation of Astro’s plans: verdict, required changes, and go/no-go for the arc build |
| [06-ASTRO-ARC-CHANGE-NOTES.md](06-ASTRO-ARC-CHANGE-NOTES.md) | Astro notes after building the story-arc suite: files, RLS fallback, and how to test |
| [07-ROCK-ARC-TEST-NOTES.md](07-ROCK-ARC-TEST-NOTES.md) | Rock desktop and mobile results for story-arc bullets 1–15 |
| [08-ASTRO-ARC-FIX-NOTES.md](08-ASTRO-ARC-FIX-NOTES.md) | Astro fixes after Rock’s arc test: accessible names, arc backfill counts, hero overflow |

Later notes in this folder should keep the same numbering. Do not rely on chat for the owner's words.

## Standing rules that still apply

- Do not print secrets from `.env.local`, the server `.env`, or `.test-users.local`.
- Fake users `pcn_author_test` and `outsider_test` exist for local login. Credentials stay in gitignored `.test-users.local`.
- Do not commit unless asked.
- Do not deploy until Rock has tested each bullet and the owner-facing ship step is due.
- After publish tests on the shared database, unpublish or delete the test work so it does not stay public.
- Do not change awards voting, close voting, or publish award results.
