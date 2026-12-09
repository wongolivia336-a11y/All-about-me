# 3D Room Hotspot and Macintosh Fixes

> **Execution note:** Implement this in the verified `codex/3droom-visual-upgrade` worktree. Keep all room interactions inside `#room` and leave the index's own navigation intact.

**Goal:** Make the Macintosh screen readable in the overview and make every room hotspot focus an in-room surface instead of navigating from the room to an index section.

**Approach:** Use the existing Happy Mac bitmap as a high-contrast, scanline-free idle screen. Remove the two hotspot callbacks that request an Archive navigation, then make the Hotspot component's default behavior the only selection path. The existing room Surface will show the whiteboard and materials placeholder panels after camera focus.

## Tasks

- [x] Replace the Macintosh overview screen's fine scanlines with a bold 8 × 7 Happy Mac mark. Preserve the focused `LaptopDesktop` UI.
- [x] Make hotspot clicks focus the camera in-room. Remove the `requestArchive` store state and the App effect that leaves the room for those two hotspot clicks.
- [x] Remove path-like route text from generic room panels so in-room panels do not suggest navigating to Index.
- [x] Inventory scene objects whose visible or panel content is still generated, missing, or explicitly marked as placeholder in the handoff.
- [x] Run `npm run build` and confirm the live `#room` route responds on port 5174. The automated test suite was not run for this focused visual/interaction pass.
