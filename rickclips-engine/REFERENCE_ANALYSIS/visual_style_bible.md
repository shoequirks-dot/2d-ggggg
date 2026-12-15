# VISUAL STYLE BIBLE — engine production identity (original, not a copy)

## Identity
"**Inkline Shorts**" — white 3D stickman cast, hand-built 3D toon sets, black ink
outlines, saturated painted color, continuous cinematic camera, one narrator,
word-by-word captions.

## Frame
1080×1920, 30 fps, H.264 + AAC. Voice starts by frame 4. Video ends on the last word.

## Color & light
- Saturated palette, luminance mean 0.45–0.55, real darks (p2 < 0.12), highlights ≤ 0.98.
- Warm key + cool blue-purple fill/shadow; window-pool accents; night-blue for
  "explanation" beats; golden hour for decline/drama.
- Light presets: warm interior, daylight exterior, night city, industrial, lab, sunset,
  dramatic. Consistent grade across scenes: saturation boost, lift/gain, vignette.

## Materials & outlines
- 2-step toon gradient materials, painted canvas textures with dark seams
  (planks, brick, concrete, metal, grass...). Fog = horizon color.
- Ink outline: depth+normal edge pass, ~2.5 px at 1080p, near side of depth jumps only.
- DOF on close-ups/mediums only; wides sharp.

## Characters
- White sphere heads with canvas faces (dot eyes, brows, mouth states), thin black
  limbs, colorful role outfits. Same character = same geometry/outfit/face in every
  scene (registry + deterministic seeds). Lit by scene, cast contact shadows.

## Camera
- Continuous moves (ease-out bursts, smootherstep glides, push-ins during holds),
  low eyeline, dutch tilts for drama, follow-obj­ect transitions, flash (6-frame) on
  place/time jumps, ≤1 hard cut per video target.

## Captions
- One word at a time (user spec), white bold rounded, black outline + soft shadow,
  70% frame height, word-level timestamps from forced alignment.

## Story
- Hook paradox (frame 1 image + first sentence) → setting → escalation with mockery
  beats → "You see," pivot → ironic last line. Illustrate every sentence literally;
  props carry the jokes. 45–75 s target, 3.7 words/s.
