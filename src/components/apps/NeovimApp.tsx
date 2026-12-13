import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileCode2, FolderTree, Save } from 'lucide-react';
import { useOs } from '../../OsContext';
import { OMARCHY_THEMES } from '../../themes';
import { ThemeId, WindowInstance } from '../../types';
import { displayPath, getNode, listAllFiles, normalizePath } from '../../vfs';

export const NeovimApp: React.FC<{ win: WindowInstance; focused: boolean }> = ({
  win,
  focused,
}) => {
  const {
    vfs,
    saveFile,
    closeWindow,
    setThemeId,
    updateWindowTitle,
    notify,
    virtualKeyEvent,
  } = useOs();

  const initialPath = win.payload?.file || '/home/omarchy/.config/hypr/hyprland.conf';
  const [filePath, setFilePath] = useState(initialPath);
  const [buffer, setBuffer] = useState(() => getNode(vfs, initialPath)?.content ?? '');
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState<'NORMAL' | 'INSERT' | 'COMMAND'>('INSERT');
  const [cmdText, setCmdText] = useState('');
  const [statusMsg, setStatusMsg] = useState('LazyVim ready • Edit hyprland.conf & save (:w) to live-reload!');
  const [showTree, setShowTree] = useState(true);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const cmdRef = useRef<HTMLInputElement>(null);
  const lastHandledVKey = useRef(0);

  const files = useMemo(() => listAllFiles(vfs, '/home/omarchy'), [vfs]);

  useEffect(() => {
    updateWindowTitle(win.id, `nvim — ${displayPath(filePath)}${dirty ? ' [+]' : ''}`);
  }, [filePath, dirty, win.id, updateWindowTitle]);

  const openFile = (path: string) => {
    const norm = normalizePath(path);
    const node = getNode(vfs, norm);
    setFilePath(norm);
    setBuffer(node?.content ?? '');
    setDirty(false);
    setStatusMsg(`Opened ${displayPath(norm)}`);
  };

  const handleSave = () => {
    saveFile(filePath, buffer);
    setDirty(false);
    setStatusMsg(`"${displayPath(filePath)}" ${buffer.split('\n').length}L written`);
  };

  const executeExCommand = (raw: string) => {
    const cmd = raw.trim();
    if (cmd === 'w') {
      handleSave();
    } else if (cmd === 'q' || cmd === 'q!') {
      closeWindow(win.id);
    } else if (cmd === 'wq' || cmd === 'x') {
      handleSave();
      closeWindow(win.id);
    } else if (cmd.startsWith('e ')) {
      openFile(cmd.slice(2).trim());
    } else if (cmd.startsWith('theme ')) {
      const tid = cmd.slice(6).trim() as ThemeId;
      if (OMARCHY_THEMES[tid]) {
        setThemeId(tid);
        setStatusMsg(`colorscheme = ${tid}`);
      } else {
        setStatusMsg(`E185: Cannot find color scheme '${tid}'`);
      }
    } else if (cmd) {
      setStatusMsg(`E492: Not an editor command: ${cmd}`);
    }
    setCmdText('');
    setMode('NORMAL');
  };

  // Virtual Flex keyboard integration
  useEffect(() => {
    if (!focused || !virtualKeyEvent || virtualKeyEvent.seq === lastHandledVKey.current) return;
    lastHandledVKey.current = virtualKeyEvent.seq;
    const k = virtualKeyEvent.key;

    if (k === 'Escape') {
      setMode('NORMAL');
      setCmdText('');
      return;
    }
    if (mode === 'NORMAL' && k === ':') {
      setMode('COMMAND');
      setCmdText('');
      return;
    }
    if (mode === 'NORMAL' && k === 'i') {
      setMode('INSERT');
      return;
    }
    if (mode === 'COMMAND') {
      if (k === 'Enter') executeExCommand(cmdText);
      else if (k === 'Backspace') setCmdText((s) => s.slice(0, -1));
      else if (k.length === 1) setCmdText((s) => s + k);
      return;
    }
    if (mode === 'INSERT') {
      if (k === 'Enter') {
        setBuffer((b) => b + '\n');
        setDirty(true);
      } else if (k === 'Backspace') {
        setBuffer((b) => b.slice(0, -1));
        setDirty(true);
      } else if (k.length === 1) {
        setBuffer((b) => b + k);
        setDirty(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtualKeyEvent, focused]);

  const lines = buffer.split('\n');

  return (
    <div className="neovim-app">
      {/* Compact LazyVim top bufferline */}
      <div className="nvim-bufferline">
        <div className="nvim-buf-left">
          <button
            className={`nvim-tool-btn ${showTree ? 'active' : ''}`}
            onClick={() => setShowTree((s) => !s)}
            title="Toggle Neo-tree file explorer"
          >
            <FolderTree size={11} />
          </button>
          <span className="nvim-active-tab">
            <FileCode2 size={11} />
            {filePath.split('/').pop()}
            {dirty && <span className="nvim-dirty-dot">●</span>}
          </span>
        </div>
        <div className="nvim-buf-right">
          <button
            className="nvim-tool-btn"
            onClick={() => setMode((m) => (m === 'INSERT' ? 'NORMAL' : 'INSERT'))}
            title="Toggle Normal / Insert Mode"
          >
            {mode}
          </button>
          <button
            className="nvim-tool-btn save"
            onClick={() => {
              handleSave();
              notify('Neovim', 'Buffer Saved', displayPath(filePath));
            }}
            title="Write Buffer (:w)"
          >
            <Save size={11} /> :w
          </button>
        </div>
      </div>

      {/* Main split: Neo-tree + Editor */}
      <div className="nvim-main">
        {showTree && (
          <aside className="nvim-tree">
            <div className="nvim-tree-title">NEO-TREE</div>
            {files.map((fp) => (
              <button
                key={fp}
                className={`nvim-tree-item ${fp === filePath ? 'active' : ''}`}
                onClick={() => openFile(fp)}
                title={displayPath(fp)}
              >
                {displayPath(fp).replace(/^~\//, '')}
              </button>
            ))}
          </aside>
        )}

        <div className="nvim-editor-wrap">
          <div className="nvim-gutter" aria-hidden="true">
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <textarea
            ref={editorRef}
            className={`nvim-textarea mode-${mode.toLowerCase()}`}
            value={buffer}
            readOnly={mode !== 'INSERT'}
            onChange={(e) => {
              setBuffer(e.target.value);
              setDirty(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setMode('NORMAL');
                return;
              }
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleSave();
                return;
              }
              if (mode === 'NORMAL') {
                if (e.key === 'i' || e.key === 'a') {
                  e.preventDefault();
                  setMode('INSERT');
                } else if (e.key === ':') {
                  e.preventDefault();
                  setMode('COMMAND');
                  setCmdText('');
                  window.setTimeout(() => cmdRef.current?.focus(), 10);
                }
              }
            }}
            spellCheck={false}
          />
        </div>
      </div>

      {/* LazyVim Lualine + Ex Command Bar */}
      <div className="nvim-lualine">
        <span className={`lualine-mode m-${mode.toLowerCase()}`}>{mode}</span>
        <span className="lualine-branch">main</span>
        <span className="lualine-file">{displayPath(filePath)}</span>
        <span className="lualine-pos">{lines.length}L • UTF-8</span>
      </div>

      {mode === 'COMMAND' ? (
        <form
          className="nvim-cmdline"
          onSubmit={(e) => {
            e.preventDefault();
            executeExCommand(cmdText);
          }}
        >
          <span>:</span>
          <input
            ref={cmdRef}
            value={cmdText}
            onChange={(e) => setCmdText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setMode('NORMAL');
                setCmdText('');
              }
            }}
            placeholder="w, wq, q, e ~/notes/keybindings.md, theme gruvbox"
          />
        </form>
      ) : (
        <div className="nvim-statusmsg">{statusMsg}</div>
      )}
    </div>
  );
};
