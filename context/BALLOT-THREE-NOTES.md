# Ballot Three.js discovery note

Naruto reviewed Sasuke’s ten-site Three.js research against the current ballot source and the pages that actually loaded on localhost. Sakura can use this note to rebuild ballot casting. No application code, voting data, voting window, categories, or sealed results were changed.

Loop 1 chose a gold transmitter seal in the phone header and a desktop side viewer. That direction failed review at 83/100. Loop 2 used a translucent sticky 104/96px transmitter over page scroll and failed at 88/100. **Loop 3 replaces both. Read the rules and the loop-3 direction below first. Where older sections disagree (for example the 104/96px heights in the loop-2 hard constraints), loop 3 wins.**

## Decisions that lost points (do not repeat)

Loop 3 layout passed every loop 1 and 2 rule. Keep the fixed ballot frame, single scrolling list, opaque full-width shelf, and demo control bar.

Each rule comes from a review defect. Check every one at 390 × 844, 390 × 667, and 1280 × 840 before handing off.

**From loop 1 (83/100):**

1. Do not put the 3D object in a scrolling header. The 91px header seal scrolled away. The stage must stay on screen the whole time someone votes.
2. Do not let search sit under the dock. At 390 × 844, search was at y=794–844 and the dock at y=776–844. Search must be fully visible above the dock on first paint.
3. Do not let Save sit under the dock. At 390 × 667, Save was at y=610–658 and the dock at y=599–667. Save's bottom edge must be at least 8px above the top of the dock.
4. Do not let a sticky Save bar cover search on desktop. At 1280 × 840, search (y=757–807) sat under the Save bar (y=737–840). On desktop, Save sits in its own row, not over content.
5. Do not leave demo Back/Next in normal flow on short phones. At 390 × 667 they collided with the dock. Demo controls are pinned above the dock.
6. Do not make the winners slide a long page with Next at the bottom. Next was near y=6529. Next must be reachable without scrolling.

**From loop 2 (88/100):**

7. Do not let the first paint at 390 × 667 hide every nominee. Header, bar, stage, search, and Save left zero nominee rows. At least three full nominee rows must show at 390 × 667 and five at 390 × 844.
8. Do not use a translucent band over scrolling content. Names showed through `rgb(7 8 12 / 92%)`. The stage is 100% opaque, and names must never scroll under it. Lower alpha, blur, or "mostly opaque" all fail.
9. Do not make the phone wow a small centered object in a dark strip. A 104px seal centered in a 390px band read as small. The 3D composition fills the full width of the band.
10. Do not let progress text wrap or group chips truncate. Progress is one line, ellipsized if needed. Group chips are a single-line horizontal scroller with full labels, and the last chip can scroll fully into view.
11. Do not let review text slide under the transmitter. Review content scrolls in the same clipped region as nominees, never under the stage.
12. Do not leave the demo award-slide sculpture faint on phone. The `opacity: .85` canvas behind a mask that starts at 5% transparent read as a ghost.
13. Do not let winners rows sit under fixed controls. The winners list needs bottom padding equal to the controls' height plus the dock and safe area.

**From loop 3 (91/100):**

*Ballot (93):*

14. Do not style the moment category label like a search field or let chips separate it from the textarea. On moments: textarea in the search row, then chips, then Add another + counter. The label is a plain caption.
15. Do not reuse "tap a name" help text on moment and review screens, or ship filler descriptions like "Vote for Funniest Moment." Each kind and review gets its own help text and a real description.
16. Do not truncate group picks in the save-dock "Picked:" line after 2 names. Show a count with all picks visible (expandable, or horizontal removable chips).
17. Do not use thin CSS silhouettes for the reduced-motion still. Use a pre-rendered still of the real 3D shelf with lit-slot overlays.
18. Do not leave the desktop 1150 × 158 shelf sparse (8 statuettes ~120px apart). Fill the band (camera closer / ~1.4× statuettes) or cap the width and center.
19. Do not let Save sit 4px above the dock (390 × 540). Keep ≥8px at every size.
20. Do not show three Resume buttons on review. Keep one.

*Demo (88):*

21. Do not put phone award-slide text or the pause button over bright sculpture. Use a solid dark scrim ≥80% behind the text column or move the sculpture out from under the text; put pause in a corner off the object.
22. Do not open a slide scrolled down (wrap-up opened at y=203). Scroll to top instantly on every slide change.
23. Do not leave the phone intro sculpture at 106px in an empty card. Make it ≥60% of card width.
24. Do not let "Skip to winners" wrap, stay enabled on winners/wrap-up, or let fixed controls cover the footer (~200px dead space). Shorter label, disable when already there, hide or pad the footer.
25. Do not make winners and wrap-up flat text cards. Add sculpture or a lit header band, at least on wrap-up.

### Loop 4 (94)

*Ballot 95 PASS, demo 93 FAIL.*

26. Do not shrink the 390 × 667 reveal sculpture to 88px (26%) to get it out from under text. Keep it ≥60% of card width (~200px) above the text using the room down to y=483, or behind the text on the right with a solid ≥80% scrim. Never trade size for readability.
27. Do not let "Reveal winner" wrap onto two lines (83px at 390 × 844). Primary labels never wrap; use "Reveal" or give the primary more width.
28. Do not make wrap-up a dead end. On the last slide the primary is "Replay" (back to intro), and a Back to awards route stays.
29. Do not leave ~130px of empty gradient in phone award cards at 390 × 844. Sculpture ~60% of card width at 844, or tighten the card.
30. Do not make reduced-motion lit slots barely visible. Bright warm glow, and a still at 2× resolution.
31. Do not collapse the 390 × 540 stage to 52px with the chip over the statuettes. Keep the stage ≥72px with the chip outside the statuette area, or drop the stage cleanly on that layout. Keep 3 rows and an 8px Save gap if possible; never fewer than 2 rows.
32. Do not leave ~200px of dead black on the moment screen. Grow the nominations list or move the helper/examples there.
33. Do not leave an empty 52px slot in the review dock. Save fills from the left edge.

**Standing rules:** one canvas; `pointer-events: none`; same-size still fallback for reduced motion, no WebGL, or a failed load; never wait on 3D before the ballot is usable (no START gate); a tap selects immediately; no live saves during review; no sealed results.

## Loop 3 · Sasuke's sites

All real WebGL: nine Three.js, Sketchfab uses its own engine. Google was skipped.

| # | Site | Ballot lesson |
| --- | --- | --- |
| 1 | threejs.org keyframes (Littlest Tokyo) | A dense baked-lit diorama reads rich even when small. |
| 2 | threejs.org car | Environment-map reflections sell the material. Controls stay HTML. |
| 3 | threejs.org rectarealight | Two wide colored light panels across the width make a lit strip. |
| 4 | threejs.org unreal bloom | Low bloom on bright edges makes a short band glow. |
| 5 | david-hckh.com (r181) | A band background that matches the page surface makes the 3D part of the page. |
| 6 | jesse-zhou.com (r139) | Its START loading gate is an anti-pattern. The ballot never waits for 3D. |
| 7 | messenger.abeto.co (r180) | A toon look with a strong silhouette reads at small sizes. |
| 8 | pmnd.rs (R3F demo) | A bordered opaque card means text never bleeds into the 3D. |
| 9 | rapier.rs (r141) | Slow, always-on motion keeps the scene alive. |
| 10 | sketchfab | A fixed contained box means layout never depends on 3D. |

## Loop 3 evaluation

Agree with Sasuke on the full-width lit band, the opaque card, the fixed box, slow motion, and no loading gate. Agree with the no-overlap grid. His 390 × 667 numbers start at y=0, though, and the real page has the site header (72px, `--header-height: min(4.5rem, 88px)`) and the dock (68px plus safe area, `--dock-height`). So the usable phone frame is y=72–776 at 390 × 844 and y=72–599 at 390 × 667. The heights below are translated to that frame.

Current source checked: `ballot.module.css` (phone `.transmitter` is sticky, 104/96px, `rgb(7 8 12 / 92%)`, under a 46px offset; `.bar` sticky at `bottom: var(--dock-height)`; desktop side viewer 16.5rem), `ballot-stage.tsx`, `ballot-seal.tsx`, `award-ballot.tsx`, `ballot-fields.tsx`, `award-show.tsx`, `awards.module.css` (award canvas `opacity: .85`, `right: -27%`, mask from `transparent 5%`; demo controls fixed, with `padding-bottom: calc(8.6rem + var(--dock-height))` on the show), `globals.css`, `app-shell.module.css`.

### Inner scroll vs page scroll

Choose a **fixed ballot frame with one inner scroller** on phones, not page scroll under a sticky band. Page scroll caused both loop-2 show-through defects: anything sticky over scrolling names either shows names through or covers them. A fixed frame removes the overlap.

Is an inner-scrolling list intuitive on a phone? Yes, if it is the only thing that scrolls and it looks like a list: Messages, Music, and Settings all work this way. The conditions:

- Only one scroller on the page. The body does not scroll on the phone ballot (`height: 100dvh` frame, `overflow: hidden` on the frame, never on `html`).
- The list region has `overscroll-behavior: contain` and native momentum. No custom scroll.
- The list's top edge is a hard line with a 12px fade inside the list, so it reads as "more above".
- The last row has bottom padding so it can scroll fully clear of the Save dock.
- Moment textareas and the review summary live in the same region. When the keyboard opens, the frame uses `dvh` and the focused field calls `scrollIntoView({ block: "nearest" })` inside the region.

Escape hatch: below 560px tall (landscape phones) the frame turns off and the page scrolls. The stage stops being sticky and scrolls away with the page; it is never laid over names.

## Loop 3 chosen direction

**A full-width, opaque, lit trophy shelf above a no-overlap ballot frame. Only the list scrolls.**

### The stage (one canvas)

- A fixed-height opaque card spanning the content width (390px minus gutters, about 350px on phone), with a 1px gold stroke and a solid background that matches the page surface (`#07080c` family). No alpha, no blur.
- The scene is a **wide shelf of eight small gold award statuettes** on a glossy dark floor, filling the width edge to edge. One statuette per possible pick, because group awards allow up to eight. A person award lights one slot, a duo two, a group up to eight. Moment categories light one slot per written nomination, capped at eight.
- Lighting: two `RectAreaLight` panels, warm gold on the left and cool ember on the right, stretched across the band width. A `MeshReflectorMaterial`-style or cheap env-map glossy floor. Low `UnrealBloomPass` (strength around 0.35, threshold high) so only edges glow. A baked-feel toon rim gives the statuettes a strong silhouette at 30–40px tall.
- Idle: a slow light sweep across the shelf about every 6s, plus a 0.5°/s camera drift. Always on, never fast.
- Unlit slots are dim bronze; lit slots are bright gold with bloom.
- `pointer-events: none`, `aria-hidden`. The HTML count ("2 of 2 picked") sits in the title row, not in the canvas.
- Fallback: a same-size still image of the shelf, with lit slots shown by CSS overlays. Shown at once and swapped for the canvas when Three.js is ready. Reduced motion keeps the canvas frozen or the still. Missing WebGL or a lost context keeps the still. The ballot never waits.
- Cap DPR at 1.5 on phones and 30fps idle; pause when hidden.

### Pulses

- **Pick:** the tap selects in HTML at once. Then the next unlit statuette rises 4px, its slot lights, and a 450ms light sweep runs from it to both edges with a bloom bump (0.35 to 0.6 and back). Removing a pick dims that slot over 300ms.
- **Save (after the HTML save succeeds):** all lit statuettes flash left to right over 900ms, the floor reflection brightens, and both rect lights swell, then settle. A failed save does no pulse.
- **Category change:** the shelf resets to that category's lit count with a 250ms crossfade. The canvas never unmounts.

### Phone 390 × 844 (frame y=72–776)

| Row | y | Height | Content |
| --- | --- | --- | --- |
| Site header | 0–72 | 72 | Existing header |
| Compact bar | 72–116 | 44 | Progress (one line, ellipsis), jump select, Review |
| Stage | 116–236 | 120 | Opaque full-width shelf |
| Title row | 240–280 | 40 | Category title (one line) + "1 of 2 picked" |
| Search | 284–332 | 48 | HTML search |
| Group chips | 336–376 | 40 | Single-line horizontal scroller, full labels |
| **List (scrolls)** | 380–700 | 320 | Five 64px nominee rows |
| Save dock | 704–768 | 64 | Selected names (one line) + Back / Save / Next |
| Site dock | 776–844 | 68 | Existing dock |

### Phone 390 × 667 (frame y=72–599)

| Row | y | Height | Content |
| --- | --- | --- | --- |
| Site header | 0–72 | 72 | Existing header |
| Compact bar | 72–112 | 40 | Progress, jump, Review |
| Stage | 112–212 | 100 | Opaque full-width shelf |
| Title row | 214–248 | 34 | Category title + count |
| Search | 250–294 | 44 | HTML search |
| Group chips | 296–332 | 36 | Single-line scroller |
| **List (scrolls)** | 334–530 | 196 | Three full 56px rows plus a peek of the fourth |
| Save dock | 534–590 | 56 | Back / Save / Next; selected names collapse to "2 picked" |
| Site dock | 599–667 | 68 | Existing dock |

Rows at 667 use 56px instead of 64px (still above 44px tap targets). The category description moves into an info disclosure in the title row on both phone heights.

### Desktop 1280 × 840 (header to y=92)

- The stage becomes a **full-width band across the ballot column**, 160px tall (y=104–264), with the same shelf scaled wider. The 16.5rem side viewer is retired.
- Below, two columns inside a frame that ends at the viewport bottom: left, a category rail (groups and categories, scrolls on its own); right, title row, search, the nominee list (the only scroller in that column), and a Save row at the bottom of the frame. Save is a grid row, never sticky over content. Search lands around y=320, far from Save.
- Wide screens with no dock: the frame ends at the viewport bottom with a 16px margin.

### Demo fixes (`award-show.tsx`, `awards.module.css`)

- **Award-slide sculpture on phone:** set the canvas to `opacity: 1`, move it from `right: -27%` to about `right: -8%`, and change the mask so it starts at `#0006` at 0% and is fully opaque by 45%, not `transparent 5%`. Raise exposure/key light about 30% on phone and add the same low bloom. Keep the text on the left with its text shadow, and keep a dark gradient only behind the text column.
- **Winners list:** give the fixed controls an opaque background and a known height (`--demo-controls`, about 7.5rem including safe area). Pad the winners list bottom by `calc(var(--demo-controls) + var(--dock-height) + 1rem)` and set `scroll-padding-bottom` to match, so the last row clears the controls. Next stays in the fixed controls, so it is always reachable.
- Back/Next at 390 × 667 stay pinned above the dock (the loop-1 fix stays).

### Acceptance checks for Sakura

- At 390 × 844: five full nominee rows, search, and Save visible on first paint; Save bottom ≤ 768.
- At 390 × 667: three full nominee rows, search, and Save visible; Save bottom ≤ 591.
- Scroll the list to the end: no name ever appears inside the stage rectangle (sample pixels in the stage while scrolling).
- Progress is one line; every group chip label is complete and reachable by horizontal scroll.
- Review screen scrolls only inside the list region.
- 1280 × 840: search is not covered by anything; Save is its own row.
- Reduced motion and no-WebGL: the still is the same size, and layout does not shift when the canvas arrives.
- `/awards/demo` at 390 × 667: award slide sculpture is clearly visible; on the winners slide the last row clears the controls and Next is tappable without scrolling.
- Practice ballot only. No live saves.

## What the current ballot is

The rebuild target is the source ballot now served on localhost, including `BallotStage`, `BallotSeal`, and the restored `ballot.module.css`.

**Source ballot** (`award-ballot.tsx`, `ballot-fields.tsx`, `ballot-header.tsx`, `ballot-stage.tsx`, `ballot-seal.tsx`, `ballot.module.css`, live and practice vote pages):

- One active category at a time, with a progress gauge, group buttons, jump select, previous/next or skip, and a review screen.
- Person awards take one member. Duo awards take two. Group awards take two to eight. Moment awards take written nominations, up to 25 entries of 500 characters.
- Members are chosen from an HTML search field and a paged roster of eight. A tap selects immediately. Selected names stay visible as removable chips.
- Save ballot stays on the form. Practice save writes only to this visit’s session storage. Live save writes the member ballot.
- `BallotStage` mounts one `BallotSeal`. Below 64rem the seal sits in the header. At 64rem and up it sits in a sticky side viewer. The canvas and poster use `pointer-events: none`. Reduced motion hides the canvas and keeps the poster.
- Practice copy says practice votes do not count. The practice route is `/awards/vote/practice`.

**What loaded in the browser for this loop-2 review:**

- `http://127.0.0.1:3000/awards/vote/practice` returned 200 and rendered the source ballot with one canvas.
- Phone practice ballot at 390 × 844: the header seal is 91 × 91. Search starts at y=794 and ends at y=844, under the dock at y=776–844. After a 400px scroll the seal leaves the viewport.
- Phone practice ballot at 390 × 667: Save sits at y=610–658, under the dock at y=599–667. Search is far below the first screen.
- Desktop practice ballot at 1280 × 840: search sits at y=757–807, under the sticky Save bar at y=737–840. The side seal is about 248px.
- Award demo at 390 × 667: Back sits at y=577–621 and Next at y=629–673, both colliding with the dock at y=599–667. On the winners slide, Next sits near y=6529 and needs a full-page scroll.
- The awards landing page and award show still use `award-sculpture.tsx`. That object belongs to the ceremony. The ballot keeps its own quieter seal.

Design notes already settled the mobile ballot: compact gold header, one active category, visible selected members, search by name or username, and a direct path to review. Ballot controls must clear the dock.

Existing 3D in the Hub: `award-sculpture.tsx` (awards landing, show, sealed results), `ballot-seal.tsx` (casting), and `signal-scene.ts` (home cover). The ballot seal already lazy-loads Three.js, pauses for reduced motion, and keeps a still fallback. Loop 2 keeps those habits and changes where the object lives.

## Ten-site table

Sasuke’s ten sites only. No extra references.

| # | Site | What the 3D does | Ballot lesson |
| --- | --- | --- | --- |
| 1 | lusion.co | Three.js r158. Framed glossy crosses, pointer physics, HTML UI on top. Custom scroll. Reduced motion ignored. | Keep wow in a framed sculpture. Search, vote, and save stay HTML. |
| 2 | bruno-simon.com | Drive a physics world to reach portfolio content. | A tiny idle object can delight. Driving to vote would block the form. |
| 3 | apple.com/iphone-air | Bounded 3D product viewer. HTML chips and Buy stay visible. | One inspectable object, HTML choices beside it, lazy-load 3D. |
| 4 | igloo.inc | Almost all UI drawn in WebGL. | Ballot text, search, and save stay out of WebGL. |
| 5 | basement.studio | 3D office plus HTML menu and a plain-text mirror. | 3D is never the only path to a nominee. |
| 6 | activetheory.net | Full-screen particle field, sparse chrome. Current stack is Hydra, not Three.js. | Dark sparse chrome can sit on a field. Names, search, and save must stay visible. |
| 7 | resn.co.nz | Click-and-hold WebGL. | A tap must select immediately. |
| 8 | immersive-g.com | Plaster relief, slow light, HTML labels. | One material and slow light. Do not stack many WebGL scenes on a phone. |
| 9 | loreobsessed.com | Gold/metal letters, HTML CTAs over canvas, native touch scroll. | A vote or save can trigger a short material change while the form stays HTML. |
| 10 | unicorn.studio | Not Three.js. CSS under canvas, pointer-events none, pause on reduced motion, lower DPI/FPS on phones, stop offscreen. | Steal the layering and pause rules. Keep the Hub on Three.js 0.187. |

## Evaluation of Sasuke’s recommendations

### Keep: Apple-style bounded viewer

Agree. The source ballot is a phone form with search, a roster, chips, and Save. Apple’s pattern matches that: one object in a frame, HTML choices beside or below it, 3D loaded only when the ballot is on screen.

On a 390px phone the object cannot sit beside the roster. The first live category already starts mid-screen. Put the viewer in the header seal on phone, and beside the category panel on desktop. HTML choices stay fully visible.

### Keep: Lore/Lusion framed reaction on select or save

Agree. Lore’s gold material change is the closest analog to the PCN ceremony. Lusion’s framed object is the right scale. After a member tap, the sculpture can glow or tilt for a short beat. Save can do the same, a little stronger. The tap itself still selects at once. Search, chips, and Save stay ordinary HTML.

Do not copy Lusion’s custom scroll or ignored reduced-motion setting. Phone voting needs native scroll and a still view.

### Keep: Unicorn/Darkroom layering and pause rules

Agree. Put the poster or a CSS gold field under the canvas. Set the canvas to `pointer-events: none` so it cannot steal taps from search or the roster. Pause when `prefers-reduced-motion` is set, when the tab is hidden, and when the canvas is offscreen. Cap pixel ratio and frame rate on phones. Lazy-load Three.js after the HTML ballot is usable.

The Hub already does pieces of this on the award sculpture. The ballot should be stricter, because people are filling 62 categories.

### Reject: drive navigation

Agree to reject. Bruno Simon’s car is delightful on a portfolio. On this ballot a member has to search a roster, pick one, two, or two-to-eight people, write moments, jump among 62 categories, and save. Driving would sit between the voter and those controls.

### Reject: WebGL-only UI

Agree to reject. Igloo draws almost all UI in the canvas. Ballot names, usernames, search, moment text, review, and Save must stay real HTML so they can be read, focused, and tapped. Identical display names already need Discord IDs in the form; shader text would make that worse.

### Reject: hold-to-vote

Agree to reject. Resn’s click-and-hold is a gallery gesture. The current picker selects on tap, including Enter on a single search match. A hold would slow every category and fail people who tap quickly on a phone.

### Reject: scroll hijacking

Agree to reject. Lusion and Igloo replace native scroll. The live phone ballot already stacks a long form above a sticky Save bar and the dock. Native scroll is how people reach Save, review, and the next category.

### Reject: 3D as the only nominee path

Agree to reject. Basement keeps an HTML menu and a text mirror. Every nominee on this ballot must remain reachable through search and the roster, including when WebGL is missing.

### Reject: full-page particle fields that steal contrast

Agree to reject. Active Theory’s sparse chrome works for a studio homepage. The ballot needs category titles, descriptions, names, search, and Save in high contrast. The live phone header already places a faint poster behind the title. A full-page field would wash out the form.

## Chosen wow direction

**One gold transmitter seal that reacts when a pick is made.**

The 3D object is a single bounded sculpture: the PCN transmitter from the awards mark, wrapped in the same gold foil language as `award-sculpture.tsx`. One material family, slow idle light, no particle field across the page. It is the ballot’s seal, not a second award show.

**Desktop:** place the framed sculpture to the right of the active category panel, Apple-style, about the size of the current header poster. The HTML question, search, roster, chips, and Save stay on the left and below. The header can keep a still poster so the page still reads as the ceremony before Three.js loads.

**Phone (~390px):** keep the sculpture in the header seal, no larger than the current poster (about a quarter of the width). Search, names, chips, and Save stay in the first voting task. The canvas never covers the roster or the sticky Save bar, and it never sits under the dock.

**When a member is selected:** the HTML tap selects immediately. The sculpture answers with a short gold light or foil shift, then returns to idle. A duo or group pick uses the same single object; it does not spawn extra scenes. Removing a chip can settle the light back. Adding a moment nomination can use the same short reaction.

**When Save is pressed:** one stronger but brief material pulse after the HTML save succeeds. Practice and live share the reaction. Practice still writes only to session storage.

**What stays ordinary HTML:** category title and description, progress, jump, group buttons, search, roster, selected chips, moment textarea, review, previous/next/skip, Save ballot, voting guide, practice notice, and the dock. The canvas is decorative and `aria-hidden`. Keyboard and screen-reader voting never depend on the sculpture.

**Fallback:** if WebGL is missing, reduced motion is on, or Three.js fails to load, show the existing awards poster in the same frame. Voting continues unchanged.

This is the one wow. Do not add a second canvas on the ballot, a driveable scene, or a full-page field.

Loop 1 failed review at 83/100. The phone seal stayed about 91px and scrolled away, and search or Save collided with the dock. Loop 2 replaces this direction.

## Loop 2 · ten-site table

Sasuke’s loop-2 sites only. No extra references.

| # | Site | What the page does | Ballot lesson |
| --- | --- | --- | --- |
| 1 | apple.com/airpods-pro | Cinematic stills and video. Zero canvases. A huge hero pushes the task down. | Do not let a large object hide voting. |
| 2 | apple.com/iphone | Product photos and Buy on the first screen. Compact chips keep the first tap available. | Keep the first voting tap on the first screen. |
| 3 | stripe.com | WebGL wave and globe, `pointer-events: none`, HTML CTAs. | A bounded card is closer than a full-page field. |
| 4 | linear.app | No 3D. First paint must show the action. | Search and Save have to be visible before any wow. |
| 5 | vercel.com | One lit triangle, `pointer-events: none`, still fallback. Phone canvas 390 × 400. | Steal one object and a fallback. A 400px canvas would crush the ballot. |
| 6 | teenage.engineering | Photos and video. | Photography alone will not clear 95. |
| 7 | nothing.tech Phone 4a | `model-viewer` dialog, `pan-y`. | Keep inspect optional. Voting cannot go through a modal. |
| 8 | cosmos.so | Full-viewport tiles. Search stays tappable. | 3D can stay present during search if the canvas ignores pointers. |
| 9 | spline.design | Framed canvases. Wow sits below the fold. | One canvas only. Do not put wow below the fold. |
| 10 | apple.com/shop/buy-iphone/iphone-18-pro | Desktop sticky product beside choices. Phone drops the sticky object. | The ballot must keep a pinned object on 390 × 844 and 390 × 667. |

## Evaluation of Sasuke’s loop-2 recommendations

### Keep: do not let a large object hide voting

Agree. AirPods Pro and Vercel both show the failure mode. A cinematic hero or a 400px phone canvas would push search, names, and Save off the first screen. The current 91px header seal is too small, and a 400px canvas is too tall. The object has to stay present without covering the task.

### Keep: first paint shows the action

Agree. Linear and the iPhone product page keep the first tap available. On this ballot the first taps are search, a name, and Save. Those controls stay HTML and stay on the first screen at 390 × 844 and 390 × 667.

### Keep: bounded canvas, pointer-events none, still fallback

Agree. Stripe and Vercel keep WebGL behind HTML actions. The current seal already ignores pointers and keeps the poster. Loop 2 keeps that layering. Cosmos shows that 3D can remain visible during search when the canvas does not take the tap.

### Keep: one canvas, wow on the first screen

Agree. Spline puts framed wow below the fold. The failed review already marked a phone seal that scrolled away. The ballot keeps one canvas, and that canvas stays on screen while categories change.

### Keep: inspect stays optional

Agree. Nothing’s model-viewer dialog is a product inspect. Voting cannot go through a modal. Search, names, and Save stay on the page.

### Keep: pinned object on both phone heights

Agree. Apple’s shop drops the sticky product on phone. This ballot cannot copy that drop. Review requires a pinned object on 390 × 844 and 390 × 667, with search and Save still on first paint.

### Reject: photography as the wow

Agree to reject. Teenage Engineering’s photos and video will not clear 95. The ballot still needs the gold transmitter.

### Reject: a 112–128px sticky transmitter on the short phone

Disagree with that height. Sasuke’s sticky-stage structure is right. A 112–128px band is too tall once the site header, compact bar, search, Save, and dock are counted on 390 × 667. The current navigator alone is 266px. Stacking a 128px object on that chrome would hide search again. Cap the short-phone object at 96px, and only after the top bar is compact.

## Failed review defects this rebuild must clear

The 83/100 review failed on layout, not on the gold material.

1. **390 × 844 first view hid search under the dock.** Current practice ballot: search y=794–844, dock y=776–844.
2. **390 × 667 Save sat under the dock.** Current practice ballot: Save y=610–658, dock y=599–667.
3. **Phone wow was a 91px header seal that scrolled away.** Current canvas is 91 × 91 at y=86–177. After a 400px scroll it sits at y=−314.
4. **Desktop search sat under sticky Save.** At 1280 × 840, search y=757–807, Save bar y=737–840.
5. **Award demo at 390 × 667 had Back/Next under the dock.** Back y=577–621, Next y=629–673, dock y=599–667. Phone demo controls are `position: static`.
6. **Phone winners Next needed a full scroll.** On the demo winners slide at 390 × 667, Next sits near y=6529.

Sakura must clear all six. Defects 5 and 6 are award-demo dock collisions. The owner asked Sasuke to examine the award demo, so those fixes belong in this pass.

## Loop 2 chosen wow direction

**A pinned gold transmitter stage that stays on screen while voting.**

Agree with Sasuke’s sticky-stage direction, with tighter phone heights. The object is still the single PCN transmitter from `ballot-seal.tsx`: gold foil, slow idle light, short select/save pulse, poster fallback, `pointer-events: none`. It is no longer a header ornament that scrolls away.

**Compact top bar.** On phone, replace the tall Practice/Your ballot intro with a 44–48px bar: back link, short title, and a one-line practice or deadline note. Collapse the 266px navigator to one 44–48px row with jump and Review. Group chips may sit in a single 44px scroller. The large seal leaves the header.

**Phone 390 × 844.** Sticky transmitter **104px** tall, full content width, pinned under the site header and compact bar. Search, chips, and names stay HTML below the object. Save stays a sticky HTML bar, at most 72px, fully above the 68px dock. First paint must show the compact bar, the 104px transmitter, search, and Save without scrolling.

**Phone 390 × 667.** Same compact bar. Sticky transmitter **96px** tall. Search and Save must both be visible without scrolling, and Save must sit fully above the dock. A 112–128px object is too tall for this height once search and Save stay on first paint.

**Desktop.** Keep a sticky side stage, about 15.5rem, as the current viewer already does. Compact the intro so search sits above the sticky Save bar on first paint at 1280 × 840. Search, names, and Save stay in the left column.

**While voting.** Category changes do not unmount the transmitter. Search can run with the object still visible because the canvas ignores pointers. A tap still selects immediately. The sculpture may pulse, then return to idle. Save may pulse after the HTML save succeeds.

**What stays ordinary HTML:** compact bar, progress, jump, groups, category title, search, roster, chips, moment field, review, previous/next/skip, Save, practice notice, and the dock. Voting never opens a modal and never depends on the canvas.

**Fallback:** missing WebGL, reduced motion, or a failed Three.js load shows the awards poster in the same pinned frame. Voting continues unchanged.

This is the one wow. One canvas. No 400px phone field, no below-the-fold sculpture, no inspect modal.

## Hard constraints

1. **62 categories.** The live ballot has 62 categories across Community & Personality, Comedy & Chaos, Gaming, D&D, and Notable Moments. The sculpture is one object for the whole ballot, not one scene per category.
2. **Person, duo, group, and moment.** Person: one member. Duo: two. Group: two to eight. Moment: written nominations. The 3D reaction cannot change those rules or hide the count.
3. **Search.** Members are found by display name or username. Search stays an HTML field. The canvas must not capture pointer or keyboard events meant for search. Search must be visible on first paint at 390 × 844 and 390 × 667.
4. **Save.** Save ballot stays a real HTML button, reachable above the dock on first paint. Practice save stays local to the visit. Live save stays the existing ballot write.
5. **Practice vs live.** Practice uses sample nominees and must keep saying that practice votes do not count. Live voting stays on `/awards/vote` for guild members while voting is open. Do not mix practice picks into live ballots.
6. **Bottom nav clearance.** Through tablet width the five-tab dock stays. Save, Next, Review, and the last roster row must clear the dock and safe area. The sculpture must not add height that hides those controls.
7. **Pinned phone object.** The transmitter stays visible on 390 × 844 and 390 × 667 while categories change. It stays 104px and 96px tall on those two heights.
8. **Reduced motion.** Honor `prefers-reduced-motion`. Freeze the sculpture or show the poster. Selection and save still work with no animation.
9. **No WebGL fallback.** Missing WebGL2, a lost context, or a failed Three.js load shows the poster. Names, search, and Save remain complete.
10. **Do not write live votes during design review.** Use the practice ballot, or look at the live form without pressing Save. This review opened the practice ballot and the award demo and left without saving.
11. **Do not reveal sealed results.** Results and wrap-up stay sealed until admins publish them. The ballot sculpture must not show winners, tallies, or sealed copy. The award demo may show sample winners only.

## Notes for Sakura

- Rebuild from the current source ballot: `BallotStage`, one `BallotSeal`, search, roster, review, practice vs live.
- Move the phone seal out of the scrolling header and into the pinned transmitter stage described above.
- Compact the phone top bar and navigator so search and Save fit on 390 × 844 and 390 × 667 first paint.
- Keep the desktop sticky side stage, and lift search above the sticky Save bar.
- Keep `pointer-events: none`, poster fallback, reduced-motion pause, and a single canvas.
- Fix the award demo dock collisions: at 390 × 667, Back and Next must clear the dock; on the phone winners slide, Next must be reachable without a full-page scroll. Pin those demo controls above the dock.
- Check desktop, 390 × 844, 390 × 667, reduced motion, and missing WebGL on the practice ballot before any live save. Also check `/awards/demo` at 390 × 667 through the winners slide.
- Leave voting data, the voting window, categories, and sealed results unchanged.
