---
name: cinematic-doc-film
description: >
  Make a cinematic, documentary-trailer-style video about any factual topic (a place,
  an issue, a project, a person). Research-grounded (nothing invented), built on a
  Remotion spine, using REAL assets (open satellite/aerial maps, CC/PD archival photos,
  the user's own data) + the user's own recorded voiceover synced to the animation, and
  a single budget-controlled Higgsfield generation pass for atmosphere. Use when the user
  asks to "make a documentary / cinematic film / trailer / explainer video" about a subject.
  This skill is the PROVEN pipeline distilled from shipping one end to end — follow the
  recipes in reference/ exactly; they are tested commands, not theory.
---

# cinematic-doc-film — the proven pipeline

Reference files (read the relevant one when you reach that phase):
- `reference/recipes.md` — **the gold.** Tested commands: ICGC/Wikimedia/GEE assets, Higgsfield CLI (real prices + image-to-video), Whisper voice-sync, music/SFX. Copy-paste, don't reinvent.
- `reference/components.tsx` — the battle-tested Remotion components (Ortho, Clip, Archival, Caption, Counter, DateStamp, MapOverlay, DataLayer, VoteCard, CenterText, GlobalFade, VO). Drop into `src/`.
- `reference/RIG-setup.md` — Remotion project setup, the voice-synced timeline pattern, render commands.

## The doctrine (don't violate)

1. **DUAL REGISTER + PROVENANCE.** Every shot is `[T]` TRUTH (real archival / real map / real data / real photo — carries facts, gets a caption + source) or `[A]` ATMOSPHERE (generated or abstract — mood only, asserts no place/date/number). Generated footage may NEVER claim to be a specific real place/event. **Exception that works:** image-to-video on a REAL photo (e.g. Kling `--image real_photo.jpg`) animates the real thing honestly — use this to bring real archival/photos to life instead of fabricating scenes.
2. **CITE OR CUT.** No on-screen claim without a source. Build a cited dossier first (use the `deep-research` skill). Unverified → omit.
3. **REAL OVER GENERATED.** The spine is real assets: open orthophotos (ICGC WMS — free, any CRS), CC/PD photos (Wikimedia), satellite time-lapse (GEE), the user's data. Generate only the connective atmosphere.
4. **THE USER'S VOICE.** Have them record narration in their own voice (improvise from a beat brief, not a stiff script). Sync the picture to the voice via Whisper word-timestamps — never make them match a fixed edit.
5. **IT MUST MOVE SOMEONE.** Win the first 5 seconds with image+sound. Find ONE human anchor (a house, a person, an object) and thread it. Warm, plain language — no jargon. End on a clear note.
6. **ONE BURN.** Lock everything free first (Remotion spine, real assets, voice). Generation fires ONCE as a batch, against a budget you verified from the CLI. Seedance 1.5 (Lite) is cheap (~1.2 cr/s); Kling 3.0 (~10/clip) does image-to-video. Don't burn before the cut is locked to the voice.

## Pipeline (each phase has tested recipes in reference/recipes.md)

0. **Research → cited dossier.** Run `deep-research` (or parallel research agents) on the topic. Produce a fact base where every claim has a source. Flag UNVERIFIED items. Decide the arc + the one human anchor.
1. **Beat brief + record voice.** Write a per-beat brief (feeling + true points to hit, mark the precise figures). User improvises, records each beat as a clip, drops the audio. Whisper-transcribe to fact-check the improv.
2. **Remotion spine (free).** Set up the rig (RIG-setup.md), drop in components.tsx. Build the real-data backbone: animated counters, date stamps, archival placement, map overlays, a data-viz section if there's an app/dataset. Placeholders for atmosphere. Preview-render end to end.
3. **Acquire REAL assets (free, critical path).** Orthophotos (ICGC WMS), CC/PD photos (Wikimedia `Special:FilePath`), archival (PD), satellite (GEE). Recipes in reference/. This is where the schedule risk lives — do it early.
4. **Sync the cut to the voice.** Whisper word-timestamps (`word_timestamps=True`) → place each visual beat at the exact word. The VO offset + `frame = offset + round(word_start*fps)`.
5. **★ FREEZE, then ONE burn.** Verify credit balance from the CLI. Lock the atmosphere manifest (cold open, mood beds, image-to-video of real photos, transitions). Fire ONE batch. Pull prices first — they decide the plan.
6. **Audio.** Music (incompetech is curl-able CC-BY; Pixabay needs a browser click). Ambient lifted from clips. Synth SFX with ffmpeg (jet rumble = brown noise lowpassed; etc.). Layer under the voice at low volume.
7. **Assemble + QA + master.** Wire generated clips into placeholders, grade atmosphere apart from truth, render. Adversarial QA: every claim cited, every `[A]` shot mood-only, attribution on screen (CC/PD requires it), runtime + audio correct. Render the master.

## Gotchas learned the hard way
- **Remotion: pre-bake / flat assets, no live WebGL** (headless Chrome WebGL is nondeterministic). Draw maps as SVG over a real ortho basemap (deterministic) — see MapOverlay in components.tsx.
- **A missing component = silent stale render.** If a `<Component>` is undefined it throws and the render can fall back to old output. Always still-render one frame to surface `ReferenceError`s before trusting a full render.
- **Wikimedia blocks direct upload.wikimedia.org hotlinks from some IPs** → use `Special:FilePath/<File>?width=1600`.
- **CC BY-SA images** require attribution AND imply share-alike on the video — fine for non-commercial exhibition; flag it to the user.
- **Higgsfield `generate create --wait` prints the result URL** as the last line → `curl` it. Failed gens print nothing; the API can rate-limit/outage mid-batch — make the batch continue on failure.
- **Don't run `sleep` to "wait" for renders** — background them; you get notified.

## Definition of done
175s±, your-voice narration synced to the picture, real-asset spine, one human anchor, wins the first 5s, every claim cited, generated shots mood-only + attribution on screen, credits ≤ verified budget, loopable master. A domain expert can't point to a fabricated fact; a regular viewer feels something.
