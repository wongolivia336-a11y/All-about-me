import { useCompactRoom } from "../interaction/useCompactRoom";
import { type ReactNode, Suspense, useEffect, useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import { CanvasTexture, LinearFilter } from "three";
import { CameraRig } from "./CameraRig";
import { ReadingChair } from "./Chair";
import { Devices } from "./Devices";
import { Marshall } from "./Marshall";
import { DeskProps } from "./Objects";
import { PostFX } from "./PostFX";
import { PosterWall } from "./PosterWall";
import { Corkboard } from "./Shelf";
import { ShellWindow } from "./Shell";
import { ChiselRoomModel } from "./ChiselRoomModel";
import { Studio } from "./Studio";
import { Whiteboard } from "./Whiteboard";
import { Workbench } from "./Workbench";
import { SceneDebug } from "./SceneDebug";
import { sceneDebug } from "./debug";

interface RoomProps {
  isNight: boolean;
  children?: ReactNode;
}

export function Room({ isNight, children }: RoomProps) {
  const compact = useCompactRoom();
  return (
    <Suspense fallback={null}>
      <Studio isNight={isNight} />
      <group name="architecture" userData={{ debugBounds: true }}>
        <ChiselRoomModel />
        {!compact && <WetFloorReflection />}
        <ShellWindow isNight={isNight} />
      </group>
      <group name="furnishings" userData={{ debugBounds: true }}>
        <Devices />
        <DeskProps />
        <Workbench />
        <Marshall />
        <Corkboard />
        <Whiteboard />
        <PosterWall />
        <ReadingChair />
      </group>
      <CameraRig />
      {/* Readiness depends on the actual models, not the empty Suspense fallback. */}
      {children}
      {sceneDebug.postFXEnabled && <PostFX />}
      <SceneDebug />
    </Suspense>
  );
}

/** A restrained, local wet sheen catches a real-time reflection below the window light. */
function WetFloorReflection() {
  const alphaMap = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D is unavailable for the floor sheen.");
    const gradient = context.createRadialGradient(128, 128, 22, 128, 128, 126);
    gradient.addColorStop(0, "rgb(190,190,190)");
    gradient.addColorStop(0.55, "rgb(138,138,138)");
    gradient.addColorStop(1, "rgb(0,0,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    return texture;
  }, []);

  useEffect(() => () => alphaMap.dispose(), [alphaMap]);

  return (
    <mesh
      position={[-1.2, 0.003, 0.38]}
      rotation={[-Math.PI / 2, 0, -0.12]}
      scale={[0.78, 0.43, 1]}
      renderOrder={2}
    >
      <circleGeometry args={[1, 64]} />
      <MeshReflectorMaterial
        alphaMap={alphaMap}
        transparent
        opacity={0.28}
        color="#bfc4c1"
        metalness={0.04}
        roughness={0.36}
        mirror={0.16}
        mixBlur={0.84}
        mixStrength={0.28}
        resolution={256}
        blur={[5, 12]}
        depthScale={0}
        minDepthThreshold={0.45}
        maxDepthThreshold={0.95}
      />
    </mesh>
  );
}
