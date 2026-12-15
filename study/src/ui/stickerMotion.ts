// Paper coordinates run down the image. The loose part turns around a cylinder
// at the navigation rule, then hangs back over the print, adhesive side out.
export function foldAt(top: number, height: number, progress: number) {
  const lift = progress * height;
  const radius = Math.max(.001, Math.min(14, height * .108, lift * .38));
  const fold = top + lift + radius;
  return (v: number) => {
    const distance = Math.max(0, fold - v);
    const a = Math.min(Math.PI, distance / radius);
    const loose = Math.max(0, distance - Math.PI * radius);
    // Below the crease every row still moves exactly as far as the page.
    const y = v >= fold ? v : fold - radius * Math.sin(a) + loose;
    return { y: y - lift, a, z: radius * (1 - Math.cos(a)) + loose * .14 };
  };
}

const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

// Start with the curled edge at the bar. Turn the printed side up as the
// paper falls, then draw it towards the actual clover (which can move).
export function pocketPath(t: number, x: number, y: number, toX: number, toY: number, direction: number) {
  const u = ease(t);
  const bend = Math.sin(u * Math.PI);
  const sway = (toX - x < 130 ? -1 : 1) * Math.min(74, Math.abs(toY - y) * .125);
  return {
    x: x + (toX - x) * u + bend * sway,
    y: y + (toY - y) * u ** 1.28 + 10 * Math.sin(t * Math.PI),
    roll: 1 - ease(t / .56),
    scale: 1 - .88 * ease((t - .1) / .9),
    angle: direction * (24 * bend + 38 * u),
    opacity: 1 - ease((t - .85) / .15),
  };
}
