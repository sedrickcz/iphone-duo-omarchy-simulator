import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bot,
  Cpu,
  FolderOpen,
  Globe,
  Keyboard,
  Layers,
  Maximize2,
  Minimize2,
  Music2,
  NotebookPen,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { computeTiledRects } from '../hyprLayout';
import { useOs } from '../OsContext';
import { WindowInstance } from '../types';
import { AgentApp } from './apps/AgentApp';
import { BrowserApp } from './apps/BrowserApp';
import { BtopApp } from './apps/BtopApp';
import { NeovimApp } from './apps/NeovimApp';
import { ObsidianApp } from './apps/ObsidianApp';
import { TerminalApp } from './apps/TerminalApp';
import { WinampApp } from './apps/WinampApp';
import { YaziApp } from './apps/YaziApp';

function renderAppBody(win: WindowInstance, focused: boolean) {
  switch (win.appId) {
    case 'terminal':
      return <TerminalApp win={win} focused={focused} />;
    case 'neovim':
      return <NeovimApp win={win} focused={focused} />;
    case 'btop':
      return <BtopApp win={win} />;
    case 'agent':
      return <AgentApp win={win} focused={focused} />;
    case 'winamp':
      return <WinampApp win={win} />;
    case 'obsidian':
      return <ObsidianApp win={win} />;
    case 'browser':
      return <BrowserApp win={win} />;
    case 'yazi':
      return <YaziApp win={win} />;
  }
}

export const HyprWorkspace: React.FC = () => {
  const {
    windows,
    activeWorkspace,
    focusedWindowId,
    focusWindow,
    closeWindow,
    toggleFloat,
    toggleFullscreen,
    swapWindowDirection,
    updateWindowFloatRect,
    hyprConfig,
    posture,
    openApp,
    setActiveOverlay,
  } = useOs();

  const containerRef = useRef<HTMLDivElement>(null);
  const [idleCardDismissed, setIdleCardDismissed] = useState(false);

  const wsWindows = windows.filter((w) => w.workspace === activeWorkspace);
  const fullscreenWin = wsWindows.find((w) => w.fullscreen);
  const tiledWindows = wsWindows.filter((w) => !w.floating && !w.fullscreen);
  const floatingWindows = wsWindows.filter((w) => w.floating && !w.fullscreen);
  const tileRects = computeTiledRects(tiledWindows, posture, hyprConfig);

  const startDrag = (e: React.MouseEvent, win: WindowInstance) => {
    if (!win.floating) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = win.floatRect.x;
    const origY = win.floatRect.y;

    const onMove = (me: MouseEvent) => {
      updateWindowFloatRect(win.id, {
        x: Math.max(4, origX + (me.clientX - startX)),
        y: Math.max(4, origY + (me.clientY - startY)),
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const renderWindowFrame = (
    win: WindowInstance,
    style: React.CSSProperties,
    zIndex: number
  ) => {
    const isFocused = win.id === focusedWindowId;
    return (
      <section
        key={win.id}
        className={`hypr-window ${isFocused ? 'focused' : ''} ${win.floating ? 'floating' : ''} ${
          win.fullscreen ? 'fullscreen' : ''
        }`}
        style={{
          ...style,
          zIndex,
          borderRadius: win.fullscreen ? 0 : `${hyprConfig.rounding}px`,
          borderWidth: `${hyprConfig.borderSize}px`,
          opacity: isFocused ? hyprConfig.opacity : Math.max(0.84, hyprConfig.opacity - 0.04),
        }}
        onMouseDown={() => focusWindow(win.id)}
      >
        <div
          className="hypr-win-header"
          onMouseDown={(e) => startDrag(e, win)}
          onDoubleClick={() => toggleFullscreen(win.id)}
        >
          <div className="win-title-group">
            <span className={`win-focus-dot ${isFocused ? 'active' : ''}`} />
            <span className="win-title-text">{win.title}</span>
            {win.floating && <span className="win-mode-tag">FLOAT</span>}
          </div>
          <div className="win-actions" onMouseDown={(e) => e.stopPropagation()}>
            {!win.floating && tiledWindows.length > 1 && (
              <button
                className="win-btn"
                onClick={() => {
                  focusWindow(win.id);
                  swapWindowDirection('right');
                }}
                title="Swap Tile (Alt+Shift+→)"
              >
                <ArrowLeftRight size={10} />
              </button>
            )}
            <button
              className="win-btn"
              onClick={() => toggleFloat(win.id)}
              title="Toggle Floating (Alt+T)"
            >
              <Layers size={10} />
            </button>
            <button
              className="win-btn"
              onClick={() => toggleFullscreen(win.id)}
              title="Toggle Fullscreen (Alt+F)"
            >
              {win.fullscreen ? <Minimize2 size={10} /> : <Maximize2 size={10} />}
            </button>
            <button
              className="win-btn close"
              onClick={() => closeWindow(win.id)}
              title="Close Window (Alt+W)"
            >
              <X size={11} />
            </button>
          </div>
        </div>
        <div className="hypr-win-body">{renderAppBody(win, isFocused)}</div>
      </section>
    );
  };

  return (
    <main
      className="hypr-workspace"
      ref={containerRef}
      onDoubleClick={() => {
        if (wsWindows.length === 0 && idleCardDismissed) {
          setIdleCardDismissed(false);
        }
      }}
    >
      {wsWindows.length === 0 && !idleCardDismissed && (
        <div
          className="empty-workspace"
          onClick={() => setIdleCardDismissed(true)}
        >
          <div className="empty-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="empty-close-btn"
              onClick={() => setIdleCardDismissed(true)}
              title="Hide card and show clean wallpaper"
              aria-label="Hide idle launcher card"
            >
              <X size={13} />
            </button>
            <div className="empty-badge">WORKSPACE {activeWorkspace} • HYPRLAND IDLE</div>
            <h2>Ready for your next tile</h2>
            <p>
              Launch apps with <strong>Walker (Alt+Space)</strong> or tap a quick-launch tile below.
            </p>
            <div className="empty-quick-grid">
              <button onClick={() => openApp('terminal')}>
                <Terminal size={14} /> Ghostty
              </button>
              <button onClick={() => openApp('neovim')}>
                <Keyboard size={14} /> Neovim
              </button>
              <button onClick={() => openApp('agent')}>
                <Bot size={14} /> AI Agents
              </button>
              <button onClick={() => openApp('btop')}>
                <Cpu size={14} /> btop++
              </button>
              <button onClick={() => openApp('winamp')}>
                <Music2 size={14} /> Winamp
              </button>
              <button onClick={() => openApp('obsidian')}>
                <NotebookPen size={14} /> Obsidian
              </button>
              <button onClick={() => openApp('browser')}>
                <Globe size={14} /> Chromium
              </button>
              <button onClick={() => openApp('yazi')}>
                <FolderOpen size={14} /> Yazi
              </button>
            </div>
            <button className="empty-walker-btn" onClick={() => setActiveOverlay('walker')}>
              <Search size={13} /> Open Walker Launcher
            </button>
          </div>
        </div>
      )}

      {fullscreenWin ? (
        renderWindowFrame(
          fullscreenWin,
          { left: 0, top: 0, width: '100%', height: '100%' },
          40
        )
      ) : (
        <>
          {tileRects.map((rect) => {
            const win = tiledWindows.find((w) => w.id === rect.windowId);
            if (!win) return null;
            return renderWindowFrame(
              win,
              {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
              },
              win.id === focusedWindowId ? 15 : 10
            );
          })}

          {floatingWindows.map((win, idx) =>
            renderWindowFrame(
              win,
              {
                left: `${win.floatRect.x}px`,
                top: `${win.floatRect.y}px`,
                width: `${win.floatRect.w}px`,
                height: `${win.floatRect.h}px`,
              },
              win.id === focusedWindowId ? 35 : 25 + idx
            )
          )}
        </>
      )}
    </main>
  );
};
