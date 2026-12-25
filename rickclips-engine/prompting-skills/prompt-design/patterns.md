# Prompt Engineering Control Patterns

From the Prompt Design field of PromptingAtlas. These patterns control how prompts are structured and enforced.

## Zero-Shot / One-Shot / Few-Shot Prompting

Use concrete worked examples whenever specifying a visual style transform.

**Bad (zero-shot):**
> Make it look cinematic and professional.

**Good (one-shot):**
> Transform this frame to match the reference style: warm side lighting from camera left, dark ink outlines on all characters, hatching shadows on clothing, aged paper texture overlay. Reference: [example frame].

**Good (few-shot):**
> Apply these three style transforms from the reference set:
> 1. Frame A → warm side light, rim lighting on characters
> 2. Frame B → hatching shadows, cross-hatch on clothing
> 3. Frame C → printmaking paper tooth, aged texture
> Result should combine all three traits while preserving composition.

## Counterexample

Explicitly state what a *bad* frame looks like to avoid common mistakes.

**Examples of bad frames to avoid:**
- Mirrored floor tiles (breaks perspective)
- Detached monocle loops (floating accessories)
- Edge-cropped heads (bad framing)
- Static slides (no camera movement between frames)
- Vague adjectives without visual anchors ("nice", "cool", "detailed")

**Pattern:**
> Do NOT produce frames with: [list specific visual errors]. Instead, ensure: [correct visual traits].

## Reference Conditioning

Lock selected traits from reference videos while preserving each video's unique composition.

**Pattern:**
> From the reference Shorts, lock these traits:
> - Warm side light (from Reference 1)
> - Hatching shadows (from Reference 2)  
> - Printmaking paper tooth texture (from Reference 3)
>
> Preserve each new video's unique composition and camera work.
> Apply locked traits consistently across all frames.

## Editorial Style Guide

Enforce compact, consistent visual rules across every beat.

**Standard rules for 9:16 vertical shorts:**
- Uniform dark ink outline on all characters and key props
- 1–2 shadow tones maximum (cel-shaded look)
- Safe zone: `x: 15%–85%`, `y: 20%–75%` (keep key action in frame)
- Caption band: bottom 30% of frame (y: 70%–100%)
- Color palette: max 5 dominant colors per scene

**Pattern:**
> All frames must follow the editorial style guide:
> - [Rule 1]
> - [Rule 2]
> - [Rule 3]
> Verify each frame against these constraints before finalizing.

## Glossary Constraint

Lock recurring entity names, props, and character roles so terminology never drifts between scenes.

**Pattern:**
> **Glossary (locked terms):**
> - Character "lorz" = runner archetype, lanky build, headband prop
> - Character "baker" = comic relief, round build, rolling pin prop
> - Location "stadium" = city_state setting, harvest_festival cultural element
> - Prop "tape" = signature prop for finishing scene
>
> Use only these locked terms. Do not introduce synonyms or variations.
