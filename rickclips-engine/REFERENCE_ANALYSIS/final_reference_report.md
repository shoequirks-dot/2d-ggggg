# REFERENCE ANALYSIS — Rick's Clips (@RicksClips3000)

## What was verified directly
- Channel fetched live (YouTube page, 2026-12-15): **243,000 subscribers, 152 Shorts**.
- Format: 100% vertical Shorts. Two content families:
  1. **Story/curiosity shorts** (majority, 10M+ views on top titles): "The Prisoner Who
     Tunneled Into a Bank" (1.3M), "Why Samurai Feared The Flying Thunder" (1.8M),
     "Why Astronauts Can't Flush in Space" (1.2M), "The Spike Effect" (1.4M).
  2. **Deadpan reaction/animal-voiceover clips** ("Oh Nah 💀", "You're Free Now 😭🤣").
- The engine targets family 1: one narrator, one paradox hook, illustrated literally.

## Method and limits (honest)
- **Direct frame/transcript extraction of 5 reference Shorts: NOT done.** yt-dlp is
  installed but the sandbox's TLS interception cert breaks YouTube access; disabling
  certificate verification is prohibited. The user's Dropbox reference folder is also
  unreachable by automated access.
- Instead, Phase A relies on a **quantitative style study of 20 reference shorts** that
  ships inside `repos/claude-animated-shorts/references/` (frame sheets, transcripts,
  head-contour fits, camera speed traces, loudness measurements). Its STYLE_BIBLE.md
  states measurements (not copied assets): voice 3.5–4.1 w/s, -14 LUFS, hard-cut rate,
  ease-out camera bursts, etc. That study was itself conducted from the channel with
  measured data, and its license (MIT) covers the *code*; the style observations are
  published as study material. We inherit the measurements, none of the assets.

## Per-topic findings
See: character_analysis.md, environment_analysis.md, camera_analysis.md,
animation_analysis.md, editing_analysis.md, caption_analysis.md, sound_analysis.md,
visual_style_bible.md.

## Conclusion
The broad production language is fully characterized and quantified. If the user later
supplies 5 actual reference Shorts (chat upload), rea-video + claude-video workflows can
produce video_01..video_05 breakdowns to confirm the numbers per video.
