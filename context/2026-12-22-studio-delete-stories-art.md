# Studio delete for stories and art

Date: 2026-12-22
Owner request, recorded so later work does not guess.

## What the owner said

Make it easier for a user to delete their stories and art. They should not have to go to multiple different pages to do this.

## What investigation found

- Studio lists stories, but each row only opens the story editor.
- The story editor can delete one chapter, issue, or episode. It cannot delete the whole story.
- Deleting a series therefore means opening the story and removing parts one at a time. The work row can remain after the last part is gone.
- Studio uploads art and counts uploads. It does not list the author's art, and there is no delete control for art.
- The public art page also has no delete control.
- Authors already have database permission to delete their own works and artworks. Related comments, ratings, favorites, and views are not tied by foreign keys, so a full delete has to clear those rows too.

## Intended behavior

- Studio is the one place to manage and delete stories and art.
- Each story row has a Delete control that removes the whole story, including its parts and drafts.
- Studio lists the author's art, with a Delete control on each piece.
- Delete asks for confirmation first.
- The story editor also gets a Delete story control, so the author does not have to remove parts one by one.
- Existing chapter delete stays for series editing.
- After delete, the piece leaves Studio and the public archive.

## Out of scope unless asked

- Do not change awards voting.
- Do not deploy unless asked.
- Do not commit unless asked.
