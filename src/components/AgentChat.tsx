import React, { useState } from 'react';
import { ParadigmAgent } from '../../agent/agent';

interface Props {
  agent: ParadigmAgent;
  onSpriteGenerated?: (seed: string) => void;
  onGameProposed?: (seed: string) => void;
}

export const AgentChat: React.FC<Props> = ({ agent, onSpriteGenerated, onGameProposed }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(agent.getConversation());
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!input.trim() || busy) return;
    setBusy(true);

    const response = await agent.processIntent(input.trim());
    setMessages(agent.getConversation());
    setInput('');

    if (response.proposedSeeds && response.proposedSeeds.length > 0) {
      const last = response.proposedSeeds[response.proposedSeeds.length - 1];
      // Heuristic: if it looks like a game seed, call game handler
      if (last.startsWith('game-')) {
        onGameProposed?.(last);
      } else {
        onSpriteGenerated?.(last);
      }
    }

    setBusy(false);
  };

  return (
    <div className="agent-chat" style={{ border: '1px solid #333', borderRadius: 8, padding: 12, background: '#12141a', height: 320, display: 'flex', flexDirection: 'column' }}>
      <div style={{ fontSize: 13, marginBottom: 8, color: '#7c9cff' }}>Paradigm Agent (multi-turn)</div>
      <div style={{ flex: 1, overflowY: 'auto', fontSize: 13, marginBottom: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: '4px 0', color: m.role === 'user' ? '#ccc' : '#e6e8f0' }}>
            <strong>{m.role}:</strong> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          style={{ flex: 1, background: '#0a0b0f', color: '#fff', border: '1px solid #333', padding: 6 }}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Create a cyber ronin... then build a boss rush game with it"
          disabled={busy}
        />
        <button className="btn" onClick={send} disabled={busy}>Send</button>
      </div>
      <div style={{ fontSize: 10, color: '#666', marginTop: 4 }}>Agent always ends with seed-anchored deterministic output.</div>
    </div>
  );
};
