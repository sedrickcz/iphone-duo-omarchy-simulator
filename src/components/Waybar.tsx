import React, { useEffect, useState } from 'react';
import {
  Battery,
  Bluetooth,
  Bot,
  Cpu,
  Search,
  Signal,
  SlidersHorizontal,
  Volume2,
  Wifi,
} from 'lucide-react';
import { useOs } from '../OsContext';
import { DynamicIsland } from './DynamicIsland';
import { OmarchyMark } from './OmarchyMark';

export const Waybar: React.FC = () => {
  const {
    activeWorkspace,
    setActiveWorkspace,
    windows,
    system,
    activeOverlay,
    setActiveOverlay,
    posture,
    openApp,
    activeAgent,
  } = useOs();

  const [now, setNow] = useState(() => new Date());
  const [cpuLoad, setCpuLoad] = useState(14);

  useEffect(() => {
    const t = window.setInterval(() => {
      setNow(new Date());
      setCpuLoad(Math.min(92, Math.max(6, 9 + windows.length * 3 + Math.round(Math.random() * 9))));
    }, 2200);
    return () => window.clearInterval(t);
  }, [windows.length]);

  if (!system.waybarVisible) return null;

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const isCompact = posture === 'folded';

  return (
    <header className={`omarchy-waybar ${isCompact ? 'compact' : ''}`}>
      {/* Left: Omarchy glyph + Hyprland workspaces */}
      <div className="waybar-left">
        <button
          className={`waybar-brand ${activeOverlay === 'omarchy-menu' ? 'active' : ''}`}
          onClick={() =>
            setActiveOverlay(activeOverlay === 'omarchy-menu' ? 'none' : 'omarchy-menu')
          }
          title="Omarchy Control Menu (Alt+Shift+M)"
        >
          <span className="arch-glyph">
            <OmarchyMark size={13} />
          </span>
          {!isCompact && <span className="brand-name">omarchy</span>}
        </button>

        <div className="waybar-workspaces">
          {[1, 2, 3, 4, 5].map((ws) => {
            const count = windows.filter((w) => w.workspace === ws).length;
            const isActive = activeWorkspace === ws;
            return (
              <button
                key={ws}
                className={`ws-btn ${isActive ? 'active' : ''} ${count > 0 ? 'occupied' : ''}`}
                onClick={() => setActiveWorkspace(ws)}
                title={`Workspace ${ws} (${count} windows)`}
              >
                <span>{ws}</span>
                {count > 0 && !isActive && <i className="ws-dot" />}
              </button>
            );
          })}
        </div>

        {!isCompact && (
          <button
            className="waybar-pill subtle"
            onClick={() => setActiveOverlay(activeOverlay === 'walker' ? 'none' : 'walker')}
            title="Walker Launcher (Alt+Space)"
          >
            <Search size={11} />
            <span>Walker</span>
          </button>
        )}
      </div>

      {/* Center: Safe-Area Dynamic Island + Clock & Date */}
      <div className="waybar-center">
        <DynamicIsland inline compact={isCompact} />
        <button
          className="waybar-clock"
          onClick={() => setActiveOverlay(activeOverlay === 'keybinds' ? 'none' : 'keybinds')}
          title="Click for Omarchy Keybindings (Alt+K)"
        >
          <span className="clock-time">{timeStr}</span>
          {!isCompact && <span className="clock-date">{dateStr}</span>}
        </button>
      </div>

      {/* Right: Agentic badge, CPU, connectivity, audio, battery, Quickshell */}
      <div className="waybar-right">
        {!isCompact && (
          <>
            <button
              className="waybar-pill agent-pill"
              onClick={() => openApp('agent')}
              title="Open Omarchy AI Agents (Alt+A)"
            >
              <Bot size={11} />
              <span>{activeAgent}</span>
            </button>

            <button
              className="waybar-pill"
              onClick={() => openApp('btop')}
              title="Open btop++ Activity Monitor (Alt+Shift+T)"
            >
              <Cpu size={11} />
              <span>{cpuLoad}%</span>
            </button>
          </>
        )}

        <button
          className={`waybar-status-cluster ${activeOverlay === 'quickshell' ? 'active' : ''}`}
          onClick={() => setActiveOverlay(activeOverlay === 'quickshell' ? 'none' : 'quickshell')}
          title="Quickshell Control Center"
        >
          {system.wifi && <Wifi size={11} />}
          {system.cellular5g && <Signal size={11} />}
          {!isCompact && system.bluetooth && <Bluetooth size={11} />}
          {!isCompact && (
            <span className="status-vol">
              <Volume2 size={11} />
              {system.volume}%
            </span>
          )}
          <span className="status-bat">
            <Battery size={12} />
            {system.battery}%
          </span>
          <SlidersHorizontal size={11} className="qs-icon" />
        </button>
      </div>
    </header>
  );
};
