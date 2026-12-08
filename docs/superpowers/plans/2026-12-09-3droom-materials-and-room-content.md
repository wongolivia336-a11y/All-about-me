# 3D Room Materials and Room Content

> **Execution note:** Continue in the verified `codex/3droom-visual-upgrade` worktree and keep every interaction inside `#room`. User supplied photography and personal corkboard notes later; keep those as empty, clearly replaceable slots.

**Goal:** Deepen the room's surface response and make its shelf, photo pile, sketchbook, and research whiteboard feel like real, navigable parts of the owner's practice.

**Approach:** Keep the existing Three.js / React Three Fiber stack. Forma (now redirected to Sculta) is a geometry authoring/export tool, so use its modeling workflow only when a new static asset is needed. Continue rendering shared color, normal, roughness, and metalness detail procedurally in the existing material system. Integrate the MIT StPageFlip core for photography and sketchbook pages, with local asset paths left ready for later uploads.

## Tasks

- [x] Fix the aged-ABS procedural wear mask so one deterministic wear pattern affects color, relief, and roughness together; tune room lighting toward directional warm key light and restrained cool fill.
- [x] Replace the shelf's anonymous books with data-driven book-spine marks and a four-category room panel: design, phenomenology, psychoanalysis, and literature.
- [x] Replace flat photo tint cards with a replaceable photo-print stack and an in-room StPageFlip album. Reuse the flip behavior for blank, replaceable sketchbook scans.
- [x] Connect Research whiteboard texture and room panel to actual research entries from `library.ts`; leave the personal corkboard visually blank and ready for later content.
- [x] Build the app and confirm the live `#room` preview still responds on port 5174.
- [x] Deepen the coffee-ring detail so one dried-residue mask drives its color, subtle surface relief, and roughness, and dispose its generated maps on unmount.
