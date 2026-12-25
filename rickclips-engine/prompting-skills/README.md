# Prompting Skills Library

Extracted from [PromptingAtlas](https://promptingatlas.com/) — a visual dictionary of 6,000+ AI prompt terms across 61 fields.

## Mandatory Rule

Whenever writing or revising `style-bible.md`, `beats.json`, `oner-beats.json`, character rigs, environment builds, lighting passes, or grading specs, replace vague adjectives ("nice", "cool", "detailed", "cinematic") with precise terminology from the exact Prompting Atlas fields and sub-categories.

## Structure

```
prompting-skills/
├── SKILL.md                           # Main specification (21 fields)
├── INTEGRATION.md                     # Integration with rickclips-engine
├── prompt-design/
│   └── patterns.md                    # Prompt engineering control patterns
├── character-design/terms.json        # Character Design (121 terms)
├── worldbuilding/terms.json           # Worldbuilding (175 terms)
├── animation/terms.json               # Animation (60 terms)
├── architecture/terms.json            # Architecture (90 terms)
├── illustration/terms.json            # Illustration (121 terms)
├── color-theory/terms.json            # Color Theory (74 terms)
├── fashion-design/terms.json          # Fashion Design (95 terms)
└── [15 more fields]                   # Placeholders for future extraction
```

## Fields Covered

### Character Prompting Stack
- Character Design (121 terms) — extracted
- Human Anatomy & Posing (90 terms) — placeholder
- Fashion Design (95 terms) — extracted
- Hair & Makeup (60 terms) — placeholder
- Animation (60 terms) — extracted

### Background Environment & World Stack
- Architecture (90 terms) — extracted
- Interior Design (100 terms) — placeholder
- Stage & Set Design (60 terms) — placeholder
- Urban Design (50 terms) — placeholder
- Landscape Design (50 terms) — placeholder
- Geology (50 terms) — placeholder
- Worldbuilding (175 terms) — extracted

### Texture, Surface, Line & Visual Style Stack
- Illustration (121 terms) — extracted
- Materials Science (50 terms) — placeholder
- Color Theory (74 terms) — extracted
- Visual Aesthetics (95 terms) — placeholder
- Art History (50 terms) — placeholder

### Layout, Graphics, Text & Audio Stack
- Graphic Design (73 terms) — placeholder
- Typography (74 terms) — placeholder
- Data Visualization (54 terms) — placeholder
- Sound Design (60 terms) — placeholder
- Music Composition (60 terms) — placeholder

## Usage

These terms can be used to:

1. **Generate character design prompts** for AI image generation
2. **Build environment concepts** using worldbuilding and architecture terms
3. **Guide the Three.js pipeline** by using these concepts in scene manifests
4. **Create style references** for consistent visual language
5. **Enforce consistency** using prompt engineering control patterns

## Integration with rickclips-engine

See `INTEGRATION.md` for how terms map to:
- `src/characters/` — stickman rig, poses, registry
- `src/environments/` — environment builders
- `scenes/manifest_*.json` — scene definitions
- `scripts/plan.mjs` — scene planning

## Source

All terms extracted from [PromptingAtlas](https://promptingatlas.com/) on 2026-12-25.
Each term includes the original definition and, where available, an example prompt.
