# Main Video Character & BG Environment Prompting Skill

Source: Prompting Atlas (`https://promptingatlas.com/fields`) — 6,000+ terms across 61 fields

## Mandatory Rule
Whenever writing or revising `style-bible.md`, `beats.json`, `oner-beats.json`, character rigs, environment builds, lighting passes, or grading specs, replace vague adjectives ("nice", "cool", "detailed", "cinematic") with precise terminology from the exact Prompting Atlas fields and sub-categories below.

---

## 1. Character Prompting Stack (Primary)
- **Character Design (121 terms):** Silhouette & Build • Personality & Role • Costume & Props • Character Sheets • Faces & Expressions • Facial Features • Mascot Design
- **Human Anatomy & Posing (90 terms):** Balance & Stance • Gesture & Perspective • Torso & Arms • Joint Movement • Hands & Grips • Seated Poses
- **Fashion Design (95 terms):** Cut & Silhouette • Sleeves & Details • Fabric & Pattern • Footwear & Accessories • Garment Types • Necklines & Collars • Trouser Cuts
- **Hair & Makeup (60 terms):** Braids & Updos • Complexion & Lips • Eyes & Brows • Hair Texture & Styling • Haircuts & Fringes
- **Animation (60 terms):** Principles of Motion • Timing & Easing • Paths & Loops • Motion Effects • Acting & Facial Motion • Character Locomotion

## 2. Background Environment & World Stack (Primary)
- **Architecture (90 terms):** Structure & Massing • Roofs & Openings • Walkways & Courtyards • Architectural Styles • Facades & Cladding • Arches & Windows
- **Interior Design (100 terms):** Style & Atmosphere • Furniture & Layout • Surfaces & Details • Room Lighting • Windows & Soft Furnishings • Walls & Floors
- **Stage & Set Design (60 terms):** Stage Layouts • Scenic Structures • Backdrops & Curtains • Stage Machinery • Scenic Effects
- **Urban Design (50 terms):** Blocks & Frontages • Public Spaces • Street Networks • Transit & Streetscape • Walking & Cycling
- **Landscape Design (50 terms):** Boundaries & Focal Points • Garden Layouts • Paths & Paving • Planting Schemes • Water & Drainage
- **Geology (50 terms):** Rocks & Volcanoes • Rivers & Sediments • Erosion & Caves • Mountains & Glaciers • Coasts & Deserts

## 3. Texture, Surface, Line & Visual Style Stack
- **Illustration (121 terms):** Paint & Pigment • Sketching & Expression • Hatching & Shading • Printmaking & Paper • Lines & Strokes • Graphic Styles • Book & Explanatory Illustration
- **Materials Science (50 terms):** Structure & Strength • Layers & Weaves • Surface & Light • Aging & Corrosion • Material Failure & Wear
- **Color Theory (74 terms):** Color Harmonies • Hue, Value & Mixing • Seasonal & Themed Palettes • Neutrals & Color Pairs • Contrast & Emphasis • Scales & Gradients
- **Visual Aesthetics (95 terms):** Digital Nostalgia • Imagined Futures • Lifestyle Aesthetics • Dreamlike Spaces • Bold Design Styles • Street & Subculture Aesthetics • Rooms & Landscapes
- **Art History (50 terms):** Light & Technique • Historical Styles • Modern Art • Art of the Ancient World • Manuscripts & Court Art

## 4. Layout, Graphics, Text & Audio Stack
- **Graphic Design (73 terms):** Grids & Layouts • Composition & Balance • Patterns & Motifs • Visual Perception • Color & Graphic Effects • Print Production
- **Typography (74 terms):** Typeface Styles • Letter Anatomy & Spacing • Display Lettering • Paragraphs & Alignment • Case & Emphasis • Numbers & Symbols
- **Data Visualization (54 terms):** Comparisons & Rankings • Trends & Timelines • Parts & Flows • Distributions & Relationships • Chart Details & Tables
- **Sound Design (60 terms):** Space & Echo • Pitch & Harmony • Filters & Distortion • Synthesis & Modulation • Volume & Playback
- **Music Composition (60 terms):** Rhythm & Tempo • Chords & Bass • Melody & Counterpoint • Expression & Ornamentation • Form & Arrangement • Scoring Suspense

## 5. Prompt Engineering Control Patterns (Prompt Design Field)
- **Zero-Shot / One-Shot / Few-Shot Prompting:** Use concrete worked examples whenever specifying a visual style transform.
- **Counterexample:** Explicitly state what a *bad* frame looks like (e.g., mirrored floor tiles, detached monocle loops, edge-cropped heads, static slides).
- **Reference Conditioning:** Lock selected traits from the 4 reference Shorts (warm side light, hatching, printmaking paper tooth) while preserving each video's unique composition.
- **Editorial Style Guide:** Enforce compact, consistent visual rules across every beat (uniform dark ink outline, 1–2 shadow tones, 9:16 safe zone `x: 15%–85%`, `y: 20%–75%`).
- **Glossary Constraint:** Lock recurring entity names, props, and character roles so terminology never drifts between scenes.

---

## Directory Structure

```
prompting-skills/
├── SKILL.md                           # This file (main specification)
├── character-design/terms.json        # Character Design terms
├── human-anatomy/terms.json           # Human Anatomy & Posing terms
├── fashion-design/terms.json          # Fashion Design terms
├── hair-makeup/terms.json             # Hair & Makeup terms
├── animation/terms.json               # Animation terms
├── architecture/terms.json            # Architecture terms
├── interior-design/terms.json         # Interior Design terms
├── stage-set-design/terms.json        # Stage & Set Design terms
├── urban-design/terms.json            # Urban Design terms
├── landscape-design/terms.json        # Landscape Design terms
├── geology/terms.json                 # Geology terms
├── illustration/terms.json            # Illustration terms
├── materials-science/terms.json       # Materials Science terms
├── color-theory/terms.json            # Color Theory terms
├── visual-aesthetics/terms.json       # Visual Aesthetics terms
├── art-history/terms.json             # Art History terms
├── graphic-design/terms.json          # Graphic Design terms
├── typography/terms.json              # Typography terms
├── data-visualization/terms.json      # Data Visualization terms
├── sound-design/terms.json            # Sound Design terms
├── music-composition/terms.json       # Music Composition terms
├── prompt-design/patterns.md          # Prompt engineering control patterns
└── INTEGRATION.md                     # Integration with rickclips-engine
```
