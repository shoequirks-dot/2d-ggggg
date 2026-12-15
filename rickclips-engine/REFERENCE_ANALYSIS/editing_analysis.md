# Editing analysis

- Shot changes every ~2–3 s of narration but via camera moves, not cuts.
- Pace: median ~60 s videos, 3.7 words/s narration, essentially no pauses
  (total gaps > 0.25 s are < 1 s per video).
- Structure beats map to shot types: hook (impact framing) → setting (wide) →
  escalation (alternating medium/reaction) → explanation (night-blue light) →
  payoff (environment move or push-in).
- End lands exactly on the final word; no outro, no logo, no CTA; voice starts frame 1–4.

Engine: shot planner that segments the narration into sentences, assigns one continuous
camera move per sentence (or two for long ones), flash transitions on place/time jumps
only, and hard-locks picture timing to the aligned transcript.
