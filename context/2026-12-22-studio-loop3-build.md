# Studio loop 3 build — 2026-12-22

Owner rejected the four-card floor. This build follows the loop 3 blueprint.

## What changed

- The Studio page is a full 3D room. Four tables sit around the floor.
- Clicking a table, a caption, or the arrows orbits the camera and dollies in.
- Lighting changes with the table: warm series, cool one-shot, cyan art table, quieter work bench.
- Captions sit on the objects. The work sheet opens after the camera arrives.
- Series, one-shot, art upload, drafts, and delete stay on that sheet.
- Sound stays off until the author turns it on.
- Escape returns to the establishing shot.

## Local check

Checked on `http://127.0.0.1:3311` as the fake author.

- Floor, orbit, and per-table light changes were visible.
- Series create opened story 17. One-shot create opened story 18.
- Work listed both, then both were deleted. Fake author is back to no stories.
- Escape, arrows, phone layout, and the sound toggle worked.
- Art upload form is on the art table. A new file was not published in this pass.
- Temporary local login was used for the check and then removed.

Do not commit or deploy unless asked.
