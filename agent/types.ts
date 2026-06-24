/**
 * Paradigm Sprite Infinite Agent — Core Types
 * The agent is the primary creative interface. All final outputs are always
 * anchored to seeds and go through the deterministic kernel.
 */

export type SessionItem =
  | { type: 'sprite'; seed: string; name: string; summary: string }
  | { type: 'game'; seed: string; name: string; summary: string };

export interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AgentToolCall {
  name: 'generate_sprite' | 'edit_sprite' | 'build_game' | 'evolve_sprite';
  args: Record<string, any>;
}

export interface AgentResponse {
  message: string;
  toolCalls?: AgentToolCall[];
  proposedSeeds?: string[];
}
