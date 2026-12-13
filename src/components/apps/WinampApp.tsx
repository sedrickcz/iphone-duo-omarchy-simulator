import React from 'react';
import { Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { PLAYLIST } from '../../audio';
import { useOs } from '../../OsContext';
import { WindowInstance } from '../../types';

function formatTime(sec: number) {
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const WinampApp: React.FC<{ win: WindowInstance }> = () => {
  const { music, togglePlayMusic, selectTrack, nextTrack, prevTrack, system, updateSystem } =
    useOs();

  const track = PLAYLIST[music.trackIndex];
  const pct = Math.min(100, (music.progress / track.durationSec) * 100);

  return (
    <div className="winamp-app">
      {/* Classic Winamp LCD Deck */}
      <div className="winamp-deck">
        <div className="winamp-lcd">
          <div className="winamp-time-readout">
            <span className={`winamp-led ${music.playing ? 'on' : ''}`}>
              {music.playing ? 'PLAY' : 'STOP'}
            </span>
            <strong>{formatTime(music.progress)}</strong>
            <small>48kHz • STEREO</small>
          </div>

          <div className="winamp-eq-vis">
            {music.spectrum.map((v, i) => (
              <div key={i} className="winamp-eq-col">
                <div className="winamp-eq-bar" style={{ height: `${Math.max(10, v * 100)}%` }} />
              </div>
            ))}
          </div>
        </div>

        <div className="winamp-marquee">
          <span>
            {track.title} — {track.artist} ({track.bpm} BPM • {track.mood})
          </span>
        </div>

        <div className="winamp-progress-track">
          <div className="winamp-progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="winamp-controls-row">
          <div className="winamp-transport">
            <button onClick={prevTrack} title="Previous Track">
              <SkipBack size={13} />
            </button>
            <button className="play-main" onClick={togglePlayMusic} title="Play / Pause Synth">
              {music.playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button onClick={nextTrack} title="Next Track">
              <SkipForward size={13} />
            </button>
          </div>

          <div className="winamp-vol">
            <Volume2 size={12} />
            <input
              type="range"
              min={0}
              max={100}
              value={system.volume}
              onChange={(e) => updateSystem({ volume: Number(e.target.value) })}
            />
            <span>{system.volume}%</span>
          </div>
        </div>
      </div>

      {/* Playlist Drawer */}
      <div className="winamp-playlist">
        <div className="winamp-pl-head">
          <span>OMARCHY AMP PLAYLIST (WEB AUDIO SYNTH)</span>
          <span>{PLAYLIST.length} TRACKS</span>
        </div>
        {PLAYLIST.map((t, idx) => (
          <button
            key={t.id}
            className={`winamp-pl-item ${idx === music.trackIndex ? 'active' : ''}`}
            onClick={() => selectTrack(idx, true)}
          >
            <span className="pl-name">{t.title}</span>
            <span className="pl-meta">
              {t.mood} • {formatTime(t.durationSec)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
