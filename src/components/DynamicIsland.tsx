import React, { useState } from 'react';
import { Bot, Music2, Pause, Play } from 'lucide-react';
import { PLAYLIST } from '../audio';
import { useOs } from '../OsContext';

interface Props {
  inline?: boolean;
  compact?: boolean;
}

export const DynamicIsland: React.FC<Props> = ({ inline = false, compact = false }) => {
  const { music, togglePlayMusic, activeAgent, openApp } = useOs();
  const [expanded, setExpanded] = useState(false);
  const currentTrack = PLAYLIST[music.trackIndex];

  return (
    <div
      className={`dynamic-island ${inline ? 'island-inline' : 'island-floating'} ${
        expanded || music.playing ? 'expanded' : ''
      } ${compact ? 'compact' : ''}`}
      onClick={() => setExpanded((v) => !v)}
      title="Dynamic Island — Click to expand"
    >
      <div className="island-camera-dot" />
      {music.playing ? (
        <div className="island-music">
          <div className="island-bars">
            {music.spectrum.slice(0, 5).map((v, i) => (
              <span key={i} style={{ height: `${Math.max(25, v * 100)}%` }} />
            ))}
          </div>
          {!compact && (
            <span className="island-track">{currentTrack.title.replace(/^\d+\.\s*/, '')}</span>
          )}
          <button
            className="island-play-btn"
            onClick={(e) => {
              e.stopPropagation();
              togglePlayMusic();
            }}
            aria-label={music.playing ? 'Pause music' : 'Play music'}
          >
            {music.playing ? <Pause size={10} /> : <Play size={10} />}
          </button>
        </div>
      ) : expanded ? (
        <div className="island-expanded-info">
          <button
            className="island-pill-action"
            onClick={(e) => {
              e.stopPropagation();
              openApp('agent');
            }}
          >
            <Bot size={11} />
            <span>{activeAgent}</span>
          </button>
          <button
            className="island-pill-action"
            onClick={(e) => {
              e.stopPropagation();
              togglePlayMusic();
            }}
          >
            <Music2 size={11} />
            <span>Play</span>
          </button>
        </div>
      ) : (
        <span className="island-idle-label">{compact ? 'A20' : 'A20 Pro'}</span>
      )}
    </div>
  );
};
