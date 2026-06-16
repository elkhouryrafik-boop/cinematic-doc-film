# Recipes — tested commands (copy-paste)

All verified shipping a real film. Adapt bbox/URLs/prompts to your topic.

---

## 1. Real aerial / satellite basemaps

### ICGC orthophotos (Catalonia) — FREE, no auth, native EPSG:25831, CC BY 4.0
Historical (vol americà) + modern, same bbox → register pixel-for-pixel for hard-cut land-change.
```bash
BASE="https://geoserveis.icgc.cat/servei/catalunya/orto-territorial/wms"
BBOX="414500,4569266,426000,4575734"   # EPSG:25831, easting,northing first (WMS 1.3.0)
# layers: ortofoto_blanc_i_negre_1945 | ortofoto_blanc_i_negre_1956 | ortofoto_color_vigent
curl -s "${BASE}?REQUEST=GetMap&VERSION=1.3.0&SERVICE=WMS&CRS=EPSG:25831&BBOX=${BBOX}&WIDTH=3840&HEIGHT=2160&LAYERS=ortofoto_color_vigent&STYLES=&FORMAT=image/jpeg&EXCEPTIONS=INIMAGE" -o ortho_modern.jpg
```
Pick a 16:9 bbox (W:H = 1.778) so it fills frame with no distortion. Attribution on screen: "ICGC, CC BY 4.0".
**Other regions:** find the national mapping agency's WMS (Spain CNIG/PNOA, USA USGS, etc.) or fall back to GEE below.

### Google Earth Engine time-lapse (anywhere) — needs a free GCP project
Annual cloud-masked median composites, Landsat 5/7/8/9 + Sentinel-2, fixed region/scale/crs → export frames → ffmpeg. (Full Python skeleton: ask deep-research or see GEE docs; key bit: `ee.batch.Export.image.toDrive(image, region, scale, crs='EPSG:xxxx')` per year, identical region.)

### Project Geometry → SVG overlay (deterministic, NOT live WebGL)
Transform lon/lat → the basemap's CRS → normalized 0..1 in the bbox, hardcode into an SVG overlay (see MapOverlay in components.tsx):
```python
import pyproj
t = pyproj.Transformer.from_crs(4326, 25831, always_xy=True)   # target = basemap CRS
Emin,Emax,Nmin,Nmax = 414500,426000,4569266,4575734
def norm(lon,lat):
    E,N = t.transform(lon,lat)
    return [(E-Emin)/(Emax-Emin), (Nmax-N)/(Nmax-Nmin)]   # y flipped
```
OSM geometry (runways, water, boundaries) via Overpass POST: `[out:json];way(<id>);out geom;`.

---

## 2. Archival / location photos (CC / public domain)

### Wikimedia Commons — use Special:FilePath (direct upload URLs get blocked)
```bash
curl -sL -A "Mozilla/5.0" "https://commons.wikimedia.org/wiki/Special:FilePath/<File_Name>.jpg?width=1600" -o photo.jpg
```
Find files: dispatch a research agent to search Commons for the subject + verify the license on the file page. PD (pre-1930 / author +70y) = no attribution. CC BY / BY-SA = attribution required (BY-SA also implies share-alike on your video — flag to user). Put the credit on screen + end card.

---

## 3. Higgsfield generation (CLI, not MCP)

CLI: `higgsfield` (aliases `hf`, `higgs`). `auth login` once.
```bash
higgsfield account status                       # balance — CHECK before burning
higgsfield model list --video                   # models
higgsfield generate cost <model> --prompt t --duration 8   # price (no job)
```
**Real prices:** Seedance 2.0 (`seedance_2_0`) = 4.5 cr/s (hero quality). **Seedance 1.5 / "Lite" (`seedance1_5`) = 1.2 cr/s** (durations 4/8/12 only — great value for atmosphere). **Kling 3.0 (`kling3_0`) = 10 cr/clip flat** (does speech + IMAGE-TO-VIDEO).

### Text-to-video (atmosphere)
```bash
url=$(higgsfield generate create seedance1_5 --prompt "Slow cinematic push over a quiet delta lagoon at dusk, still water, reeds, melancholy. 35mm grain. No text." --duration 12 --mode std --wait --wait-timeout 12m 2>/dev/null | tail -1)
curl -s "$url" -o dusk.mp4
```
`--wait` blocks and prints the result URL as the LAST line → curl it. Failed gens print nothing.

### Image-to-video (animate a REAL photo — the honest way to "bring it to life")
```bash
url=$(higgsfield generate create kling3_0 --image real_house.jpg --prompt "Subtle realistic motion: people walking slowly, leaves swaying, soft light, very slow camera push. Photoreal, documentary." --wait --wait-timeout 12m 2>/dev/null | tail -1)
curl -s "$url" -o house_alive.mp4
```

### One-burn batch (background, continue on failure)
Write a bash function `gen(){ url=$(higgsfield generate create ... --wait | tail -1); [[ $url == http* ]] && curl -s "$url" -o "$1.mp4" && echo OK $1 || echo FAIL $1; }`, loop your locked shot list, run with `run_in_background`. The API rate-limits / can outage mid-batch — the continue-on-fail keeps the good ones. Shared negative prompt: `text, words, captions, watermark, logo, numbers, morphing, warping, flicker, plastic sheen, oversaturated, deformed, camera shake, blurry, low resolution`.

---

## 4. Voice: record-your-own + Whisper sync

User records each beat (improvised) as audio. Transcribe + fact-check, then sync visuals to words.
```bash
python -m pip install --quiet faster-whisper
python - <<'PY'
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8")
segs,_ = m.transcribe("beat.m4a", word_timestamps=True)
for s in segs:
    for w in s.words: print(f"{w.start:5.2f} {w.word}")
PY
```
Convert for Remotion: `ffmpeg -i beat.m4a -ar 48000 -ac 1 beat.wav`.
**Sync:** VO sequence starts at comp frame `OFFSET`. A word at `t` seconds → place its visual beat at `frame = OFFSET + round(t*FPS)`. Snap each cut to the word.

---

## 5. Audio (music + SFX)

### Music — incompetech (Kevin MacLeod) is directly curl-able, CC-BY (attribution required)
```bash
curl -sL "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartbreaking.mp3" -o music.mp3
```
Browse: incompetech.com/music. Pixabay (no-attribution) needs a browser click to get the signed URL — can't blind-curl.

### Ambient from your own clips (real birdsong/water/wind if a clip has audio)
```bash
ffmpeg -i delta.mp4 -vn -af "loudnorm,afade=t=in:st=0:d=2" ambient.wav
```

### Synth SFX with ffmpeg (no download needed)
```bash
# low jet rumble: brown noise, lowpassed, slow swell
ffmpeg -f lavfi -i "anoisesrc=d=24:c=brown:a=0.8" -af "lowpass=f=180,afade=t=in:st=0:d=6,afade=t=out:st=18:d=6" -ar 48000 jet.wav
```
Mix in Remotion as `<Audio>` layers with `volume`: voice ~1.0, music ~0.14, SFX ~0.2–0.3.

---

## 6. ffmpeg helpers
```bash
ffprobe -v error -show_entries format=duration -of csv=p=0 in.mp4              # duration
ffmpeg -ss 5 -i in.mp4 -frames:v 1 -vf scale=640:-1 frame.jpg                   # grab a frame to view
ffmpeg -i in.mp4 -c:v libx264 -crf 26 -preset fast -movflags +faststart out.mp4 # compress for messaging (<50MB Telegram)
```
