# Studio one-shots, publish feedback, and spelling review

Date: 2026-12-22
Owner request, recorded so later work does not guess.

## What the owner said

The owner was talking about creating stories in Studio.

1. There is no way to create a story as a standalone piece. Everything currently starts as a series. Keep the series flow as it is. Also allow a one-shot: one piece, not part of an arc, not multi-part.
2. Publishing gives no feedback. There is no loading state and no confirmation that the work is actually published and active.
3. When uploading or submitting writing, the author needs to look over the document. Spelling errors should be called out. There should be a quick wizard or flow to fix those word errors. After looking it over, the author may still submit without fixing everything.

Team instructions from the same request:

- Naruto investigates, writes these notes, and implements.
- Riku scores 1 to 100. The owner first said 95 or higher, then said not to pass work under 91. Hold 95 unless the owner lowers it again.
- Sakura tests as much as possible on a local environment, including a fake login. Do not stop because Discord login is inconvenient.
- If the work fails review, write the issues down and send it back. The work is not complete until this is done.

## What investigation found

### One-shots

- Studio create form is titled **Start a new series**.
- `createWork` inserts a `works` row only. The author then has to add a chapter, issue, or episode.
- Studio story page always shows series contents, add-part, and add-arc controls.
- Public story pages talk about series status and chapter counts.
- `works` had no field for series versus one-shot. A `structure` column was added: `series` (default) or `oneshot`.

### Publish feedback

- Prose publish lives in `RichEditor` as a plain form. The button says Publish or Save before publishing. After submit there is no pending label and no success confirmation.
- Visual publish on the studio story page is the same kind of silent form.
- `publishNode` updates the node and work, then revalidates the studio path. It does not redirect with a confirmation.
- Art upload already shows Uploading / Publishing. Story publish does not.

### Spelling review

- The writing editor has preview, save, and publish. It does not scan for misspellings.
- Browser spellcheck underlines can appear, but there is no review step, no list of errors, and no fix wizard before publish.
- The owner wants spelling called out, a quick fix flow, and an option to publish anyway.

## Intended behavior

### One-shots

- Keep **Start a new series** and the current series editor.
- Add **Start a one-shot** on the same Studio page.
- Creating a one-shot makes the work and its single piece together, then opens the editor.
- A one-shot studio page hides add-chapter, add-arc, and multi-part contents.
- Public pages label it as a one-shot and send readers into that single piece.
- Existing works stay series.

### Publish feedback

- Publish buttons show a loading state such as **Publishing…**.
- After a successful publish, the studio shows a clear confirmation that the piece is published, with a link to the public page.
- Failure stays visible. The button does not pretend the publish finished.

### Spelling review

- Publish first opens a review of the title and body, or title and caption for art.
- Misspelled words are marked in the document.
- The author can step through each issue, accept a suggestion, ignore it, or go back to the editor.
- After the review, the author can publish even if some flagged words remain.

## Out of scope unless asked

- Do not remove series, arcs, or multi-part publishing.
- Do not change awards voting.
- Do not deploy unless asked.
- Do not commit unless asked.

## What shipped

- Studio keeps **Start a new series** and adds **Start a one-shot**.
- A one-shot creates the work and its single piece together, then opens the editor.
- One-shot studio pages hide contents, add-part, and add-arc.
- Public pages label one-shots as one-shots. They do not call the piece Chapter 1.
- Publish shows **Checking spelling…**, then **Publishing…**, then a **Published** confirmation with a public link.
- Before publish, a review marks spelling issues. The author can fix, ignore, or publish anyway.
- Names such as Sakura are left alone unless they look like a close typo.
- Unpublishing the last live piece returns the work to draft.

## Local test notes

Sakura tested on `http://127.0.0.1:3311` with the fake author login.

- Series create still opens the old series page with add chapter and add arc.
- Novel and comic one-shots open as a single piece.
- Spelling review caught `Teh` and `recieve`, skipped `Sakura`, applied a suggestion, and allowed **Publish anyway**.
- After publish, the studio showed the live confirmation and the public reader showed the saved text.
- Art upload opened the same review and could be closed without publishing.
- Test works were unpublished after the checks so they left the public archive. Unpublished drafts for the test author may still sit in Studio.

The temporary local `/auth/dev-login` route was removed after testing. Do not put it back for production.
