import assert from "node:assert/strict";
import { coast, settle, wheelKick, wheelPixels } from "../src/ui/cloverMotion.ts";

const step = (deltaY, deltaX = 0, deltaMode = 0) => wheelPixels({ deltaX, deltaY, deltaMode });
assert.equal(step(0, -90), -90);
assert.equal(step(2, -60), -60);
assert.equal(step(3, 0, 1), step(96));
assert.ok(step(-1, 0, 2) < 0);

const single = wheelKick(0, 100);
const pair = interval => wheelKick(coast(0, single, interval).spin, 100);
assert.ok(single < pair(.18) && pair(.18) < pair(.04));
assert.ok(wheelKick(pair(.04), -20) < 0);
assert.ok(wheelKick(0, 2000) <= 1080);

for (const direction of [-1, 1]) {
  const start = 135;
  const initial = single * direction;
  const reference = coast(start, initial, .3);
  for (const hz of [30, 60, 120]) {
    let state = { angle: start, spin: initial };
    for (let i = 0; i < hz * .3; i++) state = coast(state.angle, state.spin, 1 / hz);
    assert.ok(Math.abs(state.angle - reference.angle) < 1e-7);
    const target = start + 90 * Math.round((state.stop - start) / 90);
    assert.equal(target, start + 90 * direction);
    for (let i = 0; i < hz; i++) state = settle(state.angle, state.spin, target, 1 / hz);
    assert.ok(Math.abs(target - state.angle) < .01 && Math.abs(state.spin) < .1);
  }
}
console.log("Clover motion checks passed.");
