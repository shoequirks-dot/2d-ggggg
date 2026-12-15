# Character analysis (reference + our adaptation)

## Reference (measured, from claude-animated-shorts study)
- 2D flat cartoon characters composited into 3D toon environments.
- Heads: slightly wider than tall (H/W ≈ 0.93), not a perfect ellipse — pointed crown
  (n_top ≈ 1.7), fuller jaw (n_bot ≈ 2.26), ~10% asymmetry, egg taper to the chin
  (−0.125), plum outline ~3× thicker on the shadow side, eyes/mouth shifted toward the
  facing side, no catchlights, no blush.
- Bodies: adults ≈ 3.5 head-heights; bean torso; legs/arms as single thin ink strokes;
  ink-dot hands; long legs relative to torso.
- Characters are lit by the scene (they receive light/shadow, cast ground shadows).

## Our adaptation (per user spec — DIFFERENT from reference by design)
The project mandates **real 3D white stickman characters** (not 2D cards):
- Head: smooth white sphere (MeshToonMaterial, 2-step gradient) with a canvas-drawn
  face texture (dot eyes, expressive brows, animated mouth states).
- Body: thin black capsule/tube limbs, jointed skeleton driven procedurally
  (walk/run/jump/point/wave/sit/react/talk), full body rotation.
- Colorful role outfits as simple 3D clothing meshes (helmet, vest, lab coat, suit).
- Character registry with stable IDs; deterministic seeding so the same character ID
  always produces identical geometry/outfit/face across scenes.
- Expressions: neutral, happy, smile, grin, shocked, surprised, worried, confused,
  angry, sad, excited, scared — swapped by narration context.
