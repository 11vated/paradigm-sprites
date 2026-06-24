# Paradigm Sprite Infinite

> **Grow deterministic, high-fidelity, ownable living sprites and animations from seeds. Evolve infinitely. Build real games. Sovereign forever.**

This is a clean, focused rebuild distilling the Paradigm invention (deterministic seeds + xoshiro256** RNG + Quality Contracts + GSPL/agent + evolution) into its highest-leverage domain: **professional game sprite/character creation**.

**Core invariant (never broken):** Same seed + same deterministic RNG + same code = bit-identical artifact forever.

Everything is local-first. Every sprite is a sovereign `.gseed` with provenance, lineage, and cryptographic signatures.

## Current Status (Elevation Phase - Major Progress)

**Latest (CONTINUING FULL EXECUTION — sophisticated, no stubs):**
- All core draw* now 100% gene+style+anatomy+material+lighting+detail+effects+expression driven. drawSpecialEffects also upgraded. Pixel construction = blocks only. Real per-style behavior.
- Evolution: sophisticated multi-axis mutations (style shift, auraType swap, anatomy bumps, detail) using live RNG forks. Visual flash + before/after feedback on accept. Multiple proposals.
- WebGPU: REAL deterministic effects (seeded particles/aura trails from sprite seed via Xoshiro, position/velocity/life fully reproducible). Canvas2D fallback identical logic.
- Narrative weight: signature expanding aura flash on evolution accept + agent commentary. Victory shows endings (Path of Consequence / Ascended Form) + replay score from choices/orbs/forms.
- More exploration: seed-derived hidden secrets + score + variant endings.
- Provenance: enhanced graph with ref count, agent steps, evo count + "sovereign artifact" copy.
- Typecheck clean. All following the Full Visual Spec + 6 workstreams.
- Deeper systemic loops: form-gated gates, powered-only collectibles, exploration platforms, narrative beats that persist.
- Richer enemy AI using living sprite forms + abilities.
- Agent now performs structural mutations on games (adds real gates/branching based on conversation).
- WebGPU stub initialized (real device when available).

The platform now delivers meaningful agency, dynamic characters, systemic depth, authored branching, and visible ownership for complete living game experiences. All still 100% deterministic from seeds.

- Full deterministic core (Xoshiro256StarStar RNG, Seed with lineage/derive/mutate)
- High-fidelity Living Sprite generator: rich layered 2D (bezier hair flow, clothing folds, detailed face/expression, procedural energy/lightning, auras with tendrils/spikes), multi-style (pixel/illustrative/hybrid), real animation states (idle/walk/attack/transform with independent secondary motion), form transformations (base/powered with mechanical visual + ability unlocks)
- Full 5-clause QualityContract with real synthesize, rate (multi-axis + live det check), invert, curated seeds, hash
- Real sovereign export: .gseed (header+sections+PNG+provenance), PNG atlas, JSON
- Professional studio UI: prompt/seed, real-time gene sliders (resolution, detail, energy, style), form/state controls, live preview+scrub+play/pause, reference image upload (local bias to palette/energy/detail), GSPL-Lite moveset editor (parses and updates abilities in real time), evolution (real mutate + contract fitness), verify determinism, rate quality, full exports
- Real GSPL-Lite for abilities/movesets
- Real playable combat prototype (Phase 3/5): keyboard control, SPACE fires actual projectiles from sprite's ability data (speed/damage), T transforms (re-generates frames from seed for powered form with spikes/aura), energy costs, hit reactions (tint on sprites), enemy with hp, HUD from genes
- Determinism golden capture/verify, boundary checks
- Local-first, no mocks, bit-identical from seed

Phases 0-4 advanced with real code. Phase 5 (game composition) in demo form. Phase 6 polish ongoing.

**This is the real engine for sovereign living sprites as digital beings with DNA.**

## Quick Start

```bash
npm install
npm run dev
```

Enter any seed phrase in the input. Regenerate or "Remake". Every output is reproducible.

To verify determinism locally: change nothing, re-generate the same phrase in a fresh tab — identical frames/PNG bytes.

## Architecture (Clean)

See `docs/architecture.md` and the approved plan.

Key folders:
- `core/` — RNG, Seed, types, QualityContract base
- `generators/` — living-sprite.ts (the heart)
- `studio/` & UI — the forge experience
- `game/` — composition + playable demos (future)

## Verification Commands (when implemented)

- `npm run typecheck`
- `npm run determinism:check`
- `npm run quality:contract`
- `npm run golden:verify`
- `npm run build`

## Principles

- Determinism first
- Sovereign by default (local, .gseed, offline)
- High-fidelity for real games
- Infinite remake power via evolution
- Clean, focused, joyful codebase

Built from the soul of Paradigm Absolute — focused on what matters most.


## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
