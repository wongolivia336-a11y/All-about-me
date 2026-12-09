# 3D Room Visual Upgrade Implementation Plan

> **For agentic workers:** This plan is being executed inline in the isolated `codex/3droom-visual-upgrade` worktree.

**Goal:** Add physically legible, procedural material variation and improve the current room's warm/cool light hierarchy without changing its technology stack or interactions.

**Architecture:** Extend the existing canvas texture generators with normal and packed roughness/metalness maps, then apply them to existing Chisel Room, Macintosh, workbench and chair materials. Tune the current light rig and post-processing values in place; keep the environment map for soft reflections.

**Tech Stack:** Existing React 19, React Three Fiber 9, Three.js 0.185, Drei and `@react-three/postprocessing`; no dependency changes.

**Spec:** `docs/superpowers/specs/2026-12-08-3droom-material-lighting-upgrade.md`

## Global Constraints

- Work from the verified Macintosh / Chisel Room source tree at `1febbab303b04219a3c426c152d77a33e60989af`.
- Preserve `#room`, existing hotspots, screen content, camera choreography, lamp controls, day/night states, responsive behavior and accessibility.
- Do not add external assets, dependencies, new geometry, wet-floor reflections or global grain.
- Dispose generated maps when their owning scene component unmounts.
- Keep the Index lazy-loading boundary intact.

## Review Focus

- Macintosh screen materials must keep their localized screen/emissive map when the case material treatment is applied.
- Non-metal materials must keep metalness at zero; only satin graphite receives the metalness map.
- The map channels and color spaces must remain correct (color: sRGB; data: no color space).
- Room re-entry must release generated textures instead of accumulating GPU resources.
- Day/night plus lamp states must retain readable shadow detail after fill and AO changes.

---

### Task 1: Procedural PBR materials and light calibration

**Files:**
- Modify: `study/src/scene/textures.ts`
- Modify: `study/src/scene/ChiselRoomModel.tsx`
- Modify: `study/src/scene/Devices.tsx`
- Modify: `study/src/scene/Workbench.tsx`
- Modify: `study/src/scene/Chair.tsx`
- Modify: `study/src/scene/Shell.tsx`
- Modify: `study/src/scene/Shelf.tsx`
- Modify: `study/src/scene/Studio.tsx`
- Modify: `study/src/scene/PostFX.tsx`

**Interfaces:**
- `SurfaceMaps` exposes the existing color/bump textures plus optional `normalMap`, `roughnessMap` and `metalnessMap` textures.
- Add deterministic makers for aged ABS and satin metal; metal surfaces return the packed roughness/metalness texture in both material slots.
- Add one texture-disposal helper that safely disposes each distinct texture in a map set.
- Existing texture-maker call sites keep their current color-map API and receive PBR map assignments where their materials are rendered.

- [x] Extend the existing texture makers with a shared height-to-normal generator and a 512px packed roughness/metalness map. Use the same deterministic wear marks for the Macintosh ABS color, height and roughness channels; keep metalness data only on satin metal.
- [x] Apply normal/roughness maps to Chisel Room plaster, oak and fabric. Apply aged ABS and graphite maps to the matching named Macintosh materials, leaving `06_crt_glass` screen handling intact.
- [x] Apply the new maps to room wood/plaster/fabric, workbench brushed-metal/wood/wool chips and reading-chair fabric. Add cleanup for newly owned map sets.
- [x] Reduce daytime hemisphere/ambient fill slightly, retain the directional warm key, cool fill and environment; lower AO/vignette strength enough to keep soft, readable shadow detail.
- [x] Run `npm run build` from `study/`; TypeScript and Vite production build passed.
- [x] Start the dev server on a fresh port (`5174`) and confirm `#room` reaches `sceneReady=true` and `interactive=true` in overview. The live preview remains available for checking Macintosh focus and lamp states.
- [ ] Commit the completed visual slice on `codex/3droom-visual-upgrade`.

**Verification note:** No automated tests are added or run in this visual-only pass. The build and requested live preview are the verification gates.
