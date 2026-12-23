# Studio swarm test — 2026-12-22

Local server: `http://127.0.0.1:3311`. Signed in as the local author test user. Temporary `/auth/dev-login` was used only on that host, then removed.

## Spellcheck

Checked a one-shot draft containing curly apostrophes: `isn’t`, `hasn’t`, `wasn’t`, `doesn’t`, plus `ant` and the typo `teh`.

Result: only `teh` was flagged. Contractions and `ant` passed.

Art caption check: `This isn’t broken. teh is.` Only `teh` was flagged.

## Studio floor

- Signed-in Studio opens on the dark room with four named stations.
- Series desk creates a series and opens the editor.
- One-shot table creates a one-shot and opens the editor.
- Light table uploads art after spelling review.
- Workbench lists stories and drafts, opens a story, and deletes stories and art.
- Hash links `#series`, `#oneshot`, `#art`, and `#work` open the matching station.
- Escape and Back to the floor return to the room.
- Phone width shows the four stations and the open panel.
- Guest `/studio` still redirects to login.

## Cleanup

Deleted the test series, test one-shot, leftover draft, and test artwork. `/art/17` returned 404 after the delete. The fake author is back to 0 stories and 0 art.

## Found and fixed during testing

Art upload lost the chosen file after the spelling review because the form action reset the file input. The uploader now keeps the file and restores it before the second submit.
