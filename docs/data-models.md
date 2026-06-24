# LivingSprite & GameProject Data Models

Exact from the approved plan (distilled from user spec).

See `core/types.ts` for the current TS implementation.

Key entity: LivingSprite anchored by single `seed`.

All downstream (render, animation, abilities, evolution, game composition) derive deterministically from the seed + genes.
