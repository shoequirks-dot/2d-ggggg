# Prompting Skills Integration Guide

How to use the PromptingAtlas terms in the rickclips-engine pipeline.

## Overview

The prompting skills are organized into 4 stacks:
1. **Character Prompting Stack** — Character design, anatomy, fashion, hair, animation
2. **Background Environment & World Stack** — Architecture, interior, stage, urban, landscape, geology
3. **Texture, Surface, Line & Visual Style Stack** — Illustration, materials, color, aesthetics, art history
4. **Layout, Graphics, Text & Audio Stack** — Graphic design, typography, data viz, sound, music

Plus **Prompt Engineering Control Patterns** for enforcing consistency.

## Character Stack → `src/characters/`

### Character Design → `stickman.js`, `registry.js`

```javascript
// Shape Language → body types
const SHAPE_LANGUAGES = {
  round: { head: 'sphere', body: 'capsule', limbs: 'cylinders' },
  angular: { head: 'box', body: 'box', limbs: 'boxes' },
  lanky: { head: 'sphere', body: 'tall-capsule', limbs: 'long-cylinders' },
  stocky: { head: 'sphere', body: 'short-wide-capsule', limbs: 'thick-cylinders' }
};

// Character Archetype → visual traits
const ARCHETYPES = {
  runner: { shape: 'lanky', color: '#4a90d9', prop: 'headband' },
  baker: { shape: 'round', color: '#f5a623', prop: 'rolling-pin' },
  official: { shape: 'stocky', color: '#5a5a5a', prop: 'badge' }
};
```

### Animation → `poses.js`

```javascript
// Animation principles for procedural poses
const ANIMATION_PRINCIPLES = {
  squash_stretch: (mesh, impact) => { /* scale on impact */ },
  anticipation: (pose, frames) => { /* wind up before action */ },
  follow_through: (limb, velocity) => { /* continue past stop */ },
  overlapping_action: (parts, offset) => { /* stagger part timing */ },
  arcs: (path) => { /* curved motion paths */ }
};
```

### Fashion Design → outfit system

```javascript
// Garment silhouettes for stickman outfits
const GARMENT_STYLES = {
  a_line: { top: 'fitted', bottom: 'flared' },
  empire_waist: { waist: 'high', bust: 'emphasized' },
  raglan_sleeve: { sleeve: 'diagonal_seam' },
  bell_sleeve: { sleeve: 'flared' }
};
```

## Environment Stack → `src/environments/`

### Architecture → building elements

```javascript
// Architectural elements for environment builders
const ARCH_ELEMENTS = {
  brutalism: { material: 'raw_concrete', massing: 'bold' },
  clerestory: { windows: 'high_band', lighting: 'daylight' },
  arcade: { arches: 'succession', columns: 'supported' },
  courtyard: { enclosure: 'surrounding_walls', open: 'center' },
  gable_roof: { roof: 'two_slopes', ridge: 'triangular_ends' }
};
```

### Worldbuilding → setting types

```javascript
// Setting types from Worldbuilding field
const SETTING_TYPES = {
  lost_civilization: {
    env: 'ruins',
    props: ['broken-columns', 'ancient-machines'],
    lighting: 'mysterious',
    cultural_elements: ['founding_legend', 'oral_tradition']
  },
  city_state: {
    env: 'dense-city',
    props: ['market-stalls', 'city-walls'],
    lighting: 'daylight',
    political_system: 'merchant_guild'
  }
};
```

### Illustration → visual style

```javascript
// Illustration techniques for toon shading
const ILLUSTRATION_STYLES = {
  hatching: { shadow: 'parallel_lines', tone: 'build_up' },
  cross_hatching: { shadow: 'layered_lines', tone: 'darker' },
  stippling: { shadow: 'dots', tone: 'texture' },
  line_art: { outline: 'primary', fill: 'minimal' }
};
```

### Color Theory → lighting & grading

```javascript
// Color harmonies for scene palettes
const COLOR_HARMONIES = {
  analogous: { hues: 'neighboring', contrast: 'low' },
  triadic: { hues: 'equally_spaced', contrast: 'balanced' },
  complementary: { hues: 'opposite', contrast: 'high' },
  monochromatic: { hues: 'single', variation: 'lightness_saturation' }
};
```

## Scene Manifest Integration

Use these terms in scene manifests:

```json
{
  "scenes": [
    {
      "id": "scene_001",
      "env": "stadium",
      "architecture": "brutalism",
      "setting_type": "city_state",
      "color_harmony": "analogous",
      "illustration_style": "hatching",
      "characters": [
        {
          "id": "lorz",
          "archetype": "runner",
          "shape_language": "lanky",
          "animation_principle": "anticipation"
        }
      ]
    }
  ]
}
```

## Prompt Engineering Patterns

Apply these patterns when generating prompts:

1. **Zero/Few-Shot**: Provide example frames for style transforms
2. **Counterexample**: State what bad frames look like
3. **Reference Conditioning**: Lock traits from reference videos
4. **Editorial Style Guide**: Enforce consistent visual rules
5. **Glossary Constraint**: Lock entity names and terminology

See `prompt-design/patterns.md` for details.

## Next Steps

1. Extract remaining fields (Human Anatomy, Interior Design, etc.) when network allows
2. Create prompt templates for AI image generation
3. Integrate term lookups into `scripts/plan.mjs`
4. Build a term search API for the engine
