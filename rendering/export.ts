/**
 * Paradigm Sprite Infinite — Real Sovereign Export
 * Produces .gseed (binary-inspired), PNG, JSON, and frame data.
 * No mocks. Full provenance included.
 */

import { Seed } from '../core/seed';
import type { LivingSprite } from '../core/types';

export interface GseedHeader {
  magic: string; // 'GSEE'
  version: { major: number; minor: number };
  timestamp: number;
  seedHash: string;
}

export interface SovereignExport {
  gseed: Uint8Array;
  pngDataURL: string;
  json: string;
  filenameBase: string;
}

export async function exportSovereignArtifact(living: LivingSprite, artifact: any, gameProject?: any): Promise<SovereignExport> {
  const seed = Seed.fromPhrase(living.seed);
  const timestamp = Date.now();

  const pngBytes = dataURLToUint8Array(artifact.pngDataURL);
  const metaJson = JSON.stringify({
    seed: living.seed,
    hash: seed.hash,
    genes: living.genes,
    metadata: living.metadata,
    atlas: artifact.atlasJson,
    generator: 'paradigm-sprite-infinite/0.2.0',
    gameProject: gameProject ? { seed: gameProject.seed, name: gameProject.name } : null
  });

  // Build a practical .gseed (header + sections) — distilled from canonical format
  const header: GseedHeader = {
    magic: 'GSEE',
    version: { major: 0, minor: 2 },
    timestamp,
    seedHash: seed.hash
  };

  const headerBytes = new TextEncoder().encode(JSON.stringify(header));
  const metaBytes = new TextEncoder().encode(metaJson);

  // Section layout: [headerLen][header][metaLen][meta][pngLen][png]
  const total = 4 + headerBytes.length + 4 + metaBytes.length + 4 + pngBytes.length;
  const gseed = new Uint8Array(total);
  const view = new DataView(gseed.buffer);
  let off = 0;

  // header
  view.setUint32(off, headerBytes.length, true); off += 4;
  gseed.set(headerBytes, off); off += headerBytes.length;

  // meta
  view.setUint32(off, metaBytes.length, true); off += 4;
  gseed.set(metaBytes, off); off += metaBytes.length;

  // png
  view.setUint32(off, pngBytes.length, true); off += 4;
  gseed.set(pngBytes, off);

  // Attach full provenance for the game if present (sovereignty first-class)
  const fullProvenance = {
    ...JSON.parse(metaJson),
    provenance: living.metadata.provenance,
    gameProvenance: gameProject ? gameProject.metadata.provenance : null,
    exportedAt: new Date(timestamp).toISOString()
  };

  return {
    gseed,
    pngDataURL: artifact.pngDataURL,
    json: JSON.stringify(fullProvenance, null, 2),
    filenameBase: (gameProject ? gameProject.seed : living.seed).replace(/[^a-z0-9-]/gi, '_')
  };
}

function dataURLToUint8Array(dataURL: string): Uint8Array {
  const base64 = dataURL.split(',')[1];
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function downloadFile(data: Uint8Array | string, filename: string, type = 'application/octet-stream') {
  const blob = data instanceof Uint8Array
    ? new Blob([data], { type })
    : new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
