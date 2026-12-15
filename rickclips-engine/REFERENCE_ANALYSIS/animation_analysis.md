# Animation analysis

Reference: characters never freeze — idle sway + blinks + head bobs on stressed words;
actions follow anticipation → overshoot → spring settle; secondary motion everywhere
(cloth waves, dust, leaves, splashes); 2D cartoon effect sprites (muzzle fire, glow
bursts, sparkles, speed lines, dust puffs, splashes) composited into the 3D scene.

Engine: procedural skeletal animation for the stickman rig (walk cycles with planted
feet + 3–7% bob, run with lean, jumps with squash timing, pointing/waving/sitting
poses, reaction jolts), tween easing helpers (back, spring, smootherstep), a sprite
effect layer (canvas billboards) for impact/speedline/dust cues, and per-character idle
motion keyed by character ID seed. Visual reactions land 0–3 frames BEFORE their
narration word.
