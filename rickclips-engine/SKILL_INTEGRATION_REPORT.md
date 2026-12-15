# SKILL INTEGRATION REPORT

Sandbox: Node v22.24.0, npm 10.9.9, Python 3.12.14, git 2.47.3. Date: 2026-12-15.

## Repositories

| Repository | Cloned to | License | Purpose here | Status |
|---|---|---|---|---|
| JuneYaooo/rea-video | repos/rea-video | Apache-2.0 | Shot-boundary / caption / audio breakdown workflows (VIDEO.md) | **Cloned + inspected.** CLI not pip-installed: it is designed to run inside an agent with ffmpeg + media files; our reference media is blocked (see limits). Workflows adopted as the breakdown format for when reference files arrive. |
| musnom/claude-video | repos/claude-video | MIT | Video inspection: keyframes, transcripts, cut lists | **Cloned + inspected.** yt-dlp path cannot reach YouTube (TLS interception cert; verification not disabled). Used as the workflow reference for frame extraction of LOCAL files (we use it on our own renders). |
| CloudAI-X/threejs-skills | repos/threejs-skills | MIT | Current three.js API knowledge (r186) | **Cloned.** All 13 SKILL.md files kept as `skills/threejs/*` reference docs; used while writing engine code against the installed three version. |
| AustinZ21/cinematic-skills | repos/cinematic-skills | MIT | shot-director: shot planning, camera language | **Cloned.** `skills/shot-director` integrated as the camera-director design reference (shot vocabulary, composition rules, failure checklist). |
| anthropics/skills (sparse: skills/webapp-testing) | repos/skills/skills/webapp-testing | see LICENSE.txt | Playwright webapp testing | **Cloned.** `with_server.py` pattern adopted for testing the production dashboard; Python Playwright scripts to be used in Phase 15 QC. |
| mromidev/claude-animated-shorts (extra, MIT) | repos/claude-animated-shorts | MIT | Proven pipeline of this exact genre (3D toon worlds + ink + captions + audio) | **Cloned.** `references/STYLE_BIBLE.md` = measured 20-video study of the reference channel (Phase A evidence). `templates/` (MIT) adapted for: audio synthesis/mix (music.py, sfx.py, mix.py, dsp.py), canvas texture painters, grade/ink shader concepts. |

## Toolchain installed in-sandbox (verified)
- **ffmpeg**: imageio-ffmpeg static binary 9.0.2 → `~/.local/bin/ffmpeg` (apt unavailable: no root). ✔ runs
- **numpy 2.5.5 + Pillow 13.0.0**: pip ✔
- **Playwright 1.66 (npm) + Chromium 160 + headless shell**: downloaded ✔
- **three.js**: installed via npm into the engine project (registry reachable) ✔
- **whisper/faster-whisper**: NOT yet installed — needed for word-level timestamps; attempt in Phase I (model weights download permitting).
- **yt-dlp 2026.12.12**: installed but **cannot access YouTube** (sandbox proxy self-signed cert; TLS verification NOT disabled — refused by policy).

## Not integrated and why
- Per-video reference downloads (YouTube blocked, Dropbox link blocks automated access).
- Blender/EEVEE paths of community kits — out of scope: the user mandates a Three.js-native pipeline.

## Integration honesty statement
Nothing above is claimed "installed and tested" unless it ran in this sandbox. Commands
and versions listed are from actual runs.
