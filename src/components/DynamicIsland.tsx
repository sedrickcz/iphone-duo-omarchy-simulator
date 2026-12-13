import React from 'react';
import { Pause, Play } from 'lucide-react';
import { PLAYLIST } from '../audio';
import { useOs } from '../OsContext';

interface Props {
  inline?: boolean;
  compact?: boolean;
}

/**
 * Software-rendered Dynamic Island Live Activity pill on iPhone Duo.
 * Because iPhone Duo has no hardware Face ID pill cutout (Touch ID + UDC / single corner punch),
 * the Dynamic Island only appears dynamically when a live activity (e.g. Omarchy Amp playback) is active.
 */
export const DynamicIsland: React.FC<Props> = ({ inline = false, compact = false }) => {
  const { music, togglePlayMusic } = useOs();
  if (!music.playing) return null;

  const currentTrack = PLAYLIST[music.trackIndex];

  return (
    <div
      className={`dynamic-island expanded ${inline ? 'island-inline' : 'island-floating'} ${
        compact ? 'compact' : ''
      }`}
      onClick={togglePlayMusic}
      title="Live Activity — Click to pause Omarchy Amp"
    >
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
    </div>
  );
};
