import React, { useState } from 'react';
import { ChevronDown, CornerDownLeft, Delete, Keyboard } from 'lucide-react';
import { useOs } from '../OsContext';

const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

interface Props {
  open: boolean;
  onToggle: () => void;
}

export const CompactCoverKeyboard: React.FC<Props> = ({ open, onToggle }) => {
  const {
    setActiveOverlay,
    openApp,
    closeWindow,
    toggleFloat,
    toggleFullscreen,
    focusDirection,
    swapWindowDirection,
    sendVirtualKey,
  } = useOs();

  const [superLatched, setSuperLatched] = useState(false);
  const [shiftLatched, setShiftLatched] = useState(false);

  if (!open) {
    return (
      <button
        className="cover-kb-launcher"
        onClick={onToggle}
        title="Show compact Omarchy cover keyboard"
        aria-label="Show compact cover keyboard"
      >
        <Keyboard size={12} />
        <span>KB</span>
      </button>
    );
  }

  const pressKey = (k: string) => {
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
    <div className="cover-compact-kb" onMouseDown={(e) => e.preventDefault()}>
      {/* Slim Hyprland / Vim mobile utility strip */}
      <div className="ckb-util-row">
        <button className="ckb-util" onClick={() => sendVirtualKey('Escape')}>
          ESC
        </button>
        <button
          className={`ckb-util super ${superLatched ? 'latched' : ''}`}
          onClick={() => setSuperLatched((s) => !s)}
          title="Latch SUPER key for Hyprland shortcuts"
        >
          SUPER
        </button>
        <button className="ckb-util" onClick={() => sendVirtualKey('Tab')}>
          TAB
        </button>
        <button className="ckb-util" onClick={() => sendVirtualKey(':')}>
          :
        </button>
        <button className="ckb-util" onClick={() => sendVirtualKey('/')}>
          /
        </button>
        <button className="ckb-util" onClick={() => sendVirtualKey('-')}>
          -
        </button>
        <button
          className="ckb-util"
          onClick={() => (shiftLatched ? swapWindowDirection('left') : focusDirection('left'))}
          title="Focus / Swap Previous Tile"
        >
          ←
        </button>
        <button
          className="ckb-util"
          onClick={() => (shiftLatched ? swapWindowDirection('right') : focusDirection('right'))}
          title="Focus / Swap Next Tile"
        >
          →
        </button>
        <button
          className="ckb-util hide-btn"
          onClick={onToggle}
          title="Hide compact keyboard"
          aria-label="Hide compact keyboard"
        >
          <ChevronDown size={12} />
        </button>
      </div>

      {/* Compact thumb-sized 4-row QWERTY */}
      <div className="ckb-row">
        {ROW_1.map((k) => (
          <button key={k} className="ckb-key" onClick={() => pressKey(k)}>
            {shiftLatched ? k.toUpperCase() : k}
          </button>
        ))}
      </div>

      <div className="ckb-row inset">
        {ROW_2.map((k) => (
          <button key={k} className="ckb-key" onClick={() => pressKey(k)}>
            {shiftLatched ? k.toUpperCase() : k}
          </button>
        ))}
      </div>

      <div className="ckb-row">
        <button
          className={`ckb-key mod ${shiftLatched ? 'latched' : ''}`}
          onClick={() => setShiftLatched((s) => !s)}
        >
          ⇧
        </button>
        {ROW_3.map((k) => (
          <button key={k} className="ckb-key" onClick={() => pressKey(k)}>
            {shiftLatched ? k.toUpperCase() : k}
          </button>
        ))}
        <button className="ckb-key mod" onClick={() => sendVirtualKey('Backspace')}>
          <Delete size={12} />
        </button>
      </div>

      <div className="ckb-row">
        <button className="ckb-key mod" onClick={() => setActiveOverlay('walker')}>
          ⌘
        </button>
        <button className="ckb-key mod" onClick={() => pressKey('.')}>
          .
        </button>
        <button className="ckb-key space" onClick={() => pressKey(' ')}>
          {superLatched ? 'WALKER' : 'space'}
        </button>
        <button className="ckb-key enter" onClick={() => pressKey('Enter')}>
          <CornerDownLeft size={12} />
        </button>
      </div>
    </div>
  );
};
