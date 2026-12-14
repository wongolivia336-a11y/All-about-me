import { useEffect, useMemo, useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, type ShaderMaterial, Vector2 } from "three";
import { useLanguage } from "../i18n";
import { useGlass } from "../interaction/glass";
import { Hotspot } from "../interaction/Hotspot";
import { useFocusedRoom } from "../interaction/studyStore";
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
uniform vec2 light;
float grain(vec2 p) {
  vec3 v = fract(p.xyx * vec3(.1031, .1030, .0973));
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}
void main() {
  vec2 p = glassUV;
  float visibility = max(reveal, texture2D(strokes, p).r);
  float mist = (1. - visibility) * (chapter > 1.5 ? .67 : chapter > .5 ? .93 : .86);
  vec2 pixel = floor(p * vec2(665., 744.));
  vec2 rough = vec2(grain(pixel), grain(pixel + 7.)) - .5;
  vec2 bend = rough * .024;
  if (chapter > 1.5) bend.x += sin(p.x * 178.) * .025;
  // Condensation beads catch the light on the upper left and refract the art.
  vec2 grid = p * vec2(24., 27.);
  vec2 seed = floor(grid);
  vec2 d = fract(grid) - .5 + (vec2(grain(seed + 4.), grain(seed + 3.)) - .5) * .52;
  d.y *= .75;
  float radius = .04 + .105 * grain(seed + 27.);
  float drop = (1. - smoothstep(radius - .032, radius, length(d))) * step(.62, grain(seed));
  if (chapter > .5 && chapter < 1.5) drop *= .15;
  float soft = mist * (1. - drop * .88);
  vec2 sampleUV = p + bend * soft + d * drop * mist * .22;
  vec3 color = textureLod(art, sampleUV, 5.36 * soft).rgb;
  vec3 haze = chapter > 1.5 ? vec3(.21,.33,.46) : vec3(.56,.72,.88);
  vec2 delta = p - light;
  float sheen = .24 * exp(-dot(delta,delta) * 7.);
  color = mix(color, haze, soft * (.32 + sheen));
  color += (.065 * rough.x + .23 * drop * clamp((d.y-d.x)/radius, 0., 1.)) * mist;
  color += vec3(.68,.82,1.) * min(.14, fwidth(visibility) * 1.5) * mist;
  gl_FragColor = vec4(color, 1.);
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
function Glass({ scene, clear }: { scene: number; clear: boolean }) {
  const { language } = useLanguage();
  const [hover, setHover] = useState(false);
  useCursor(hover, "crosshair");
  const mask = useMemo(makeMask, []);
  const art = useMemo(() => makeGlassArt(scene, language === "zh"), [scene, language]);
  const uniforms = useMemo(() => ({
    art: { value: art }, chapter: { value: scene }, strokes: { value: mask.texture },
    reveal: { value: 0 }, light: { value: new Vector2(.25, .75) },
  }), [art, scene, mask]);
  const material = useRef<ShaderMaterial>(null);
  const stroke = useRef<Stroke | null>(null);
  const touched = useRef(0);
  const lastFrame = useRef(0);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  useEffect(() => () => art.dispose(), [art]);
  useEffect(() => () => mask.texture.dispose(), [mask]);
  useEffect(() => {
    stroke.current = null;
    touched.current = 0;
    mask.wash(1);
  }, [clear, mask]);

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
    const visible = material.current.uniforms.reveal;
    const target = clear ? 1 : 0;
    visible.value += (target - visible.value) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 7));
    if (clear || now - lastFrame.current < 40) return;
    const step = now - lastFrame.current;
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
    event.stopPropagation();
    if (!event.uv || clear || stroke.current || event.button !== 0) return;
    (event.target as Element).setPointerCapture(event.pointerId);
    touched.current = performance.now();
    stroke.current = { id: event.pointerId, point: event.uv.clone(), start: touched.current };
    mask.wipe(event.uv, 21);
  };
  const move = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    // A captured event outside the pane carries the initial intersection.
    // Ignore it rather than drawing a line back to the start of the stroke.
    if (!event.uv || event.ray.distanceSqToPoint(event.point) > .000001) return;
    if (!reduced.matches) uniforms.light.value.copy(event.uv);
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
  return (
    <mesh name="glass-aha" position={center} rotation={[0, Math.PI / 2, 0]}
      onPointerOver={event => { event.stopPropagation(); setHover(event.pointerType !== "touch"); }}
      onPointerOut={() => setHover(false)}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop}
      onClick={event => event.stopPropagation()}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} toneMapped={false} />
    </mesh>
  );
}

export function GlassWindow() {
  const { focused } = useFocusedRoom();
  const { scene, clear } = useGlass();
  if (focused === "window") return <Glass key={scene} scene={scene} clear={clear} />;
  if (focused) return null;
  return (
    <Hotspot id="window" labelAt={[center[0] + .08, center[1] + .46, center[2]]}>
      <mesh position={center} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </Hotspot>
  );
}
