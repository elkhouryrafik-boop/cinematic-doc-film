// cinematic-doc-film — battle-tested Remotion components. Drop into src/, import what you need.
// Generalized from a shipped film. Comp: 1920x1080 @ 30fps. Put media in public/.
import {
  AbsoluteFill, Sequence, Audio, Img, OffthreadVideo, staticFile,
  interpolate, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Cinzel";

const { fontFamily } = loadFont();                 // serif for numbers/titles
const SANS = "Inter, -apple-system, 'Segoe UI', Roboto, sans-serif";
const CREAM = "#ece7db", INK = "#0e0f0d";

// fade in (12f) + hold + out (last `hold` frames). Don't use for sequences shorter than ~2*hold.
const fade = (frame: number, dur: number, hold: number) =>
  interpolate(frame, [0, 12, dur - hold, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// ---- VO: the user's voice clip at full level. Place in a Sequence at the beat offset. ----
export const VO: React.FC<{ src: string }> = ({ src }) => <Audio src={staticFile(src)} volume={1} />;

// ---- Music/SFX bed: loop + volume curve. <Music src="audio/x.mp3" peak={0.14}/> at comp top level. ----
export const Music: React.FC<{ src: string; peak?: number; outAt: number; end: number }> = ({ src, peak = 0.14, outAt, end }) => (
  <Audio src={staticFile(src)} loop volume={(f) => interpolate(f, [0, 120, outAt, end], [0, peak, peak, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
);

// ---- Ortho: real aerial/photo with slow Ken-Burns. Same bbox across years → hard-cut, NEVER dissolve. ----
export const Ortho: React.FC<{ src: string; zoomFrom?: number; zoomTo?: number }> = ({ src, zoomFrom = 1.06, zoomTo = 1.0 }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}><Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} /></AbsoluteFill>;
};

// ---- Clip: a generated/stock video that already has motion (i2v, t2v). No extra zoom. Optional cool/warm grade. ----
export const Clip: React.FC<{ src: string; grade?: string }> = ({ src, grade }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = fade(frame, durationInFrames, 18);
  return <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden", opacity: o }}>
    <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    {grade && <AbsoluteFill style={{ background: grade, mixBlendMode: "multiply" }} />}
  </AbsoluteFill>;
};

// ---- Archival: real PD/CC photo, Ken-Burns, italic caption + tiny credit. ----
export const Archival: React.FC<{ src: string; caption?: string; credit?: string; kenIn?: number; kenOut?: number }> = ({ src, caption, credit, kenIn = 1.0, kenOut = 1.1 }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = fade(frame, durationInFrames, 18);
  const scale = interpolate(frame, [0, durationInFrames], [kenIn, kenOut], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden", opacity: o }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
    {caption && <Caption text={caption} source={credit} />}
  </AbsoluteFill>;
};

// ---- Caption: lower-left italic + tiny credit bottom-right. (CC/PD attribution goes in `source`.) ----
export const Caption: React.FC<{ text: string; source?: string }> = ({ text, source }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = fade(frame, durationInFrames, 18);
  return <>
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-start", opacity: o, pointerEvents: "none" }}>
      <div style={{ margin: "0 0 92px 80px", fontFamily: SANS, fontSize: 26, fontStyle: "italic", color: "rgba(236,231,219,0.85)", textShadow: "0 2px 12px #000" }}>{text}</div>
    </AbsoluteFill>
    {source && <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-end", opacity: o, pointerEvents: "none" }}>
      <div style={{ margin: "0 26px 18px 0", fontFamily: SANS, fontSize: 13, color: "rgba(236,231,219,0.3)" }}>{source}</div>
    </AbsoluteFill>}
  </>;
};

// ---- DateStamp: big burned year, top-left (for the orthophoto evidence sequence). ----
export const DateStamp: React.FC<{ year: string }> = ({ year }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-start" }}>
    <div style={{ margin: "72px 0 0 80px", fontFamily, color: CREAM, fontSize: 90, fontWeight: 600, letterSpacing: "0.06em", opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }), textShadow: "0 2px 20px rgba(0,0,0,0.7)" }}>{year}</div>
  </AbsoluteFill>;
};

// ---- Counter: animated number from keyframes [[localFrame,value],...] + label. Real data only. ----
export const Counter: React.FC<{ keyframes: [number, number][]; label: string }> = ({ keyframes, label }) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame, keyframes.map((k) => k[0]), keyframes.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ textAlign: "center" }}>
      <div style={{ fontFamily, color: CREAM, fontSize: 150, fontWeight: 600, fontVariantNumeric: "tabular-nums", textShadow: "0 2px 30px rgba(0,0,0,0.85)" }}>{Math.round(value).toLocaleString("en-US")}</div>
      <div style={{ fontFamily: SANS, color: "rgba(236,231,219,0.75)", fontSize: 30, letterSpacing: "0.18em", textTransform: "uppercase", marginTop: 8, textShadow: "0 2px 14px #000" }}>{label}</div>
    </div>
  </AbsoluteFill>;
};

// ---- MapOverlay: REAL aerial basemap + SVG vectors (deterministic — NEVER live deck.gl/WebGL). ----
// Pass features in normalized 0..1 coords (compute with pyproj, see recipes.md). Animate a line drawing in.
export const MapOverlay: React.FC<{ basemap: string; markers?: { x: number; y: number; label: string; color?: string }[]; line?: { from: [number, number]; to: [number, number]; label?: string } }> = ({ basemap, markers = [], line }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const X = (f: number) => f * 1920, Y = (f: number) => f * 1080;
  const p = interpolate(frame, [12, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const reveal = interpolate(frame, [70, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      <Img src={staticFile(basemap)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 45%, transparent 40%, rgba(0,0,0,0.5) 100%)" }} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", width: "100%", height: "100%" }}>
        {line && (() => { const a = [X(line.from[0]), Y(line.from[1])], b = [X(line.to[0]), Y(line.to[1])], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          return <><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#ff3b30" strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
            {line.label && <text x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 40} fontFamily={SANS} fontSize={34} fontWeight={600} fill="#ff6b61" opacity={p} textAnchor="middle" style={{ textShadow: "0 2px 12px #000" }}>{line.label}</text>}</>;
        })()}
        {markers.map((m, i) => <g key={i} opacity={Math.min(1, reveal + 0.1)}>
          <circle cx={X(m.x)} cy={Y(m.y)} r={7} fill={m.color || "#7fe9d6"} />
          <text x={X(m.x) + 18} y={Y(m.y) + 8} fontFamily={SANS} fontSize={28} fill="#dffbf4" style={{ textShadow: "0 2px 10px #000" }}>{m.label}</text>
        </g>)}
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ---- DataLayer: dark real-aerial base + a glowing hotspot (for showing a metric over a place). ----
export const DataLayer: React.FC<{ basemap: string; at: [number, number]; color: string; title: string; sub: string }> = ({ basemap, at, color, title, sub }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = fade(frame, durationInFrames, 16);
  const grow = interpolate(frame, [0, 45], [0.4, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 10);
  return <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden", opacity: o }}>
    <Img src={staticFile(basemap)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.45) brightness(0.4)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${at[0] * 100}% ${at[1] * 100}%, ${color}${Math.round(grow * 160).toString(16).padStart(2, "0")} 0%, transparent ${26 + 7 * pulse}%)` }} />
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "flex-start" }}>
      <div style={{ margin: "70px 0 0 80px" }}>
        <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(236,231,219,0.55)" }}>{sub}</div>
        <div style={{ fontFamily, fontSize: 52, fontWeight: 600, color: CREAM, marginTop: 8, textShadow: "0 2px 18px #000" }}>{title}</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ---- CenterText: title/end card on black. ----
export const CenterText: React.FC<{ lines: string[]; size?: number }> = ({ lines, size = 64 }) => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = fade(frame, durationInFrames, 30);
  return <AbsoluteFill style={{ backgroundColor: INK, justifyContent: "center", alignItems: "center", opacity: o }}>
    <div style={{ textAlign: "center", padding: "0 120px" }}>{lines.map((l, i) => <div key={i} style={{ fontFamily, color: CREAM, fontSize: size, fontWeight: 600, letterSpacing: "0.08em", lineHeight: 1.5 }}>{l}</div>)}</div>
  </AbsoluteFill>;
};

// ---- GlobalFade: black in/out at the very start/end. Put last in the comp. ----
export const GlobalFade: React.FC = () => {
  const frame = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [0, 24, durationInFrames - 30, durationInFrames - 1], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: INK, opacity: o, pointerEvents: "none" }} />;
};
