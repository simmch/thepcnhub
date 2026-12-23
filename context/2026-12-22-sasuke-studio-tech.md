# Sasuke — high-tech web techniques and spellcheck — 2026-12-22

## Nearly impossible / very hard techniques

These are the sophisticated things a site can do with Three.js or nearby web graphics. The list is the capability map. The Studio build should use a small, reliable subset.

1. **Single full-screen canvas behind DOM** — Lusion’s model. Layout stays HTML. The canvas draws the world.
2. **GPU picking** — render object IDs to a target, or raycast from the pointer, so a 3D desk can be clicked.
3. **Camera choreography** — ease the camera to a workstation instead of cutting.
4. **Shader image planes** — bend or light a cover the way Landberg bends panels.
5. **Custom GLSL materials** — already used on the PCN signal, ballot, and award sculpture.
6. **UnrealBloom / selective bloom** — lamps and gold edges glow without washing the UI.
7. **Depth-of-field** — focus the active station, soften the rest of the room.
8. **Screen-space reflections** — polished floors. Expensive, easy to overdo.
9. **Volumetric lighting / god rays** — raymarch or froxel volumes. Maxime Heckel’s 2025 write-up; Three.js now ships a WebGPU volumetric example.
10. **Shadow-mapped occlusion in the volume** — light stops at desks and walls.
11. **MRT post-processing** — one pass writes color, depth, normals, emissive.
12. **WebGPU + TSL** — Three.js shading language, used by Bruno Simon’s 2025 folio.
13. **Compute particles** — dust in a lamp beam, thousands of points.
14. **Physics worlds** — Rapier or similar. Wrong tool for a CMS.
15. **Instancing** — many identical props, one draw.
16. **Draco / KTX2 / Basis** — compressed models and textures.
17. **Quality tiers** — drop bloom, shadows, and particle count on phones.
18. **Reduced-motion still frame** — same room, no camera ride.
19. **CSS3D / DOM in 3D** — a form sitting on a laptop screen. Fragile for real inputs.
20. **Multiplayer cursors** — Active Theory / Caffè whiteboard. Not needed here.
21. **Audio-reactive scenes** — spectacle, not authoring.
22. **SDF / raymarched rooms** — a whole studio in a fragment shader. Hard to make accessible.
23. **SSGI / screen-space GI** — bounced light. Heavy.
24. **Temporal AA** — cleaner edges, more passes.
25. **Portal / stencil rooms** — walk through a doorway into the gallery.

## What Studio should actually use

Use the techniques that make a room feel real and keep forms usable:

- One canvas, HTML overlay
- Raycast or HTML hit targets for stations
- Camera ease to the chosen station
- A few MeshStandard desks, lamps, and a floor
- Soft bloom on the lamps
- Dust in the light
- Quality drop on small screens
- Reduced-motion still view
- Keyboard and labeled buttons that do the same job as the 3D objects

Leave volumetrics, physics, walk controls, and DOM-in-WebGL forms out of this pass. They raise wow and drop usability.

## Spellcheck bug

The checker was not failing the dictionary. `nspell` already accepts `aren't`, `hasn't`, `wasn't`, and `doesn't` when the apostrophe is present.

The word regex was:

```
/[A-Za-z]+(?:'[A-Za-z]+)?/g
```

That only allows a straight ASCII `'`. TipTap and phone keyboards often insert a curly apostrophe `’` (U+2019). Then `Aren’t` splits into `Aren` and `t`. `t` is skipped. `Aren` is treated as a broken word. The same split hits `hasn’t`, `wasn’t`, `doesn’t`, and possessives such as `mother’s`.

`ant` is a real English word. It should stay accepted. The owner’s “ant” is most likely speech-to-text for `aren't`.

Fix: treat straight and curly apostrophes as part of the word, fold curly marks to `'` before the dictionary check, and keep flagging real typos such as `arent` and `teh`.
