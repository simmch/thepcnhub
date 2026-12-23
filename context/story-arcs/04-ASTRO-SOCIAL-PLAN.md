# Astro: ratings, follows, and favorites plan

Date: 2026-12-23
Author: Astro
Status: plan only. Implement after the story-arc work.

Read with [02-ASTRO-CHANGE-PLAN.md](02-ASTRO-CHANGE-PLAN.md) and Rock bullets 16–25 in [03-ROCK-OWNER-REQUIREMENTS.md](03-ROCK-OWNER-REQUIREMENTS.md).

## Owner finding

Star ratings, following, and favoriting currently give no click feedback and no working functionality. Fix the save path, improve the look, and make state obvious on desktop and mobile.

## Current behavior

Pages:

- Story `src/app/stories/[slug]/page.tsx`: rate, favorite, follow author.
- Art `src/app/art/[id]/page.tsx`: rate, favorite.
- `/me`: favorites count only.

`RatingForm` submits 1–5. It shows the average when ratings exist. It does not receive or display the current rater’s stars. Buttons are number-plus-icon chips. Hover can change the border. There is no selected style, pending label, or confirmation.

Favorite and Follow author are ghost buttons with fixed labels. Pages do not query `favorites` or `follows` for the current user.

Actions in `src/app/actions.ts`:

- `rateTarget` upserts a rating for the signed-in user, or for a guest id through the admin client.
- `toggleFavorite` / `toggleFollow` require guild membership and toggle rows.
- Write errors are ignored.
- Stars are not validated as 1–5.
- Each action only `revalidatePath("/")`.

Guest rating can fail on the first visit: the proxy sets `pcn_guest` on the response, while `getGuestId()` reads the incoming request.

Guests can rate and comment. Only guild members see Favorite and Follow. Signed-in non-members can rate. That role split stays.

## Functionality fixes

1. Validate `target_type`, `target_id`, and stars in 1..5. Reject other values with a visible error.
2. Check Supabase errors on select, insert, update, and delete. If the write fails, the page says the rating, favorite, or follow did not save.
3. Revalidate the page the person is on: `/stories/[slug]` or `/art/[id]`, plus `/` and `/me` when favorites change. Also revalidate `/stories/[slug]` after follow so a second story by the same author can show Following.
4. Load viewer state on the server:
   - rating: current stars for `user_id` or `guest_id`
   - favorite: whether this target is saved
   - follow: whether this author is followed
5. Pass that state into the controls so reload keeps the selected star, Favorited, and Following.
6. Make guest id available on first visit. Read the cookie the proxy is about to set, or set the guest cookie in a path `getGuestId` can see before `rateTarget` runs.
7. Keep guest writes on the admin client if RLS still blocks anonymous rating inserts. Signed-in writes stay on the user client if policies allow.
8. Follow: keep the control on the story page. If the viewer is the author, hide Follow or show a short “This is your story” note rather than a silent failure. Do not add Follow to art unless asked.
9. Favorite stays guild-member only. Guests and non-members do not get a button that errors with no message. Hidden, or a sign-in / membership hint, both pass Rock’s bullet 21.

## Click feedback and look

Rating:

- Draw a real 1–5 star row, each control at least 44px.
- Selected stars fill or otherwise differ from unselected stars by more than hover.
- On click: pending state immediately, then the chosen value stays selected.
- Average updates on the same page after save.
- Failure text sits next to the row.

Favorite and Follow:

- Resting labels: **Favorite**, **Follow author**.
- Active labels: **Favorited**, **Following**.
- Active look uses fill, pressed border, or equivalent, not color memory.
- Pending labels: **Saving…** or equivalent.
- Toggle off returns to the resting label.

Layout:

- Story hero: rating, favorite, and follow wrap without colliding with the title.
- Art page: rating and favorite wrap under the caption.
- Mobile 390×844 and 390×667: controls stay above the dock, labels readable, one reachable row or a clear wrap.

`/me` favorites count must rise and fall with the story and art toggles. A favorites list is optional in this pass.

## Files

- `src/components/rating-form.tsx`
- New `favorite` / `follow` form components if pending state needs a client boundary
- `src/app/actions.ts`
- `src/app/stories/[slug]/page.tsx`
- `src/app/art/[id]/page.tsx`
- `src/app/me/page.tsx` only if the count copy needs work
- `src/lib/session.ts` and `src/lib/supabase/proxy.ts` if guest-id timing needs a fix
- `src/app/globals.css`

## Acceptance tests

Rock runs these on desktop and mobile. Hover-only gold is not click feedback.

Ratings, story and art:

- Guest clicks 3. Immediate feedback. 3 stays selected. Average updates. Reload keeps 3.
- Guest changes to 5, then 1. Selected state and average follow. Reload keeps the last value.
- A second signed-in rating changes the average. Each person still sees their own selected star.
- Failed save shows an error.

Favorites:

- Guild member favorites a story, sees Favorited, `/me` count +1, reload stays on, unfavorite returns to Favorite, count −1.
- Same on an art page.
- Guest does not get a silent Favorite button.

Follow:

- Guild member follows another author, sees Following, reload stays on, second story by that author already shows Following, unfollow returns to Follow author.
- Self-follow is hidden or explained.

Roles:

- Guest can rate.
- `pcn_author_test` sees rating, favorite, and follow on stories, and rating plus favorite on art.
- `outsider_test` can rate. Favorite and follow are hidden or explained.

## Risks

- RLS on `ratings`, `favorites`, or `follows` may be the real “nothing happens” cause. Check policies during implementation without printing secrets.
- Admin-client guest ratings need `SUPABASE_SECRET_KEY` on the server. Local and production already use that key for other guest writes; still fail visibly if it is missing.
- Revalidating only `/` can leave the open story looking unchanged. Always revalidate the current path.
- Do not change award voting while editing `actions.ts`.

## Notes Rock should receive after the fix

When this work is done, add a short change note in this folder listing each control, the new labels, the pages touched, and any behavior that differs from Rock’s checklist.
