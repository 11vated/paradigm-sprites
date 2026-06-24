# Paradigm Sprite Infinite — Architecture (v0.1 Foundation)

Follows the approved plan.

## Layers
1. Core kernel (RNG xoshiro256**, Seed with hash/lineage, QualityContract)
2. Generators (living-sprite: layered deterministic canvas synthesis)
3. Rendering / Export (.gseed, PNG atlas, GIF later)
4. Agent / GSPL-lite (intent → genes → seed)
5. Studio UI (prompt-first, live preview, evolution, game composer)
6. Game (composition + playable deterministic prototypes)

## Determinism Contract
- Every decision (layers, colors, offsets, timing, abilities) uses only `rngFromHash(seed.hash)` or forked children.
- No Math.random, no Date, no external entropy in core/generators.
- Golden hash fixtures + double-synthesis checks.

## LivingSprite Model
One seed owns the full entity: visual genes (layers), animation, transformations, abilities, behavior.

See core/types.ts and the prompt for full interfaces.

## Current Implementation Notes
- Canvas2D for preview/export (cross-platform, fast, deterministic).
- Extend `generateFrame` + `VisualLayer` for higher fidelity (gradients, paths, secondary motion per-limb).
- QualityContract lives in `core/quality-contract.ts` (to implement).
- Evolution will reuse seeded GA + rate() from contract.

## Next (per plan)
- Contract implementation + golden
- Richer layers + full state machine
- Reference inversion (local files)
- Game layer + playable demos
- Full sovereignty export (.gseed + signatures)
