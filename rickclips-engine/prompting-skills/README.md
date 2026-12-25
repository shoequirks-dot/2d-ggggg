# Prompting Skills Library

Extracted from [PromptingAtlas](https://promptingatlas.com/) — a visual dictionary of 6,000+ AI prompt terms across 61 fields.

## Mandatory Rule

Whenever writing or revising `style-bible.md`, `beats.json`, `oner-beats.json`, character rigs, environment builds, lighting passes, or grading specs, replace vague adjectives ("nice", "cool", "detailed", "cinematic") with precise terminology from the exact Prompting Atlas fields and sub-categories.

## Structure

```
prompting-skills/
├── SKILL.md                           # Main specification (21 fields)
├── README.md                          # This file
├── INTEGRATION.md                     # Integration with rickclips-engine
├── prompt-design/
│   └── patterns.md                    # Prompt engineering control patterns
├── character-design/terms.json        # ✅ Character Design (121 terms)
├── worldbuilding/terms.json           # ✅ Worldbuilding (175 terms)
├── animation/terms.json               # ✅ Animation (60 terms)
├── architecture/terms.json            # ✅ Architecture (90 terms)
├── illustration/terms.json            # ✅ Illustration (121 terms)
├── color-theory/terms.json            # ✅ Color Theory (74 terms)
├── fashion-design/terms.json          # ✅ Fashion Design (95 terms)
├── interior-design/terms.json         # ✅ Interior Design (100 terms)
├── urban-design/terms.json            # ✅ Urban Design (50 terms)
├── geology/terms.json                 # ✅ Geology (50 terms)
├── materials-science/terms.json       # ✅ Materials Science (50 terms)
├── visual-aesthetics/terms.json       # ✅ Visual Aesthetics (95 terms)
├── art-history/terms.json             # ✅ Art History (50 terms)
├── graphic-design/terms.json          # ✅ Graphic Design (73 terms)
├── typography/terms.json              # ✅ Typography (74 terms)
├── data-visualization/terms.json      # ✅ Data Visualization (54 terms)
├── sound-design/terms.json            # ✅ Sound Design (60 terms)
├── music-composition/terms.json       # ✅ Music Composition (60 terms)
├── landscape-design/terms.json        # ✅ Landscape Design (50 terms)
├── human-anatomy/terms.json           # ⏳ Placeholder (network issue)
├── hair-makeup/terms.json             # ⏳ Placeholder (network issue)
└── stage-set-design/terms.json        # ⏳ Placeholder (network issue)
```

## Fields Covered

### Character Prompting Stack
- ✅ Character Design (121 terms) — Silhouette & Build, Personality & Role, Costume & Props, Expressions, Reference Sheets
- ⏳ Human Anatomy & Posing (90 terms) — placeholder (network issue)
- ✅ Fashion Design (95 terms) — Cut & Silhouette, Sleeves, Fabric & Pattern, Necklines
- ⏳ Hair & Makeup (60 terms) — placeholder (network issue)
- ✅ Animation (60 terms) — Principles of Motion, Timing & Easing, Paths & Loops, Acting

### Background Environment & World Stack
- ✅ Architecture (90 terms) — Structure & Massing, Roofs & Openings, Walkways, Facades
- ✅ Interior Design (100 terms) — Style & Atmosphere, Furniture & Layout, Surfaces, Lighting
- ⏳ Stage & Set Design (60 terms) — placeholder (network issue)
- ✅ Urban Design (50 terms) — Blocks & Frontages, Public Spaces, Street Networks
- ✅ Landscape Design (50 terms) — Boundaries, Garden Layouts, Paths, Planting, Water
- ✅ Geology (50 terms) — Rocks & Volcanoes, Rivers & Sediments, Erosion & Caves, Mountains
- ✅ Worldbuilding (175 terms) — Customs & Beliefs, History & Lore, Magic Systems, Politics, Economics

### Texture, Surface, Line & Visual Style Stack
- ✅ Illustration (121 terms) — Paint & Pigment, Lines & Strokes, Hatching & Shading, Printmaking
- ✅ Materials Science (50 terms) — Structure & Strength, Layers & Weaves, Surface & Light, Aging
- ✅ Color Theory (74 terms) — Color Harmonies, Hue/Value/Mixing, Seasonal Palettes
- ✅ Visual Aesthetics (95 terms) — Digital Nostalgia, Imagined Futures, Lifestyle, Dreamlike, Bold Styles
- ✅ Art History (50 terms) — Light & Technique, Historical Styles, Modern Art, Ancient World

### Layout, Graphics, Text & Audio Stack
- ✅ Graphic Design (73 terms) — Grids & Layouts, Composition & Balance, Patterns, Visual Perception
- ✅ Typography (74 terms) — Typeface Styles, Letter Anatomy, Display Lettering, Paragraphs
- ✅ Data Visualization (54 terms) — Comparisons, Trends, Parts & Flows, Distributions
- ✅ Sound Design (60 terms) — Space & Echo, Pitch & Harmony, Filters & Distortion, Synthesis
- ✅ Music Composition (60 terms) — Rhythm & Tempo, Chords & Bass, Melody, Expression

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

**18 of 21 fields fully extracted. 3 fields pending (network issues).**
