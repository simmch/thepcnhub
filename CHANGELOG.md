# Changelog

All notable PCN Hub changes are recorded here. Newest entries go at the top.

## 2026-12-23

Series arcs and author story controls.

- Series studio now has a visible Arcs suite. Authors can add an arc at the end, insert an arc above a chapter, rename an arc, move a whole arc with its chapters, and delete an arc heading without deleting the chapters inside it.
- Authors can add a chapter under a chosen arc, rearrange chapters within or across arcs, and still rename chapters in the editor. Chapter delete now asks for confirmation.
- Public series contents and the chapter reader show arc headings when that arc has published chapters. Arc URLs stay unpublished as reader pages, and `/stories` chapter counts ignore arc rows.
- One-shots still have no arcs. Locked series still hide contents until unlock.
- Arc headings wrap long names, studio move buttons are easier to tap, and the series hero no longer overflows sideways on desktop.
- Handoff notes for this arc work live in `context/story-arcs/`. Ratings, follows, and favorites were planned there and are not changed in this commit.

Studio is a 2D workspace with print transitions.

- Studio now opens as four tasks: new series, new one-shot, upload art, and your work. Each choice carries a printed sheet into the next screen.
- Authors keep typed titles, formats, synopses, and selected files when they switch stations during the same visit.
- Spellcheck treats curly apostrophes as part of a word, so contractions are not flagged as misspellings.
- Art upload keeps the chosen file, visibility, and password through spelling review, and locked artwork requires a password.
- Visual publication reviews the latest saved title and summary.

## 2026-12-22

Studio publishing and cleanup.

- Authors can start a standalone one-shot as well as a series. Series still keep chapters, episodes, and arcs.
- Publishing a story or artwork now shows a loading state and a confirmation that the work is live.
- Before publish or art upload, spelling is checked. Authors can fix flagged words in a short review, or publish anyway.
- Studio is the place to delete stories and art. Each story and artwork has a Delete control with confirmation, so authors do not have to hunt across pages.
- Project notes moved into `context/`. Added this changelog and the `/commit-push` command.
- Production deploys now use `http://thepcnhub.com` as the site URL.
