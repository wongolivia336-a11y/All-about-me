import { CanvasTexture, SRGBColorSpace } from "three";

const photographs = ["courtyard", "letter", "train"] as const;

// Keep the original glassaha note localisable. The blue stationery occupies
// the left pane, tilted about three degrees away from the centre mullion.
function writeLetter(ctx: CanvasRenderingContext2D, zh: boolean) {
  ctx.save();
  ctx.translate(70, 322);
  ctx.rotate(-.05);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "#304c69";
  ctx.font = zh
    ? '42px KaiTi, STKaiti, FangSong, "Songti SC", SimSun, serif'
    : 'italic 42px Georgia, serif';
  const lines = zh
    ? ["给未来的某一天：", "", "有些话，写下来", "以后，就不再", "需要寄出。", "", "我曾经很想知道", "答案，后来觉得，", "留一点空白也好。"]
    : ["To a future day,", "", "Once they're written,", "some words need", "never be sent.", "", "I wanted an answer.", "Now, a little space", "feels right, too."];
  lines.forEach((line, i) => ctx.fillText(line, 0, i * 62, 360));
  ctx.restore();
}

// The camera can move before a new scene finishes loading. Keep its previous
// photo visible until the new one is decoded, then upload one new mip chain.
export function makeGlassArt() {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 1120;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  ctx.fillStyle = "#c7d7d4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  function show(scene: number, zh: boolean) {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (scene === 1) writeLetter(ctx, zh);
      texture.needsUpdate = true;
    };
    image.src = "/visuals/window/" + photographs[scene] + ".webp";
    return () => { image.onload = null; };
  }
  return { texture, show };
}
