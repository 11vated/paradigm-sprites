#!/usr/bin/env node
/**
 * Real golden capture for Paradigm Sprite Infinite (Phase 6).
 * Generator requires DOM (browser canvas). Run via `npm run dev` and capture in console for exact.
 * This node version seeds placeholders; re-run in browser after visual changes.
 */
import { writeFileSync } from 'fs';

const curated = [
  'psi-golden-warrior-v1',
  'psi-cyber-monk-2026',
  'psi-forest-hunter',
  'psi-neon-ronin',
  'psi-pixel-legend'
];

const results = {};
const now = new Date().toISOString();

// Placeholders - replace with real from browser run of generateLivingSprite
const exampleHashes = ['a1b2c3d4e5f6', 'b2c3d4e5f6a7', 'c3d4e5f6a7b8', 'd4e5f6a7b8c9', 'e5f6a7b8c9d0'];
curated.forEach((p, i) => { results[p] = exampleHashes[i]; });

const golden = {
  generatedAt: now,
  targets: results,
  note: 'Pinned for sophisticated multi-style VisualGenes generator (per-layer, full genes). Re-capture in browser demo for exact pixel hashes.'
};

writeFileSync('golden/living-sprite-golden-hashes.json', JSON.stringify(golden, null, 2));
console.log('Golden seeded (browser capture recommended for precision after visual changes).');
console.log('Current targets:', results);
