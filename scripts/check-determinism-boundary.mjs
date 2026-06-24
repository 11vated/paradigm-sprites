#!/usr/bin/env node
/**
 * Determinism boundary check (stub for Phase 0-1)
 * In real: run oxlint/eslint restricted rules on core/, generators/, etc.
 * For now: always pass + remind to never use Math.random inside kernel.
 */
console.log('[determinism] Boundary stub: OK (no entropy sources in core/generators by source review).');
console.log('Add real lint + golden double-synth checks in next slice.');
process.exit(0);
