import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });

export const CAT3D_FPS = 30;
export const CAT3D_DURATION = 150; // 5 s

const FUR = "#f39a4e";
const STRIPE = "#d9752d";
const CREAM = "#fde5c7";
const PINK = "#ff9aa8";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Fur: React.FC<{ color?: string }> = ({ color = FUR }) => (
  <meshStandardMaterial color={color} roughness={0.75} />
);

const Camera: React.FC<{ f: number }> = ({ f }) => {
  const camera = useThree((s) => s.camera);
  const a = interpolate(f, [0, CAT3D_DURATION], [-0.65, 0.65]);
  const r = interpolate(f, [0, CAT3D_DURATION], [8.2, 7.4]);
  camera.position.set(Math.sin(a) * r, 2.6, Math.cos(a) * r);
  camera.lookAt(0, 1.55, 0);
  camera.updateProjectionMatrix();
  return null;
};

const blinkAt = (f: number) => {
  for (const b of [42, 108]) {
    if (f >= b && f <= b + 8) return interpolate(f, [b, b + 4, b + 8], [1, 0.1, 1]);
  }
  return 1;
};

const Tail: React.FC<{ f: number }> = ({ f }) => {
  const sw = Math.sin(f / 7);
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.35, -0.85),
      new THREE.Vector3(0.55, 0.2, -1.2),
      new THREE.Vector3(1.15 + sw * 0.1, 0.45, -1.0 + sw * 0.15),
      new THREE.Vector3(1.35 + sw * 0.35, 1.15, -0.55 + sw * 0.3),
    ]);
    return { tube: new THREE.TubeGeometry(c, 64, 0.14, 20, false), tip: c.getPointAt(1) };
  }, [sw]);
  return (
    <>
      <mesh geometry={geo.tube}>
        <Fur />
      </mesh>
      <mesh position={geo.tip}>
        <sphereGeometry args={[0.15, 24, 24]} />
        <Fur color={STRIPE} />
      </mesh>
    </>
  );
};

const Eye: React.FC<{ x: number; blink: number }> = ({ x, blink }) => (
  <group position={[x, 0.1, 0.7]} scale={[1, blink, 1]}>
    <mesh scale={[1, 1.15, 0.6]}>
      <sphereGeometry args={[0.2, 32, 32]} />
      <meshStandardMaterial color="white" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0.1]} scale={[0.85, 1.1, 0.5]}>
      <sphereGeometry args={[0.13, 32, 32]} />
      <meshStandardMaterial color="#1f1f1f" roughness={0.2} />
    </mesh>
    <mesh position={[0.05, 0.07, 0.17]}>
      <sphereGeometry args={[0.04, 16, 16]} />
      <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.6} />
    </mesh>
  </group>
);

const Ear: React.FC<{ side: 1 | -1; twitch: number }> = ({ side, twitch }) => (
  <group position={[side * 0.52, 0.7, 0]} rotation={[-0.1, 0, -side * (0.35 + twitch)]}>
    <mesh>
      <coneGeometry args={[0.3, 0.6, 32]} />
      <Fur />
    </mesh>
    <mesh position={[0, -0.04, 0.12]} scale={[0.6, 0.7, 0.4]}>
      <coneGeometry args={[0.3, 0.6, 32]} />
      <meshStandardMaterial color={PINK} roughness={0.6} />
    </mesh>
  </group>
);

const Cat: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 12 } });
  const breathe = 1 + Math.sin(f / 9) * 0.02;
  const blink = blinkAt(f);
  const tilt = Math.sin(f / 18) * 0.13;
  const nod = Math.sin(f / 23) * 0.06;
  const twitch = f >= 75 && f <= 87 ? Math.sin(((f - 75) / 12) * Math.PI * 2) * 0.25 : 0;

  return (
    <group scale={pop}>
      {/* Body */}
      <group position={[0, 1.1, 0]} scale={[1, 1.15 * breathe, 0.9]}>
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <Fur />
        </mesh>
      </group>
      {/* Belly */}
      <mesh position={[0, 1.0, 0.52]} scale={[0.68, 0.85, 0.4]}>
        <sphereGeometry args={[1, 48, 48]} />
        <Fur color={CREAM} />
      </mesh>
      {/* Haunches */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.72, 0.5, -0.05]} scale={[0.38, 0.45, 0.6]}>
          <sphereGeometry args={[1, 32, 32]} />
          <Fur />
        </mesh>
      ))}
      {/* Front legs + paws */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.34, 0.5, 0.62]}>
            <capsuleGeometry args={[0.17, 0.55, 8, 20]} />
            <Fur />
          </mesh>
          <mesh position={[s * 0.34, 0.12, 0.78]} scale={[1, 0.6, 1.3]}>
            <sphereGeometry args={[0.21, 24, 24]} />
            <Fur color={CREAM} />
          </mesh>
        </group>
      ))}
      <Tail f={f} />

      {/* Head */}
      <group position={[0, 2.55, 0.15]} rotation={[nod, 0, tilt]}>
        <mesh scale={[1.1, 0.95, 0.95]}>
          <sphereGeometry args={[0.85, 64, 64]} />
          <Fur />
        </mesh>
        <Ear side={-1} twitch={0} />
        <Ear side={1} twitch={twitch} />
        {/* Muzzle */}
        <mesh position={[0, -0.24, 0.62]} scale={[1.2, 0.78, 0.75]}>
          <sphereGeometry args={[0.36, 32, 32]} />
          <Fur color={CREAM} />
        </mesh>
        <Eye x={-0.34} blink={blink} />
        <Eye x={0.34} blink={blink} />
        {/* Nose */}
        <mesh position={[0, -0.1, 0.9]} scale={[1.3, 0.85, 0.8]}>
          <sphereGeometry args={[0.075, 24, 24]} />
          <meshStandardMaterial color="#ff6f86" roughness={0.3} />
        </mesh>
        {/* Cheeks */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.55, -0.22, 0.58]} scale={[1, 0.7, 0.4]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color={PINK} roughness={0.8} transparent opacity={0.7} />
          </mesh>
        ))}
        {/* Whiskers */}
        {[-1, 1].map((s) =>
          [-0.12, 0, 0.12].map((dy) => (
            <mesh
              key={`${s}${dy}`}
              position={[s * 0.62, -0.25 + dy * 0.6, 0.72]}
              rotation={[0, s * 0.35, Math.PI / 2 + s * dy * 1.6]}
            >
              <cylinderGeometry args={[0.011, 0.011, 0.75, 6]} />
              <meshStandardMaterial color="#5a2e1e" />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
};

export const CatModel: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const title = spring({ frame: f - 18, fps, config: { damping: 14, stiffness: 200 } });
  const flash = interpolate(f, [0, 6], [0.6, 0], clamp);
  return (
    <AbsoluteFill
      style={{ fontFamily, background: "radial-gradient(circle at 50% 42%, #2a9d8f 0%, #12343b 78%)" }}
    >
      <AbsoluteFill style={{ top: -80 }}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 42 }} gl={{ alpha: true }}>
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 6, 6]} intensity={1.6} />
          <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#9fd3ff" />
          <Camera f={f} />
          {/* floor + soft shadow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <circleGeometry args={[2.6, 64]} />
            <meshStandardMaterial color="#1f6f68" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.25, 1, 1]}>
            <circleGeometry args={[1.1, 48]} />
            <meshBasicMaterial color="black" transparent opacity={0.22} />
          </mesh>
          <Cat f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 1540,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 120,
          fontWeight: 900,
          color: "white",
          WebkitTextStroke: "14px black",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(0,0,0,0.45)",
          transform: `scale(${0.6 + 0.4 * title})`,
          opacity: Math.min(1, title * 1.5),
        }}
      >
        MEET <span style={{ color: "#ffe14d" }}>MOCHI</span>
      </div>
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};
