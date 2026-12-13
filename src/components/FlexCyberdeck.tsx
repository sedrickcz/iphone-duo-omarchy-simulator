import React, { useState } from 'react';
import {
  Camera,
  Columns2,
  CornerDownLeft,
  Delete,
  FolderOpen,
  Keyboard,
  LayoutGrid,
  Maximize2,
  Palette,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useOs } from '../OsContext';

const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm', '.', '/'];

export const FlexCyberdeck: React.FC = () => {
  const {
    activeWorkspace,
    setActiveWorkspace,
    setActiveOverlay,
    openApp,
    closeWindow,
    toggleFloat,
    toggleFullscreen,
    cycleTheme,
    takeScreenshot,
    focusDirection,
    swapWindowDirection,
    sendVirtualKey,
  } = useOs();

  const [superLatched, setSuperLatched] = useState(false);
  const [shiftLatched, setShiftLatched] = useState(false);

  const handleKeyPress = (k: string) => {
    if (superLatched) {
      setSuperLatched(false);
      switch (k) {
        case ' ':
          setActiveOverlay('walker');
          return;
        case 'Enter':
          openApp('terminal');
          return;
        case 'n':
          openApp('neovim');
          return;
        case 'a':
          openApp('agent');
          return;
        case 'b':
          openApp('browser');
          return;
        case 'o':
          openApp('obsidian');
          return;
        case 'm':
          openApp('winamp');
          return;
        case 'e':
          openApp('yazi');
          return;
        case 'w':
        case 'q':
          closeWindow();
          return;
        case 't':
          if (shiftLatched) {
            setShiftLatched(false);
            openApp('btop');
          } else {
            toggleFloat();
          }
          return;
        case 'f':
          toggleFullscreen();
          return;
        case 'k':
          setActiveOverlay('keybinds');
          return;
        default:
          return;
      }
    }

    const out = shiftLatched && k.length === 1 ? k.toUpperCase() : k;
    if (shiftLatched) setShiftLatched(false);
    sendVirtualKey(out);
  };

  return (
    <div className="flex-cyberdeck">
      {/* Top macro / Hyprland strip */}
      <div className="deck-macro-row">
        <div className="deck-ws-pills">
          {[1, 2, 3, 4, 5].map((ws) => (
            <button
              key={ws}
              className={`deck-pill ${activeWorkspace === ws ? 'active' : ''}`}
              onClick={() => setActiveWorkspace(ws)}
              title={`Workspace ${ws}`}
            >
              {ws}
            </button>
          ))}
        </div>

        <div className="deck-actions">
          <button className="deck-chip" onClick={() => setActiveOverlay('walker')}>
            <Search size={11} />
            <span>Walker</span>
          </button>
          <button className="deck-chip" onClick={() => setActiveOverlay('omarchy-menu')}>
            <LayoutGrid size={11} />
            <span>Menu</span>
          </button>
          <button className="deck-chip" onClick={() => openApp('terminal')}>
            <Terminal size={11} />
            <span>Term</span>
          </button>
          <button className="deck-chip" onClick={cycleTheme}>
            <Palette size={11} />
            <span>Theme</span>
          </button>
          <button className="deck-chip" onClick={() => toggleFloat()}>
            <Columns2 size={11} />
            <span>Float</span>
          </button>
          <button className="deck-chip" onClick={() => toggleFullscreen()}>
            <Maximize2 size={11} />
            <span>Full</span>
          </button>
          <button className="deck-chip" onClick={takeScreenshot}>
            <Camera size={11} />
          </button>
          <button className="deck-chip danger" onClick={() => closeWindow()} title="Close Active Window">
            <X size={11} />
          </button>
        </div>
      </div>

      {/* Main split keyboard + glass trackpad */}
      <div className="deck-main">
        <div className="deck-keyboard">
          {/* Row 1 */}
          <div className="deck-key-row">
            <button className="deck-key mod" onClick={() => sendVirtualKey('Escape')}>
              ESC
            </button>
            {ROW_1.map((k) => (
              <button key={k} className="deck-key" onClick={() => handleKeyPress(k)}>
                {shiftLatched ? k.toUpperCase() : k}
              </button>
            ))}
            <button className="deck-key mod" onClick={() => sendVirtualKey('Backspace')}>
              <Delete size={13} />
            </button>
          </div>

          {/* Row 2 */}
          <div className="deck-key-row">
            <button className="deck-key mod" onClick={() => sendVirtualKey('Tab')}>
              TAB
            </button>
            {ROW_2.map((k) => (
              <button key={k} className="deck-key" onClick={() => handleKeyPress(k)}>
                {shiftLatched ? k.toUpperCase() : k}
              </button>
            ))}
            <button className="deck-key mod enter" onClick={() => handleKeyPress('Enter')}>
              <CornerDownLeft size={13} />
            </button>
          </div>

          {/* Row 3 */}
          <div className="deck-key-row">
            <button
              className={`deck-key mod ${shiftLatched ? 'latched' : ''}`}
              onClick={() => setShiftLatched((s) => !s)}
            >
              SHIFT
            </button>
            {ROW_3.map((k) => (
              <button key={k} className="deck-key" onClick={() => handleKeyPress(k)}>
                {shiftLatched ? k.toUpperCase() : k}
              </button>
            ))}
            <button className="deck-key mod" onClick={() => sendVirtualKey(':')}>
              :
            </button>
          </div>

          {/* Row 4 */}
          <div className="deck-key-row">
            <button
              className={`deck-key super ${superLatched ? 'latched' : ''}`}
              onClick={() => setSuperLatched((s) => !s)}
            >
              <Keyboard size={11} />
              <span>SUPER</span>
            </button>
            <button className="deck-key mod" onClick={() => openApp('yazi')}>
              <FolderOpen size={12} />
            </button>
            <button className="deck-key space" onClick={() => handleKeyPress(' ')}>
              {superLatched ? 'WALKER LAUNCHER' : 'SPACE'}
            </button>
            <button
              className="deck-key mod"
              onClick={() => (shiftLatched ? swapWindowDirection('left') : focusDirection('left'))}
            >
              ←
            </button>
            <button
              className="deck-key mod"
              onClick={() => (shiftLatched ? swapWindowDirection('right') : focusDirection('right'))}
            >
              →
            </button>
          </div>
        </div>

        {/* Haptic glass touchpad */}
        <div className="deck-trackpad">
          <div className="trackpad-header">
            <span>HAPTIC TRACKPAD</span>
            <span>120Hz</span>
          </div>
          <div className="trackpad-surface" onClick={() => focusDirection('right')}>
            <div className="trackpad-crosshair" />
            <span className="trackpad-hint">Tap to cycle tile focus</span>
          </div>
          <div className="trackpad-buttons">
            <button onClick={() => swapWindowDirection('left')}>Swap ←</button>
            <button onClick={() => swapWindowDirection('right')}>Swap →</button>
          </div>
        </div>
      </div>
    </div>
  );
};
