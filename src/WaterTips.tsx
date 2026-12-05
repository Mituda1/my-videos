import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "900"],
  subsets: ["latin"],
});

// Timing (30 fps): 120 + 3*150 + 110 - 4*20 = 600 frames = 20 s
export const FPS = 30;
const INTRO = 120;
const TIP = 150;
const OUTRO = 110;
const FADE = 20;
export const DURATION = INTRO + TIP * 3 + OUTRO - FADE * 4;

const TIPS = [
  {
    title: "Start your day with a glass",
    body: "Drink water right after you wake up to rehydrate.",
  },
  {
    title: "Carry a bottle everywhere",
    body: "If it's in reach, you'll sip all day without thinking.",
  },
  {
    title: "Eat your water too",
    body: "Cucumber, watermelon and oranges are over 85% water.",
  },
];

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const bubbles = Array.from({ length: 14 }, (_, i) => {
    const x = (i * 137) % 1080;
    const size = 20 + ((i * 53) % 70);
    const speed = 1.2 + (i % 5) * 0.5;
    const y = 1920 + 200 - ((frame * speed + i * 260) % 2300);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: size,
          height: size,
          borderRadius: "50%",
          border: "3px solid rgba(255,255,255,0.18)",
          background: "rgba(255,255,255,0.05)",
        }}
      />
    );
  });
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0b3d91 0%, #0a6fb8 55%, #19a7ce 100%)",
      }}
    >
      {bubbles}
    </AbsoluteFill>
  );
};

const SlideIn: React.FC<{
  delay: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const x = interpolate(p, [0, 1], [-140, 0]);
  return (
    <div style={{ transform: `translateX(${x}px)`, opacity: p, ...style }}>
      {children}
    </div>
  );
};

const Intro: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "center", padding: 90 }}>
    <SlideIn delay={5}>
      <div style={{ fontSize: 60, fontWeight: 600, color: "#bfe9ff", letterSpacing: 4 }}>
        STAY HYDRATED
      </div>
    </SlideIn>
    <SlideIn delay={14}>
      <div style={{ fontSize: 150, fontWeight: 900, color: "white", lineHeight: 1.05, marginTop: 20 }}>
        3 Tips to Drink More Water
      </div>
    </SlideIn>
  </AbsoluteFill>
);

const Tip: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tip = TIPS[index];
  const badge = spring({ frame, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: 90 }}>
      <div
        style={{
          width: 190,
          height: 190,
          borderRadius: "50%",
          background: "white",
          color: "#0a6fb8",
          fontSize: 120,
          fontWeight: 900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${badge})`,
          marginBottom: 60,
        }}
      >
        {index + 1}
      </div>
      <SlideIn delay={8}>
        <div style={{ fontSize: 120, fontWeight: 900, color: "white", lineHeight: 1.08 }}>
          {tip.title}
        </div>
      </SlideIn>
      <SlideIn delay={22} style={{ marginTop: 50 }}>
        <div style={{ fontSize: 58, fontWeight: 600, color: "#dff4ff", lineHeight: 1.3 }}>
          {tip.body}
        </div>
      </SlideIn>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 90, textAlign: "center" }}>
    <SlideIn delay={5}>
      <div style={{ fontSize: 210, lineHeight: 1 }}>💧</div>
    </SlideIn>
    <SlideIn delay={12}>
      <div style={{ fontSize: 130, fontWeight: 900, color: "white", marginTop: 30, lineHeight: 1.05 }}>
        Drink up!
      </div>
    </SlideIn>
    <SlideIn delay={22}>
      <div style={{ fontSize: 56, fontWeight: 600, color: "#dff4ff", marginTop: 30 }}>
        Follow for more healthy tips
      </div>
    </SlideIn>
  </AbsoluteFill>
);

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const w = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 14, width: `${w}%`, background: "rgba(255,255,255,0.85)" }} />
  );
};

export const WaterTips: React.FC = () => {
  const t = () => (
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />
  );
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Background />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={INTRO}>
          <Intro />
        </TransitionSeries.Sequence>
        {t()}
        <TransitionSeries.Sequence durationInFrames={TIP}>
          <Tip index={0} />
        </TransitionSeries.Sequence>
        {t()}
        <TransitionSeries.Sequence durationInFrames={TIP}>
          <Tip index={1} />
        </TransitionSeries.Sequence>
        {t()}
        <TransitionSeries.Sequence durationInFrames={TIP}>
          <Tip index={2} />
        </TransitionSeries.Sequence>
        {t()}
        <TransitionSeries.Sequence durationInFrames={OUTRO}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <ProgressBar />
    </AbsoluteFill>
  );
};
