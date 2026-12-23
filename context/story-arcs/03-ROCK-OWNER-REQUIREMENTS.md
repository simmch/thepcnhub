# Rock: owner requirements and test checklist

Date: 2026-12-23
Author: Rock (review and test)
Status: checklist only. Product code is not implemented in this note. Nothing here is a ship or deploy.

Read with [00-INTRO.md](00-INTRO.md). Astro implements. Rock later tests each bullet thoroughly on desktop and mobile before shipping.

## Owner message A — author story controls

- Add the ability to delete arcs. This is extremely crucial.
- Deleting an arc deletes the arc as a category only. Chapters and episodes inside that arc must not be deleted.
- Rename arcs.
- Rearrange arcs.
- Rename chapters.
- Rearrange chapters.
- Give the author a full comprehensive suite so they can manipulate their story however they see fit.
- Astro implements this. Rock writes bullets and later tests each bullet thoroughly before shipping.

## Owner message B — after the story work

- Look at star ratings, following, and favoriting.
- Currently there is no feedback when those buttons are clicked, and no functionality is happening.
- Fix the functionality and improve it aesthetically.
- When done, send notes of what changed to Rock.
- Rock tests each changed thing on desktop and mobile: working, obvious, and click feedback.
- Then ship and deploy.

## Original arc request, still in force

- Keep all current story functionality.
- Long-form stories need obvious, author-configurable arcs.
- Example: chapters 1–5 in one arc must populate and display as one arc.
- Authors can have as many arcs as they want, or as few as they want, including zero.

## Team bullets

1. Astro implements the story controls in message A, plus the original arc request.
2. Rock writes these bullets first. Rock does not implement product code for this step.
3. After story work, Astro fixes rating, follow, and favorite: functionality, click feedback, and look.
4. Astro sends Rock notes of what changed.
5. Rock tests each changed thing on desktop and mobile.
6. Ship and deploy only after those tests pass.

## How Rock will test

Unless a bullet says otherwise:

- Local app: `http://127.0.0.1:3311`. Cookies set on `127.0.0.1` are not sent to `localhost`. Use one host only.
- Desktop viewport: about **1280 × 840**.
- Mobile viewport: **390 × 844**, then a short pass at **390 × 667**. Controls must stay tappable and must not sit under the dock.
- Repeat the same pass on desktop and on mobile. A desktop-only pass does not count.
- Author tests: sign in as `pcn_author_test`. Credentials stay in `.test-users.local`. Do not print them.
- Guest tests: signed-out browser, private window or cleared session.
- Signed-in non-member tests: `outsider_test`.
- Use new test series and one-shots titled so they are easy to find, for example `Rock arcs 2026-12-23`.
- Chapter, issue, and episode are the same idea. Use the format's word: Chapter for novels, Issue for comics, Episode for webtoons, Part for short stories.
- After publish checks, unpublish or delete the test work so it does not stay public.
- Pass means the result is true on both viewports. Fail means any listed fail condition is true on either viewport.

### Intended rearrange behavior (document this if Astro ships something else)

Arcs currently act as divider rows. A chapter belongs to the nearest arc above it.

- **Rearrange arcs:** moving an arc moves the **whole arc block**: the arc heading plus every chapter that belongs to that arc. Chapters stay with their arc. Reading order of those chapters stays the same. If Astro ships a different rule, Astro must write that rule in this folder before Rock tests.
- **Rearrange chapters:** a chapter can move within its arc and across arcs. After the move, studio contents, public contents, and Next / Previous must show the same new order and the same arc membership.
- Moving a lone arc heading without its chapters is a fail, unless Astro documented that intended behavior and the owner accepted it.

### Baseline Rock observed before this work (not pass criteria)

These are current gaps, so later tests know what "fixed" means:

- Studio can add an arc and move an arc heading up or down one row. There is no rename control and no delete-arc control.
- Moving a chapter up or down swaps that one row with its neighbor, including across an arc divider. Moving an arc heading does not carry its chapters as a block.
- Novel chapter titles change in the writing editor. Visual parts have a title field. Arc titles have no edit field.
- Rating stars do not show a selected state for the current rater. Favorite and Follow author keep the same labels after click. Rating revalidation currently targets `/`, which can leave the story or art page looking unchanged.

---

## Feature bullets and pass/fail steps

### 1. Keep all current story functionality

The arc work must not remove series create, one-shot create, covers, details, chapter add, chapter delete, draft save, publish, unpublish, spelling review, story delete, public reading, or comments.

**Desktop**

1. Sign in as the test author. Open `/studio`. Confirm **Start a new series** and **Start a one-shot** are both present.
2. Create a novel series. Confirm the studio story page opens, contents appear, and **Add chapter** and **Start a new arc** are present.
3. Add a chapter, write a short body, save, and publish. Confirm spelling review, **Checking spelling…** / **Publishing…**, and the **Published** confirmation with a public link.
4. Open the public story page and read the chapter. Confirm title, body, contents, and comments still work.
5. Unpublish the chapter. Confirm it leaves the public page.
6. Delete a single chapter from the series editor. Confirm only that chapter is gone.
7. Delete the whole story from Studio or the story editor, with the existing confirmation. Confirm it leaves Studio and the public archive.

**Mobile** — repeat steps 1–7 at 390 × 844. Confirm create, publish, public read, unpublish, chapter delete, and story delete still work with the dock visible.

**Pass:** every listed current action still works on desktop and mobile.
**Fail:** any listed action is missing, broken, or blocked by the new arc controls.

### 2. Long-form stories have obvious, author-configurable arcs

**Desktop**

1. Open a long-form series with no arcs. Contents read as a plain chapter list. No fake arc heading appears.
2. Add an arc named `Arc One`. The studio contents show an obvious arc heading, not a chapter row.
3. Publish at least one chapter under that arc. Open the public story contents. The same arc heading is obvious above those chapters.
4. Open a published chapter in that arc. The reader header includes the arc name.
5. Repeat with a comic or webtoon series so Issue / Episode lists also show arcs.

**Mobile** — repeat at 390 × 844. Arc headings must stay readable without hover, and must not be covered by the dock or a sticky bar.

**Pass:** authors can add and see arcs; readers see the same grouping.
**Fail:** arcs are hidden, look like chapters, or appear only in studio.

### 3. Chapters 1–5 in one arc populate and display as one arc

**Desktop**

1. Create a series with zero arcs. Add five chapters titled `Ch 1` through `Ch 5`.
2. Add arc `The First Five` after those five chapters, then rearrange so chapters 1–5 sit under `The First Five`.
3. Studio contents show one arc block: heading `The First Five`, then chapters 1, 2, 3, 4, 5 in that order.
4. Publish all five. Public contents show the same one arc and the same five chapters in the same order.
5. Open chapter 3. Reader Next / Previous stay inside that ordered list. Chapter 5 Next does not invent a sixth chapter.
6. Confirm chapter numbers stay 1–5 in reading order.

**Mobile** — repeat the studio and public contents checks at 390 × 844. All five chapter rows and the arc heading must be reachable by scroll, with full titles visible.

**Pass:** one named arc holds chapters 1–5 on studio and public contents.
**Fail:** chapters split across arcs, missing from the arc, out of order, or numbered wrong.

### 4. Authors can have zero, one, or many arcs

**Zero arcs**

**Desktop:** create a series, add three chapters, add no arc. Studio contents and, after publish, public contents show a flat chapter list with no arc heading.
**Mobile:** same at 390 × 844.

**One arc**

**Desktop:** add exactly one arc. Studio and public contents show that one heading and the chapters under it.
**Mobile:** same at 390 × 844.

**Many arcs**

**Desktop:** add at least three arcs, for example `Dawn`, `Noon`, `Night`, with at least one chapter under each. Studio shows three distinct headings. Public contents show the same three headings and the matching chapters.
**Mobile:** same at 390 × 844. All three headings remain distinct after scroll.

**Pass:** 0, 1, and many arcs all work, and the author is not capped at a small number.
**Fail:** zero arcs is impossible, a second arc cannot be added, or extra arcs collapse into one list.

### 5. Delete arcs

This is extremely crucial. The control must exist and must be findable on the series studio page.

**Desktop**

1. Open a series with at least one arc. Confirm a delete control exists on that arc, labeled so it is clearly about the arc, not the whole story.
2. Start delete, then cancel the confirmation. The arc and its chapters stay.
3. Start delete again and confirm. The arc heading leaves studio contents at once or after a clear pending state.
4. Repeat until a series with several arcs can lose one middle arc.

**Mobile**

1. Repeat at 390 × 844. The delete control must be tappable without zooming, and the confirmation must be readable above the dock.

**Pass:** an author can delete an arc from studio on desktop and mobile, and can cancel.
**Fail:** no delete control, delete is hidden, cancel still deletes, or delete removes more than the arc category.

### 6. Deleting an arc keeps chapters, readable and in order

**Desktop**

1. Build: chapters before any arc (`Prologue`), then arc `Keep Me` with chapters `A`, `B`, `C`, then arc `Later` with chapter `D`. Publish all chapters.
2. Note public order and reader Next / Previous: Prologue → A → B → C → D.
3. Delete arc `Keep Me` only.
4. Studio still lists `Prologue`, `A`, `B`, `C`, and `D`. None of those titles is gone. Draft and published status stay the same.
5. `A`, `B`, and `C` remain in that order. They no longer sit under `Keep Me`. They join the previous group (`Prologue` / ungrouped start) unless Astro documented another grouping. They must not jump under `Later` and must not vanish.
6. Open each of `A`, `B`, and `C` from studio and from the public contents. Each page still loads the same body or pages.
7. Public Next / Previous still walks Prologue → A → B → C → D.
8. Arc `Later` and chapter `D` are unchanged.

**Mobile** — repeat steps 3–7 at 390 × 844. After delete, all remaining chapter titles stay visible in contents and each chapter still opens.

**Pass:** deleting the arc removes only the category. Chapters stay, stay readable, and stay in order.
**Fail:** any chapter is deleted, unpublished, reordered, unreadable, or moved into the wrong remaining arc without a documented rule.

### 7. Rename arcs

**Desktop**

1. On a series with arc `Old Name`, rename it to `New Name`.
2. Studio contents show `New Name` and no longer show `Old Name`.
3. Public contents show `New Name` after the chapters in that arc are published.
4. A chapter reader header shows `New Name`.
5. Rename again to a long name. The full name remains readable, or wraps, without covering chapter titles.
6. Empty rename is rejected or falls back in a visible way. The arc does not become a blank heading.

**Mobile** — repeat rename and public check at 390 × 844. The rename field and save control stay usable above the dock.

**Pass:** the new arc name appears in studio, public contents, and the reader.
**Fail:** rename is missing, saves only in one place, or leaves the old name on the public page.

### 8. Rearrange arcs

Whole-arc-block rule: see **Intended rearrange behavior** above.

**Desktop**

1. Build three arcs in order: `Arc A` with chapters `A1`, `A2`; `Arc B` with `B1`; `Arc C` with `C1`, `C2`. Publish all chapters.
2. Move `Arc C` above `Arc A` using the arc rearrange control, not by moving each chapter by hand.
3. Studio order becomes: `Arc C` (`C1`, `C2`), then `Arc A` (`A1`, `A2`), then `Arc B` (`B1`).
4. Public contents match that order.
5. Reader Next from `C2` goes to `A1`. Previous from `A1` goes to `C2`.
6. Move `Arc A` down one place. Confirm `A1` and `A2` travel with `Arc A`.
7. First-arc move-up and last-arc move-down are disabled or no-ops. They do not scramble chapters.

**Mobile** — repeat steps 2–6 at 390 × 844. Arc move controls stay tappable and do not sit under the dock.

**Pass:** the whole arc block moves, chapters stay with their arc, and public reading order matches studio.
**Fail:** only the heading moves, chapters stay behind, chapters attach to the wrong arc, or public order disagrees with studio.

### 9. Rename chapters

**Desktop**

1. Open a novel chapter. Change the title from `Untitled` or the current title to `Renamed Chapter`. Save or wait for autosave, then publish if needed.
2. Studio contents show `Renamed Chapter`.
3. Public contents and the reader heading show `Renamed Chapter`.
4. Repeat on a visual issue or episode using the chapter title field. Studio, public contents, and the reader all show the new title.
5. Rename a chapter that sits inside an arc. The arc name stays. Only the chapter title changes.

**Mobile** — repeat novel and visual rename at 390 × 844. Title fields stay visible and editable.

**Pass:** the new chapter title appears everywhere the old title appeared.
**Fail:** rename works for one format only, or the public page keeps the old title.

### 10. Rearrange chapters within and across arcs

**Desktop**

1. Build arc `Left` with chapters `L1`, `L2`, `L3` and arc `Right` with `R1`, `R2`. Publish all.
2. Within `Left`, move `L3` above `L1`. Studio and public order in `Left` is `L3`, `L1`, `L2`. `Right` is unchanged.
3. Move `L2` across into `Right`, so `Right` reads `R1`, `L2`, `R2` or the documented landing spot. `L2` leaves `Left`.
4. Public contents match studio, including arc headings.
5. Reader Next / Previous follow the new order. Chapter numbers follow reading order.
6. Move the first chapter of the story up, and the last chapter down. Nothing changes.
7. Confirm a chapter can also sit before the first arc if the author moves it there.

**Mobile** — repeat within-arc and across-arc moves at 390 × 844.

**Pass:** chapter order and arc membership update together on studio, public contents, and the reader.
**Fail:** a move is ignored, only one surface updates, a chapter duplicates, or Next / Previous still uses the old order.

### 11. Full comprehensive author suite

The author can manipulate the story without leaving the studio story page for ordinary structure work.

**Desktop**

1. On one series, in one sitting: add chapters, add arcs, assign chapters 1–5 to one arc, rename an arc, rename a chapter, rearrange chapters across arcs, rearrange whole arcs, delete an arc and confirm chapters remain, then publish and read the public contents.
2. After that sequence, studio contents and public contents match.
3. Cover upload, series details, unpublish, and chapter delete still work after the structure edits.

**Mobile** — run the same sequence at 390 × 844, even if slower. Every control used in the sequence must be reachable.

**Pass:** the author can finish that full sequence on desktop and mobile.
**Fail:** any one structure action is missing, or the sequence leaves studio and public contents out of sync.

### 12. Team process for story work

- Astro implements the story bullets.
- Rock writes this checklist first.
- Rock later tests each story bullet thoroughly before shipping.
- This bullet passes only after those tests are recorded. It is not a product UI check.

### 13. One-shots still have no arcs

**Desktop**

1. Create a novel one-shot and a visual one-shot.
2. Each studio page hides contents, add-chapter, and add-arc.
3. Public one-shot pages say **One-shot**, not Chapter 1, and show no arc heading.
4. A one-shot cannot gain an arc by a leftover form or a direct submit that should be rejected.

**Mobile** — repeat at 390 × 844.

**Pass:** one-shots stay single pieces with no arcs.
**Fail:** a one-shot studio page shows arc controls, or the public page shows an arc or Chapter 1.

### 14. Existing publish, spellcheck, and delete story still work

**Desktop**

1. On a series chapter with a misspelling such as `Teh`, click Publish. Spelling review appears, marks the issue, and still allows **Publish anyway**.
2. After a successful publish, the studio shows **Published** and a public link.
3. Unpublish returns the chapter to draft.
4. Delete the whole story from Studio. Confirmation appears. The story leaves Studio and the public archive.
5. Repeat story delete from the story editor.

**Mobile** — repeat publish, spelling review, confirmation, and delete at 390 × 844. The review and confirm controls stay above the dock.

**Pass:** publish feedback, spelling review, and story delete still work after arc changes.
**Fail:** publish is silent, spelling review is skipped, or story delete is missing or deletes the wrong thing.

### 15. Chapters grouped under an arc on studio and public contents

**Desktop**

1. Publish a series with at least two arcs and several chapters in each.
2. Studio contents list each arc heading, then that arc's chapters, in reading order.
3. Public contents list the same headings and the same chapters, in the same order.
4. Draft chapters in an arc stay visible in studio and stay hidden on the public page.
5. An empty published-looking arc does not create a public heading with no chapters, unless Astro documented that empty arcs should show.

**Mobile** — compare studio and public contents at 390 × 844. Grouping must remain obvious after scroll.

**Pass:** studio and public contents show the same chapter-to-arc grouping for published chapters.
**Fail:** a chapter appears under a different arc, appears twice, or loses its heading on one surface.

---

## Owner message B — ratings, following, and favoriting

Astro must send Rock notes of what changed before Rock starts this block. Rock tests each changed control on desktop and mobile for three things: it works, the state is obvious, and the click gives feedback.

Current owner finding: there is no feedback when those buttons are clicked, and no functionality is happening.

### 16. Look at star ratings, following, and favoriting

This is the inspection bullet. Rock records the before state, then retests after Astro's notes.

**Desktop and mobile**

1. As a guest, open a published story. Click each star from 1 to 5. Note whether anything changes on screen.
2. As the test author or another guild member, click Favorite and Follow author. Note labels, selected look, and whether `/me` favorites or follow state changes.
3. Open a public art page. Click stars and Favorite. Note the same things.
4. Write pass or fail for working, obvious, and click feedback. Do not treat hover-only gold as click feedback.

### 17. Fix rating, follow, and favorite functionality, and improve the look

The three controls must save, reload, and look intentional on the pages where they appear.

**Pass:** after Astro's notes, each changed control works, shows obvious state, and gives click feedback on desktop and mobile.
**Fail:** a control still does nothing, still looks unchanged after click, or looks worse / harder to use than a clear 1–5 star row and obvious on/off buttons.

### 18. Rate 1–5 stars, see selected state, and see the average update

Applies to the public story page. Repeat on the art page in bullet 22.

**Desktop**

1. As a guest, open a published story with no ratings if possible. Confirm five star choices, labeled 1 through 5 or equivalent, each at least 44px tall.
2. Click 3. The click shows immediate feedback: pressed, pending, or selected. After save, 3 stays selected. Average shows 3.0 or the correct new average.
3. Reload the page. The selected 3 and the average remain.
4. Click 5. Selected state moves to 5. Average updates. Reload still shows 5.
5. Click 1. Selected state moves to 1. Average updates.
6. Sign in as the test author on a second browser session, rate the same story 4, reload. The author's selected star is 4. Average includes both ratings.
7. A click must not require a second guess. If save fails, the page says so and does not pretend the rating saved.

**Mobile**

1. Repeat guest 1–5, selected state, average, and reload at 390 × 844.
2. Star buttons stay in one reachable row or a clear wrap, and stay above the dock.

**Pass:** 1, 3, and 5 can be chosen; selected state is obvious; average updates and survives reload.
**Fail:** click does nothing, selected star is unclear, average stays blank after a rating, or the value resets on reload.

### 19. Favorite toggle on and off with visible state

**Desktop**

1. Sign in as `pcn_author_test`. Open a published story the member does not already favor.
2. Click Favorite. Click feedback appears. The control changes to an obvious on state, such as **Favorited** or a filled mark.
3. Open `/me`. Favorites count increases by 1.
4. Return to the story and click again. Feedback appears. The control returns to the off state, such as **Favorite**.
5. `/me` favorites count decreases by 1.
6. Reload while favorited. The on state remains.
7. Repeat on a second story so the first favorite is not the only row.

**Mobile** — repeat on, reload, off at 390 × 844. The button stays tappable above the dock.

**Pass:** favorite turns on and off, state is visible, and `/me` count matches.
**Fail:** label never changes, count never changes, or reload loses the on state.

### 20. Follow author toggle on and off with visible state

Follow author currently appears on the public story page.

**Desktop**

1. Sign in as a guild member who is not the story author. Use `pcn_author_test` on another member's published story if one exists. If the only published story belongs to the tester, use a second guild-member session or a second test work from a different author. Do not follow yourself unless Astro documented that self-follow is blocked with a visible message.
2. Click **Follow author**. Click feedback appears. The control changes to an obvious following state, such as **Following**.
3. Reload. The following state remains.
4. Click again. Feedback appears. The control returns to **Follow author**.
5. Reload. The off state remains.
6. Follow from story A by author X, then open story B by the same author. The following state is already on.

**Mobile** — repeat on, reload, off at 390 × 844.

**Pass:** follow turns on and off, state is obvious, and the state survives reload and a second story by the same author.
**Fail:** click does nothing, label stays **Follow author** after a successful follow, or reload loses the state.

### 21. Guest versus signed-in guild member

**Guest**

**Desktop and mobile**

1. Signed out, open a public story.
2. Rating is available. Guest can rate 1–5, see selected state, and see average update.
3. Favorite and Follow author are hidden, or they send the guest to sign-in with a clear reason. A silent dead button is a fail.
4. Open a public art page. Rating is available. Favorite is hidden or asks for sign-in.

**Signed-in guild member**

**Desktop and mobile**

1. Sign in as `pcn_author_test`. `/me` shows Guild member: Yes.
2. Open a public story. Rating, Favorite, and Follow author are all present and usable.
3. Open a public art page. Rating and Favorite are present and usable.

**Signed-in non-member**

**Desktop and mobile**

1. Sign in as `outsider_test`. `/me` shows Guild member: No.
2. Rating still works.
3. Favorite and Follow author are hidden, or they explain that PCN membership is required. A submit that errors with no page message is a fail.

**Pass:** guests can rate; only guild members can favorite and follow; non-members are not shown a working-looking dead control.
**Fail:** a guest can favorite, a member cannot favorite, or a non-member click fails with no explanation.

### 22. Art page rating and favorite, if those buttons exist

They exist today: stars and Favorite on `/art/[id]`. Follow is not on the art page unless Astro adds it and notes that.

**Desktop**

1. Open a published artwork.
2. Rate 1, then 4. Selected state and average update, same bar as bullet 18.
3. As a guild member, Favorite on, reload, Favorite off. State is obvious each time.
4. As a guest, rate works. Favorite is hidden or asks for sign-in.

**Mobile** — repeat at 390 × 844.

**Pass:** art rating and favorite meet the same working / obvious / click-feedback bar as the story page.
**Fail:** story controls were fixed and art controls were left silent, or art favorite has no on/off state.

### 23. Aesthetic improvement of rating, follow, and favorite

**Desktop and mobile**

1. The star row reads as a rating control, not a row of unlabeled chips.
2. Selected stars are distinct from unselected stars by more than a tiny hover change.
3. Favorite and Follow have a clear resting look and a clear active look.
4. The three controls do not collide with each other, the story title, or the dock.
5. At 390 × 844 and 390 × 667, labels stay readable. Buttons stay at least 44px tall.

**Pass:** the controls look finished and the state is obvious at a glance.
**Fail:** state depends on memory, colors fail contrast, or mobile layout hides the active state.

### 24. Astro sends notes of what changed to Rock

**Pass:** Rock has a written note in this folder, or another dated context note, listing each rating, follow, and favorite change, plus any arc-control behavior that differs from this checklist.
**Fail:** Rock is asked to test from chat memory only.

### 25. Rock tests each changed thing on desktop and mobile

For every changed control: working, obvious, and click feedback. Desktop and mobile both required.

**Pass:** each changed bullet above is marked pass on both viewports.
**Fail:** any changed bullet is untested, desktop-only, or missing one of working / obvious / click feedback.

### 26. Then ship and deploy

Ship and deploy happen only after bullets 1–25 that apply are tested and recorded. Rock does not deploy in this checklist step. Awards voting stays untouched.

**Pass:** tests are recorded, then the deploy skill is used when the owner or coordinator asks to ship.
**Fail:** deploy happens before Rock's desktop and mobile tests, or voting is changed as part of this work.

---

## Ship gate

Do not ship story-arc work until bullets 1–15 pass on desktop and mobile.

Do not ship rating / follow / favorite work until bullets 16–25 pass on desktop and mobile, and Astro's change notes are in this folder.

Do not deploy from this note. This file is the checklist Rock will run later.
