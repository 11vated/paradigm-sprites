/**
 * Paradigm Sprite Infinite — Core Types (distilled)
 * Living Sprite as sovereign entity: one seed defines visuals + motion + abilities + transforms + behavior.
 */

export type SeedString = string; // e.g. "psi-2026-06-23-a7f3k9x2" or stable phrase "hero-walk-v1"

export interface Provenance {
  createdAt: string;
  creator?: string;
  lineage: string[];           // parent seed hashes
  references?: ReferenceRecord[];
  signatures?: SignatureRecord[];
}

export interface ReferenceRecord {
  type: 'image' | 'text' | 'description';
  hash: string;                // content hash of local reference
  influence: number;           // 0-1
  description?: string;
}

export interface SignatureRecord {
  algorithm: 'ECDSA-P256' | 'ed25519';
  signature: string;
  publicKey: string;
  timestamp: number;
}

/** 
 * Expanded VisualGenes v2 per Full Visual Engine Production Specification.
 * Style as first-class for multi-style support and high-fidelity recreation.
 */
export interface StyleGenes {
  mode: 'pixel-art' | 'cel-shaded-anime' | 'fortnite-stylized' | 'modern-illustrative' | 'hybrid' | 'custom';
  outline: {
    weight: number;           // 0=none, 1=thin, 3=bold (Fortnite-like)
    colorMode: 'black' | 'darkened-fill' | 'accent' | 'none';
    artisticTreatment: number; // 0=clean to 1=hand-drawn
  };
  shadingModel: 'flat' | '2-tone-cel' | '3-tone-cel' | 'limited-gradient' | 'dithered' | 'full';
  colorLanguage: {
    saturationBias: number;   // -1 to +1
    valueContrast: number;
    hueShiftRules: string;    // e.g. "energy-gold", "cool-shadows"
  };
  proportionExaggeration: {
    headBodyRatio: number;
    limbLength: number;
    silhouetteStrength: number;
  };
}

export interface AnatomyGenes {
  proportions: {
    headSize: number;
    torsoLength: number;
    armLength: number;
    legLength: number;
    shoulderWidth: number;
  };
  bodyType: {
    muscularity: number;
    slenderness: number;
    athleticism: number;
  };
  headShape: {
    jawStrength: number;
    cheekboneHeight: number;
    eyeSpacing: number;
    foreheadHeight: number;
  };
}

export interface MaterialGenes {
  fabricType: 'cloth' | 'leather' | 'armor' | 'torn' | 'energy-infused';
  wearLevel: number;           // 0=pristine to 1=heavily damaged
  emissive: boolean;
  lightResponse: 'matte' | 'glossy' | 'metallic' | 'emissive';
}

export interface LightingGenes {
  rimLightStrength: number;
  rimLightColor: string;
  ambientOcclusion: number;
  primaryLightDirection: number; // angle 0-360
  overallContrast: number;
}

export interface EffectsGenes {
  auraType: 'energy-tendrils' | 'lightning' | 'plasma' | 'soft-glow' | 'none';
  auraIntensity: number;
  particleEffects: boolean;
  afterimageStyle: 'none' | 'motion-blur' | 'energy-trail';
}

export interface ExpressionGenes {
  emotion: 'neutral' | 'determined' | 'angry' | 'calm' | 'intense';
  eyeGlow: boolean;
  stateOverrides: Record<string, Partial<VisualGenes>>; // e.g. 'powered', 'damaged'
}

export interface DetailGenes {
  overallDensity: number;
  secondaryDetailFrequency: number; // strands, folds, cracks
  silhouetteVsInternalBalance: number;
  fineDetailThreshold: number;
}

export interface VisualGenes {
  // Style as first-class (expanded)
  style: StyleGenes;

  // Expanded anatomy/silhouette
  anatomy?: AnatomyGenes;

  // Materials
  materials?: MaterialGenes;

  // Lighting model
  lighting?: LightingGenes;

  // Layers (existing + extended)
  layers: VisualLayer[];

  // Effects & Energy (generalized)
  effects?: EffectsGenes;

  // Expression & State
  expression?: ExpressionGenes;

  // Detail control
  detail?: DetailGenes;

  // Legacy/compat fields (for gradual migration)
  resolution?: number;
  colorPalette?: string[];
  silhouetteStrength?: number;
  detailLevel?: number;
  energyEffects?: boolean;
}

export interface VisualLayer {
  type: 'body' | 'clothing' | 'hair' | 'aura' | 'accessory' | 'effect' | 'energy';
  seedOffset: number;
  intensity: number;
  customParams?: Record<string, unknown>;
}

export interface AnimationGenes {
  stateMachine: AnimationState[];
  frameRate: number;
  secondaryMotion: boolean;
}

export interface AnimationState {
  name: string; // idle | walk | attack | transform | hit | etc.
  duration: number;
  loop: boolean;
  priority: number;
}

export interface TransformationGraph {
  forms: TransformationForm[];
  defaultForm: string;
  transitions: Array<{ from: string; to: string; duration: number }>;
}

export interface TransformationForm {
  id: string;
  name: string;
  visualOverrides: Partial<VisualGenes>;
  abilityUnlocks: string[];
}

export interface AbilitySet {
  attacks: Array<{ id: string; name: string; type: string; damage: number; startup: number; active: number; recovery: number; resourceCost?: { type: string; amount: number } }>;
  projectiles: Array<{ id: string; name: string; speed: number; lifetime: number; hitboxSize: number; onHit: string }>;
  // combos, resources abbreviated for v0.1
}

export interface BehaviorProfile {
  controlType: 'player' | 'ai';
  aggression: number;
}

export interface LivingSpriteGenes {
  visual: VisualGenes;
  animation: AnimationGenes;
  transformation?: TransformationGraph;
  abilities?: AbilitySet;
  behavior?: BehaviorProfile;
}

export interface LivingSprite {
  seed: SeedString;
  version: string;
  genes: LivingSpriteGenes;
  metadata: {
    name: string;
    description: string;
    tags: string[];
    provenance: Provenance;
    qualityScore?: number;
  };
  // runtime rendered data (populated by generator)
  rendered?: {
    pngDataURL?: string;
    frames: number;
    atlasJson?: unknown;
  };
}

export interface GameProject {
  seed: SeedString;
  name: string;
  description: string;
  livingSprites: LivingSprite[];
  scenes: Array<{
    id: string;
    name: string;
    entities: Array<{ spriteSeed: SeedString; role: string; position: { x: number; y: number } }>;
  }>;
  metadata: { provenance: Provenance };
}
