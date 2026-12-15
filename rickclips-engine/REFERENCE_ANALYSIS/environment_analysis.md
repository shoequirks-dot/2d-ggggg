# Environment analysis

Reference (measured): 3D toon environments built from simple primitives + hand-painted
canvas textures; thin black ink outlines on 3D geometry (silhouette edges + creases);
saturated colors (median saturation 0.38–0.65); luminance mean 0.43–0.54 with real darks
(p2 0.03–0.11) and controlled highlights (p98 0.9–1.0); warm key + cool shadow; window
light pools that tint characters; soft DOF on backgrounds; fog = horizon color.
Every sentence is illustrated literally — environments change with the narration, never
one generic room.

Our engine: one environment-builder module per set family (factory, lab, street/city,
house interior, nature/outdoor, stadium/arena, garage) each producing a full set:
terrain/floor, architecture, set dressing (foreground + midground + background layers),
props matched to the narration nouns, lighting preset, and a focal point. Shared
painter library produces plank/brick/concrete/metal/glass/grass textures in the same
flat-with-dark-seams style. Ink outline + toon gradient + fog are global.
