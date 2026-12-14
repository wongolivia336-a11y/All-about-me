import { CanvasTexture, SRGBColorSpace } from "three";

// The three procedural illustrations from Olivia's glass-aha/src/main.js,
// reframed for the study's twin panes. Draw just the selected scene, locally.
type Paint = CanvasRenderingContext2D;
type Random = () => number;
function line(g: Paint, x: number, y: number, x2: number, y2: number, size: number, color: string) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = size;
  g.stroke();
}

function glow(g: Paint, x: number, y: number, radius: number, color: string) {
  const light = g.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + "00");
  g.fillStyle = light;
  g.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function leaf(g: Paint, x: number, y: number, length: number, angle: number, color: string) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(length, length);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(.25, -.76, .99, -.64, 1.18, 0);
  g.bezierCurveTo(.7, .64, .24, .62, 0, 0);
  g.fillStyle = color;
  g.fill();
  line(g, 0, 0, 1.05, 0, .025, "#d4dcc17a");
  g.restore();
}

function garden(g: Paint, random: Random) {
  glow(g, 675, 300, 790, "#e9effff1");
  g.fillStyle = "#83aabcbb";
  g.fillRect(0, 90, 860, 800);
  glow(g, 500, 432, 470, "#e9f3fadf");
  for (const x of [190, 530, 785]) line(g, x, 62, x, 920, 12, "#3b615060");
  for (const y of [390, 703]) line(g, 0, y, 860, y, 10, "#44645455");
  const colors = ["#194c56", "#356c76", "#557f86", "#7da6a0", "#548394", "#9fbbc2", "#78a1a6"];
  for (let i = 0; i < 23; i++) {
    const right = i % 2;
    const x = right ? 885 : -25;
    const y = -130 + random() * 990;
    const length = 110 + random() * 300;
    const angle = right ? Math.PI - random() * .65 : random() * .65;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    line(g, x, y, x + dx, y + dy, 3 + random() * 7, "#243f2ab5");
    for (let j = 0; j < 10; j++) {
      const t = .18 + j * .077;
      const a = angle + (j % 2 ? -1 : 1) * (.25 + random() * .8);
      leaf(g, x + dx * t, y + dy * t, 22 + random() * 62, a, colors[Math.floor(random() * colors.length)]);
    }
  }
  // The flowerpot sits just left of the mullion.
  for (let j = 0; j < 48; j++) {
    const angle = j * 2.399 + random() * .4;
    const d = 55 + (j % 9) * 16 + random() * 35;
    const x = 252 + Math.cos(angle) * d;
    const y = 615 + Math.sin(angle) * d * .8;
    line(g, 262, 805, x, y, 2, "#345a3bb0");
    leaf(g, x, y, 22 + random() * 24, angle - .4, ["#9db8bd", "#c9dbe2", "#7fa6ab", "#adcbd7"][j % 4]);
  }
  g.fillStyle = "#59778d";
  g.fill(new Path2D("M172 785H347L323 955H191Z"));
  g.fillStyle = "#7498b4";
  g.fillRect(155, 785, 208, 23);
  for (const [x, y] of [[197, 562], [352, 665], [243, 517]]) {
    for (let i = 0; i < 5; i++) leaf(g, x, y, 16, i * Math.PI * .4, "#fff1c8");
    g.beginPath();
    g.arc(x, y, 5, 0, Math.PI * 2);
    g.fillStyle = "#ccaf6c";
    g.fill();
  }
}

function letter(g: Paint, zh: boolean) {
  glow(g, 240, 150, 900, "#e0ecffbd");
  for (let i = 0; i < 9; i++) {
    line(g, 40 + 110 * i, 0, 190 + 110 * i, 960, i % 3 ? 12 : 42, "#384a3d1d");
  }
  g.save();
  g.translate(614, 638);
  g.rotate(.07);
  g.shadowColor = "#443d3260";
  g.shadowBlur = 28;
  g.shadowOffsetY = 19;
  g.fillStyle = "#b2c9e6";
  g.fillRect(-253, -150, 506, 330);
  g.shadowColor = "transparent";
  g.strokeStyle = "#8faac5";
  g.lineWidth = 3;
  g.stroke(new Path2D("M-253 -150L0 42 253 -150M-253 180L-42 9M42 9L253 180"));
  g.fillStyle = "#6686bd";
  g.beginPath();
  g.arc(0, 40, 43, 0, 2 * Math.PI);
  g.fill();
  g.stroke();
  g.fillStyle = "#f1deb9";
  g.font = "italic 42px Georgia,serif";
  g.fillText("a", -10, 52);
  g.restore();
  g.save();
  g.translate(225, 476);
  g.rotate(-.04);
  g.shadowColor = "#423b325e";
  g.shadowBlur = 33;
  g.shadowOffsetY = 18;
  g.fillStyle = "#f4f8fe";
  g.fillRect(-198, -322, 388, 666);
  g.shadowColor = "transparent";
  g.fillStyle = "#738eb3";
  g.font = "20px Georgia,serif";
  g.fillText("A NOTE NEVER SENT", -157, -254);
  line(g, -158, -221, 148, -221, 2, "#d4c5ae");
  g.fillStyle = "#38577a";
  g.font = zh ? "34px 'Songti SC', SimSun, serif" : "italic 32px Georgia,serif";
  const lines = zh
    ? ["给未来的某一天：", "", "有些话，写下来", "以后，就不再", "需要寄出。", "", "我曾经很想知道", "答案，后来觉得，", "留一点空白也好。"]
    : ["To a future day,", "", "Once they're written,", "some words need", "never be sent.", "", "I wanted an answer.", "Now, a little space", "feels right, too."];
  lines.forEach((s, i) => g.fillText(s, -158, -147 + i * 52, 310));
  g.restore();
}

function train(g: Paint, random: Random) {
  glow(g, 653, 300, 540, "#a8bedc9e");
  g.beginPath();
  g.arc(650, 150, 48, 0, Math.PI * 2);
  g.fillStyle = "#e1e7f5ba";
  g.fill();
  glow(g, 650, 150, 130, "#e4edffb0");
  for (let layer = 0; layer < 3; layer++) {
    const base = 460 + layer * 85;
    for (let i = 0; i < 17; i++) {
      const x = i * 56 - 30 + random() * 12;
      const width = 45 + random() * 75;
      const top = base - 110 - random() * 245 - layer * 45;
      g.fillStyle = ["#385763", "#2c4c57", "#253e4a"][layer];
      g.fillRect(x, top, width, base - top);
      for (let wx = x + 9; wx < x + width - 8; wx += 15) {
        for (let wy = top + 14; wy < base - 15; wy += 23) {
          if (random() < .39) {
            g.fillStyle = random() > .45 ? "#ffd694a0" : "#bbd2bc65";
            g.fillRect(wx, wy, 6, 9);
          }
        }
      }
    }
  }
  g.fillStyle = "#142e38";
  g.fillRect(0, 630, 860, 330);
  for (let i = 0; i < 35; i++) {
    const x = random() * 860;
    line(g, x, 650, x - 80 + random() * 160, 650 + random() * 310, 2, i % 2 ? "#ddae7770" : "#7d9a9b5c");
  }
  line(g, 0, 622, 860, 622, 7, "#c79b78b9");
  for (let i = 0; i < 6; i++) {
    glow(g, 64 + i * 150, 607, 100, "#f2cd9cbb");
    glow(g, 64 + i * 150, 607, 9, "#fff0ce");
  }
  for (let i = 0; i < 180; i++) {
    const x = random() * 860;
    const y = random() * 800;
    line(g, x, y, x - 3 - random() * 12, y + 20 + random() * 90, .7 + random(), "#dae9df21");
  }
}

export function makeGlassArt(scene: number, zh: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 860;
  canvas.height = 960;
  const g = canvas.getContext("2d")!;
  let seed = [702, 261, 311][scene];
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const bg = g.createLinearGradient(0, 0, 0, 960);
  bg.addColorStop(0, ["#bfd6e9", "#a6bfdb", "#102a57"][scene]);
  bg.addColorStop(1, ["#274b68", "#547aa9", "#5276a3"][scene]);
  g.fillStyle = bg;
  g.fillRect(0, 0, 860, 960);
  if (scene === 0) garden(g, random);
  else if (scene === 1) letter(g, zh);
  else train(g, random);
  const art = new CanvasTexture(canvas);
  art.colorSpace = SRGBColorSpace;
  return art;
}
