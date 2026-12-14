import { useProgress } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { HOME_CAM } from "../data/hotspots";
import { focus } from "../interaction/studyStore";
import * as THREE from "three";
import { sceneDebug } from "./debug";
import { Room } from "./Room";

interface RoomSceneProps {
  isNight: boolean;
  onReady?: () => void;
  onAssetProgress?: (state: RoomAssetProgress) => void;
}

export type RoomAssetProgress = {
  active: boolean;
  progress: number;
  errors: number;
};

function SceneAssetProgress({ onAssetProgress }: Pick<RoomSceneProps, "onAssetProgress">) {
  const { active, progress, errors } = useProgress();

  useEffect(() => {
    onAssetProgress?.({ active, progress, errors: errors.length });
  }, [active, errors.length, onAssetProgress, progress]);

  return null;
}

function SceneReady({ onReady }: { onReady?: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const { active, errors } = useProgress();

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
    if (!onReady || active || errors.length) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      invalidate();
      secondFrame = window.requestAnimationFrame(onReady);
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [active, errors.length, invalidate, onReady]);

  return null;
}

/**
 * Kept behind a dynamic import so the content-first Index never pays the
 * WebGL/R3F download cost until someone explicitly enters the room.
 */
export default function RoomScene({ isNight, onReady, onAssetProgress }: RoomSceneProps) {
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 720px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const sync = () => setCompact(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <Canvas
      shadows={sceneDebug.shadowsEnabled ? "variance" : false}
      // Avoid rendering four times as many pixels on dense phone screens.
      // Desktop retains its original cap and the scene/lighting are unchanged.
      dpr={[1, compact ? 1.4 : 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04 }}
      camera={{ position: HOME_CAM, fov: 36, near: 0.05, far: 60 }}
      onPointerMissed={() => focus(null)}
    >
      <color attach="background" args={[isNight ? "#31383b" : "#efeee9"]} />
      <Room isNight={isNight} />
      <SceneReady onReady={onReady} />
      <SceneAssetProgress onAssetProgress={onAssetProgress} />
    </Canvas>
  );
}
