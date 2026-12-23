# PCN Hub design discussion

Kairi, Sora and Riku reviewed the same four references and the local routes before implementation. Use this as the brief for visual changes. Kairi handles any questions for the site owner.

**Owner update** — The owner supplied the official [Party Chat Network logo](public/images/party-chat-network.png) after the discussion. This replaces the proposed paper emblem. Use the supplied artwork in the header and browser tab. Keep the fanned book as an illustration for the archive. The signal rings in the logo can inform the cover graphics.

## What to borrow

| Reference | What stood out | How it applies here |
| --- | --- | --- |
| [Lusion](https://lusion.co/) and [the studio’s account of its interactions](https://www.commarts.com/project/36283/lusion) | A dimensional subject responds to visitors while project links stay simple. | Give the cover image depth and a short entrance. Keep links visible from the start and let people scroll normally. |
| [Obys](https://obys.agency/) and [its design approach](https://obys.agency/about) | Titles, sequential numbers and credits make an extensive collection easy to scan. | Use large type, hairline rules, ranked story numbers and visible bylines. Show lock status alongside the title. |
| [Audemars Piguet](https://www.audemarspiguet.com/us/en/home) | Generous space around one object, a short introduction and an obvious next step. It also offers a skip link. | Use directional light and tactile materials, then keep long reading pages quiet and distraction-free. |
| [Studio Freight](https://studiofreight.com/) and [its identity case study](https://studiofreight.com/work/studio-freight) | The compact crest combines symbols with meaning for the team. Individual objects stand for people. | Use the official logo and give each section a related object. The book represents stories, the paint represents art and the trophy represents recognition. |

## Discussion and decisions

- **Kairi** proposed treating Party Chat Network as a community anthology. Retain PCN Hub as the name. Pair an ink background and warm ivory type with a single italic accent and champagne details. Give stories and art permanent front-door links. Surface the real voting state and make guest access clear.
- **Sora** suggested an open book with a chat-bubble silhouette. The group preferred Kairi’s fanned pages because the outline can also read as a voice waveform at icon size. A subtle response to a pointer and a short reveal are enough. Skip a loading screen, scroll takeover and dependencies for a 3D scene.
- **Riku** argued for a separate phone composition so the image never obscures the links. Keep the five-tab dock through tablet size, include safe areas and put Admin alongside Studio on the account page for eligible profiles. Awards and ballot controls must clear that dock. Keep the focused control’s normal Space key behavior.
- **All three** agreed to let the artwork carry the empty home page. Show the real awards season and an invitation to contribute while the archive is empty. Restore featured work, popular stories and the gallery as publications arrive. Never imply that the two limited queries give a complete archive count. Keep publication links, artist credits and actions visible without hover.

## Implementation checks

1. Retain server-side session checks, routes, form actions, authorization, signed media and visibility rules. Keep the same published content selection, rankings and seasonal conditions.
2. Check sign-in and guest browsing, ratings, comments, password prompts, favorites, follows, notifications, authorship and admin entry points. Keep writing, autosave and media controls usable at small widths.
3. Check voting, saving, countdowns, results, wrap-up, demo controls and keyboard navigation. Leave live votes and other user records untouched during testing.
4. Check narrow phones from 320px, tablet, desktop and short landscape. Allow text to wrap and inputs to shrink. Use visible focus, comfortable touch areas and a still view with reduced motion.

## What shipped in the workspace

- The [shared header](src/components/app-shell.tsx) and footer use the original logo PNG. The [browser icon](src/app/favicon.ico) contains three scaled versions. The signal rings appear again behind the [cover illustration](src/components/archive-cover.tsx).
- The [global styles](src/app/globals.css) pair Instrument Serif with DM Sans. Long chapters use Georgia. The palette uses charcoal, warm ivory and champagne. The cover changes with a button or a swipe. Pointer movement adds a small shift on desktop and reduced motion disables it.
- The [homepage](src/app/page.tsx) preserves the original ranking and selection rules. Its public item total comes from exact counts, independent of the twelve-item preview limit. In the empty state the cover leads to the collections, awards and member access. None of the illustrations are presented as community submissions.
- At phone and tablet widths, the account page gives authors and admins access to their tools. On short displays or with enlarged text, the [award controls](src/components/awards.module.css) stay in the document flow so they cannot cover the entire show.

## Verification

The production build, TypeScript and ESLint passed. Chrome tested all three cover slides at twelve widths from 320 to 1920 CSS pixels. Guest checks covered swipes, reduced motion, links, the countdown, guest restrictions, and the award show through the wrap-up, including keyboard and auto-play controls.

A separate local copy used sample data and inert server actions for eighteen pages at five widths. It covered populated and locked publications, long names, author and admin controls, draft feedback, four nomination types and ballot progress. Eight layouts were also checked with text enlarged to 200%. These tests did not complete Discord OAuth or write to the live service. Physical devices and Safari remain unverified.

## Illustration prompts

The built-in image generation tool produced the following original illustrations. The app serves local WebP versions. The owner’s logo was supplied separately and was never passed to the generator.

### [Illustrated book](public/images/book.webp)

Create an original, exceptional luxury editorial 3D still life, landscape 3:2. Art asset only, edge to edge, no typography, no UI. A beautifully crafted single OPEN BOOK floating in midair in a black studio, seen at a dynamic three-quarter angle, swept diagonally upward toward the right. Its spine points towards the viewer. Many dozens of tactile warm ivory deckle-edged pages lifting and fanning upwards and outwards into a spectacular flowing waveform, a gravity-defying twist of elegantly curling real paper. Some pages in mid turn partly translucent, separated, splaying in small and large waves. The cover is slim charcoal linen with gold edge tooling. The illustrated pages have finely detailed Japanese ink wash mountain landscapes, dark charcoal engraved pine forests, tiny cranes, a single small vermilion sun, washes of muted blue-gray, delicate glints of copper foil. The images sweep across several pages. One thin flowing burnt orange silk ribbon bookmark trails out from the spine towards the lower right. A few tiny flecks of gold dust float in the light. Dramatic warm raking side light from high left revealing rich fibers, shadows between pages, glints of metallic gold on paper edges. Luminous high contrast but restrained. Matte near-black seamless environment fading to black on all four edges. No table, no horizon, no pedestal or environment. Wide composition: book centered, fully visible, close and heroically large at about 85% of frame width, with black breathing room around it. Premium medium format photographic realism, layered with the vivid imagination and technical detail of an award-winning art studio, crisp paper ridges. No people, no hands, NO words, letters or symbols, no glow effects, no border or watermark.

### [Paint](public/images/gallery.webp)

Luxury 3D art studio still life, landscape 3:2, a single sculptural sweeping brushstroke made of thick swirling impasto oil paint suspended in a matte black studio. Flowing in a dynamic loose rising S curve from lower left to upper right. The paint resembles a sculptor's ribbon with magnificent tactile peaks and parallel fine brush bristle marks. An exquisite intertwined mix of vivid vermilion orange, off-white ivory and Prussian blue with very thin veins of radiant metallic gold leaf. A few tiny beads of paint and small gold flecks flying off. The entire flowing sculpture fits comfortably in the middle 78% of the frame, surrounded by pure black on all sides. Hyperrealistic photographic detail, dramatic side-lit highlights and velvet deep shadows. Material physically real and dimensional, razor crisp brush texture, ultra premium visual direction, considered minimal composition. No surface, no floor or horizon, no actual paintbrush, no canvas, no people, absolutely no letters, words or logo or watermark.

### [Trophy](public/images/awards.webp)

Create a photoreal premium studio still life of a beautiful single sculptural 24k gold trophy on a pure matte black background, landscape 3:2. An original highly recognizable two-handled gold winner's cup with handles made of small delicately sculpted golden laurel branches curving up either side and fine vertical fluting along the body, a short black stone base. Object is floating and tilted dynamically by about 18 degrees. Luxurious close-up watch photography style with beautiful deep shadows and realistic specular highlights across the brushed and polished surface. Dramatic raking rim lights from the upper left in a black space with a few small floating gold dust particles near the cup. Center the object in the frame at 74% of frame height with enough empty space around all sides to show the entire silhouette including the handles and base. Deep matte black at all four edges. Rich gold, dark bronze, amber, black. Premium dramatic, sophisticated and restrained composition. No ground or horizon, no other objects or ribbons, no signage, no insignia, absolutely no text, no engraving of words or letters, no logo, no people, no watermark.

## Second review · interactive edition

This supersedes the earlier decision to skip WebGL. Read [Kairi’s research](KAIRI-RESEARCH.md) and [Riku’s running review](RIKU-CRITIQUE.md) before revising a page. Sora takes the transmitter from the supplied mark into a changing object on the cover. The ceremony turns its radiating forms into gold foil around a cut stone. Keep ordinary links and a still composition available without a GPU. Kairi’s issue lets guests try the archive, and the same editor used by authors gives them a private local writing trial. Keep samples separate from member records and live ballots.

### Revision log and handoff

- **Homepage.** Riku flagged cropped shapes and blown highlights. Sora reframed the three sculptures, tuned their reflective surfaces and added an interruptible drag, recoil and travelling pulse. The three WebP stills preserve the selected destination with WebGL disabled.
- **Stories and Art.** Kairi corrected the moon crop, tightened the phone introductions and checked fine line spacing in the prints. The After hours edition links two stories and three inspectable works through /demo. Samples have no production submission or voting records.
- **Awards.** Riku reproduced a winner obscured by sticky controls and later a flare behind the description. The mobile ceremony now layers the ribbons behind a shaded text area, lets the controls scroll and measures the visible space on reveal and rotation. A cast transmitter emerges as the bands open. The official reporting and voting gates remain in place.
- **Writing.** Riku requested a stable mobile toolbar and reading proof. The fifteen controls now form three rows of five on phones. Each title generates a wave print shared between the proof and chapter. The editor indicates unsaved changes and disables publishing until the save completes. The practice draft remains local and the text export is plain text. Previewing art uses a local object URL.
- **Verification.** Chrome checks included touch emulation, keyboard, reduced motion, missing WebGL, narrow landscape and 200% type. The editor trial survived a reload. A separate database fixture exercised member pages, formatting, save, publishing and artwork submission. The fixture initially retained React references across requests. After normalizing editor JSON and simulating the database serialization boundary the fixture passed. No live member writes or hardware tests were performed. See [Riku’s independent notes](RIKU-CRITIQUE.md) for scoring and remaining issues.

### Mobile ballot review

Kairi and Sora agreed on a compact gold ceremony header above a single active category. Show the count and the selected members where the voter needs them, offer search by name or username and let people move directly to review. Riku requested a test with two identical display names. The live form now loads each saved nominee’s Discord ID and the tally uses those IDs to distinguish teams. The Awards overview links a practice ballot with fictional nominees. See Riku’s review for the rendered result and evidence.
