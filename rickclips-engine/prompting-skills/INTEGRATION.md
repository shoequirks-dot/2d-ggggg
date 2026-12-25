# Prompting Skills Integration Guide

How to use the extracted PromptingAtlas terms in the rickclips-engine pipeline.

## Character Design → `src/characters/`

### Shape Language → `stickman.js`
Use shape language to define character body types:

```javascript
// In src/characters/stickman.js
const SHAPE_LANGUAGES = {
  round: { head: 'sphere', body: 'capsule', limbs: 'cylinders' },
  angular: { head: 'box', body: 'box', limbs: 'boxes' },
  lanky: { head: 'sphere', body: 'tall-capsule', limbs: 'long-cylinders' },
  stocky: { head: 'sphere', body: 'short-wide-capsule', limbs: 'thick-cylinders' }
};
```

### Character Archetype → `registry.js`
Map archetypes to visual traits:

```javascript
// In src/characters/registry.js
const ARCHETYPES = {
  runner: { shape: 'lanky', color: '#4a90d9', prop: 'headband' },
  baker: { shape: 'round', color: '#f5a623', prop: 'rolling-pin' },
  official: { shape: 'stocky', color: '#5a5a5a', prop: 'badge' },
  mentor: { shape: 'tapered', color: '#8b6f47', prop: 'walking-stick' }
};
```

### Expression Sheet → `stickman.js` face system
Use expression terms for facial animation:

```javascript
// Expression presets based on PromptingAtlas terms
const EXPRESSIONS = {
  resting: { brow: 'neutral', eyes: 'open', mouth: 'neutral' },
  asymmetric_smile: { brow: 'neutral', eyes: 'open', mouth: 'asymmetric' },
  furrowed_brow: { brow: 'furrowed', eyes: 'narrow', mouth: 'pressed' },
  wide_eyed_surprise: { brow: 'raised', eyes: 'wide', mouth: 'open' },
  side_eye: { brow: 'neutral', eyes: 'side', mouth: 'neutral' },
  squint: { brow: 'neutral', eyes: 'squint', mouth: 'neutral' }
};
```

## Worldbuilding → `src/environments/`

### Setting Types → Environment builders

```javascript
// In src/environments/
const SETTING_TYPES = {
  // From Worldbuilding > History & Lore
  lost_civilization: {
    env: 'ruins',
    props: ['broken-columns', 'ancient-machines', 'overgrown-stone'],
    lighting: 'mysterious',
    mood: 'ancient'
  },
  
  // From Worldbuilding > Political Systems
  city_state: {
    env: 'dense-city',
    props: ['market-stalls', 'city-walls', 'guild-halls'],
    lighting: 'daylight',
    mood: 'bustling'
  },
  
  // From Worldbuilding > Magic Systems  
  magic_academy: {
    env: 'tower-interior',
    props: ['spell-books', 'crystal-balls', 'arcane-symbols'],
    lighting: 'magical-glow',
    mood: 'mystical'
  }
};
```

### Cultural Elements → Environment details

```javascript
// Add cultural details to environments
const CULTURAL_DETAILS = {
  creation_myth: (env) => {
    // Add mythological elements to the environment
    env.addProp('sacred-tree');
    env.addProp('ancient-runes');
  },
  harvest_festival: (env) => {
    env.addProp('harvest-decorations');
    env.addProp('celebration-banners');
  },
  naming_tradition: (env) => {
    env.addProp('name-stones');
    env.addProp('ceremonial-gate');
  }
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
      "setting_type": "city_state",
      "cultural_elements": ["harvest_festival", "naming_tradition"],
      "characters": [
        {
          "id": "lorz",
          "archetype": "runner",
          "shape_language": "lanky",
          "expression": "determined"
        }
      ]
    }
  ]
}
```

## Prompt Generation Examples

### Generate a character design prompt

```
"Create a [shape_language] character with [archetype] traits. 
The character should have [expression] as their resting expression.
Include [costume_elements] and a [signature_prop].
Make the silhouette readable as a solid black shape."
```

### Generate an environment prompt

```
"Build a [setting_type] environment with [cultural_elements].
The setting should reflect [history_element] and have [political_system] influences.
Include [magic_system] elements if applicable."
```

## Next Steps

1. Extract more terms from additional fields (Animation, Cinematography, 3D Modeling)
2. Create prompt templates for AI image generation
3. Integrate term lookups into `scripts/plan.mjs`
4. Build a term search API for the engine
