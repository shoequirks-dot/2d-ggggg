# Prompting Skills Library

Extracted from [PromptingAtlas](https://promptingatlas.com/) — a visual dictionary of 11,500+ AI prompt terms across 61 fields.

## Structure

```
prompting-skills/
├── character-design/
│   └── terms.json       # 40+ character design terms with definitions & example prompts
├── worldbuilding/
│   └── terms.json       # 40+ worldbuilding terms with definitions & example prompts
└── README.md            # This file
```

## Usage

These terms can be used to:

1. **Generate character design prompts** for AI image generation to create reference sheets
2. **Build environment concepts** using worldbuilding terms for settings and backgrounds
3. **Guide the Three.js pipeline** by using these concepts in scene manifests
4. **Create style references** for consistent visual language across shorts

## Character Design Categories

- **Silhouette & Build** — Shape language, proportions, readability
- **Personality & Role** — Archetypes, character foils, narrative roles
- **Costume & Props** — Outfit design, signature items, faction identifiers
- **Expression & Face** — Emotional expressions, facial features
- **Reference Sheets** — Model sheets, pose sheets, lineups
- **Construction** — Shape breakdown, color coding, appeal

## Worldbuilding Categories

- **Customs & Beliefs** — Creation myths, rituals, naming traditions
- **History & Lore** — Founding legends, lost civilizations, prophecies
- **Magic Systems** — Hard/soft magic, costs, contracts, taboos
- **Political Systems** — Monarchies, theocracies, guilds, secret societies
- **Economics** — Trade routes, barter, monopolies, embargoes

## Integration with rickclips-engine

These prompting skills can be used in:

- `scenes/manifest_*.json` — To define character and environment parameters
- `src/characters/` — To guide stickman character design
- `src/environments/` — To build themed settings
- `scripts/plan.mjs` — To generate scene manifests from scripts

## Source

All terms extracted from [PromptingAtlas](https://promptingatlas.com/) on 2026-12-25.
Each term includes the original definition and, where available, an example prompt.
