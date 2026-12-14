import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const read = (relativePath) => fs.readFileSync(path.join(scriptDirectory, "..", relativePath), "utf8");

const heartPath = read("src/brand/heartPath.ts");
const wheel = read("src/brand/Heartwheel.tsx");
const themeConfig = read("src/data/themeConfig.ts");

assert.match(heartPath, /M 0 0 \$\{HEART_CURVES/);
assert.match(heartPath, /HEART_CURVES\.map/);
assert.doesNotMatch(heartPath, /translate\(50 4\)/);
assert.match(wheel, /<PaperHeart theme=\{theme\} \/>/);
assert.doesNotMatch(wheel, /HeartwheelScene|HeartwheelFallback|heartwheel__hub/);
assert.match(wheel, /viewBox="-170 -170 340 340"/);
assert.match(wheel, /rotate\(\$\{themeConfig\[theme\]\.leafAngle\} 0 0\)/);
assert.match(wheel, /event\.deltaX \|\| \(event\.shiftKey \? event\.deltaY : 0\)/);
assert.doesNotMatch(wheel, /const rawDelta = event\.deltaY \|\| event\.deltaX/);

const leafAngles = [...themeConfig.matchAll(/leafAngle: (\d+)/g)].map((match) => Number(match[1]));
assert.deepEqual(leafAngles, [0, 90, 180, 270]);
assert.equal(new Set(leafAngles).size, 4);
assert.equal(leafAngles[1] - leafAngles[0], 90);
assert.equal(leafAngles[2] - leafAngles[1], 90);
assert.equal(leafAngles[3] - leafAngles[2], 90);

console.log("Heartwheel geometry assertions passed.");
