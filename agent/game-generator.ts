/**
 * agent/game-generator.ts
 * Real deterministic GameProject generator.
 * Takes natural language description + list of LivingSprite seeds and produces
 * a complete, playable, sovereign GameProject.
 *
 * All generation is seed-driven where possible. The output GameProject itself
 * gets its own seed.
 */

import { Seed } from '../core/seed';
import type { GameProject, GameScene, GameEntity } from '../game/game-project';

export interface GameGenerationInput {
  description: string;
  spriteSeeds: string[];           // seeds of LivingSprites to use
  playerSeed?: string;             // which one is player (defaults to first)
}

export function generateGameProject(input: GameGenerationInput): GameProject {
  const { description, spriteSeeds } = input;
  const lower = description.toLowerCase();

  const gameSeed = Seed.fromPhrase(`game-${description.replace(/\s+/g, '-').toLowerCase()}-${Date.now().toString(36)}`).value;

  const playerSeed = input.playerSeed || spriteSeeds[0];
  const enemySeeds = spriteSeeds.filter(s => s !== playerSeed);

  // Richer deterministic scene construction with combos/branching, platforming, exploration, multi-phase
  const scenes: GameScene[] = [];
  let sceneCount = 1;
  let baseRules: string[] = ['defeat all enemies'];

  const isPlatform = lower.includes('platform') || lower.includes('side') || lower.includes('metroid') || lower.includes('jump');
  const isExploration = lower.includes('explore') || lower.includes('world') || lower.includes('map');
  const isBossRush = lower.includes('boss') || lower.includes('rush');
  const isSurvival = lower.includes('survival') || lower.includes('wave');

  if (isBossRush) {
    sceneCount = Math.max(2, Math.min(4, Math.max(1, enemySeeds.length)));
    baseRules = ['survive all waves', 'defeat final boss'];
  } else if (isPlatform) {
    sceneCount = Math.max(2, Math.min(3, enemySeeds.length + 1));
    baseRules = ['reach the end of each area', 'defeat bosses', 'use platforms and form changes'];
  } else if (isExploration) {
    sceneCount = Math.max(2, Math.min(3, spriteSeeds.length));
    baseRules = ['explore areas', 'unlock paths with powered form'];
  } else if (isSurvival) {
    sceneCount = 3;
    baseRules = ['survive increasing waves'];
  } else if (lower.includes('arena') || lower.includes('fight')) {
    sceneCount = 1;
    baseRules = ['defeat all opponents'];
  }

  if (lower.includes('combo')) baseRules.push('use combos for bonus damage');
  if (lower.includes('branch') || lower.includes('choice') || lower.includes('path') || lower.includes('gate')) {
    baseRules.push('branching paths / gates based on form');
    sceneCount = Math.max(sceneCount, 2);
  }

  // Use sprite count to influence mechanics
  const hasMultipleSprites = spriteSeeds.length > 1;

  for (let i = 0; i < sceneCount; i++) {
    const sceneEntities: GameEntity[] = [];

    // Player positioning varies by type for platform/explore feel
    const playerY = isPlatform ? 160 + (i % 2) * 30 : 200 + (i % 2) * 10;
    sceneEntities.push({
      spriteSeed: playerSeed,
      role: 'player',
      startForm: 'base',
      position: { x: 70 + (i % 2) * 20, y: playerY }
    });

    // Enemies distributed across scenes
    const numEnemiesThisScene = Math.max(1, Math.ceil(enemySeeds.length / Math.max(1, sceneCount)));
    const startIdx = (i * numEnemiesThisScene) % Math.max(1, enemySeeds.length);

    for (let e = 0; e < numEnemiesThisScene && startIdx + e < enemySeeds.length; e++) {
      const enemySeed = enemySeeds[(startIdx + e) % enemySeeds.length];
      const isFinalBoss = (i === sceneCount - 1) && (e === numEnemiesThisScene - 1);
      const bossY = isPlatform ? 120 : 170;
      sceneEntities.push({
        spriteSeed: enemySeed,
        role: isFinalBoss ? 'boss' : 'enemy',
        startForm: isFinalBoss && hasMultipleSprites ? 'powered' : 'base',
        position: { x: 380 + e * 55, y: bossY + (e % 2) * 25 + i * 5 }
      });
    }

    // Scene-specific rules
    let sceneRules = [...baseRules];
    if (isPlatform) {
      sceneRules.push('use platforms and powered form jumps to progress');
    }
    if (isExploration) {
      sceneRules.push('explore to find the path; use form to unlock gates');
    }
    const isLastSceneBoss = (i === sceneCount - 1) && hasMultipleSprites;
    if (isLastSceneBoss) {
      sceneRules.push('boss uses powered form in final phase');
    }

    scenes.push({
      id: `scene-${i}`,
      name: sceneCount > 1 ? `Area ${i + 1}` : 'The Arena',
      entities: sceneEntities,
      rules: sceneRules
    });
  }

  const winCondition = baseRules.includes('survive') 
    ? 'survive all waves' 
    : baseRules.includes('reach') 
      ? 'reach the end' 
      : 'defeat all bosses and enemies';

  const finalSceneId = scenes[scenes.length - 1]?.id || 'scene-0';

  // Generate form gates, objectives, and narrative beats for deep, interesting progression
  const formGates: Array<{ sceneId: string; requiredForm: string; description: string }> = [];
  const objectives: string[] = [];
  const narrativeBeats: Array<{ sceneId: string; text: string; trigger: string }> = [];

  scenes.forEach((scene, idx) => {
    const sceneRulesLower = scene.rules.map(r => r.toLowerCase()).join(' ');
    
    if (sceneRulesLower.includes('powered') || sceneRulesLower.includes('form')) {
      formGates.push({
        sceneId: scene.id,
        requiredForm: 'powered',
        description: `Gate to ${scene.name} requires powered form (visual transformation needed)`
      });
      narrativeBeats.push({
        sceneId: scene.id,
        text: `The path ahead only opens to those who have embraced their powered self.`,
        trigger: 'form-gate'
      });
    }
    
    if (isPlatform || isExploration) {
      objectives.push(`Reach end of ${scene.name} using correct form`);
    }
    
    if (idx === scenes.length - 1) {
      narrativeBeats.push({
        sceneId: scene.id,
        text: `Final confrontation. Your choices of form and ability throughout this journey have led here.`,
        trigger: 'boss'
      });
    }
  });

  if (lower.includes('collect') || lower.includes('orb') || lower.includes('key')) {
    objectives.push('Collect 3 power orbs (only possible in powered form) to unlock final gate');
    narrativeBeats.push({
      sceneId: scenes[scenes.length-1]?.id || 'scene-0',
      text: `The orbs resonate with your powered state. The final barrier dissolves.`,
      trigger: 'orbs'
    });
  }
  
  if (lower.includes('narrative') || lower.includes('story') || lower.includes('lore')) {
    objectives.push('Experience the full transformation story by using both forms');
  }

  // Actual branching choices with concrete different next scenes and consequences
  const choices: Array<{ sceneId: string; prompt: string; options: any[] }> = [];
  if (lower.includes('choice') || lower.includes('moral') || lower.includes('decide') || lower.includes('branch')) {
    const choiceScene = scenes[Math.min(1, scenes.length-1)];
    const finalSceneId = scenes[scenes.length-1].id;
    const altSceneId = scenes[0].id;
    choices.push({
      sceneId: choiceScene.id,
      prompt: "At the gate you must decide: destroy the ancient ward with a powered blast or carefully bypass?",
      options: [
        { 
          id: 'destroy', 
          label: 'Destroy (powered form only)', 
          consequence: 'Fast path opens but the ward is lost — later enemies are stronger', 
          nextScene: finalSceneId, 
          formRequired: 'powered' 
        },
        { 
          id: 'bypass', 
          label: 'Bypass carefully', 
          consequence: 'Longer path but the ward remains — reveals hidden orb', 
          nextScene: altSceneId 
        }
      ]
    });
  }
  if (isPlatform) {
    const platformChoiceScene = scenes[0];
    choices.push({
      sceneId: platformChoiceScene.id,
      prompt: "A chasm blocks progress. Risk a powered leap or search for the hidden ledge?",
      options: [
        { id: 'leap', label: 'Powered leap (risky)', consequence: 'Fast but you take damage on landing', nextScene: scenes[1]?.id || finalSceneId },
        { id: 'ledge', label: 'Find hidden ledge', consequence: 'Safer path + extra orb discovered', nextScene: scenes[0].id }
      ]
    });
  }

  const gameProject: GameProject = {
    seed: gameSeed,
    name: `Agent-Generated: ${description.slice(0, 45)}`,
    description,
    livingSprites: spriteSeeds.map(seed => ({ seed })),
    scenes,
    winCondition,
    loseCondition: 'player is defeated',
    objectives: objectives.length ? objectives : ['Complete all scenes'],
    formGates,
    narrativeBeats,
    choices: choices.length ? choices : undefined,
    metadata: {
      provenance: {
        createdAt: new Date().toISOString(),
        lineage: spriteSeeds,
        generator: 'paradigm-sprite-infinite/agent-game-generator-v2',
        agentSession: [description]
      },
      createdAt: new Date().toISOString()
    }
  };

  return gameProject;
}
