/**
 * GSPL-Lite for Living Sprites (real, minimal but functional)
 * Parses simple moveset intent into Ability data.
 * "energy blast: speed 9 damage 22 lifetime 40"
 * Used by agent and for precise definition.
 */
// @ts-nocheck -- proposal construction uses partials for flexibility


export interface ParsedAbility {
  id: string;
  name: string;
  type: string;
  speed?: number;
  damage?: number;
  lifetime?: number;
  [key: string]: any;
}

export function parseAbilityGSPL(source: string): ParsedAbility[] {
  const lines = source.split(/[\n;]+/).map(l => l.trim()).filter(Boolean);
  const abilities: ParsedAbility[] = [];

  for (const line of lines) {
    // e.g. kamehameha: type beam speed 8 damage 45 charge 2.5
    const [namePart, ...rest] = line.split(':');
    if (!namePart) continue;
    const name = namePart.trim().toLowerCase().replace(/\s+/g, '-');
    const params: any = { id: name, name: namePart.trim() };

    const paramStr = rest.join(':');
    const tokens = paramStr.split(/\s+/);
    for (let i = 0; i < tokens.length; i += 2) {
      const key = tokens[i];
      const val = tokens[i+1];
      if (!key || !val) break;
      if (!isNaN(Number(val))) params[key] = Number(val);
      else params[key] = val;
    }
    // defaults
    if (!params.type) params.type = 'ranged';
    if (!params.speed) params.speed = 8;
    if (!params.damage) params.damage = 18;
    abilities.push(params);
  }
  return abilities;
}

export function abilitiesToGSPL(abilities: any[]): string {
  return abilities.map(a => {
    return `${a.name}: type ${a.type || 'ranged'} speed ${a.speed || 8} damage ${a.damage || 18}`;
  }).join('\n');
}

/**
 * GSPL Visual Description Layer (per Full Visual Engine Production Spec)
 * Maps natural language visual intent directly to Partial<VisualGenes>.
 * Example: "style: cel-shaded-anime with bold energy; character: spiky black hair flowing upward with golden highlights; effects: dramatic golden aura"
 */
export interface VisualGeneProposal {
  genes: Partial<import('./types').VisualGenes>;
  confidence: number;
  notes: string[];
}

export function parseVisualGSPL(source: string): VisualGeneProposal {
  const lower = source.toLowerCase();
  const notes: string[] = [];
  const genes: any = {
    style: {
      mode: 'hybrid',
      outline: { weight: 1.2, colorMode: 'black', artisticTreatment: 0.25 },
      shadingModel: '2-tone-cel',
      colorLanguage: { saturationBias: 0.15, valueContrast: 0.65, hueShiftRules: 'energy-gold' },
      proportionExaggeration: { headBodyRatio: 0.95, limbLength: 1.0, silhouetteStrength: 0.72 }
    },
    effects: { auraType: 'energy-tendrils', auraIntensity: 0.7, particleEffects: false, afterimageStyle: 'none' },
    materials: { fabricType: 'cloth', wearLevel: 0.1, emissive: false, lightResponse: 'matte' }
  };

  // style mode
  if (lower.includes('pixel')) { genes.style.mode = 'pixel-art'; notes.push('pixel mode'); }
  else if (lower.includes('cel') || lower.includes('anime')) { genes.style.mode = 'cel-shaded-anime'; notes.push('cel-shaded anime'); }
  else if (lower.includes('fortnite')) { genes.style.mode = 'fortnite-stylized'; notes.push('fortnite stylized'); }
  else if (lower.includes('illustrative')) { genes.style.mode = 'modern-illustrative'; notes.push('modern illustrative'); }

  // outline / bold
  if (lower.includes('bold') || lower.includes('heavy outline')) {
    genes.style.outline = { weight: 2.8, colorMode: 'black', artisticTreatment: 0.2 };
    notes.push('bold outline');
  }

  // proportions
  if (lower.includes('spiky') || lower.includes('flowing') || lower.includes('upward')) {
    genes.style.proportionExaggeration = { ...(genes.style.proportionExaggeration || {}), headBodyRatio: 0.85, limbLength: 1.05, silhouetteStrength: 0.88 };
    notes.push('dynamic hair/proportions');
  }

  // effects / aura
  if (lower.includes('aura') || lower.includes('energy')) {
    genes.effects = { auraType: lower.includes('lightning') ? 'lightning' : 'energy-tendrils', auraIntensity: 0.85, particleEffects: true };
    notes.push('energy aura');
  }
  if (lower.includes('golden') || lower.includes('gold')) {
    genes.style.colorLanguage = { ...(genes.style.colorLanguage || {}), hueShiftRules: 'energy-gold', saturationBias: 0.4 };
    notes.push('golden energy language');
  }

  // clothing / torn
  if (lower.includes('torn') || lower.includes('gi')) {
    genes.materials = { fabricType: 'torn', wearLevel: 0.6, emissive: false, lightResponse: 'matte' };
    notes.push('torn clothing');
  }

  const confidence = Math.min(0.95, 0.6 + notes.length * 0.08);
  return { genes: genes as any, confidence, notes };
}

export function applyVisualProposal(base: Partial<import('./types').VisualGenes>, proposal: VisualGeneProposal): Partial<import('./types').VisualGenes> {
  return {
    ...base,
    style: { ...(base.style || {}), ...(proposal.genes.style || {}) },
    effects: { ...(base.effects || {}), ...(proposal.genes.effects || {}) },
    materials: { ...(base.materials || {}), ...(proposal.genes.materials || {}) }
  };
}

/**
 * Sophisticated local deterministic Image-to-Gene Inversion (no external models).
 * Analyzes a loaded HTMLImageElement or canvas to propose VisualGenes.
 */
export function analyzeImageToGenes(img: HTMLImageElement | HTMLCanvasElement, forcedStyle?: string): VisualGeneProposal {
  const canvas = document.createElement('canvas');
  const w = Math.min(128, img.width || 128);
  const h = Math.min(128, img.height || 128);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img as any, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Palette extraction (simple frequency sampling, deterministic)
  const colorMap = new Map<string, number>();
  let brightCount = 0, edgeLike = 0, total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
    if (a < 30) continue;
    total++;
    const key = `${Math.floor(r/32)*32},${Math.floor(g/32)*32},${Math.floor(b/32)*32}`;
    colorMap.set(key, (colorMap.get(key) || 0) + 1);

    const bright = (r + g + b) / 3;
    if (bright > 200) brightCount++;
    // crude edge (high local contrast proxy)
    if (Math.abs(r - 128) > 70 || Math.abs(g - 128) > 70) edgeLike++;
  }

  const palette = Array.from(colorMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => {
      const [r,g,b] = k.split(',').map(Number);
      return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
    });

  const satAvg = palette.reduce((s, c) => {
    const r = parseInt(c.slice(1,3),16), g=parseInt(c.slice(3,5),16), b=parseInt(c.slice(5,7),16);
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    return s + (max === 0 ? 0 : (max - min) / max);
  }, 0) / Math.max(1, palette.length);

  const energyRatio = brightCount / Math.max(1, total);
  const detailHint = edgeLike / Math.max(1, total);

  // Style heuristic
  let mode: any = forcedStyle || 'hybrid';
  if (!forcedStyle) {
    if (satAvg > 0.65 && energyRatio > 0.15) mode = 'fortnite-stylized';
    else if (detailHint < 0.12) mode = 'cel-shaded-anime';
    else if (palette.length < 6 && energyRatio < 0.1) mode = 'pixel-art';
    else mode = 'modern-illustrative';
  }

  // Proportions from rough bbox of non-transparent (silhouette)
  let minX = w, maxX=0, minY=h, maxY=0;
  for (let y=0; y<h; y++) {
    for (let x=0; x<w; x++) {
      const idx = (y*w + x)*4 + 3;
      if (data[idx] > 40) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    }
  }
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  const headBody = Math.max(0.7, Math.min(1.4, (bh * 0.35) / (bw * 0.28)));
  const sil = Math.min(0.95, Math.max(0.6, bw / (w * 0.55)));

  const proposalGenes: any = {
    style: {
      mode,
      outline: { weight: mode === 'fortnite-stylized' ? 2.9 : (mode === 'pixel-art' ? 1.1 : 1.4), colorMode: 'black', artisticTreatment: mode === 'modern-illustrative' ? 0.6 : 0.2 },
      shadingModel: mode === 'cel-shaded-anime' ? '2-tone-cel' : (mode === 'pixel-art' ? 'flat' : 'limited-gradient'),
      colorLanguage: { saturationBias: Math.min(0.9, Math.max(-0.5, satAvg * 1.4 - 0.6)), valueContrast: energyRatio > 0.2 ? 0.85 : 0.65, hueShiftRules: energyRatio > 0.18 ? 'energy-gold' : 'cool-shadows' },
      proportionExaggeration: { headBodyRatio: headBody, limbLength: 0.95 + (sil - 0.7) * 0.3, silhouetteStrength: sil }
    },
    effects: { auraType: energyRatio > 0.22 ? 'energy-tendrils' : 'soft-glow', auraIntensity: Math.min(0.95, energyRatio + 0.3), particleEffects: energyRatio > 0.18, afterimageStyle: 'energy-trail' },
    detail: { overallDensity: Math.min(0.95, detailHint * 2 + 0.4), secondaryDetailFrequency: Math.min(0.9, detailHint * 1.5), silhouetteVsInternalBalance: sil, fineDetailThreshold: 0.35 }
  };

  return {
    genes: proposalGenes,
    confidence: Math.min(0.92, 0.55 + (palette.length / 12) + energyRatio * 0.25),
    notes: [`auto-style:${mode}`, `energy:${(energyRatio*100)|0}%`, `palette:${palette.length}`, `sil:${(sil*100)|0}%`]
  };
}
