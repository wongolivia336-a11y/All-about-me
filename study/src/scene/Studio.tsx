import { useCompactRoom } from "../interaction/useCompactRoom";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

interface StudioProps {
  isNight: boolean;
}

/** Soft, directional daylight tuned to the approved Chisel room study. */
export function Studio({ isNight }: StudioProps) {
  const compact = useCompactRoom();
  const shadowSize = compact ? 1024 : 2048;
  // The composer presents linear highlights without the renderer's ACES curve.
  // Leave headroom for the sunlit floor and keep the woven rug visible.
  const daylight = isNight ? 0.17 : 0.7;
  const environment = isNight ? 0.22 : 0.8;

  return (
    <>
      <hemisphereLight args={[isNight ? "#cedbff" : "#fff6e9", "#8a8692", isNight ? 0.15 : 0.5]} />
      <ambientLight color="#fff4e6" intensity={isNight ? 0.025 : 0.14} />

      <directionalLight
        castShadow
        position={[-4.2, 7.4, 3.2]}
        intensity={2.7 * daylight}
        color={isNight ? "#dce3ff" : "#ffebcd"}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.018}
        shadow-camera-near={0.1}
        shadow-camera-far={18}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />

      <directionalLight
        position={[-4, 2.5, 1.5]}
        intensity={0.48 * daylight}
        color="#d5e5ee"
      />

      <Environment key={isNight ? "night" : "day"} resolution={compact ? 128 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8 * environment}
          position={[0, 4, -1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 4, 1]}
          color="#fff6ef"
        />
        <Lightformer
          form="rect"
          intensity={1.8 * environment}
          position={[-4, 1.8, 0.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 3, 1]}
          color="#dceaff"
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 1.15 : 1.35}
          position={[3.5, 1.4, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 2, 1]}
          color="#ffd9ad"
        />
        <Lightformer
          form="rect"
          intensity={2.5 * environment}
          position={[-1.2, 2.4, 1.6]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[3, 0.25, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8 * environment}
          position={[1.6, 2.2, 1.4]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[2, 0.2, 1]}
        />
      </Environment>

      <ContactShadows
        position={[0, 0.002, -0.9]}
        scale={7}
        frames={1}
        resolution={compact ? 512 : 1024}
        blur={2.6}
        opacity={isNight ? 0.34 : 0.44}
        far={2.2}
        color="#4a3a2a"
      />
    </>
  );
}
