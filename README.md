# cinematic-doc-film

A [Claude Code](https://claude.com/claude-code) **skill** for making cinematic, documentary-trailer-style videos about any factual topic — research-grounded (nothing invented), built on a [Remotion](https://www.remotion.dev) spine, using **real assets** (open satellite/aerial maps, CC/PD archival photos, your own data) + **your own recorded voiceover synced to the animation**, and a single budget-controlled AI generation pass for atmosphere.

It's the *proven* pipeline — distilled from shipping one film end to end, not theory. The recipes are tested commands.

## What's inside

| File | What it is |
|---|---|
| `SKILL.md` | The doctrine + 7-phase pipeline + the gotchas hit along the way |
| `reference/recipes.md` | **The gold.** Copy-paste commands: ICGC/Wikimedia/GEE assets, Higgsfield CLI (real prices + image-to-video), Whisper voice-sync, music/SFX |
| `reference/components.tsx` | Battle-tested Remotion components: `Ortho`, `Clip`, `Archival`, `Caption`, `Counter`, `DateStamp`, `MapOverlay`, `DataLayer`, `CenterText`, `GlobalFade`, `VO`, `Music` |
| `reference/RIG-setup.md` | Remotion project setup + the voice-synced timeline pattern + render commands |

## Core doctrine

1. **Dual register** — every shot is `TRUTH` (real archival / map / data / photo — carries facts, gets a caption + source) or `ATMOSPHERE` (generated/abstract — mood only, never claims to be a specific real place/event).
2. **Cite or cut** — no on-screen claim without a source. Research the topic into a cited dossier first.
3. **Real over generated** — the spine is real, open assets. Generate only connective atmosphere. To "bring a real photo to life," use **image-to-video on the real photo** (honest), not a fabricated scene.
4. **Your voice** — record narration in your own voice (improvised), and sync the picture to it via Whisper word-timestamps.
5. **One burn** — lock everything free first; AI generation fires once, against a budget you verified from the CLI.

## Install (Claude Code)

```bash
git clone https://github.com/elkhouryrafik-boop/cinematic-doc-film.git \
  ~/.claude/skills/cinematic-doc-film
```

Then in Claude Code, just say: **"make a cinematic documentary about [your topic]"** — the skill triggers and runs the pipeline (research → cited dossier → Remotion spine → real assets → your-voice sync → one generation burn → master).

## Tooling it uses

- [Remotion](https://www.remotion.dev) (the render spine)
- [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (voice-sync transcription)
- Open data: [ICGC](https://www.icgc.cat) WMS, [Wikimedia Commons](https://commons.wikimedia.org), [Google Earth Engine](https://earthengine.google.com)
- AI generation: [Higgsfield](https://higgsfield.ai) (Seedance / Kling) — optional, atmosphere only
- Music: [incompetech](https://incompetech.com) (Kevin MacLeod, CC-BY)

## License

MIT — see [LICENSE](LICENSE). The skill is a method + code; assets you generate with it carry their own source licenses (attribute CC/PD assets on screen, as the doctrine requires).
