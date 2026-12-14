import * as THREE from "three";

/**
 * Procedural surface textures.
 *
 * Everything here is drawn into a canvas at runtime rather than shipped as
 * image files: the room stays a few hundred KB, and every surface stays
 * parameterised, so a wood tone is a colour argument rather than a re-export
 * from a paint program.
 *
 * Each surface family shares its detail between colour, relief and reflectance
 * maps. Color maps are sRGB; packed roughness/metalness and normal maps are
 * non-color data. This lets one small mark change the way a surface looks and
 * catches light without adding geometry.
 */

export interface SurfaceMaps {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  metalnessMap?: THREE.Texture;
}

type GrayscaleMap = HTMLCanvasElement;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  // The normal and roughness passes immediately read these pixels back on the CPU.
  return { c, ctx: c.getContext("2d", { willReadFrequently: true })! };
}

function toTexture(c: HTMLCanvasElement, repeat: [number, number], srgb: boolean) {
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  return tex;
}

function makeNormalMap(heightMap: GrayscaleMap, repeat: [number, number]) {
  const width = Math.min(heightMap.width, 512);
  const height = Math.min(heightMap.height, 512);
  const { c, ctx } = canvas(width, height);
  ctx.drawImage(heightMap, 0, 0, width, height);
  const heightPixels = ctx.getImageData(0, 0, width, height).data;
  const normalPixels = ctx.createImageData(width, height);
  const sample = (x: number, y: number) => {
    const wrappedX = (x + width) % width;
    const wrappedY = (y + height) % height;
    return heightPixels[(wrappedY * width + wrappedX) * 4] / 255;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * 5.4;
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * 5.4;
      const inverseLength = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const offset = (y * width + x) * 4;
      normalPixels.data[offset] = (dx * inverseLength * 0.5 + 0.5) * 255;
      normalPixels.data[offset + 1] = (dy * inverseLength * 0.5 + 0.5) * 255;
      normalPixels.data[offset + 2] = (inverseLength * 0.5 + 0.5) * 255;
      normalPixels.data[offset + 3] = 255;
    }
  }

  ctx.putImageData(normalPixels, 0, 0);
  return toTexture(c, repeat, false);
}

function makePackedSurfaceMap(
  roughness: GrayscaleMap,
  repeat: [number, number],
  metalness?: GrayscaleMap,
) {
  const width = roughness.width;
  const height = roughness.height;
  const roughPixels = roughness.getContext("2d")!.getImageData(0, 0, width, height).data;
  const metalPixels = metalness?.getContext("2d")!.getImageData(0, 0, width, height).data;
  const { c, ctx } = canvas(width, height);
  const packed = ctx.createImageData(width, height);

  for (let pixel = 0; pixel < width * height; pixel++) {
    const offset = pixel * 4;
    packed.data[offset] = 255;
    packed.data[offset + 1] = roughPixels[offset];
    packed.data[offset + 2] = metalPixels?.[offset] ?? 0;
    packed.data[offset + 3] = 255;
  }

  ctx.putImageData(packed, 0, 0);
  return toTexture(c, repeat, false);
}

export function makeSurfaceMaps(
  color: HTMLCanvasElement,
  height: HTMLCanvasElement,
  roughness: HTMLCanvasElement,
  repeat: [number, number],
  metalness?: HTMLCanvasElement,
): SurfaceMaps {
  const packed = makePackedSurfaceMap(roughness, repeat, metalness);
  return {
    map: toTexture(color, repeat, true),
    bumpMap: toTexture(height, repeat, false),
    normalMap: makeNormalMap(height, repeat),
    roughnessMap: packed,
    ...(metalness ? { metalnessMap: packed } : {}),
  };
}

export function disposeSurfaceMaps(maps: SurfaceMaps) {
  const textures = new Set(
    Object.values(maps).filter((value): value is THREE.Texture => value instanceof THREE.Texture),
  );
  textures.forEach((texture) => texture.dispose());
}

/** Deterministic noise so a reload does not reshuffle the grain. */
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function makeWood(
  base: string,
  dark: string,
  repeat: [number, number] = [1, 1],
  { planks = 0 }: { planks?: number } = {},
): SurfaceMaps {
  const W = 1024;
  const H = 1024;
  const { c, ctx } = canvas(W, H);
  const { c: bc, ctx: bctx } = canvas(W, H);
  const { c: rc, ctx: rctx } = canvas(W, H);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, W, H);
  rctx.fillStyle = "#e2e2e2";
  rctx.fillRect(0, 0, W, H);

  // grain: long wavering lines down the length of the board
  for (let i = 0; i < 240; i++) {
    const x = rand(i) * W;
    const wobble = 8 + rand(i + 0.3) * 26;
    const phase = rand(i + 0.7) * Math.PI * 2;
    const alpha = 0.03 + rand(i + 1.1) * 0.1;
    const width = 0.6 + rand(i + 1.9) * 2.6;

    ctx.strokeStyle = dark;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    bctx.strokeStyle = rand(i + 2.3) > 0.5 ? "#6a6a6a" : "#989898";
    bctx.globalAlpha = alpha * 1.6;
    bctx.lineWidth = width;
    rctx.strokeStyle = rand(i + 2.3) > 0.5 ? "#c9c9c9" : "#ededed";
    rctx.globalAlpha = 0.18 + rand(i + 3.1) * 0.18;
    rctx.lineWidth = width;

    ctx.beginPath();
    bctx.beginPath();
    rctx.beginPath();
    for (let y = 0; y <= H; y += 16) {
      const px = x + Math.sin(y / 150 + phase) * wobble;
      if (y === 0) {
        ctx.moveTo(px, y);
        bctx.moveTo(px, y);
        rctx.moveTo(px, y);
      } else {
        ctx.lineTo(px, y);
        bctx.lineTo(px, y);
        rctx.lineTo(px, y);
      }
    }
    ctx.stroke();
    bctx.stroke();
    rctx.stroke();
  }
  ctx.globalAlpha = 1;
  bctx.globalAlpha = 1;
  rctx.globalAlpha = 1;

  // a couple of knots, which is what stops it reading as striped wallpaper
  for (let k = 0; k < 3; k++) {
    const kx = rand(k + 40) * W;
    const ky = rand(k + 41) * H;
    for (let r = 26; r > 0; r -= 3) {
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.05 + (26 - r) / 300;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r, r * 0.55, rand(k + 42) * 3, 0, Math.PI * 2);
      ctx.stroke();
      rctx.strokeStyle = "#d3d3d3";
      rctx.globalAlpha = 0.1 + (26 - r) / 220;
      rctx.lineWidth = 1.4;
      rctx.beginPath();
      rctx.ellipse(kx, ky, r, r * 0.55, rand(k + 42) * 3, 0, Math.PI * 2);
      rctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  rctx.globalAlpha = 1;

  // plank seams
  if (planks > 0) {
    const step = H / planks;
    for (let i = 1; i < planks; i++) {
      const y = i * step;
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(0, y - 1, W, 2.5);
      bctx.fillStyle = "#3a3a3a";
      bctx.fillRect(0, y - 1, W, 3);
      rctx.fillStyle = "#f0f0f0";
      rctx.fillRect(0, y - 1, W, 3);
    }
  }

  return makeSurfaceMaps(c, bc, rc, repeat);
}

export function makeFabric(
  base: string,
  repeat: [number, number] = [4, 4],
): SurfaceMaps {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: bc, ctx: bctx } = canvas(S, S);
  const { c: rc, ctx: rctx } = canvas(S, S);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, S, S);
  rctx.fillStyle = "#ededed";
  rctx.fillRect(0, 0, S, S);

  // plain weave: alternating warp and weft
  const cell = 8;
  for (let y = 0; y < S; y += cell) {
    for (let x = 0; x < S; x += cell) {
      const over = ((x / cell) | 0) % 2 === ((y / cell) | 0) % 2;
      ctx.fillStyle = over ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.10)";
      ctx.fillRect(x, y, cell, cell);
      bctx.fillStyle = over ? "#a4a4a4" : "#5e5e5e";
      bctx.fillRect(x, y, cell, cell);
      rctx.fillStyle = over ? "#f0f0f0" : "#dedede";
      rctx.fillRect(x, y, cell, cell);
    }
  }

  // slubs, so it is not a perfect machine grid
  for (let i = 0; i < 900; i++) {
    const x = rand(i) * S;
    const y = rand(i + 0.5) * S;
    ctx.fillStyle = `rgba(0,0,0,${0.03 + rand(i + 1) * 0.05})`;
    ctx.fillRect(x, y, 2 + rand(i + 2) * 5, 1.5);
    rctx.fillStyle = "rgba(0,0,0,0.06)";
    rctx.fillRect(x, y, 2 + rand(i + 2) * 5, 1.5);
  }

  return makeSurfaceMaps(c, bc, rc, repeat);
}

/** Low-contrast, directional coat grain for Domi; drawn locally, no image asset. */
export function makeFur(): SurfaceMaps {
  const S = 256;
  const { c, ctx } = canvas(S, S);
  const { c: bc, ctx: bctx } = canvas(S, S);
  ctx.fillStyle = "#f3f5f4";
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 4800; i++) {
    const x = rand(i + 111) * S;
    const y = rand(i + 237) * S;
    const length = 1.5 + rand(i + 19) * 3.5;
    const shade = rand(i + 71) > 0.48 ? "255,255,255" : "108,119,123";
    ctx.strokeStyle = `rgba(${shade},${0.028 + rand(i + 43) * 0.045})`;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand(i + 59) - 0.5) * 0.8, y + length);
    ctx.stroke();
    bctx.fillStyle = rand(i + 83) > 0.5 ? "#888888" : "#777777";
    bctx.globalAlpha = 0.2;
    bctx.fillRect(x, y, 1, length);
  }
  bctx.globalAlpha = 1;

  return {
    map: toTexture(c, [2, 2], true),
    bumpMap: toTexture(bc, [2, 2], false),
  };
}

/** Painted plaster: almost flat, just enough tooth to catch raking light. */
export function makePlaster(base: string, repeat: [number, number] = [3, 2]): SurfaceMaps {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: bc, ctx: bctx } = canvas(S, S);
  const { c: rc, ctx: rctx } = canvas(S, S);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, S, S);
  rctx.fillStyle = "#eeeeee";
  rctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 9000; i++) {
    const x = rand(i) * S;
    const y = rand(i + 0.31) * S;
    const v = rand(i + 0.77);
    ctx.fillStyle = `rgba(${v > 0.5 ? "255,255,255" : "0,0,0"},0.028)`;
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = v > 0.5 ? "#8c8c8c" : "#747474";
    bctx.fillRect(x, y, 2, 2);
    rctx.fillStyle = v > 0.5 ? "#f4f4f4" : "#dcdcdc";
    rctx.fillRect(x, y, 2, 2);
  }

  return makeSurfaceMaps(c, bc, rc, repeat);
}

/**
 * Subtle, deterministic oxidation and touch wear for aged ivory ABS.
 * One mask drives the color stain, shallow surface change and roughness shift.
 */
export function makeAgedABS(repeat: [number, number] = [1, 1]): SurfaceMaps {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: heightCanvas, ctx: heightCtx } = canvas(S, S);
  const { c: roughnessCanvas, ctx: roughnessCtx } = canvas(S, S);
  const { ctx: maskCtx } = canvas(S, S);
  const baseColor = [0xe5, 0xdf, 0xd1] as const;

  ctx.fillStyle = "#e5dfd1";
  ctx.fillRect(0, 0, S, S);
  heightCtx.fillStyle = "#808080";
  heightCtx.fillRect(0, 0, S, S);
  roughnessCtx.fillStyle = "#dddddd";
  roughnessCtx.fillRect(0, 0, S, S);
  // Keep the wear mask transparent. Reading its alpha below gives us one
  // shared value per mark for color stain, shallow relief, and roughness.
  maskCtx.clearRect(0, 0, S, S);

  for (let i = 0; i < 18; i++) {
    const x = rand(i + 720) * S;
    const y = rand(i + 721) * S;
    const radius = 10 + rand(i + 722) * 28;
    const stain = maskCtx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, `rgba(255,255,255,${0.18 + rand(i + 723) * 0.17})`);
    stain.addColorStop(1, "rgba(255,255,255,0)");
    maskCtx.fillStyle = stain;
    maskCtx.beginPath();
    maskCtx.ellipse(x, y, radius, radius * (0.35 + rand(i + 724) * 0.55), rand(i + 725) * Math.PI, 0, Math.PI * 2);
    maskCtx.fill();
  }

  for (let i = 0; i < 84; i++) {
    const x = rand(i + 810) * S;
    const y = rand(i + 811) * S;
    const length = 3 + rand(i + 812) * 18;
    const angle = (rand(i + 813) - 0.5) * 0.65;
    maskCtx.strokeStyle = `rgba(255,255,255,${0.15 + rand(i + 814) * 0.22})`;
    maskCtx.lineWidth = 0.45 + rand(i + 815) * 0.8;
    maskCtx.beginPath();
    maskCtx.moveTo(x, y);
    maskCtx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    maskCtx.stroke();
  }

  const mask = maskCtx.getImageData(0, 0, S, S).data;
  const colorPixels = ctx.getImageData(0, 0, S, S);
  const heightPixels = heightCtx.getImageData(0, 0, S, S);
  const roughnessPixels = roughnessCtx.getImageData(0, 0, S, S);
  const agedColor = [0xa7, 0x8f, 0x69] as const;
  for (let pixel = 0; pixel < S * S; pixel++) {
    const offset = pixel * 4;
    const wear = mask[offset + 3] / 255;
    const tint = wear * 0.16;
    colorPixels.data[offset] = baseColor[0] * (1 - tint) + agedColor[0] * tint;
    colorPixels.data[offset + 1] = baseColor[1] * (1 - tint) + agedColor[1] * tint;
    colorPixels.data[offset + 2] = baseColor[2] * (1 - tint) + agedColor[2] * tint;
    heightPixels.data[offset] = heightPixels.data[offset + 1] = heightPixels.data[offset + 2] = 128 - Math.round(wear * 10);
    roughnessPixels.data[offset] = roughnessPixels.data[offset + 1] = roughnessPixels.data[offset + 2] = Math.min(248, 221 + Math.round(wear * 34));
  }
  ctx.putImageData(colorPixels, 0, 0);
  heightCtx.putImageData(heightPixels, 0, 0);
  roughnessCtx.putImageData(roughnessPixels, 0, 0);

  return makeSurfaceMaps(c, heightCanvas, roughnessCanvas, repeat);
}

/** Brushed, low-gloss metal with small roughness and metalness variation. */
export function makeSatinMetal(
  baseColor = "#333b3d",
  repeat: [number, number] = [1, 1],
): SurfaceMaps {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: heightCanvas, ctx: heightCtx } = canvas(S, S);
  const { c: roughnessCanvas, ctx: roughnessCtx } = canvas(S, S);
  const { c: metalnessCanvas, ctx: metalnessCtx } = canvas(S, S);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, S, S);
  heightCtx.fillStyle = "#808080";
  heightCtx.fillRect(0, 0, S, S);
  roughnessCtx.fillStyle = "#c9c9c9";
  roughnessCtx.fillRect(0, 0, S, S);
  metalnessCtx.fillStyle = "#c4c4c4";
  metalnessCtx.fillRect(0, 0, S, S);

  for (let y = 0; y < S; y += 3) {
    const variation = rand(y + 931);
    const alpha = 0.025 + variation * 0.07;
    ctx.strokeStyle = variation > 0.5 ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.75)";
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 0.45 + rand(y + 932) * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, y + rand(y + 933));
    ctx.lineTo(S, y + rand(y + 934));
    ctx.stroke();

    heightCtx.fillStyle = variation > 0.5 ? "#8b8b8b" : "#777777";
    heightCtx.globalAlpha = 0.3;
    heightCtx.fillRect(0, y, S, 1);
    roughnessCtx.fillStyle = variation > 0.5 ? "#b8b8b8" : "#d7d7d7";
    roughnessCtx.fillRect(0, y, S, 1);
    metalnessCtx.fillStyle = variation > 0.5 ? "#d2d2d2" : "#aeaeae";
    metalnessCtx.fillRect(0, y, S, 1);
  }
  ctx.globalAlpha = 1;
  heightCtx.globalAlpha = 1;

  const maps = makeSurfaceMaps(c, heightCanvas, roughnessCanvas, repeat, metalnessCanvas);
  return maps;
}

/** Paper stock for the portfolio block and loose sheets. */
export function makePaper(base = "#faf7f0"): SurfaceMaps {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: bc, ctx: bctx } = canvas(S, S);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 6000; i++) {
    const x = rand(i + 3) * S;
    const y = rand(i + 3.4) * S;
    ctx.fillStyle = `rgba(120,105,85,${0.012 + rand(i + 5) * 0.03})`;
    ctx.fillRect(x, y, 1.5, 1.5);
    bctx.fillStyle = rand(i + 6) > 0.5 ? "#888888" : "#787878";
    bctx.fillRect(x, y, 1.5, 1.5);
  }

  return {
    map: toTexture(c, [1, 1], true),
    bumpMap: toTexture(bc, [1, 1], false),
  };
}
