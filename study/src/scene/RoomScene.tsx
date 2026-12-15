import { useGLTF, useProgress } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { makeRoomBackdrop } from "./chiselArtDirection";
import { useCompactRoom } from "../interaction/useCompactRoom";
import { HOME_CAM } from "../data/hotspots";
import { focus } from "../interaction/studyStore";
import * as THREE from "three";
import { sceneDebug } from "./debug";
import { Room } from "./Room";
import { FOUR_HEARTS_ROOM_MODEL } from "./chiselModelNodes";

interface RoomSceneProps {
  isNight: boolean;
  onReady?: () => void;
  onFailure: (reason: "graphics") => void;
  onAssetProgress?: (state: RoomAssetProgress) => void;
}

export type RoomAssetProgress = {
  active: boolean;
  progress: number;
};

function SceneAssetProgress({ onAssetProgress, onFailure }: Pick<RoomSceneProps, "onAssetProgress" | "onFailure">) {
  // Drei keeps a global error history, including previous visits. Use it
  // for progress only. The visit boundary catches the current GLTF failure.
  const { active, progress } = useProgress();
  const gl = useThree(state => state.gl);
  useEffect(() => { onAssetProgress?.({ active, progress }); }, [active, progress, onAssetProgress]);
  useEffect(() => {
    const lost = () => onFailure("graphics");
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onFailure]);
  return null;
}

function SceneReady({ onReady }: { onReady?: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const debugWindow = window as Window & { __studyRenderInfo?: () => object };
    debugWindow.__studyRenderInfo = () => ({
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      programs: gl.info.programs?.length ?? null,
    });
    return () => { delete debugWindow.__studyRenderInfo; };
  }, [gl]);

  useEffect(() => {
    // This component is inside the model's Suspense boundary. Wait for a
    // frame rendered *after* its commit, not just the blank Canvas shell.
    if (!onReady) return;
    const before = gl.info.render.frame;
    let frame = 0;
    const painted = () => {
      if (gl.getContext().isContextLost()) return;
      if (gl.info.render.frame > before) onReady();
      else frame = window.requestAnimationFrame(painted);
    };
    invalidate();
    frame = window.requestAnimationFrame(painted);
    return () => window.cancelAnimationFrame(frame);
  }, [gl, invalidate, onReady]);

  return null;
}

/**
 * Kept behind a dynamic import so the content-first Index never pays the
 * WebGL/R3F download cost until someone explicitly enters the room.
 */
export default function RoomScene({ isNight, onReady, onAssetProgress, onFailure }: RoomSceneProps) {
  const compact = useCompactRoom();
  const backdrop = useMemo(() => makeRoomBackdrop(isNight), [isNight]);
  useEffect(() => () => backdrop.dispose(), [backdrop]);

  return (
    <Canvas
      shadows={sceneDebug.shadowsEnabled ? "variance" : false}
      // Avoid rendering four times as many pixels on dense phone screens.
      dpr={[1, compact ? 1.4 : 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04 }}
      camera={{ position: HOME_CAM, fov: 36, near: 0.05, far: 60 }}
      onPointerMissed={() => focus(null)}
    >
      <primitive attach="background" object={backdrop} />
      <Room isNight={isNight}><SceneReady onReady={onReady} /></Room>
      <SceneAssetProgress onAssetProgress={onAssetProgress} onFailure={onFailure} />
    </Canvas>
  );
}

// Failed GLTF entries survive a component unmount. Clear the exact model
// on a failed visit, leaving unrelated assets and successful visits cached.
RoomScene.clearModel = () => useGLTF.clear(FOUR_HEARTS_ROOM_MODEL);
