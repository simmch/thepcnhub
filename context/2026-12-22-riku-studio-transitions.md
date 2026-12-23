# Riku’s Studio review · 22 December 2026

This review covers the [2D Studio](2026-12-22-studio-2d.md) and the changes informed by [Sora’s study of the transition collection](../STUDIO-TRANSITIONS.md). The earlier scores apply to earlier designs. The owner accepted Riku’s 91/100 score for this Studio version.

## Design judgment · A, 91/100

The strongest choice is the way one illustration carries a task into its form. The violet paint stroke remains recognizable as the image contracts above the upload fields. On a phone I could tap the row directly without waiting for a preview. The paper edges on desktop moved 32 ms apart. I compared the opening at 190 ms, a station change at 155 ms and the return at 160 ms with their settled views.

At the scored checkpoint a populated gallery displaced the desktop print. On a short landscape phone the image and heading took up all the available height. Returning by keyboard could restore focus to Work while highlighting Art under a stationary pointer. At 200% text size the Studio label split across two lines. Those issues cost the design points for continuity, hierarchy and usability.

## Retests of changes already underway at acceptance

| Check | Observed result |
| --- | --- |
| Long gallery and work list | At 1366 × 850 with 23 artworks and 21 stories, the folded print’s container stayed between y=171 and y=771 in both sections and after scrolling 1200px. The title and file inputs now align. |
| Short phones and landscape | All four destinations appeared above the dock at both 320 × 568 and 844 × 390. With text at 200% on a 390px viewport the heading and back label stayed intact. The longer forms still require scrolling. |
| Switching tasks | At 320 × 568, 390 × 844, 844 × 390, 768 × 1024 and 1440 × 900, moving through the four sections preserved the story title and format, one-shot title, selected image, artwork title, visibility and password. With reduced motion the browser reported no active animation with a positive duration in Studio. No horizontal page overflow occurred. |
| Keyboard and focus | Arrow keys switched tasks, and the visibility selector retained control of its own keys. Escape from Work returned both focus and the print to Work, even with the pointer resting over Art. |
| Gallery arrival | After a successful simulated upload, the artwork page opened at scroll position zero with the image visible. The previous route change left the page at the comments. |

## Findings from the author preview

I tested the Studio routes in Chrome using a separate local copy with a synthetic author, three stories, a saved draft and five artworks. One title was 84 characters with no spaces. The application’s forms, editor, spelling dictionary, upload checks and server actions ran against substitutes for the login, database and media store. Browser requests outside the local preview were blocked.

| Finding | Reproduction and consequence | Evidence after the fix |
| --- | --- | --- |
| Art visibility changed during review | At 390 × 844, choose an image, set Password locked, enter a password and open spelling review. The mode changed to Public and both fields cleared. A retained file reference disguised the loss of the lock. | A blank password is rejected. Both Escape and Back to editing leave one selected file, the original password and the locked mode in place. After correcting a typo and publishing, the fixture recorded password visibility and a lock value. |
| Escape abandoned the upload | The review appeared but focus stayed outside. Escape returned to Studio and discarded the upload. | Focus enters the native dialog. Escape dismisses only that dialog and returns focus to the upload action. |
| Publishing reverted saved manga details | Rename the existing chapter *The Glass Violin* to *The Quiet Sea*, enter a summary, save and add two pages. Review still used the former title and empty summary. Publishing wrote those stale values over the saved edits. | The two pages sorted numerically, then swapped successfully. Both review and the resulting record retained *The Quiet Sea* and its new summary. |

Keep these checks together. A visible preview is insufficient proof that a file or its visibility survived a transition. Read the final fixture row, reopen the editor and inspect the result. Exercise a second trip through review after cancellation.

## Writing and managing work

- At 320 × 640 I created a series, added a chapter, saved and reloaded the text, then deleted its draft and story in the fixture.
- At 390 × 844 I created a one-shot, applied bold, waited for autosave, opened Preview, returned to Edit and corrected `freind` to `friend`. The formatting and corrected text survived publication and reload. The test sentence included `aren't`, `wasn't`, `hasn't`, `doesn’t` and `ant`. Only the typo was flagged.
- I checked both public and password-protected art. Cancelling deletion kept the image. Confirming deletion removed its test record.

All publication, upload and deletion tests used disposable data. These checks do not validate a production login, hosted storage, database policies, Safari or a physical phone.
