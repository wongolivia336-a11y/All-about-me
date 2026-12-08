# 3D Room Material and Lighting Upgrade

## Goal

Give the current Macintosh / Chisel Room a more tactile, lived-in look by improving surface response and light contrast while preserving its quiet editorial diorama style and existing interactions.

## Verified baseline

- Source tree matches the latest GitHub `main` content at `af1576ef`; this isolated worktree starts from its merged source commit `1febbab`.
- Runtime is Three.js 0.185 with React Three Fiber 9; no renderer or dependency change is needed.
- `textures.ts` currently creates procedural color and bump maps. Chisel Room materials use scalar roughness values.
- `Studio.tsx` already has a warm directional key, cool fill, environment lightformers, hemisphere/ambient fill and contact shadows.
- `PostFX.tsx` already has N8AO, Bloom, SMAA and Vignette; `RoomScene.tsx` already uses ACES tone mapping.
- The Macintosh GLB has named `05_aged_beige_abs`, `06_crt_glass` and `07_satin_graphite` materials. The React screen texture is applied separately to `06_crt_glass`.

## Design decision

Keep the existing stack and geometry. Add deterministic procedural normal and roughness variation to wood, plaster, fabric and the Macintosh's aged ivory ABS. Drive visible wear in the Macintosh case from one shared mask so color, shallow relief and reflectance change together. Add a packed roughness/metalness data map to satin metal surfaces (the Mac's graphite slot and the workbench's brushed-metal chip); plastic, wood, plaster and fabric remain non-metallic.

Reduce broad daytime fill modestly so the warm key and cool fill shape surfaces. Retain environment lighting for reflections and readable shadow detail. Tune the existing AO and vignette rather than adding more post effects. Preserve ACES, screen readability, lamp/day/night behavior and the current camera/navigation.

## Visual guardrails

- Keep wear subtle and tied to material use: aged ABS, fine touch marks, wood grain and textile/plaster tooth; no decorative rust or abandoned-room grime.
- Do not add geometry, external textures, dependencies, wet-floor reflections or a global film-grain overlay.
- Keep procedural data maps at or below 512×512; retain existing color-map resolution where it is already higher.
- Assign color maps as sRGB and normal/roughness/metalness maps as non-color data.
- Reuse textures per material instance and dispose all generated textures on room exit.
- Preserve the Mac's localized screen and every room interaction.

## Review views

Compare the same camera in day overview, Macintosh focus, night with lamp off, and night with lamp on. Check that the room remains warm and readable, highlights reveal material differences without looking wet or plastic, and the existing screen remains crisp.
