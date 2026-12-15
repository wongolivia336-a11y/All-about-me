import assert from "node:assert/strict";
import { foldAt, pocketPath } from "../src/ui/stickerMotion.ts";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);

// The unpeeled edge stays registered with the moving page. A partially
// detached sheet turns down at the rule and does not vanish underneath it.
for (const span of [43, 90, 161]) {
  const top = 11;
  for (const progress of [.1, .35, .6, .8]) {
    const project = foldAt(top, span, progress);
    const base = project(top + span);
    near(base.y, top + (1 - progress) * span);
    near(base.a, 0);
    near(base.z, 0);
    const edge = project(top);
    assert.ok(edge.y >= top && edge.z > 0 && edge.a > Math.PI / 2);
    for (let row = 0; row <= span; row++) {
      const point = project(top + row);
      assert.ok(point.y >= top - .0001 && Number.isFinite(point.z));
    }
  }
}

for (const [x, y, pocketX, pocketY, side] of [[32, 94, 348, 709, -1], [968, 110, 997, 639, 1]]) {
  const pose = t => pocketPath(t, x, y, pocketX, pocketY, side);
  const takeoff = pose(0), end = pose(1);
  near(takeoff.x, x);
  near(takeoff.y, y);
  near(takeoff.roll, 1);
  near(takeoff.scale, 1);
  near(end.x, pocketX);
  near(end.y, pocketY);
  near(end.opacity, 0);
  near(end.roll, 0);
  for (let i = 1; i <= 100; i++) {
    const a = pose((i - 1) / 100), b = pose(i / 100);
    assert.ok(a.roll >= b.roll && a.scale >= b.scale && a.opacity >= b.opacity);
  }
}
console.log("Sticker registration, curl and pocket path assertions passed.");
