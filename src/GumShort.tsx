import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", {
  weights: ["900"],
  subsets: ["latin"],
});

export const GUM_FPS = 30;
export const GUM_DURATION = 300; // 10 s

// Scene boundaries (frames)
const S2 = 75;
const S3 = 147;
const S4 = 222;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GUM = "#ff8fc7";

// Voiceover lines: start time and length in seconds (matches public/gum-voice.mp3)
const LINES = [
  { start: 0.3, dur: 1.36, text: "What happens if you swallow gum?" },
  { start: 2.6, dur: 1.44, text: "Your stomach can't digest it." },
  { start: 5.0, dur: 1.93, text: "But it won't stay inside you for seven years." },
  { start: 7.5, dur: 2.02, text: "It just passes through in a few days." },
];
const HIGHLIGHT = ["swallow", "gum?", "can't", "digest", "seven", "years.", "few", "days."];

/* ---------- camera ---------- */

const CameraRig: React.FC<{ pos: [number, number, number]; look: [number, number, number] }> = ({
  pos,
  look,
}) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
  return null;
};

const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.55} />
    <directionalLight position={[4, 6, 6]} intensity={1.6} />
    <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#9fd3ff" />
  </>
);

const GumPiece: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <mesh scale={scale}>
    <capsuleGeometry args={[0.35, 1.0, 12, 24]} />
    <meshPhysicalMaterial color={GUM} roughness={0.35} clearcoat={0.6} />
  </mesh>
);

/* ---------- scene 1: swallowing ---------- */

const SceneSwallow: React.FC<{ f: number }> = ({ f }) => {
  const open = interpolate(f, [0, 15, 58, 68], [0.25, 0.65, 0.65, 0.08], clamp);
  const gumY = interpolate(f, [8, 58], [4.2, -0.6], { ...clamp, easing: Easing.in(Easing.quad) });
  const gumScale = interpolate(f, [55, 64], [1, 0], clamp);
  const push = interpolate(f, [0, 75], [10, 8.6]);
  return (
    <>
      <CameraRig pos={[0, 0.6, push]} look={[0, 0.2, 0]} />
      <group position={[0, -0.7, 0]} scale={[1.1, open * 1.1, 1.1]}>
        <mesh>
          <torusGeometry args={[1.25, 0.38, 32, 96]} />
          <meshStandardMaterial color="#d93e5c" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, -0.1]}>
          <circleGeometry args={[1.25, 64]} />
          <meshStandardMaterial color="#3a0a16" />
        </mesh>
      </group>
      <group position={[0, gumY, 0.4]} rotation={[f * 0.05, f * 0.08, Math.PI / 2 + f * 0.03]}>
        <GumPiece scale={gumScale} />
      </group>
    </>
  );
};

/* ---------- scene 2: stomach ---------- */

const SceneStomach: React.FC<{ f: number }> = ({ f }) => {
  const t = f - S2;
  const angle = interpolate(t, [0, 72], [-0.35, 0.35]);
  const bounce = Math.abs(Math.sin(t / 6)) * 0.35;
  const bubbles = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({ x: ((i * 0.73) % 2.4) - 1.2, z: ((i * 0.41) % 1) - 0.5, off: i * 7, r: 0.07 + (i % 3) * 0.04 })),
    [],
  );
  return (
    <>
      <CameraRig pos={[Math.sin(angle) * 10, 0.5, Math.cos(angle) * 10]} look={[0, 0, 0]} />
      <group rotation={[0, 0, 0.35]} scale={[1.25, 1, 0.85]}>
        {/* inner wall */}
        <mesh>
          <sphereGeometry args={[2.3, 64, 64]} />
          <meshStandardMaterial color="#8a1f3b" side={THREE.BackSide} roughness={0.8} />
        </mesh>
        {/* outer glassy wall */}
        <mesh>
          <sphereGeometry args={[2.32, 64, 64]} />
          <meshPhysicalMaterial color="#ff7a99" transparent opacity={0.28} roughness={0.2} depthWrite={false} />
        </mesh>
      </group>
      {/* esophagus */}
      <mesh position={[-1.3, 2.6, 0]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.45, 0.45, 2.4, 32]} />
        <meshStandardMaterial color="#e26b88" roughness={0.6} />
      </mesh>
      {/* acid pool */}
      <mesh position={[0, -1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 64]} />
        <meshStandardMaterial color="#9be564" emissive="#5fae2a" emissiveIntensity={0.4} transparent opacity={0.85} />
      </mesh>
      {bubbles.map((b, i) => {
        const y = -1.1 + (((t + b.off) * 0.035) % 2.2);
        return (
          <mesh key={i} position={[b.x, y, b.z]}>
            <sphereGeometry args={[b.r, 16, 16]} />
            <meshStandardMaterial color="#c7ff8f" emissive="#7bd93a" emissiveIntensity={0.6} transparent opacity={0.85} />
          </mesh>
        );
      })}
      <group position={[0, -0.75 + bounce, 0.2]} rotation={[0.3, t * 0.06, Math.PI / 2 + Math.sin(t / 8) * 0.2]}>
        <GumPiece />
      </group>
    </>
  );
};

/* ---------- scene 3: the 7-year myth ---------- */

const SceneClock: React.FC<{ f: number }> = ({ f }) => {
  const t = f - S3;
  const pop = spring({ frame: t, fps: GUM_FPS, config: { damping: 12 } });
  const speed = interpolate(t, [0, 40, 75], [0.15, 0.6, 0.6], clamp);
  const minute = -t * speed;
  return (
    <>
      <CameraRig pos={[0, 0.2, interpolate(t, [0, 75], [11, 10])]} look={[0, 0.2, 0]} />
      <group scale={pop} rotation={[0.15, -0.25, 0]} position={[0, 0.2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2, 2, 0.35, 96]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.5} />
        </mesh>
        <mesh>
          <torusGeometry args={[2, 0.18, 24, 96]} />
          <meshStandardMaterial color="#2d3142" metalness={0.3} roughness={0.4} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 1.65, Math.cos(a) * 1.65, 0.2]} rotation={[0, 0, -a]}>
              <boxGeometry args={[0.08, i % 3 === 0 ? 0.35 : 0.18, 0.05]} />
              <meshStandardMaterial color="#2d3142" />
            </mesh>
          );
        })}
        <group rotation={[0, 0, minute]} position={[0, 0, 0.25]}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[0.12, 1.4, 0.06]} />
            <meshStandardMaterial color="#2d3142" />
          </mesh>
        </group>
        <group rotation={[0, 0, minute / 12]} position={[0, 0, 0.3]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.16, 0.9, 0.06]} />
            <meshStandardMaterial color="#e63946" />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.35]}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color="#e63946" />
        </mesh>
      </group>
      <group position={[1.7, -2.3, 0.8]} rotation={[0.4, t * 0.05, 0.5]}>
        <GumPiece scale={0.8} />
      </group>
    </>
  );
};

/* ---------- scene 4: through the intestines ---------- */

const SceneIntestine: React.FC<{ f: number }> = ({ f }) => {
  const t = f - S4;
  const { curve, geo } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-2.2, 3.6, 0),
      new THREE.Vector3(2.0, 2.9, 0.3),
      new THREE.Vector3(2.1, 1.7, -0.2),
      new THREE.Vector3(-2.0, 1.1, 0.3),
      new THREE.Vector3(-2.1, -0.1, -0.2),
      new THREE.Vector3(2.0, -0.7, 0.3),
      new THREE.Vector3(2.1, -1.9, -0.2),
      new THREE.Vector3(-1.9, -2.5, 0.3),
      new THREE.Vector3(-1.6, -4.2, 0),
    ];
    const c = new THREE.CatmullRomCurve3(pts);
    return { curve: c, geo: new THREE.TubeGeometry(c, 300, 0.5, 32, false) };
  }, []);
  const p = interpolate(t, [4, 70], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const pos = curve.getPointAt(p);
  return (
    <>
      <CameraRig pos={[0, 0, interpolate(t, [0, 78], [14, 13])]} look={[0, -0.2, 0]} />
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#f28aa3" transparent opacity={0.45} roughness={0.3} depthWrite={false} />
      </mesh>
      <mesh position={pos} scale={[0.32, 0.32, 0.32]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial color={GUM} roughness={0.35} clearcoat={0.6} />
      </mesh>
    </>
  );
};

/* ---------- overlays ---------- */

const BG: Record<number, string> = {
  0: "radial-gradient(circle at 50% 40%, #2a9d8f 0%, #12343b 75%)",
  1: "radial-gradient(circle at 50% 45%, #5a1830 0%, #1a0710 80%)",
  2: "radial-gradient(circle at 50% 40%, #3d5a80 0%, #141b2d 80%)",
  3: "radial-gradient(circle at 50% 45%, #6b2d5c 0%, #1d0b1a 80%)",
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = f / fps;
  const idx = LINES.findIndex((l, i) => sec >= l.start - 0.1 && (i === LINES.length - 1 || sec < LINES[i + 1].start - 0.1));
  if (idx < 0) return null;
  const line = LINES[idx];
  const words = line.text.split(" ");
  const totalChars = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  const timed = words.map((w) => {
    const s = line.start + (acc / totalChars) * line.dur;
    acc += w.length + 1;
    return { w, s };
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1280,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "10px 24px",
      }}
    >
      {timed.map(({ w, s }, i) => {
        const wf = (sec - s) * fps;
        if (wf < 0) return null;
        const pop = spring({ frame: wf, fps, config: { damping: 14, stiffness: 220 } });
        const next = timed[i + 1];
        const active = !next || sec < next.s;
        const hl = HIGHLIGHT.includes(w.toLowerCase());
        return (
          <span
            key={i}
            style={{
              fontSize: 104,
              fontWeight: 900,
              lineHeight: 1.1,
              textTransform: "uppercase",
              color: hl ? "#ffe14d" : "white",
              WebkitTextStroke: "14px black",
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(0,0,0,0.45)",
              transform: `scale(${(0.6 + 0.4 * pop) * (active ? 1.08 : 1)})`,
              display: "inline-block",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{ text: string; color: string; start: number; top: number }> = ({
  text,
  color,
  start,
  top,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < start) return null;
  const s = spring({ frame: f - start, fps, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontSize: 86,
          fontWeight: 900,
          color,
          border: `14px solid ${color}`,
          borderRadius: 28,
          padding: "6px 40px",
          transform: `rotate(-8deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`,
          opacity: Math.min(1, s * 1.5),
          background: "rgba(0,0,0,0.35)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const GumShort: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = f < S2 ? 0 : f < S3 ? 1 : f < S4 ? 2 : 3;
  const cuts = [S2, S3, S4];
  const flash = cuts.reduce((m, c) => (f >= c ? Math.max(m, interpolate(f, [c, c + 7], [0.7, 0], clamp)) : m), 0);

  return (
    <AbsoluteFill style={{ fontFamily, background: BG[scene] }}>
      <Audio src={staticFile("gum-voice.mp3")} />
      <AbsoluteFill style={{ top: -120 }}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 42, position: [0, 0, 10] }} gl={{ alpha: true }}>
          <Lights />
          {scene === 0 && <SceneSwallow f={f} />}
          {scene === 1 && <SceneStomach f={f} />}
          {scene === 2 && <SceneClock f={f} />}
          {scene === 3 && <SceneIntestine f={f} />}
        </ThreeCanvas>
      </AbsoluteFill>
      {scene === 1 && <Stamp text="CAN'T DIGEST" color="#9be564" start={S2 + 28} top={180} />}
      {scene === 2 && <Stamp text="MYTH!" color="#ff4d5e" start={S3 + 40} top={180} />}
      {scene === 3 && <Stamp text="PASSES ✓" color="#ffe14d" start={S4 + 30} top={180} />}
      <Captions />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};
