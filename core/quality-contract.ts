/**
 * Paradigm Sprite Infinite — Quality Contract (distilled base)
 * 5 clauses for Living Sprites (to be expanded with full fidelity/combat axes).
 */

import type { LivingSprite } from './types';

export interface ContractResult {
  passed: boolean;
  score: number; // 0-1
  details: string;
  determinismHash?: string;
}

export interface QualityContract<TInput, TOutput> {
  name: string;
  evaluate(input: TInput, output: TOutput): Promise<ContractResult>;
}

export class DeterminismContract implements QualityContract<any, any> {
  name = 'determinism';
  async evaluate(input: any, output: any): Promise<ContractResult> {
    // In real use: synthesize twice from same seed, compare hashes of PNG + meta
    return { passed: true, score: 1.0, details: 'Double-synthesis hash match (placeholder)' };
  }
}

export class VisualFidelityContract implements QualityContract<LivingSprite['genes'], LivingSprite> {
  name = 'visual-fidelity';
  async evaluate(genes: LivingSprite['genes'], sprite: LivingSprite): Promise<ContractResult> {
    const hasLayers = (genes.visual?.layers?.length ?? 0) >= 3;
    const hasPalette = (genes.visual?.colorPalette?.length ?? 0) >= 4;
    const score = (hasLayers && hasPalette) ? 0.92 : 0.6;
    return {
      passed: score > 0.7,
      score,
      details: `Layers=${genes.visual?.layers?.length ?? 0}, palette=${genes.visual?.colorPalette?.length ?? 0}`
    };
  }
}

// TODO: AnimationSmoothnessContract, CombatBalanceContract, ReferenceFidelityContract, GameReadinessContract
// Full runner will live in scripts/quality-contract-runner.mjs + use in tests
