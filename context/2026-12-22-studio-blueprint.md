# Studio blueprint and Kakashi scores — 2026-12-22

Sakura read Naruto’s site notes and Sasuke’s technique list before drawing. Kakashi scores the blueprint before any Studio UI is built.

## Loop 1 — walkable studio

**Idea:** copy Caffè Design and Bruno Simon. The author walks a 3D room, finds desks, and clicks objects with no labels. Forms live on laptop screens in the scene.

**Kakashi scores**

| Category | Score | Note |
| --- | --- | --- |
| Wow factor | 97 | Entering a room is a real wow. |
| Innovation | 96 | New for PCN, already done on portfolio sites. |
| Coolness | 96 | Dark and technical. |
| Simplicity | 78 | Walking is a second job on top of writing. |
| Efficacy | 90 | Functions can exist, but they are hard to reach. |
| Usability | 72 | Phones, keyboard, and reduced motion all suffer. Mystery objects fail the owner’s “not overwhelming” ask. |
| **Total** | **88** | Below 95. Do not build. |

**Why it failed:** a drive-or-walk studio is a portfolio trick. Authors need to start a series, upload art, and delete work without learning a game. Loop 2 must not repeat walk controls, hidden objects, or forms trapped inside WebGL.

## Loop 2 — dark floor, four stations

**Idea:** take Landberg’s black room, Lusion’s canvas-plus-DOM, Caffè’s clickable stations, and Mirage’s one-thing-at-a-time gallery. Drop the walking.

### Floor

The author enters a dark studio. One Three.js room sits behind the page: floor, back wall, four lit stations, dust in the lamps. The site header stays. One line of copy: “Choose a station.”

Four stations, always named:

1. **Series desk** — start a new series
2. **One-shot table** — start a standalone piece
3. **Light table** — upload art, then see and delete art already uploaded
4. **Workbench** — open or delete stories, see and delete drafts

HTML station buttons stay visible even if WebGL fails. The 3D objects are the same four targets, not a second navigation.

### One job at a time

Clicking a station eases the camera toward it and opens a quiet panel. The room stays behind the panel, dimmed. The panel holds only that station’s current functions. “Back to the floor” returns. Escape does the same.

Nothing from the old stacked page is removed. It is sorted.

### Fallbacks

- Reduced motion: still room, no camera ride
- No WebGL: dark floor and the four labeled stations
- Phone: four large station tiles over the room; the panel fills the width
- Keyboard: Tab through stations, Enter to open, Escape to leave

### Techniques used

From Sasuke’s list: single canvas, HTML overlay, raycast or matching hit targets, camera ease, MeshStandard lamps, light bloom, dust, quality drop on small screens, reduced-motion still.

Left out: walk/drive, physics, volumetrics, DOM-in-WebGL forms.

**Kakashi scores**

| Category | Score | Note |
| --- | --- | --- |
| Wow factor | 96 | First view is a studio room, not a form pile. |
| Innovation | 95 | Spatial CMS for this product, without copying a portfolio game. |
| Coolness | 96 | Dark room, lamps, gold/blue PCN light. |
| Simplicity | 97 | Four doors. One task open. |
| Efficacy | 98 | Series, one-shot, art, drafts, delete, upload, spellcheck all remain. |
| Usability | 96 | Labels, HTML controls, phone tiles, keyboard, reduced motion. |
| **Total** | **96** | Pass. Build this. |

Loop 2 does not repeat loop 1. No walking, no unlabeled objects, no forms inside the 3D scene.

## Build map

- `src/app/studio/page.tsx` — fetch the same data, hand it to the floor
- `src/components/studio-workspace.tsx` — stations and panels
- `src/components/studio-floor.tsx` — canvas host
- `src/components/studio-floor-scene.ts` — room
- Keep `ArtUploader`, `ConfirmDelete`, `createWork`, `deleteWork`, `deleteArtwork`, `deleteDraft`
