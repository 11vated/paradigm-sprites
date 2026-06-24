/**
 * Paradigm Sprite Infinite — Minimal Seed (distilled from UniversalSeed + pipeline patterns)
 *
 * Focus: content hash drives determinism. Supports lineage/derivation for remake/breed.
 * No heavy gene registry in foundation — genes are domain-specific (LivingSpriteGenes).
 */

// @ts-ignore - crypto module resolution for isolated demo (fallback hash exists below)
import { createHash } from 'crypto';
import { Xoshiro256StarStar, rngFromHash } from './rng';
import type { SeedString } from './types';

export interface SeedMetadata {
  name?: string;
  domain: 'sprite' | 'game' | 'living';
  lineage: string[];
  generation: number;
}

export interface SimpleSeed {
  value: SeedString;   // the anchor phrase or hash
  hash: string;        // stable content-derived (for RNG)
  metadata: SeedMetadata;
  genes?: Record<string, unknown>;
}

function computeStableHash(input: string): string {
  // Deterministic SHA-256 (Node crypto here; for pure browser use subtle.digest in prod)
  // For cross-env golden stability we keep the string as primary seed input to Xoshiro.
  try {
    const h = createHash('sha256').update(input).digest('hex');
    return h;
  } catch {
    // Fallback simple hash for browser without node crypto in some builds
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
    }
    return hash.toString(16).padStart(64, '0');
  }
}

export class Seed {
  readonly value: SeedString;
  readonly hash: string;
  readonly metadata: SeedMetadata;
  genes?: Record<string, unknown>;

  constructor(value: SeedString, metadata?: Partial<SeedMetadata>, genes?: Record<string, unknown>) {
    this.value = value;
    this.hash = computeStableHash(value);
    this.metadata = {
      domain: metadata?.domain ?? 'sprite',
      lineage: metadata?.lineage ?? [],
      generation: metadata?.generation ?? 0,
      name: metadata?.name
    };
    this.genes = genes;
  }

  /** Derive child seed for variants while preserving lineage */
  derive(suffix: string): Seed {
    const childValue = `${this.value}::${suffix}`;
    const child = new Seed(childValue, {
      ...this.metadata,
      lineage: [...this.metadata.lineage, this.hash],
      generation: this.metadata.generation + 1
    }, this.genes);
    return child;
  }

  /** Create RNG for this seed (the canonical way) */
  rng(): Xoshiro256StarStar {
    return rngFromHash(this.hash);
  }

  /** Simple mutate using RNG (genes shallow example) */
  mutate(rng: Xoshiro256StarStar, intensity = 0.1): Seed {
    const newGenes = { ...(this.genes || {}) };
    // Example: numeric genes get gaussian bump. Real impls delegate to typed per-gene.
    Object.keys(newGenes).forEach((k) => {
      const v = newGenes[k];
      if (typeof v === 'number') {
        newGenes[k] = v + rng.nextGaussian() * intensity * (Math.abs(v) || 1);
      }
    });
    const mutated = new Seed(this.value + ':mut', {
      ...this.metadata,
      lineage: [...this.metadata.lineage, this.hash],
      generation: this.metadata.generation + 1
    }, newGenes);
    return mutated;
  }

  toJSON() {
    return {
      seed: this.value,
      hash: this.hash,
      metadata: this.metadata,
      genes: this.genes
    };
  }

  static fromPhrase(phrase: string): Seed {
    return new Seed(phrase);
  }
}
