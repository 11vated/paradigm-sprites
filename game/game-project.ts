/**
 * GameProject — First-class sovereign game artifact
 * A complete, reproducible game definition built from LivingSprites.
 */

import type { SeedString } from '../core/types';

export interface GameEntity {
  spriteSeed: SeedString;
  role: 'player' | 'enemy' | 'boss' | 'npc';
  startForm?: string;
  position: { x: number; y: number };
  behaviorOverrides?: any;
}

export interface GameScene {
  id: string;
  name: string;
  background?: string;
  entities: GameEntity[];
  rules: string[];           // simple declarative rules for now
}

export interface GameProject {
  seed: SeedString;
  name: string;
  description: string;
  livingSprites: Array<{ seed: SeedString; name?: string }>;
  scenes: GameScene[];
  winCondition?: string;
  loseCondition?: string;
  objectives?: string[];           // narrative/systemic progression (e.g. "collect 3 orbs", "defeat in powered form")
  formGates?: Array<{ sceneId: string; requiredForm: string; description: string }>;  // form-gated progression
  narrativeBeats?: Array<{ sceneId: string; text: string; trigger: string }>; // story beats triggered by progression
  choices?: Array<{ sceneId: string; prompt: string; options: Array<{ id: string; label: string; consequence: string; nextScene?: string; formRequired?: string }> }>; // real branching choices
  metadata: {
    provenance: {
      createdAt: string;
      lineage: string[];             // sprite seeds
      agentSession?: string[];       // log of agent messages that built this
      generator: string;
    };
    createdAt: string;
  };
}
