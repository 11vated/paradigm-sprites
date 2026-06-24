/**
 * Paradigm Sprite Infinite Agent (Real Multi-turn Orchestrator)
 *
 * This is the central conductor. It maintains session memory of created
 * sovereign artifacts (by seed) and helps the user move fluidly between
 * sprite creation and full game creation.
 *
 * All final creative acts still route through the deterministic kernel.
 */

import { Seed } from '../core/seed';
import { generateLivingSprite } from '../generators/living-sprite';
import { generateGameProject } from './game-generator';
import type { SessionItem, AgentMessage, AgentResponse } from './types';
import type { GameProject } from '../game/game-project';

export class ParadigmAgent {
  private sessionMemory: SessionItem[] = [];
  private gameProjects: Record<string, any> = {}; // full GameProject by seed for iteration
  private conversation: AgentMessage[] = [];

  constructor(initialMemory: SessionItem[] = []) {
    this.sessionMemory = initialMemory;
  }

  getMemory(): SessionItem[] {
    return [...this.sessionMemory];
  }

  addToMemory(item: SessionItem) {
    this.sessionMemory.push(item);
  }

  getConversation(): AgentMessage[] {
    return [...this.conversation];
  }

  getGameProject(seed: string) {
    return this.gameProjects[seed];
  }

  /**
   * Main entry point for user intent.
   * This is deliberately kept understandable and auditable.
   */
  async processIntent(userMessage: string): Promise<AgentResponse> {
    this.conversation.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    });

    const lower = userMessage.toLowerCase();

    // Very simple but real intent routing (will be expanded)
    if (lower.includes('build') && (lower.includes('game') || lower.includes('level') || lower.includes('arena'))) {
      return this.handleGameRequest(userMessage);
    }

    if (lower.includes('evolve') || lower.includes('variant') || lower.includes('remake')) {
      return this.handleEvolutionRequest(userMessage);
    }

    // True collaborative designer: detect iteration on current/last game
    if (lower.includes('make') || lower.includes('add') || lower.includes('change') || lower.includes('gate') || lower.includes('scene')) {
      const lastGame = [...this.sessionMemory].reverse().find(m => m.type === 'game');
      if (lastGame) {
        return this.iterateOnGame(lastGame.seed, userMessage);
      }
    }

    // Default: treat as sprite creation / edit
    return this.handleSpriteRequest(userMessage);
  }

  private async handleSpriteRequest(message: string): Promise<AgentResponse> {
    // Extract a seed phrase or generate one
    const seedPhrase = this.extractSeedPhrase(message) || `psi-${Date.now().toString(36)}`;

    const seed = Seed.fromPhrase(seedPhrase);

    // Very basic GSPL extraction from message for abilities
    let customAbilities: any = undefined;
    if (message.toLowerCase().includes('blast') || message.toLowerCase().includes('projectile')) {
      customAbilities = {
        attacks: [{ id: 'energy-blast', name: 'Energy Blast', type: 'ranged', damage: 22, startup: 12, active: 4, recovery: 16, resourceCost: { type: 'energy', amount: 20 } }],
        projectiles: [{ id: 'energy-blast', name: 'Energy Blast', speed: 8.5, lifetime: 42, hitboxSize: 13, onHit: 'explode', visualStyle: 'energy' }],
        combos: [],
        resources: [{ id: 'energy', max: 90, regenPerSec: 11 }]
      };
    }

    const result = await generateLivingSprite(seed, {}, { form: 'base', ...(customAbilities ? { customAbilities } as any : {}) });

    const summary = `${result.metadata.name} (${result.genes.visual.style}, form: ${result.artifact?.form || 'base'})`;

    this.addToMemory({
      type: 'sprite',
      seed: seed.value,
      name: result.metadata.name,
      summary
    });

    const responseText = `Created living sprite "${result.metadata.name}". Seed: ${seed.value}. It has ${result.genes.abilities?.attacks?.length || 0} attacks and strong visual presence.`;

    this.conversation.push({ role: 'assistant', content: responseText, timestamp: new Date().toISOString() });

    return {
      message: responseText,
      proposedSeeds: [seed.value]
    };
  }

  private async handleGameRequest(message: string): Promise<AgentResponse> {
    // Find relevant sprites from memory (most recent first)
    const relevantSprites = this.sessionMemory
      .filter(m => m.type === 'sprite')
      .slice(-3)
      .map(m => m.seed);

    if (relevantSprites.length === 0) {
      const msg = "I need at least one living sprite first. Generate a sprite, then ask me to build a game with it.";
      this.conversation.push({ role: 'assistant', content: msg, timestamp: new Date().toISOString() });
      return { message: msg };
    }

    // Support iteration on last game + full memory
    const lastGameItem = [...this.sessionMemory].reverse().find(m => m.type === 'game');
    let effectiveDescription = message;
    let baseSprites = relevantSprites;

    if (lastGameItem) {
      const prevGame = this.gameProjects[lastGameItem.seed];
      if (prevGame) {
        baseSprites = prevGame.livingSprites.map((s: any) => s.seed);
        const lowerMsg = message.toLowerCase();
        if (lowerMsg.includes('more') || lowerMsg.includes('add') || lowerMsg.includes('harder') || lowerMsg.includes('wave') || lowerMsg.includes('scene') || lowerMsg.includes('gate') || lowerMsg.includes('platform') || lowerMsg.includes('branch')) {
          effectiveDescription = `${prevGame.description} . Modification: ${message}`;
        }
      }
    }

    // Real deterministic generation
    const gameProject: GameProject = generateGameProject({
      description: effectiveDescription,
      spriteSeeds: baseSprites
    });

    this.gameProjects[gameProject.seed] = gameProject; // store full for iteration

    // Record agent session for full sovereignty
    if (!gameProject.metadata.provenance.agentSession) gameProject.metadata.provenance.agentSession = [];
    gameProject.metadata.provenance.agentSession.push(message);

    this.addToMemory({
      type: 'game',
      seed: gameProject.seed,
      name: gameProject.name,
      summary: `Game with ${baseSprites.length} sprites: ${gameProject.scenes.length} scene(s)`
    });

    const response = `Generated real GameProject "${gameProject.name}" using your living sprites. Seed: ${gameProject.seed}. ${lastGameItem ? '(iterated from previous game)' : ''} Rules: ${gameProject.scenes[0]?.rules.join(', ')}`;

    this.conversation.push({ role: 'assistant', content: response, timestamp: new Date().toISOString() });

    return {
      message: response,
      proposedSeeds: [gameProject.seed]
    };
  }

  async iterateOnGame(currentGameSeed: string, modification: string): Promise<AgentResponse> {
    const prev = this.gameProjects[currentGameSeed];
    if (!prev) return { message: "No previous game to iterate on." };

    const newDesc = `${prev.description}. Update: ${modification}`;
    const newProject = generateGameProject({
      description: newDesc,
      spriteSeeds: prev.livingSprites.map((s: any) => s.seed)
    });

    // Intelligent structural mutation for true designer collaboration
    const lowerMod = modification.toLowerCase();
    if (lowerMod.includes('gate') || lowerMod.includes('form')) {
      if (!newProject.formGates) newProject.formGates = [];
      newProject.formGates.push({
        sceneId: newProject.scenes[newProject.scenes.length-1]?.id || 'scene-0',
        requiredForm: 'powered',
        description: 'Transformation gate added per request'
      });
    }
    if (lowerMod.includes('platform') || lowerMod.includes('jump')) {
      newProject.scenes.forEach((s: any) => {
        if (!s.rules.some((r: string) => r.includes('platform'))) s.rules.push('use platforms and powered form jumps');
      });
    }
    if (lowerMod.includes('branch') || lowerMod.includes('choice')) {
      newProject.scenes.push({
        id: `branch-${Date.now()}`,
        name: 'Branching Path',
        entities: [...newProject.scenes[0].entities],
        rules: ['choice based on form used']
      });
    }

    // Merge provenance
    newProject.metadata.provenance = {
      ...newProject.metadata.provenance,
      lineage: prev.metadata.provenance.lineage,
      agentSession: [...(prev.metadata.provenance.agentSession || []), modification]
    };

    this.gameProjects[newProject.seed] = newProject;
    this.addToMemory({ type: 'game', seed: newProject.seed, name: newProject.name, summary: `Iterated: ${modification}` });

    const resp = `Iterated game to "${newProject.name}". New seed ${newProject.seed}. Structural changes: ${modification}.`;
    this.conversation.push({ role: 'assistant', content: resp, timestamp: new Date().toISOString() });
    return { message: resp, proposedSeeds: [newProject.seed] };
  }

  getInGameCommentary(event: { type: string; context?: any; genes?: any; form?: string; scene?: string }): string {
    const { type, context = {}, form = 'base' } = event;
    if (type === 'choice') {
      return `You chose ${context.choice || 'a path'}. The consequences ripple through the seed. I see the form shift in your future.`;
    }
    if (type === 'evolution') {
      return `The transformation is beautiful. Your genes just rewrote themselves — new power, new silhouette. This is what it means to grow.`;
    }
    if (type === 'boss') {
      return `The final boss fell. Your ${form} form carried the day. The provenance of this victory is now eternal.`;
    }
    if (type === 'form') {
      return `Switched to ${form}. The world responds differently now.`;
    }
    return `Noted. The living sprite remembers.`;
  }

  private async handleEvolutionRequest(_message: string): Promise<AgentResponse> {
    const lastSprite = [...this.sessionMemory].reverse().find(m => m.type === 'sprite');
    if (!lastSprite) {
      return { message: "Generate a sprite first, then ask to evolve it." };
    }

    const baseSeed = Seed.fromPhrase(lastSprite.seed);
    const variant = baseSeed.derive(`evo-${Date.now().toString(36).slice(-4)}`);

    // Use real mutate + the generator
    const mutated = variant; // already derived
    const result = await generateLivingSprite(mutated);

    this.addToMemory({
      type: 'sprite',
      seed: mutated.value,
      name: result.metadata.name,
      summary: 'Evolved variant'
    });

    const resp = `Evolved a new variant from ${lastSprite.name}. New seed: ${mutated.value}.`;

    this.conversation.push({ role: 'assistant', content: resp, timestamp: new Date().toISOString() });

    return { message: resp, proposedSeeds: [mutated.value] };
  }

  private extractSeedPhrase(message: string): string | null {
    const match = message.match(/psi-[a-z0-9-]+/i);
    return match ? match[0] : null;
  }
}
