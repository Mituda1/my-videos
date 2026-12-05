import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", {
  weights: ["900"],
  subsets: ["latin"],
});

export const CAT_FPS = 30;
export const CAT_DURATION = 300; // 10 s

const FLOOR = 1400;
const CAT_X = 540;
const BALL_R = 70;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Yarn ball x position over time: rolls in, gets swatted, flies off to the right.
const ballX = (f: number) => {
  if (f < 160) {
    return interpolate(f, [55, 120], [1250, 830], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
  }
  return interpolate(f, [160, 215], [830, 1350], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
};

const blink = (f: number) => {
  for (const b of [45, 135, 265]) {
    if (f >= b && f <= b + 8) {
      return interpolate(f, [b, b + 4, b + 8], [1, 0.08, 1]);
    }
  }
  return 1;
};

const Heart: React.FC<{ x: number; start: number; color: string }> = ({ x, start, color }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0) return null;
  const y = 1000 - t * 6;
  const opacity = interpolate(t, [0, 8, 45, 60], [0, 1, 1, 0], clamp);
  const s = interpolate(t, [0, 10], [0.3, 1], clamp);
  const sway = Math.sin(t / 6) * 20;
  return (
    <g transform={`translate(${x + sway} ${y}) scale(${s})`} opacity={opacity}>
      <path
        d="M0 25 C -45 -10, -25 -45, 0 -20 C 25 -45, 45 -10, 0 25 Z"
        fill={color}
        transform="scale(1.6)"
      />
    </g>
  );
};

export const CatPlay: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cat pops in
  const pop = spring({ frame: f - 3, fps, config: { damping: 11 } });

  // Happy hop after the swat
  const hopT = interpolate(f, [205, 235], [0, 1], clamp);
  const hopY = -Math.sin(Math.PI * hopT) * 150;
  const squash = f > 233 && f < 245 ? interpolate(f, [233, 238, 245], [1, 0.9, 1]) : 1;

  // Breathing + tail swish
  const breathe = 1 + Math.sin(f / 10) * 0.015;
  const tailAngle = Math.sin(f / 9) * 14 + (f > 150 && f < 240 ? Math.sin(f / 3) * 10 : 0);

  // Swat with the paw
  const swat = interpolate(f, [148, 157, 172], [0, 1, 0], clamp);
  const pawX = 70 + swat * 165;
  const pawY = -15 - swat * 70;
  const headTilt = interpolate(f, [130, 150, 175, 200], [0, -8, 6, 0], clamp);

  // Eyes follow the ball
  const bx = ballX(f);
  const lookX = interpolate(bx, [CAT_X - 400, CAT_X + 400], [-16, 16], clamp);
  const lookY = f > 55 && f < 215 ? 6 : 0;
  const eyeScale = blink(f);
  // Big excited pupils right before the swat
  const pupilR = interpolate(f, [110, 140, 180, 210], [22, 30, 30, 22], clamp);

  // Ball roll angle from distance travelled
  const ballAngle = ((bx - 1250) / BALL_R) * (180 / Math.PI);

  const titleP = spring({ frame: f - 8, fps, config: { damping: 200 } });
  const bubble = spring({ frame: f - 238, fps, config: { damping: 10 } });
  const shadowScale = 1 - (Math.abs(hopY) / 150) * 0.35;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffeede" />
            <stop offset="1" stopColor="#ffd2b8" />
          </linearGradient>
        </defs>

        {/* Room */}
        <rect x="0" y="0" width="1080" height={FLOOR} fill="url(#wall)" />
        <rect x="0" y={FLOOR} width="1080" height={1920 - FLOOR} fill="#c98563" />
        <rect x="0" y={FLOOR} width="1080" height="16" fill="#a86a4c" />
        <ellipse cx="540" cy="1560" rx="460" ry="90" fill="#e9b48f" />
        {/* Picture frame */}
        <rect x="700" y="560" width="230" height="180" rx="10" fill="#8a5a44" />
        <rect x="720" y="580" width="190" height="140" fill="#9fd8e8" />
        <circle cx="860" cy="620" r="22" fill="#ffd36b" />
        <path d="M720 720 L790 650 L840 700 L870 675 L910 720 Z" fill="#6fbf73" />

        {/* Title */}
        <text
          x="540"
          y={330 + (1 - titleP) * -60}
          textAnchor="middle"
          fontSize="120"
          fontWeight="900"
          fill="#7a3e2a"
          opacity={titleP}
        >
          Kitty Playtime
        </text>

        {/* Shadow */}
        <ellipse
          cx={CAT_X}
          cy={FLOOR + 6}
          rx={220 * shadowScale * pop}
          ry={28 * shadowScale * pop}
          fill="rgba(0,0,0,0.18)"
        />

        {/* Yarn ball */}
        <g transform={`translate(${bx} ${FLOOR - BALL_R}) rotate(${ballAngle})`}>
          <circle cx="0" cy="0" r={BALL_R} fill="#e8577a" />
          <path d="M-60 -30 Q 0 -70 60 -30 M-68 0 Q 0 -40 68 0 M-60 30 Q 0 -10 60 30 M-30 -62 Q 20 0 -25 64" stroke="#b83358" strokeWidth="7" fill="none" />
        </g>
        <path
          d={`M${bx + BALL_R - 10} ${FLOOR - 20} Q ${bx + 140} ${FLOOR + 30} ${bx + 230} ${FLOOR + 10}`}
          stroke="#e8577a"
          strokeWidth="7"
          fill="none"
        />

        {/* Cat */}
        <g transform={`translate(${CAT_X} ${FLOOR + hopY}) scale(${pop * (2 - squash)} ${pop * squash})`}>
          {/* Tail */}
          <g transform={`rotate(${tailAngle} 150 -70)`}>
            <path
              d="M150 -70 C 280 -90, 300 -230, 250 -330"
              stroke="#e8893f"
              strokeWidth="46"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M268 -270 C 262 -300, 255 -315, 250 -330"
              stroke="#b85f22"
              strokeWidth="46"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Body */}
          <g transform={`scale(1 ${breathe})`}>
            <ellipse cx="0" cy="-180" rx="190" ry="200" fill="#f39a4e" />
            <path d="M-170 -250 Q -120 -240 -100 -200" stroke="#d9752d" strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M170 -250 Q 120 -240 100 -200" stroke="#d9752d" strokeWidth="16" fill="none" strokeLinecap="round" />
            <ellipse cx="0" cy="-140" rx="110" ry="140" fill="#fde5c7" />
          </g>

          {/* Paws */}
          <ellipse cx="-70" cy="-15" rx="58" ry="36" fill="#f39a4e" />
          {swat > 0.01 && (
            <path
              d={`M110 -170 Q ${(110 + pawX) / 2 + 20} ${(-170 + pawY) / 2 - 40} ${pawX} ${pawY}`}
              stroke="#f39a4e"
              strokeWidth="62"
              strokeLinecap="round"
              fill="none"
            />
          )}
          <ellipse cx={pawX} cy={pawY} rx="58" ry="36" fill="#f39a4e" />
          <path d={`M${pawX - 20} ${pawY + 10} v 14 M${pawX} ${pawY + 12} v 16 M${pawX + 20} ${pawY + 10} v 14`} stroke="#d9752d" strokeWidth="6" strokeLinecap="round" />
          <path d="M-90 -5 v 14 M-70 -3 v 16 M-50 -5 v 14" stroke="#d9752d" strokeWidth="6" strokeLinecap="round" />

          {/* Head */}
          <g transform={`translate(0 -420) rotate(${headTilt})`}>
            {/* Ears */}
            <path d="M-155 -50 L-125 -225 L-30 -145 Z" fill="#f39a4e" />
            <path d="M155 -50 L125 -225 L30 -145 Z" fill="#f39a4e" />
            <path d="M-128 -80 L-115 -180 L-60 -135 Z" fill="#ffb3b3" />
            <path d="M128 -80 L115 -180 L60 -135 Z" fill="#ffb3b3" />

            <circle cx="0" cy="0" r="170" fill="#f39a4e" />
            {/* Stripes */}
            <path d="M-40 -165 L-28 -110 M0 -170 L0 -105 M40 -165 L28 -110" stroke="#d9752d" strokeWidth="16" strokeLinecap="round" />
            {/* Cheeks */}
            <ellipse cx="0" cy="70" rx="110" ry="70" fill="#fde5c7" />
            <circle cx="-105" cy="50" r="24" fill="#ff9aa2" opacity="0.5" />
            <circle cx="105" cy="50" r="24" fill="#ff9aa2" opacity="0.5" />

            {/* Eyes */}
            {[-65, 65].map((ex) => (
              <g key={ex} transform={`translate(${ex} -15) scale(1 ${eyeScale})`}>
                <ellipse cx="0" cy="0" rx="40" ry="48" fill="white" />
                <circle cx={lookX} cy={lookY} r={pupilR} fill="#2b2b2b" />
                <circle cx={lookX + 8} cy={lookY - 10} r="8" fill="white" />
              </g>
            ))}

            {/* Nose + mouth */}
            <path d="M-16 40 L16 40 L0 58 Z" fill="#ff7a8a" />
            <path d="M0 58 Q -18 82 -38 70 M0 58 Q 18 82 38 70" stroke="#7a3e2a" strokeWidth="6" fill="none" strokeLinecap="round" />

            {/* Whiskers */}
            <path
              d="M-80 50 L-200 30 M-80 65 L-205 70 M-80 80 L-195 110 M80 50 L200 30 M80 65 L205 70 M80 80 L195 110"
              stroke="#7a3e2a"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Meow bubble */}
        {f >= 238 && (
          <g transform={`translate(800 760) scale(${bubble})`}>
            <rect x="-170" y="-85" width="340" height="170" rx="60" fill="white" />
            <path d="M-110 70 L-170 150 L-50 80 Z" fill="white" />
            <text x="0" y="30" textAnchor="middle" fontSize="88" fontWeight="900" fill="#e8577a">
              Meow!
            </text>
          </g>
        )}

        {/* Hearts */}
        <Heart x={170} start={245} color="#ff6b8b" />
        <Heart x={280} start={255} color="#ff8fa8" />
        <Heart x={130} start={268} color="#ff6b8b" />
      </svg>
    </AbsoluteFill>
  );
};
