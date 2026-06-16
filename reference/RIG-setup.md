# RIG setup — Remotion project for a doc film

## 1. Create the project
```bash
npx create-video@latest   # pick "Hello World" (TypeScript). Or reuse an existing Remotion repo.
cd <project>
npm i @remotion/google-fonts
```
Drop `reference/components.tsx` into `src/`. Put all media in `public/` (images, vo/*.wav, atmos/*.mp4, audio/*).

## 2. Composition (src/Root.tsx)
```tsx
import { Composition } from "remotion";
import { Intro } from "./Intro";
export const RemotionRoot = () => (
  <Composition id="Intro" component={Intro} durationInFrames={5650} fps={30} width={1920} height={1080} />
);
```
`durationInFrames` = total film frames. Update it whenever the cut grows.

## 3. The voice-synced timeline (src/Intro.tsx)
Structure: NARRATION sequences (your voice) + PICTURE sequences (cut to the voice). One AbsoluteFill, GlobalFade last.
```tsx
export const Intro = () => (
  <AbsoluteFill style={{ backgroundColor: "#0e0f0d" }}>
    {/* --- narration: each beat's voice clip at its offset --- */}
    <Sequence from={90}  durationInFrames={682}><VO src="vo/beat0.wav" /></Sequence>
    <Sequence from={817} durationInFrames={541}><VO src="vo/beat1.wav" /></Sequence>
    {/* music + sfx */}
    <Music src="audio/music.mp3" peak={0.14} outAt={5540} end={5649} />
    <Sequence durationInFrames={830}><Audio src={staticFile("audio/birds.wav")} loop volume={0.24} /></Sequence>

    {/* --- picture: snap each cut to a WORD (recipes.md §4) --- */}
    <Sequence durationInFrames={200}><Clip src="atmos/cold_open.mp4" /></Sequence>
    <Sequence from={200} durationInFrames={572}><Ortho src="ortho_1945.jpg" /></Sequence>
    <Sequence from={772} durationInFrames={308}><Archival src="photo.jpg" caption="…" credit="…" /><DateStamp year="1916" /></Sequence>
    <Sequence from={2191} durationInFrames={751}><Ortho src="ortho_modern.jpg" /><Counter keyframes={[[120,1e6],[330,5e6],[560,1e7]]} label="…" /></Sequence>
    <Sequence from={3959} durationInFrames={521}><MapOverlay basemap="ortho_zoom.jpg" line={{from:[0.47,0.60],to:[0.63,0.48],label:"+500 m"}} markers={[{x:0.68,y:0.36,label:"La Ricarda"},{x:0.54,y:0.32,label:"the anchor",color:"#ece7db"}]} /></Sequence>
    <Sequence from={5500} durationInFrames={150}><CenterText lines={["This is happening now.","The choice is yours."]} /></Sequence>

    <GlobalFade />
  </AbsoluteFill>
);
```
**Sync rule:** narration `from` = where each beat's voice starts. Picture `from` = `voiceOffset + round(wordStartSeconds * 30)` for the word that beat illustrates. Get word times from Whisper (`word_timestamps=True`).

## 4. Build, validate, render
```bash
npx remotion still Intro out/_chk/f.png --frame=1650      # ALWAYS still-check first — surfaces ReferenceErrors
npx remotion render Intro out/film.mp4 --concurrency=4     # full render (background it for long films)
ffprobe -v error -show_entries format=duration -of csv=p=0 out/film.mp4   # confirm duration + that audio exists
```
- Iterate free with grey placeholder boxes for atmosphere slots; preview-render end to end BEFORE the Higgsfield burn.
- A frame range: `--frames=START-END` (END must be ≤ durationInFrames-1).
- If a full render "succeeds" but shows stale/old content, you likely have an **undefined component** silently failing — still-render one frame to catch it.

## 5. Order of operations (free first, paid last)
research+dossier → record voice → Remotion spine with placeholders → acquire real assets → sync cut to voice (Whisper) → **preview render (free)** → verify Higgsfield balance → ONE burn → wire clips + audio → master. Never burn before the cut is locked to the voice.
