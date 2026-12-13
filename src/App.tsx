import React, { useEffect, useState } from 'react';
import {
  FoldHorizontal,
  Keyboard,
  Laptop,
  LayoutGrid,
  Lock,
  Palette,
  Search,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { HyprWorkspace } from './components/HyprWorkspace';
import { IphoneDuoChassis } from './components/IphoneDuoChassis';
import { MakoStack } from './components/MakoStack';
import { OmarchyMark } from './components/OmarchyMark';
import { Overlays } from './components/Overlays';
import { WallpaperLayer } from './components/WallpaperLayer';
import { Waybar } from './components/Waybar';
import { OsProvider, useOs } from './OsContext';
import { Posture } from './types';

const SimulatorStage: React.FC = () => {
  const {
    posture,
    setPosture,
    hingeAngle,
    setHingeAngleManual,
    finish,
    setFinish,
    theme,
    cycleTheme,
    setActiveOverlay,
    locked,
    setLocked,
    system,
    updateSystem,
  } = useOs();

  const [scale, setScale] = useState(1);

  useEffect(() => {
    const computeScale = () => {
      // Keep physical device height (117.8 mm) constant across folded & unfolded postures
      const targetW = 1070;
      const targetH = 768;
      const availW = window.innerWidth - 44;
      const availH = window.innerHeight - 138;
      const next = Math.min(1.06, Math.max(0.45, Math.min(availW / targetW, availH / targetH)));
      setScale(next);
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  return (
    <div className="workbench-root">
      {/* Subtle architectural background ambient glow synced softly to active Omarchy theme */}
      <div
        className="workbench-ambient"
        style={{
          background: `radial-gradient(ellipse 60% 48% at 50% 45%, ${theme.colors.accent}22 0%, transparent 72%)`,
        }}
      />

      {/* Top minimal industrial header */}
      <header className="workbench-header">
        <div className="wb-brand">
          <span className="wb-arch">
            <OmarchyMark size={15} />
          </span>
          <span className="wb-title">OMARCHY MOBILE</span>
          <span className="wb-divider">/</span>
          <span className="wb-sub">iPhone Duo Simulator</span>
        </div>
        <div className="wb-telemetry">
          <span>
            {posture === 'folded'
              ? '5.4" Cover OLED • 1398×2034'
              : posture === 'flex'
              ? '90° Flex Cyberdeck • Dual Zone'
              : '7.6" Inner OLED • 2670×1878 @ 120Hz'}
          </span>
          <span className="wb-dot">•</span>
          <span>Hinge {hingeAngle}°</span>
          <span className="wb-dot">•</span>
          <span>Apple A20 Pro</span>
          <span className="wb-dot">•</span>
          <span style={{ color: theme.colors.accent }}>{theme.name}</span>
        </div>
      </header>

      {/* Scaled iPhone Duo Hardware Centerpiece */}
      <div className="workbench-stage">
        <div className="duo-scale-wrap" style={{ transform: `scale(${scale})` }}>
          <IphoneDuoChassis>
            <div className="omarchy-desktop">
              <WallpaperLayer />
              <Waybar />
              <HyprWorkspace />
              <MakoStack />
              <Overlays />
            </div>
          </IphoneDuoChassis>
        </div>
      </div>

      {/* Bottom sleek external hardware & simulator control dock */}
      <footer className="workbench-dock">
        <div className="dock-group">
          {(
            [
              ['folded', '5.4" Cover', <Smartphone key="f" size={13} />],
              ['unfolded', '7.6" Unfolded', <FoldHorizontal key="u" size={13} />],
              ['flex', '90° Flex Deck', <Laptop key="x" size={13} />],
            ] as Array<[Posture, string, React.ReactNode]>
          ).map(([p, label, icon]) => (
            <button
              key={p}
              className={`dock-btn ${posture === p ? 'active' : ''}`}
              onClick={() => setPosture(p)}
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>

        <span className="dock-sep" />

        <div className="dock-hinge-scrubber" title="Scrub iPhone Duo hinge angle (0° Cover ↔ 180° Unfolded)">
          <span className="scrubber-label">Fold</span>
          <input
            type="range"
            min={0}
            max={180}
            value={hingeAngle}
            onChange={(e) => setHingeAngleManual(Number(e.target.value))}
            aria-label="iPhone Duo Hinge Angle"
          />
          <span className="scrubber-deg">{hingeAngle}°</span>
        </div>

        <span className="dock-sep" />

        <div className="dock-group">
          <button
            className="dock-btn"
            onClick={() => setFinish(finish === 'night-sky' ? 'star-white' : 'night-sky')}
            title="Switch Grade 5 Titanium Chassis Finish"
          >
            <Sparkles size={13} />
            <span>{finish === 'night-sky' ? 'Night Sky' : 'Star White'}</span>
          </button>
          <button
            className={`dock-btn ${system.nanoTexture ? 'active-soft' : ''}`}
            onClick={() => updateSystem({ nanoTexture: !system.nanoTexture })}
            title="Toggle Nano-Texture Anti-Glare Finish"
          >
            <span>Nano Glass</span>
          </button>
        </div>

        <span className="dock-sep" />

        <div className="dock-group">
          <button
            className="dock-btn"
            onClick={() => setActiveOverlay('walker')}
            title="Walker Launcher (Alt+Space)"
          >
            <Search size={13} />
            <span>Walker</span>
          </button>
          <button
            className="dock-btn"
            onClick={() => setActiveOverlay('omarchy-menu')}
            title="Omarchy Control Menu (Alt+Shift+M)"
          >
            <LayoutGrid size={13} />
            <span>Omarchy</span>
          </button>
          <button className="dock-btn" onClick={cycleTheme} title="Cycle Omarchy Global Theme">
            <Palette size={13} />
            <span>Theme</span>
          </button>
          <button
            className="dock-btn"
            onClick={() => setActiveOverlay('keybinds')}
            title="Keybindings (Alt+K)"
          >
            <Keyboard size={13} />
          </button>
          <button
            className={`dock-btn ${locked ? 'active' : ''}`}
            onClick={() => setLocked(!locked)}
            title="Touch ID Lock / Unlock (Alt+L)"
          >
            <Lock size={13} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => (
  <OsProvider>
    <SimulatorStage />
  </OsProvider>
);

export default App;
