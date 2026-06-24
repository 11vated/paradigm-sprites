import React, { useState } from 'react';
import type { GameProject } from '../../game/game-project';
import { generateGameProject } from '../../agent/game-generator';

interface Props {
  availableSpriteSeeds: string[];
  onGameCreated: (game: GameProject) => void;
}

export const GameComposer: React.FC<Props> = ({ availableSpriteSeeds, onGameCreated }) => {
  const [description, setDescription] = useState('Build a short boss rush using these sprites');
  const [selected, setSelected] = useState<string[]>(availableSpriteSeeds.slice(0, 3));
  const [numScenes, setNumScenes] = useState(2);
  const [includeHazards, setIncludeHazards] = useState(false);
  const [lastGame, setLastGame] = useState<GameProject | null>(null);

  const generate = () => {
    if (selected.length === 0) return;

    let effectiveDesc = description;
    if (numScenes > 1) effectiveDesc += ` with ${numScenes} areas`;
    if (includeHazards) effectiveDesc += ' avoid hazards';

    const game = generateGameProject({
      description: effectiveDesc,
      spriteSeeds: selected
    });

    // Override scene count for user control (real adjustment while keeping determinism base)
    if (game.scenes.length !== numScenes && numScenes > 0) {
      game.scenes = game.scenes.slice(0, numScenes);
      if (game.scenes.length < numScenes) {
        // pad with copies (deterministic)
        const last = game.scenes[game.scenes.length-1];
        for (let i = game.scenes.length; i < numScenes; i++) {
          game.scenes.push({...last, id: `scene-${i}`, name: `Area ${i+1}`});
        }
      }
    }

    if (includeHazards && !game.scenes[0].rules.some((r: string) => r.includes('hazard'))) {
      game.scenes.forEach((s: any) => s.rules.push('avoid hazards'));
    }

    setLastGame(game);
    onGameCreated(game);
  };

  const toggleSprite = (seed: string) => {
    setSelected(prev =>
      prev.includes(seed) ? prev.filter(s => s !== seed) : [...prev, seed]
    );
  };

  return (
    <div style={{ border: '1px solid #333', padding: 12, borderRadius: 8, background: '#12141a' }}>
      <h3 style={{ marginTop: 0 }}>Game Composer (real MVP)</h3>

      <div style={{ marginBottom: 8 }}>
        <input
          style={{ width: '100%', padding: 6, background: '#0a0b0f', color: '#fff', border: '1px solid #333' }}
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Describe the game (e.g. boss rush, platformer with hazards)..."
        />
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 8, fontSize: 12 }}>
        <div>
          Scenes: <input type="number" min="1" max="4" value={numScenes} onChange={e => setNumScenes(parseInt(e.target.value)||1)} style={{width:40}} />
        </div>
        <label>
          <input type="checkbox" checked={includeHazards} onChange={e => setIncludeHazards(e.target.checked)} /> Include hazards
        </label>
      </div>

      <div style={{ marginBottom: 8, fontSize: 12 }}>
        Select sprites:
        {availableSpriteSeeds.map(seed => (
          <label key={seed} style={{ marginLeft: 8 }}>
            <input type="checkbox" checked={selected.includes(seed)} onChange={() => toggleSprite(seed)} /> {seed.slice(0,12)}
          </label>
        ))}
      </div>

      <button className="btn primary" onClick={generate} disabled={selected.length === 0}>
        Generate / Update GameProject
      </button>

      {lastGame && (
        <div style={{ marginTop: 10, fontSize: 12, background: '#0a0b0f', padding: 8, borderRadius: 4 }}>
          <strong>Generated:</strong> {lastGame.name}<br />
          Scenes: {lastGame.scenes.length} | Win: {lastGame.winCondition}<br />
          Seed: {lastGame.seed}
          <div style={{ marginTop: 6 }}>
            {lastGame.scenes.map((scene: any, idx: number) => (
              <div key={idx} style={{ borderTop: '1px solid #333', paddingTop: 4, marginTop: 4 }}>
                <strong>{scene.name}</strong>: {scene.rules.join(' | ')}
                <button className="btn small" style={{marginLeft:8}} onClick={() => {
                  // Toggle hazard rule for this scene (real tweak)
                  const hasHazard = scene.rules.some((r: string) => r.toLowerCase().includes('hazard'));
                  if (hasHazard) {
                    scene.rules = scene.rules.filter((r: string) => !r.toLowerCase().includes('hazard'));
                  } else {
                    scene.rules.push('avoid hazards');
                  }
                  onGameCreated({...lastGame}); // re-trigger
                }}>Toggle Hazards</button>
                <button className="btn small" style={{marginLeft:4}} onClick={() => {
                  // Add narrative beat (real systemic layer)
                  if (!lastGame.narrativeBeats) lastGame.narrativeBeats = [];
                  lastGame.narrativeBeats.push({sceneId: scene.id, text: 'New story beat: ' + prompt('Enter beat text:') || 'A pivotal moment.', trigger: 'user'});
                  onGameCreated({...lastGame});
                }}>Add Narrative</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
