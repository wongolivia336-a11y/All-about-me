import { useEffect, useMemo, useRef, useState } from "react";
import { Html, useCursor } from "@react-three/drei";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, type ShaderMaterial, Vector2 } from "three";
import { useLanguage } from "../i18n";
import { useGlass } from "../interaction/glass";
import { useFocusedRoom, useRoomDirectory } from "../interaction/studyStore";
import { LEFT_WALL_X, WINDOW_OPENING } from "./layout";
import { makeGlassArt } from "./glassArt";

// A world-space pane behind the existing mullion. Scene and fingerprints
// share the same UVs so they stay registered while the camera approaches.
const { width, height, centerZ, bottom } = WINDOW_OPENING;
const center: [number, number, number] = [LEFT_WALL_X - .006, bottom + height / 2, centerZ];
const vertex = `
varying vec2 glassUV;
void main() {
  glassUV = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

// Adapted from glass-aha. The art's mip pyramid supplies the diffusion
// instead of a second WebGL context or a multipass blur.
const fragment = `
varying vec2 glassUV;
uniform sampler2D art;
uniform sampler2D strokes;
uniform float chapter;
uniform float reveal;
uniform float night;
uniform float seconds;
uniform vec2 light;

float grain(vec2 p) {
  vec3 v = fract(p.xyx * vec3(.1031, .1030, .0973));
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}

// A bead refracts a little of the street outside. A second, sparse layer
// of larger drops crawls down the glass along unevenly spaced tracks.
vec3 bead(vec2 grid, float travel, float threshold) {
  grid.y += travel * (.22 + .38 * grain(vec2(floor(grid.x), 7.)));
  vec2 seed = floor(grid);
  vec2 d = fract(grid) - .5 + (vec2(grain(seed + 4.), grain(seed + 3.)) - .5) * .54;
  d.y *= .80;
  float radius = .044 + .092 * grain(seed + 27.);
  float alpha = (1. - smoothstep(radius - .025, radius, length(d))) * step(threshold, grain(seed));
  return vec3(d / radius, alpha);
}

void main() {
  vec2 p = glassUV;
  float visibility = max(reveal, texture2D(strokes, p).r);
  float mist = 1. - visibility;
  bool letter = chapter > .5 && chapter < 1.5;
  vec2 pixel = floor(p * vec2(750., 840.));
  vec2 rough = vec2(grain(pixel), grain(pixel + 7.)) - .5;
  vec3 drop = bead(p * vec2(31., 34.72), 0., .66);
  vec3 moving = bead(p * vec2(15., 16.8), seconds, .91);
  if (moving.z > drop.z) drop = moving;
  float lens = drop.z * (letter ? .16 : .93);
  float soft = mist * (1. - lens);
  vec2 sampleUV = p + rough * .010 * soft + drop.xy * lens * mist * .027;
  vec2 footprint = fwidth(p) * vec2(textureSize(art, 0));
  float distanceLod = log2(max(1., max(footprint.x, footprint.y)));
  float lod = max(distanceLod, (letter ? 4.85 : 3.22) * soft);
  vec3 color = textureLod(art, sampleUV, lod).rgb;
  vec3 haze = chapter > 1.5 ? vec3(.15,.21,.29) : vec3(.62,.70,.73);
  vec2 delta = p - light;
  float sheen = .11 * exp(-dot(delta,delta) * 7.);
  color = mix(color, haze, soft * (.11 + sheen + .08 * p.y));
  // Keep a little sky in each bead, even where it refracts a shaded doorway.
  float glint = smoothstep(.34, .93, drop.y - drop.x);
  color += (.024 * rough.x + lens * (.033 + .23 * glint)) * mist;
  color += vec3(.76,.85,1.) * min(.09, fwidth(visibility) * 1.3) * mist;
  color *= mix(vec3(1.), vec3(.64,.73,.84), night);
  gl_FragColor = vec4(max(color, vec3(0.)), 1.);
  #include <colorspace_fragment>
}`;

function makeMask() {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 268;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  const wash = (opacity: number) => {
    ctx.fillStyle = "rgba(0,0,0," + opacity + ")";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
  };
  const wipe = (uv: Vector2, radius: number) => {
    const x = uv.x * canvas.width;
    const y = (1 - uv.y) * canvas.height;
    const brush = ctx.createRadialGradient(x, y, 0, x, y, radius);
    brush.addColorStop(0, "#fff");
    brush.addColorStop(.48, "#ffffffeb");
    brush.addColorStop(.8, "#ffffff5a");
    brush.addColorStop(1, "#ffffff00");
    ctx.fillStyle = brush;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    texture.needsUpdate = true;
  };
  return { texture, wash, wipe };
}

type Stroke = { id: number; point: Vector2; start: number };
export function GlassWindow({ isNight }: { isNight: boolean }) {
  const { language } = useLanguage();
  const { focused, focus } = useFocusedRoom();
  const { open } = useRoomDirectory();
  const { scene, clear } = useGlass();
  const near = focused === "window";
  const overview = !focused && !open;
  const [hover, setHover] = useState(false);
  useCursor(hover && (near || overview), near ? "crosshair" : "pointer");

  const mask = useMemo(makeMask, []);
  const art = useMemo(makeGlassArt, []);
  const uniforms = useMemo(() => ({
    art: { value: art.texture }, chapter: { value: 0 }, strokes: { value: mask.texture },
    reveal: { value: 0 }, night: { value: 0 }, seconds: { value: 0 },
    light: { value: new Vector2(.25, .75) },
  }), [art, mask]);
  const material = useRef<ShaderMaterial>(null);
  const stroke = useRef<Stroke | null>(null);
  const touched = useRef(0);
  const lastFrame = useRef(0);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const chineseNote = scene === 1 && language === "zh";

  useEffect(() => art.show(scene, chineseNote), [art, scene, chineseNote]);
  useEffect(() => () => { art.texture.dispose(); mask.texture.dispose(); }, [art, mask]);
  useEffect(() => {
    stroke.current = null;
    touched.current = 0;
    mask.wash(1);
  }, [scene, clear, mask]);
  useEffect(() => {
    if (!near) stroke.current = null;
  }, [near]);

  useEffect(() => {
    // R3F uses cancellation to clear hover without notifying individual meshes.
    const cancel = (event: PointerEvent) => {
      if (stroke.current?.id === event.pointerId) stroke.current = null;
    };
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("lostpointercapture", cancel, true);
    return () => {
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("lostpointercapture", cancel, true);
    };
  }, []);

  useFrame((_, dt) => {
    if (!material.current) return;
    const now = performance.now();
    // R3F copies scalar uniforms on mount. Update the live shader instance.
    const live = material.current.uniforms;
    live.chapter.value = scene;
    live.night.value = isNight ? 1 : 0;
    live.seconds.value = reduced.matches ? 0 : now * .001;
    const visible = live.reveal;
    const target = clear ? 1 : 0;
    visible.value += (target - visible.value) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 7));
    if (clear || !touched.current || now - lastFrame.current < 40) return;
    const step = Math.min(100, now - lastFrame.current);
    lastFrame.current = now;
    const active = stroke.current;
    if (active && now - active.start > 200) {
      mask.wipe(active.point, 20 + Math.min(36, (now - active.start - 200) * .04));
      touched.current = now;
    } else if (!active && touched.current && !reduced.matches) {
      const elapsed = now - touched.current;
      if (elapsed > 8500) {
        mask.wash(1);
        touched.current = 0;
      } else if (elapsed > 1000) mask.wash(1 - Math.exp(-step / 2180));
    }
  });

  const start = (event: ThreeEvent<PointerEvent>) => {
    if (!near) return;
    event.stopPropagation();
    if (!event.uv || clear || stroke.current || event.button !== 0) return;
    (event.target as Element).setPointerCapture(event.pointerId);
    touched.current = performance.now();
    stroke.current = { id: event.pointerId, point: event.uv.clone(), start: touched.current };
    mask.wipe(event.uv, 21);
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    if (!near && !overview) return;
    event.stopPropagation();
    // A captured event outside the pane carries the initial intersection.
    // Ignore it rather than drawing a line back to the start of the stroke.
    if (!event.uv || event.ray.distanceSqToPoint(event.point) > .000001) return;
    if (!reduced.matches) uniforms.light.value.copy(event.uv);
    if (overview && !clear && !reduced.matches && event.pointerType === "mouse" && !event.buttons) {
      mask.wipe(event.uv, 17);
      touched.current = performance.now();
    }
    const active = stroke.current;
    if (active?.id !== event.pointerId) return;
    const distance = active.point.distanceTo(event.uv);
    if (distance === 0) return;
    const count = Math.ceil(distance * 32);
    for (let i = count; i > 0; i--) {
      active.point.lerp(event.uv, 1 / i);
      mask.wipe(active.point, 18 + 6 * event.pressure);
    }
    touched.current = active.start = performance.now();
  };
  const stop = (event: ThreeEvent<PointerEvent>) => {
    if (stroke.current?.id !== event.pointerId) return;
    stroke.current = null;
    (event.target as Element).releasePointerCapture(event.pointerId);
  };
  // A single mounted pane owns both the view and its wipe history. The
  // overview accepts a light pass of the pointer. A click brings it closer.
  return (
    <>
      <mesh name="glass-aha" position={center} rotation={[0, Math.PI / 2, 0]}
        onPointerOver={event => {
          if (!near && !overview) return;
          event.stopPropagation();
          setHover(event.pointerType !== "touch");
        }}
        onPointerOut={() => setHover(false)}
        onPointerDown={start} onPointerMove={move} onPointerUp={stop}
        onClick={event => {
          if (!near && !overview) return;
          event.stopPropagation();
          if (overview && event.delta < 5) focus("window");
        }}>
        <planeGeometry args={[width, height]} />
        <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} toneMapped={false} />
      </mesh>
      {overview && (
        <Html center position={[center[0] + .08, bottom + .04, centerZ]} zIndexRange={[8, 7]}>
          <button className="glass-invite" type="button" data-pointed={hover || undefined}
            onClick={event => { event.stopPropagation(); focus("window"); }}
            aria-label={language === "zh" ? "走近窗户，擦一擦玻璃" : "Come closer and wipe the window"}>
            <span>
              <svg viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M10 2C8 6 3 10 3 13.5a7 7 0 1 0 14 0C17 10 12 6 10 2Z" />
                <path d="M6.4 13.5a3.7 3.7 0 0 0 3.4 3.6" />
              </svg>
              {language === "zh" ? "擦一擦" : "Wipe"}
            </span>
          </button>
        </Html>
      )}
    </>
  );
}
