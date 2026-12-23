# Riku’s independent design review

**Approved · A, 96/100.** The interactive homepage and the reviewed guest experience both clear the owner’s 95-point minimum. The earlier 72 and 80 below record the initial versions. See the [final scorecard](#final-scorecard) for the remaining deductions and limits. Read this alongside [the team discussion](DESIGN-NOTES.md) before each revision.

## What the original homepage gets right

I compared `PCN-Hub-desktop.png` at 1440 × 996 and `PCN-Hub-mobile.png` at 390 × 844 with the previous cover implementation. The screenshots establish composition. The source and the recorded test results in the team notes establish the earlier behavior.

Within two seconds I see a beautifully lit book and the name of the community. I can immediately get to stories and art, even on a phone. There is room to read the headline, see the ribbon against the black background and find the account link. Keep the clarity, visible destinations, official logo and material detail through the rebuild.

## Where the team needs to improve

| Owner | Finding | Change and proof |
| --- | --- | --- |
| Sora | The old cover moved one image by up to 11 pixels horizontally and 8 vertically. The same points remained hidden throughout the movement. This made the interaction feel like sliding a print. | Pull a foreground band across another. Expose a new edge, let the reflection travel and let the object settle. Compare a frame at rest, a frame during a drag and a frame after release. |
| Sora and Kairi | The landscape book could advertise any anthology. Its connection to PCN depends on three faint circles. A revolving chrome ring could be equally anonymous. | Carry the transmitter and arcs from the supplied logo into the sculpture. Test three stills without captions or color. A reader should be able to distinguish the turns of a page, a sweep of paint and the upright award shape. |
| Kairi | An empty archive needs something worth reading. Repeating the same illustration style across all sample works would imply a single creator and flatten the collection. | Give the pieces different voices, compositions and surfaces. Identify samples at entry and detail. No invented member activity or ratings. A genuine locked work must stay locked. |
| Layout team | The desktop pairs the number 01 with a hairline and two arrows far from the linked destinations. The visitor has to advance to find out what 02 means. The Awards slide and the trophy strip can repeat the same invitation. | Label the destinations near the control and make the selected one clear at rest. Give the season area a distinct job, such as showing current ballot availability. Keep keyboard focus in place when switching. |
| Layout team and Riku | At 390 × 844 the only preview of the next section is about five pixels of a rounded border immediately above the dock. The small controls occupy a full line between that sliver and the illustration. | Resolve the end of the composition at the reference height. Show useful information from the next section or leave a clean margin above the dock. Check natural scroll at intermediate heights and allow text to grow. Never clip the page to manufacture a perfect fold. |

## Benchmarks that determine the review

- [Lusion](https://lusion.co/) pairs its work index with a [real-time WebGL experience](https://www.commarts.com/project/36283/lusion). Here the visitor should be able to interrupt and reverse the motion while the links stay usable.
- [Obys](https://obys.agency/) gives projects clear titles, sequence and credits. Its [design approach](https://obys.agency/about) connects grid, typography and motion. Each PCN selection needs an intelligible label and an intentional place on the grid.
- [Audemars Piguet](https://www.audemarspiguet.com/us/en/home) presents objects through craft and detail. Pause on a PCN transition. Edges should separate cleanly, the light should have a source, and a bright highlight should still contain information.
- [Studio Freight’s identity case study](https://studiofreight.com/work/studio-freight) traces its symbols to things that matter to the team. The PCN motif should still make sense if the fashionable finish is stripped away.
- [Three.js Conf Paris](https://tympanus.net/codrops/2026/02/28/when-community-becomes-ui-building-the-website-for-the-first-three-js-conference/) gives community members distinct appearances and adjusts rendering to devices. Keep a single recognizable signal structure with different character in each collection. Cut rendering cost before sacrificing responsiveness.
- [KAI Design Dept.](https://tympanus.net/codrops/2025/11/20/behind-the-kai-design-dept-experience-webgl-line-blur-video-scrubbing-and-3d-animation/) synchronizes the visitor’s gesture with moving forms. PCN’s sculpture, section label and link must arrive at the same destination after a fast change of direction.
- [Bruno Simon](https://bruno-simon.com/) makes the interaction itself memorable and offers different control schemes. [Stefan Vitasović](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/) describes retaining the interaction on phones while simplifying the renderer. Keep all PCN destinations accessible by touch, keyboard and the fallback view.

## Scorecard

The weights below are my review criteria. An A requires at least 90 points and no blocking defect. B starts at 80, C at 70 and D at 60. A lower result is an F. The owner requires at least **95/100** and no blocking defect for approval. I score the page people can use. A design proposal earns no credit until demonstrated.

| Criterion | Weight | Baseline | Reason for deduction |
| --- | ---: | ---: | --- |
| Distinct PCN identity | 20 | 12 | Recognizable masthead, limited connection between the object and the community |
| Composition and typography | 20 | 16 | Strong reading order, disconnected slide controls and competition from the repeated trophy |
| Materials and light | 15 | 13 | Convincing texture and silhouette, faint background rings detach from the subject |
| Meaningful interaction | 20 | 8 | Working carousel and touch input, little spatial response or indication of where a gesture leads |
| Mobile and accessibility | 15 | 14 | Direct links and readable mobile type, awkward transition to the dock |
| Reliability and feature preservation | 10 | 9 | Good recorded route coverage, limited physical-device evidence |
| **Total** | **100** | **72** | **C** |

## Review sequence

1. **Home.** Inspect desktop and phone at rest, partway through a drag, after reversing direction, and at all destinations. Check the fallback with WebGL unavailable, reduced motion, focus, vertical scrolling over the scene and a return from another route. Confirm the render loop sleeps when hidden. The new image must hold up against the original even when paused.
2. **Stories and art.** Open a complete sample from each collection, then go back. Inspect a genuine publication, a long byline, an empty state and a password prompt where available. Check crop, paragraph measure, image sizing, credit, comments and rating controls. Separate sample data from member content throughout.
3. **Awards, account and tools.** Inspect guest access and the demo through the wrap-up. Include keyboard access and a short landscape viewport. Check eligible account links, Studio, saved drafts and administrative forms using safe test data. Riku’s earlier controls receive the same scrutiny as the rest.
4. **Regression pass.** Compare narrow phone, tall phone, tablet and desktop. Include text enlargement and a rendering failure. Distinguish observed behavior, source review and unverified environments in the final grade.

I will withhold approval if the primary interaction amounts to moving a flat image, if the controls and destination disagree, if a gesture takes over ordinary scrolling, if a core action is inaccessible, or if demo content can be mistaken for a real submission or write to live records. A screenshot alone cannot establish input behavior or performance.

## How to avoid repeating mistakes

For each checkpoint record the view, the fault, its owner, the correction and the evidence after the fix. Recheck that same view before closing the issue. If a finding returns, reopen it and identify which earlier assumption failed. Do not solve a weak silhouette with extra glow, an unclear control with a tutorial, or an overflowing layout by hiding the content. Keep the original screenshots for comparison.

## Checkpoint 1 · Awards

**B, 80/100. Approval withheld.** Identity 16/20, composition 17/20, materials 11/15, interaction 17/20, mobile 10/15, reliability 9/10. The countdown, two voting actions and foil sculpture make a coherent desktop composition. On the phone, the opening demo frame fits. The reveal is where the layout fails.

| Severity | Observed behavior | Owner and correction |
| --- | --- | --- |
| Blocking | At 390 × 844 the sticky controls begin at y=624. After revealing Best Boy, the vote count ends at y=665 and sits behind the controls. Best Ad Lib loses part of the winning line. At 320 × 640 the controls begin at y=420 and hide the category title and winner until the visitor scrolls. This makes hands-free playback hard to follow. | Riku and the awards layout team. The earlier sticky-control design assumed a smaller stage. On category slides, give the words priority, scale down the sculpture and keep a single Reveal action. Bring an obscured result into view when revealed. Check the first, longest and final answers at both sizes during manual and automatic playback. |
| High | In the 1280 × 840 winner frame, near-white stripes consume most of the gold ribbons while the center reads like matte orange plastic. At 390px the highlights merge further. | Awards scene designer. Reduce peak brightness on reveal, separate metal from the faceted core with controlled reflections, and judge the brightest frame alongside the opening frame. |
| Medium | The thin strip seen above the old home dock recurs on the awards landing page. At 390 × 844 only the upper edge of the demo button shows. | Layout team. Reclaim about 70px from the sculpture and surrounding margins. Ensure the whole action is readable at this size. |

**Verified in local Chrome.** Guest sign-in redirect, sealed results and wrap-up, Next, Reveal, Back via focused Space, arrow navigation, Auto-play, Pause, Skip to winners and the final summary all worked. The reduced-motion preference stopped the sculpture until explicitly started. No horizontal overflow was measured at the inspected sizes. The 844 × 390 landscape layout put controls in normal flow. A zero-width overflow result missed the vertical occlusion described above, so measure the bottom of the result against the top of the controls after each change.

Primary evidence in the temporary review folder `/private/tmp/pcn-design-qa/` includes `awards-1200.png`, `awards-demo-390.png`, `riku-awards.png`, `riku-winner.png`, `riku-finalwinner.png`, `riku-finalwinner320.png` and `riku-finalwinner1280.png`. No votes were submitted.

## Checkpoint 2 · First interactive home captures

**Revise the framing and light before approval.** In `home-1400.png`, `home-14001.png`, `home-14002.png` and `home-390.png`, the three forms have distinct silhouettes. The blue transmitter belongs to PCN. The purple loop and upright gold arcs make selection visible in the object itself. Named controls resolve the previous anonymous pagination. The phone composition now ends on an intentional rule above the navigation.

- **Sora, fit each pose.** At 1400px the blue pyramid loses its bottom at the horizontal rule. The purple loop runs through the top edge, and both ends of the gold sculpture leave the frame. At 390px the blue base clips immediately above the description. Allow approximately 5–8% clearance where the silhouette approaches a hard edge. Check the most extreme pointer and drag positions along with each resting pose.
- **Sora, restore material detail.** White stripes erase the curve of the sphere and the bright rims break into dotted stair steps. Bring highlights down, soften the smallest reflections and compare a full-resolution screenshot at device pixel ratio 1 with the higher-resolution phone rendering. The previous illustration’s paper edges are the minimum level of care.
- **Layout team, ease the headline spacing.** The upper strokes in “Party” touch. Keep the contrast between sans and italic while separating the letters, especially on phones. The small instruction should remain readable.
- **Layout team, keep a tap alternative.** At 390px the row of three collection names sits just above a dock with three of the same labels. Each row does something different. Use a compact cover selector with explicit previous and next controls if removing the named row. Retain the full navigation dock.

Source review confirms distinct geometry, a reduced-motion branch and a poster fallback. The working gesture, rest states, keyboard, fallback and offscreen behavior still need checking after the changes. This is a visual checkpoint. A final score awaits that evidence.

## Checkpoint 3 · Home approved

**Sora · A, 96/100.** All three poses now fit. At 1300 × 860 I pulled the transmitter toward Art, held it, released it and compared frames during and after the release. The front bands crossed the core, the center sent a ripple through the bands and the sculpture settled into a loop. Fast reversals and keyboard navigation kept the heading, selected state, focus and destination in agreement. The remaining bright ridges show slight stair steps at a pixel ratio of one.

Touch swipes changed the selection. A vertical gesture over the object scrolled the page 189px and kept Art selected. With WebGL disabled the artwork still changed with the link. I also checked reduced motion. Source review showed the renderer pauses while hidden. Keep a still, a held drag and a settled frame for each new pose. Judge them at ordinary pixel density first.

At 320 × 640 the selector ends at y=566 and the dock starts at y=572. The small previous and next controls avoid repeating the navigation labels. Sora’s 200% text capture shows the gesture hint wrapping onto its own line. On 844 × 390 the primary links remain above the dock and the selector follows in the scroll. Retest with enlarged type whenever the hint or heading changes.

## Checkpoint 4 · Archive approved

**Kairi.** The first version spent too much space introducing the collection, clipped the moon on the story card and crowded the print credits. The revised 390px openings show the moon and first title on both routes. The thinner group of curves in *Cross Talk* now separates at normal scale. Keep the focal point and first title in the crop tests when replacing art.

Two complete stories and three prints give the sample issue its own character. The railway story and the comic meeting minutes have distinct voices. I followed *The Quiet Car* to *Blue Hour* and back to the art collection. On a 390px phone the print enlarged from 350 × 263 to 840 × 630. Tap placement, arrow-key panning and Escape worked, with focus retained on the zoom control. The samples use their own routes and labels. Source review confirmed that the home page places published work ahead of them.

## Checkpoint 5 · Awards and Studio approved

**Awards layout team and Riku.** The 390 × 844 landing page now shows both actions above the dock. The show keeps controls in normal flow on phones and aligns the result after a reveal or rotation. The earlier white flare crossed the description. The darker backdrop and lighter copy keep it legible in both the live scene and the fallback. Recheck against the brightest foil as well as the still image.

| Demo view | Measured winner region | Dock begins |
| --- | ---: | ---: |
| 390 × 844, first reveal | y=394–486 | y=776 |
| 320 × 640, final reveal | y=349–512 | y=572 |
| 844 × 390, final reveal | y=136–255 | y=322 |
| 390 × 844, final reveal after rotation | y=376–504 | y=776 |

**Studio layout team.** The earlier blue strokes competed with the introduction and the editor commands wrapped unevenly. At 390px the header decoration now stays to the right, the actions share a row and the toolbar forms three rows of five. In a fresh browser session I tested bold, local save and reload, preview and text download. Changing *The Last Transmission* to *The Signal in the Fog* changed the preview wave. Its points matched on reload. Recheck both title changes and identical-title reloads if the generator changes.

## Final scorecard

| Criterion | Home | Reviewed experience | Basis |
| --- | ---: | ---: | --- |
| Distinct PCN identity | 20/20 | 20/20 | The official signal mark connects three clear silhouettes, gold foil, and a title-specific wave. The sample issue has its own writing and illustrations. |
| Composition and typography | 19/20 | 19/20 | Clear destinations and strong reading order. A few small supporting labels, especially the gesture hint, take effort on the narrowest phones. |
| Materials and light | 14/15 | 14/15 | Distinct metal, pearl and print surfaces. Tight reflective ridges and closely spaced lines still show some jagged edges at 1×. |
| Meaningful interaction | 20/20 | 20/20 | Reversible gestures, direct links, keyboard controls, print inspection and the Studio preview all have visible consequences. |
| Mobile and accessibility | 14/15 | 14/15 | The dock clears key actions. In short landscape some secondary controls require scrolling away from the scene. |
| Reliability and feature preservation | 9/10 | 9/10 | Guest routes, local drafts and fallback behavior passed. Coverage on physical devices and authenticated flows remains incomplete. |
| **Total** | **96/100** | **96/100** | **A · approved. No open blocking finding in the reviewed experience.** |

I tested guest pages in local headless Chrome with software WebGL and emulated touch. The team separately verified author save, formatting, mock publication and an art upload with isolated member fixtures. These checks do not establish physical-device performance, Safari support, completed Discord sign-in or authenticated writes to the live service. No live votes or member content were submitted. The scores are design judgments.
