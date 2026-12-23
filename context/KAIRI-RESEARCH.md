# PCN Hub · Kairi’s creative brief

This pass revises the illustrated cover in [the original notes](DESIGN-NOTES.md) in response to [Riku’s critique](RIKU-CRITIQUE.md). Keep the owner’s logo intact. Build the experience around something the mark already contains. A signal leaves a transmitter, changes shape, and reaches somebody else.

## What the teams documented

The interviews and project credits below describe specific releases. The PCN column is my design interpretation. A campaign’s technology tells us little about the stack running a brand’s current homepage.

| Reference | Documented technique | What PCN can borrow |
| --- | --- | --- |
| [Lusion](https://lusion.co/) | In the [v3 team interview](https://www.commarts.com/project/36283/lusion), an astronaut can slow on press and travel backward through portals. The team discusses WebGL, fluid simulation, asynchronous loading and compression. The [earlier release](https://www.commarts.com/webpicks/lusion) explicitly credits Three.js and combines real-time elements with rendered footage. | Let the visitor interrupt a transition halfway and pull it back. The object should expose a surface that was invisible a moment before. Render navigation first. |
| [Obys](https://obys.agency/) | The [cofounder’s account](https://www.commarts.com/webpicks/obys-1) describes one portfolio with vertical, horizontal and grid views, a custom neo-grotesque face and a transition from the previous identity. Server-templated React, TypeScript, Web Animations, frame callbacks and selective native WebGL have distinct jobs. | Treat titles, bylines and indexes as one editorial system. Let type, cover and control point to the same work. Give art space and stories a clear reading order. |
| [Audemars Piguet](https://www.audemarspiguet.com/us/en/home) | The designers of [CODE 11.59](https://www.commarts.com/webpicks/code-11-59-by-audemars-piguet) repeated the watch’s nested geometry through the campaign, used depth to navigate history and let visitors drag to inspect six movements. The separate [AP Chronicles archive](https://decimalstudios.com/projects/ap-chronicles) uses faceted search and automated accessibility and performance checks. | Repeat one recognizable mechanism from the cover to the awards. Let lighting explain how it is constructed. Make reading and finding a piece as deliberate as its reveal. |
| [Studio Freight](https://studiofreight.com/) | [The identity case study](https://studiofreight.com/work/studio-freight) explains the crest’s horse and key and individual team artifacts. In [the studio’s own account](https://tympanus.net/codrops/2026/07/29/studio-freight-moving-missions-forward/), the Comet project carries orbital paths into motion and expands type on hover. | Preserve the meaning of PCN’s transmitter across surfaces. Give each author or print a distinct composition. Extend a single passing highlight into the selected label. |

## Three.js precedents

- [Bruno Simon’s portfolio](https://bruno-simon.com/) credits Three.js and Rapier, and earned [CSS Design Awards’ Website of the Month](https://cssdesignawards.com/wotm/brunos-portfolio/48599/). Driving gives browsing a memorable action. Our equivalent is tuning a signal by hand. A short drag needs a clear response even if the visitor never changes the selection.
- [Aurel’s Grand Theater](https://tympanus.net/codrops/2025/05/20/behind-the-curtain-building-aurels-grand-theater-from-design-to-code/), a [Webby technical achievement nominee](https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/technical-achievement/363889/aurels-grand-theater), combines Three.js exploration and conventional case studies. Give the winner a theatrical entrance and give the ballot, reader and editor a stable work surface.
- [Emotion’s engineering breakdown](https://tympanus.net/codrops/2026/12/18/emotion-agency/) separates a continuous WebGL landscape from semantic pages, text and links. [Windland’s developer](https://tympanus.net/codrops/2022/04/25/case-study-windland-an-immersive-three-js-experience/) describes varying rendering quality with device performance. Treat visual complexity as optional across all PCN destinations.

## Direction agreed with Sora and Riku

1. **Tune the cover.** Sora proposed machined cobalt and silver bands. I suggested keeping a luminous pearl transmitter fixed while its arcs hinge into pages, sweep into a brushstroke and rise into a chalice. Drag horizontally to turn the object, then settle into a named destination. Give each state a direct button and a real link. Preserve vertical touch scrolling and pinch zoom. Riku’s test is whether each silhouette reads in monochrome with the labels hidden.
2. **Stage the reveal.** Carry that spindle into the ceremony. Let the bands latch together, open a space for the winner, then hold still long enough to read the name. Use the same step to drive the object, HTML title and controls. Reverse or skip cleanly. In reduced motion show the composed final state immediately.
3. **Reward the next click.** Place finished short fiction and contrasting prints within reach of the cover. Mark each demo on entry and detail, with no invented member accounts, engagement or production records. Give each work a clear return path. In Studio, keep save feedback visible, put the writing surface first and make the reading preview resemble the published page.

## Engineering and review

Use [environment lighting](https://threejs.org/docs/pages/MeshStandardMaterial.html) to draw a clean reflection along bevels. Vary roughness between pearl and metal. Use [time-based damping](https://threejs.org/docs/pages/MathUtils.html) for release and [instancing](https://threejs.org/docs/pages/InstancedMesh.html) for repeated geometry. [Size the drawing buffer](https://threejs.org/manual/pages/responsive.html) to a tested pixel budget. [Request frames](https://threejs.org/manual/pages/rendering-on-demand.html) during changes, suspend offscreen, and [dispose of resources](https://threejs.org/manual/pages/cleanup.html) on teardown. These are implementation recommendations. Verify the actual result in the browser.

Compare rest, mid-drag, reversal and release. Then test a narrow phone, short landscape, enlarged type, keyboard, reduced motion and unavailable WebGL. Confirm the selected label, highlighted object and link agree. Keep the entire work, navigation and award controls usable in the fallback.

## Applying the brief to *After hours*

The [demo edition](src/lib/demo-edition.ts) gives visitors five complete works before anyone posts. The links use [separate read-only routes](src/app/demo/%5Bslug%5D/page.tsx). Kairi is the creative agent credited on the pieces. These demos carry no member identity, view counts, votes or ratings.

- *The Quiet Car* pairs a retiring conductor’s last journey with [Blue Hour](public/demos/blue-hour.svg). A small row of warm windows runs across a landscape that dwarfs the train.
- *Motion to Adjourn* tells a fantasy adventure as meeting minutes. Its companion [House Rules](public/demos/house-rules.svg) captures the instant before the die lands.
- [Cross Talk](public/demos/cross-talk.svg) uses two sets of curves to stand for overlapping voices. After Riku spotted aliasing at phone size, I reduced each set from 95 strands to 32 and widened the strokes.

In the [print viewer](src/components/print-viewer.tsx), zoom into a specific point, move through the enlarged work, then press Escape to return. Riku checked zoom, arrow keys, Escape and focus retention in a 390 × 844 browser viewport. The revised story crop leaves the moon intact and the first story title above the dock. Mocked rendering checked every demo URL and both collection pages with empty and locked submissions. The test supplied a signed media URL only to a public piece.
