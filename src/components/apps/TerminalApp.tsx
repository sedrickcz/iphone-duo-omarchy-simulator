import React, { useEffect, useRef, useState } from 'react';
import { useOs } from '../../OsContext';
import { OMARCHY_THEMES, THEME_ORDER } from '../../themes';
import { ThemeId, WindowInstance } from '../../types';
import { displayPath, getNode, normalizePath } from '../../vfs';

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent' | 'error' | 'fastfetch';
  text: string;
  cwd?: string;
}

let lineSeq = 1;

export const TerminalApp: React.FC<{ win: WindowInstance; focused: boolean }> = ({
  win,
  focused,
}) => {
  const {
    vfs,
    saveFile,
    makeDir,
    deletePath,
    theme,
    themeId,
    setThemeId,
    cycleWallpaper,
    openApp,
    windows,
    activeWorkspace,
    setActiveWorkspace,
    posture,
    setPosture,
    updateWindowTitle,
    virtualKeyEvent,
    setActiveAgent,
  } = useOs();

  const [cwd, setCwd] = useState('/home/omarchy');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([
    'fastfetch',
    'ls ~/projects',
    'theme catppuccin',
  ]);
  const [histIdx, setHistIdx] = useState(-1);
  const [matrixMode, setMatrixMode] = useState(false);
  const [lines, setLines] = useState<TermLine[]>([
    { id: lineSeq++, kind: 'fastfetch', text: '' },
    {
      id: lineSeq++,
      kind: 'out',
      text: 'Type `help` for commands — try `theme gruvbox`, `nvim`, `btop`, `hyprctl clients`, `pacman -Syu`, or `claude`.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastHandledVKey = useRef(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (focused && !matrixMode) {
      inputRef.current?.focus();
    }
  }, [focused, matrixMode]);

  useEffect(() => {
    updateWindowTitle(win.id, `ghostty — ${displayPath(cwd)}`);
  }, [cwd, win.id, updateWindowTitle]);

  const pushLines = (items: Array<Omit<TermLine, 'id'>>) => {
    setLines((prev) => [...prev, ...items.map((i) => ({ ...i, id: lineSeq++ }))].slice(-180));
  };

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) {
      pushLines([{ kind: 'cmd', text: '', cwd: displayPath(cwd) }]);
      return;
    }

    setHistory((prev) => [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, 40));
    setHistIdx(-1);
    pushLines([{ kind: 'cmd', text: trimmed, cwd: displayPath(cwd) }]);

    const parts = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g)?.map((s) => s.replace(/^"|"$/g, '')) ?? [];
    const cmd = parts[0];
    const args = parts.slice(1);

    switch (cmd) {
      case 'help':
        pushLines([
          { kind: 'accent', text: 'Omarchy Mobile Shell — Built-in & VFS Commands:' },
          {
            kind: 'out',
            text: '  ls [dir]  cd <dir>  pwd  cat <file>  mkdir <dir>  touch <file>  rm <path>',
          },
          {
            kind: 'out',
            text: '  fastfetch / neofetch    Show iPhone Duo A20 Pro + Omarchy specs',
          },
          {
            kind: 'out',
            text: '  theme [name|list] | omarchy theme bg next   Switch themes & wallpapers',
          },
          {
            kind: 'out',
            text: '  duo <unfolded|folded|flex>   Change iPhone Duo hinge posture',
          },
          {
            kind: 'out',
            text: '  hyprctl <clients|workspaces> Inspect Hyprland compositor state',
          },
          {
            kind: 'out',
            text: '  nvim [file] | btop | yazi | obsidian | winamp | browser',
          },
          {
            kind: 'out',
            text: '  claude | agy | codex | opencode   Launch Omarchy AI agent CLI',
          },
          {
            kind: 'out',
            text: '  pacman -Syu | cmatrix | uname -a | clear',
          },
        ]);
        break;

      case 'clear':
        setLines([]);
        break;

      case 'pwd':
        pushLines([{ kind: 'out', text: cwd }]);
        break;

      case 'uname':
        pushLines([
          {
            kind: 'out',
            text: 'Linux iphone-duo 6.14.2-arch1-omarchy-a20 #1 SMP PREEMPT_DYNAMIC aarch64 GNU/Linux',
          },
        ]);
        break;

      case 'whoami':
        pushLines([{ kind: 'out', text: 'omarchy' }]);
        break;

      case 'date':
        pushLines([{ kind: 'out', text: new Date().toString() }]);
        break;

      case 'fastfetch':
      case 'neofetch':
        pushLines([{ kind: 'fastfetch', text: '' }]);
        break;

      case 'ls': {
        const target = args[0] ? normalizePath(args[0], cwd) : cwd;
        const node = getNode(vfs, target);
        if (!node) {
          pushLines([{ kind: 'error', text: `ls: cannot access '${args[0]}': No such file or directory` }]);
        } else if (node.type === 'file') {
          pushLines([{ kind: 'out', text: target.split('/').pop() || target }]);
        } else {
          const entries = Object.entries(node.children || {}).sort(([a], [b]) => a.localeCompare(b));
          const formatted = entries
            .map(([name, n]) => (n.type === 'dir' ? `${name}/` : name))
            .join('   ');
          pushLines([{ kind: 'out', text: formatted || '(empty directory)' }]);
        }
        break;
      }

      case 'cd': {
        const target = normalizePath(args[0] || '~', cwd);
        const node = getNode(vfs, target);
        if (!node || node.type !== 'dir') {
          pushLines([{ kind: 'error', text: `cd: no such directory: ${args[0] || '~'}` }]);
        } else {
          setCwd(target);
        }
        break;
      }

      case 'cat': {
        if (!args[0]) {
          pushLines([{ kind: 'error', text: 'usage: cat <file>' }]);
          break;
        }
        const target = normalizePath(args[0], cwd);
        const node = getNode(vfs, target);
        if (!node || node.type !== 'file') {
          pushLines([{ kind: 'error', text: `cat: ${args[0]}: No such file` }]);
        } else {
          pushLines([{ kind: 'out', text: node.content || '' }]);
        }
        break;
      }

      case 'mkdir': {
        if (!args[0]) {
          pushLines([{ kind: 'error', text: 'usage: mkdir <dir>' }]);
          break;
        }
        makeDir(normalizePath(args[0], cwd));
        pushLines([{ kind: 'accent', text: `Created directory ${args[0]}` }]);
        break;
      }

      case 'touch': {
        if (!args[0]) {
          pushLines([{ kind: 'error', text: 'usage: touch <file>' }]);
          break;
        }
        const target = normalizePath(args[0], cwd);
        if (!getNode(vfs, target)) saveFile(target, '');
        pushLines([{ kind: 'accent', text: `Updated ${displayPath(target)}` }]);
        break;
      }

      case 'rm': {
        if (!args[0]) {
          pushLines([{ kind: 'error', text: 'usage: rm <path>' }]);
          break;
        }
        const target = normalizePath(args[0], cwd);
        deletePath(target);
        pushLines([{ kind: 'out', text: `Removed ${displayPath(target)}` }]);
        break;
      }

      case 'echo':
        pushLines([{ kind: 'out', text: args.join(' ') }]);
        break;

      case 'omarchy': {
        if (args[0] === 'theme' && args[1] === 'bg' && args[2] === 'next') {
          cycleWallpaper();
          pushLines([{ kind: 'accent', text: `Cycled background in ~/.config/omarchy/backgrounds/${themeId}/` }]);
        } else if (args[0] === 'theme' && args[1] === 'set' && args[2]) {
          const req = args[2] as ThemeId;
          if (OMARCHY_THEMES[req]) {
            setThemeId(req);
            pushLines([{ kind: 'accent', text: `Switched Omarchy theme → ${OMARCHY_THEMES[req].name}` }]);
          } else {
            pushLines([{ kind: 'error', text: `Unknown theme '${req}'. Available: ${THEME_ORDER.join(', ')}` }]);
          }
        } else {
          pushLines([
            { kind: 'out', text: 'Usage: omarchy theme bg next | omarchy theme set <name>' },
          ]);
        }
        break;
      }

      case 'theme': {
        const req = args[0] as ThemeId | 'list' | undefined;
        if (!req || req === 'list') {
          pushLines([
            { kind: 'accent', text: `Current theme: ${theme.name} (${themeId})` },
            { kind: 'out', text: `Available: ${THEME_ORDER.join(', ')}` },
          ]);
        } else if (OMARCHY_THEMES[req]) {
          setThemeId(req);
          pushLines([{ kind: 'accent', text: `Switched Omarchy theme → ${OMARCHY_THEMES[req].name}` }]);
        } else {
          pushLines([
            {
              kind: 'error',
              text: `Unknown theme '${req}'. Try: ${THEME_ORDER.join(', ')}`,
            },
          ]);
        }
        break;
      }

      case 'duo': {
        const p = args[0];
        if (p === 'unfolded' || p === 'folded' || p === 'flex') {
          setPosture(p);
          pushLines([{ kind: 'accent', text: `iPhone Duo hinge posture → ${p}` }]);
        } else {
          pushLines([
            { kind: 'out', text: `Current posture: ${posture}. Usage: duo <unfolded|folded|flex>` },
          ]);
        }
        break;
      }

      case 'hyprctl': {
        const sub = args[0];
        if (sub === 'clients') {
          const out = windows
            .map(
              (w) =>
                `Window ${w.id} -> ws:${w.workspace} ${w.floating ? '[float]' : '[tile]'} "${w.title}"`
            )
            .join('\n');
          pushLines([{ kind: 'out', text: out || 'No active Hyprland clients.' }]);
        } else if (sub === 'workspaces') {
          const summary = [1, 2, 3, 4, 5]
            .map(
              (ws) =>
                `workspace ${ws}${ws === activeWorkspace ? ' *' : ''}: ${
                  windows.filter((w) => w.workspace === ws).length
                } windows`
            )
            .join('\n');
          pushLines([{ kind: 'out', text: summary }]);
        } else if (sub === 'dispatch' && args[1] === 'workspace' && args[2]) {
          setActiveWorkspace(Number(args[2]));
          pushLines([{ kind: 'accent', text: `Switched to workspace ${args[2]}` }]);
        } else {
          pushLines([{ kind: 'out', text: 'Usage: hyprctl <clients | workspaces | dispatch workspace N>' }]);
        }
        break;
      }

      case 'nvim': {
        const target = args[0]
          ? normalizePath(args[0], cwd)
          : '/home/omarchy/.config/hypr/hyprland.conf';
        openApp('neovim', { file: target });
        pushLines([{ kind: 'accent', text: `Opened ${displayPath(target)} in Neovim` }]);
        break;
      }

      case 'btop':
        openApp('btop');
        pushLines([{ kind: 'accent', text: 'Launched btop++ monitor tile' }]);
        break;

      case 'yazi':
        openApp('yazi');
        pushLines([{ kind: 'accent', text: 'Launched Yazi file manager' }]);
        break;

      case 'obsidian':
        openApp('obsidian');
        pushLines([{ kind: 'accent', text: 'Launched Obsidian Vault' }]);
        break;

      case 'winamp':
      case 'omarchy-amp':
        openApp('winamp');
        pushLines([{ kind: 'accent', text: 'Launched Omarchy Amp' }]);
        break;

      case 'browser':
      case 'chromium':
        openApp('browser');
        pushLines([{ kind: 'accent', text: 'Launched Chromium' }]);
        break;

      case 'claude':
      case 'agy':
      case 'codex':
      case 'opencode':
        setActiveAgent(cmd);
        openApp('agent', { agent: cmd });
        pushLines([{ kind: 'accent', text: `Spawning Omarchy Agentic CLI: ${cmd}` }]);
        break;

      case 'pacman':
        pushLines([
          { kind: 'accent', text: ':: Synchronizing Arch ARM64 package databases...' },
          { kind: 'out', text: ' core                 132.4 KiB  12.8 MiB/s 00:00 [################] 100%' },
          { kind: 'out', text: ' extra                  7.8 MiB  41.2 MiB/s 00:00 [################] 100%' },
          { kind: 'out', text: ' omarchy-duo           48.2 KiB  24.1 MiB/s 00:00 [################] 100%' },
          { kind: 'accent', text: ':: Starting full system upgrade... there is nothing to do — already bleeding-edge!' },
        ]);
        break;

      case 'cmatrix':
        setMatrixMode(true);
        break;

      default:
        pushLines([
          { kind: 'error', text: `zsh: command not found: ${cmd} (type 'help' for available commands)` },
        ]);
    }
  };

  // Accept input from 90° Flex Cyberdeck virtual keyboard when focused
  useEffect(() => {
    if (!focused || !virtualKeyEvent || virtualKeyEvent.seq === lastHandledVKey.current) return;
    lastHandledVKey.current = virtualKeyEvent.seq;
    const k = virtualKeyEvent.key;
    if (matrixMode) {
      setMatrixMode(false);
      return;
    }
    if (k === 'Enter') {
      runCommand(input);
      setInput('');
    } else if (k === 'Backspace') {
      setInput((s) => s.slice(0, -1));
    } else if (k === 'Escape') {
      setInput('');
    } else if (k.length === 1) {
      setInput((s) => s + k);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtualKeyEvent, focused]);

  if (matrixMode) {
    return (
      <div className="cmatrix-screen" onClick={() => setMatrixMode(false)}>
        <div className="cmatrix-rain">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="cmatrix-col" style={{ animationDelay: `${(i * 0.23) % 2}s` }}>
              {'01アイウエオOMARCHYDUOA20PRO76OLED120HZ'.slice(i % 8, (i % 8) + 22)}
            </div>
          ))}
        </div>
        <div className="cmatrix-hint">Click or press any key to exit cmatrix</div>
      </div>
    );
  }

  return (
    <div
      className="terminal-app"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="term-output" ref={scrollRef}>
        {lines.map((line) => {
          if (line.kind === 'fastfetch') {
            return (
              <div key={line.id} className="fastfetch-block">
                <pre className="fastfetch-art">{`      /\\
     /  \\
    /\\   \\
   /      \\
  /   ,,   \\
 /   |  |  -\\
/_-''    ''-_\\`}</pre>
                <div className="fastfetch-info">
                  <div className="ff-head">omarchy@iphone-duo</div>
                  <div><span>OS:</span> Omarchy Mobile 2.4 (Arch ARM64)</div>
                  <div><span>Host:</span> Apple iPhone Duo (Grade 5 Titanium)</div>
                  <div><span>CPU:</span> Apple A20 Pro (10) @ 4.35 GHz</div>
                  <div><span>Display:</span> 7.6" 2670x1878 @ 120Hz Nano-Texture</div>
                  <div><span>WM:</span> Hyprland (Dwindle + Hinge-Snap)</div>
                  <div><span>Theme:</span> {theme.name}</div>
                  <div className="ff-swatches">
                    <i style={{ background: theme.colors.red }} />
                    <i style={{ background: theme.colors.orange }} />
                    <i style={{ background: theme.colors.yellow }} />
                    <i style={{ background: theme.colors.green }} />
                    <i style={{ background: theme.colors.cyan }} />
                    <i style={{ background: theme.colors.accent }} />
                    <i style={{ background: theme.colors.magenta }} />
                  </div>
                </div>
              </div>
            );
          }

          if (line.kind === 'cmd') {
            return (
              <div key={line.id} className="term-line">
                <span className="term-prompt-user">omarchy</span>
                <span className="term-prompt-cwd">{line.cwd}</span>
                <span className="term-prompt-arrow">❯</span>
                <span>{line.text}</span>
              </div>
            );
          }

          return (
            <pre key={line.id} className={`term-pre kind-${line.kind}`}>
              {line.text}
            </pre>
          );
        })}

        <form
          className="term-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
        >
          <span className="term-prompt-user">omarchy</span>
          <span className="term-prompt-cwd">{displayPath(cwd)}</span>
          <span className="term-prompt-arrow">❯</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                const next = Math.min(history.length - 1, histIdx + 1);
                if (history[next] !== undefined) {
                  setHistIdx(next);
                  setInput(history[next]);
                }
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const next = histIdx - 1;
                if (next < 0) {
                  setHistIdx(-1);
                  setInput('');
                } else {
                  setHistIdx(next);
                  setInput(history[next]);
                }
              } else if (e.key === 'Tab') {
                e.preventDefault();
                const cmds = [
                  'fastfetch',
                  'theme',
                  'hyprctl',
                  'nvim',
                  'btop',
                  'yazi',
                  'obsidian',
                  'winamp',
                  'browser',
                  'claude',
                  'agy',
                  'pacman',
                  'cmatrix',
                  'duo',
                ];
                const m = cmds.find((c) => c.startsWith(input.trim()));
                if (m) setInput(m + ' ');
              }
            }}
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal command input"
          />
        </form>
      </div>
    </div>
  );
};
