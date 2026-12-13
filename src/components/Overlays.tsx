import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bluetooth,
  Bot,
  Camera,
  Check,
  Columns2,
  Cpu,
  Eye,
  FolderOpen,
  FoldHorizontal,
  Globe,
  Image,
  Keyboard,
  Laptop,
  Lock,
  Moon,
  Music2,
  NotebookPen,
  Palette,
  Power,
  RefreshCw,
  Search,
  Signal,
  Smartphone,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { useOs } from '../OsContext';
import { OmarchyMark } from './OmarchyMark';
import { APP_CATALOG, OMARCHY_THEMES, THEME_ORDER } from '../themes';
import { AppId, Posture, ThemeId } from '../types';

function appIcon(id: AppId, size = 15) {
  switch (id) {
    case 'terminal':
      return <Terminal size={size} />;
    case 'neovim':
      return <Keyboard size={size} />;
    case 'btop':
      return <Cpu size={size} />;
    case 'agent':
      return <Bot size={size} />;
    case 'winamp':
      return <Music2 size={size} />;
    case 'obsidian':
      return <NotebookPen size={size} />;
    case 'browser':
      return <Globe size={size} />;
    case 'yazi':
      return <FolderOpen size={size} />;
  }
}

function safeEvalCalc(expr: string): string | null {
  const cleaned = expr.trim().replace(/^=\s*/, '');
  if (!cleaned || !/^[0-9+\-*/().\s]+$/.test(cleaned)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const res = Function(`"use strict"; return (${cleaned})`)();
    if (typeof res === 'number' && Number.isFinite(res)) {
      return Number.isInteger(res) ? String(res) : res.toFixed(4).replace(/\.?0+$/, '');
    }
  } catch {
    return null;
  }
  return null;
}

export const Overlays: React.FC = () => {
  const {
    activeOverlay,
    setActiveOverlay,
    openApp,
    themeId,
    theme,
    setThemeId,
    wallpaperIndex,
    setWallpaperIndex,
    cycleWallpaper,
    posture,
    setPosture,
    finish,
    setFinish,
    hyprConfig,
    setHyprConfig,
    system,
    updateSystem,
    setLocked,
    reboot,
    takeScreenshot,
    notify,
  } = useOs();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [menuTab, setMenuTab] = useState<'apps' | 'style' | 'duo' | 'hypr'>('style');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeOverlay === 'walker') {
      setQuery('');
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [activeOverlay]);

  const walkerItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: Array<{
      id: string;
      label: string;
      sub: string;
      badge: string;
      icon: React.ReactNode;
      action: () => void;
    }> = [];

    const calcResult = safeEvalCalc(query);
    if (calcResult !== null) {
      list.push({
        id: 'calc',
        label: `= ${calcResult}`,
        sub: `Calculator result for "${query.replace(/^=\s*/, '')}"`,
        badge: 'CALC',
        icon: <Sparkles size={15} />,
        action: () => {
          notify('Walker', 'Copied Calculation', `${query.replace(/^=\s*/, '')} = ${calcResult}`);
          setActiveOverlay('none');
        },
      });
    }

    APP_CATALOG.forEach((app) => {
      list.push({
        id: `app-${app.id}`,
        label: app.name,
        sub: app.subtitle,
        badge: app.shortcut,
        icon: appIcon(app.id),
        action: () => openApp(app.id),
      });
    });

    THEME_ORDER.forEach((tid) => {
      const t = OMARCHY_THEMES[tid];
      list.push({
        id: `theme-${tid}`,
        label: `Theme: ${t.name}`,
        sub: t.tagline,
        badge: tid === themeId ? 'ACTIVE' : 'STYLE',
        icon: <Palette size={15} style={{ color: t.colors.accent }} />,
        action: () => {
          setThemeId(tid);
          setActiveOverlay('none');
        },
      });
    });

    list.push(
      {
        id: 'act-wallpaper',
        label: 'Cycle Wallpaper',
        sub: 'Switch atmospheric wallpaper for current theme',
        badge: 'Alt+Ctrl+Space',
        icon: <Image size={15} />,
        action: () => {
          cycleWallpaper();
          setActiveOverlay('none');
        },
      },
      {
        id: 'act-flex',
        label: 'Posture: 90° Flex Cyberdeck',
        sub: 'Half-fold iPhone Duo with tactile Hyprland keyboard',
        badge: 'DUO',
        icon: <Laptop size={15} />,
        action: () => {
          setPosture('flex');
          setActiveOverlay('none');
        },
      },
      {
        id: 'act-unfold',
        label: 'Posture: Unfolded 7.6" OLED',
        sub: 'Full dual-tile landscape Hyprland workspace',
        badge: 'DUO',
        icon: <FoldHorizontal size={15} />,
        action: () => {
          setPosture('unfolded');
          setActiveOverlay('none');
        },
      },
      {
        id: 'act-fold',
        label: 'Posture: Folded 5.4" Cover',
        sub: 'Compact passport-format cover display',
        badge: 'DUO',
        icon: <Smartphone size={15} />,
        action: () => {
          setPosture('folded');
          setActiveOverlay('none');
        },
      },
      {
        id: 'act-shot',
        label: 'Capture Screenshot (hyprshot)',
        sub: 'Save to ~/Pictures/Screenshots',
        badge: 'Alt+P',
        icon: <Camera size={15} />,
        action: () => {
          setActiveOverlay('none');
          takeScreenshot();
        },
      },
      {
        id: 'act-lock',
        label: 'Lock Screen (hyprlock)',
        sub: 'Require Touch ID side button to unlock',
        badge: 'Alt+L',
        icon: <Lock size={15} />,
        action: () => {
          setActiveOverlay('none');
          setLocked(true);
        },
      }
    );

    if (!q) return list;
    return list.filter(
      (item) =>
        item.id === 'calc' ||
        item.label.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
    );
  }, [
    query,
    themeId,
    notify,
    setActiveOverlay,
    openApp,
    setThemeId,
    cycleWallpaper,
    setPosture,
    takeScreenshot,
    setLocked,
  ]);

  if (activeOverlay === 'none') return null;

  return (
    <div className="omarchy-overlay-backdrop" onClick={() => setActiveOverlay('none')}>
      {/* 1. WALKER FUZZY LAUNCHER */}
      {activeOverlay === 'walker' && (
        <div className="walker-modal" onClick={(e) => e.stopPropagation()}>
          <div className="walker-search">
            <Search size={15} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setSelectedIdx((i) => Math.min(walkerItems.length - 1, i + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setSelectedIdx((i) => Math.max(0, i - 1));
                } else if (e.key === 'Enter' && walkerItems[selectedIdx]) {
                  e.preventDefault();
                  walkerItems[selectedIdx].action();
                }
              }}
              placeholder="Walker — launch apps, themes, Duo postures, or = 24*7..."
            />
            <span className="walker-kbd">ESC</span>
          </div>

          <div className="walker-list">
            {walkerItems.slice(0, 10).map((item, idx) => (
              <button
                key={item.id}
                className={`walker-item ${idx === selectedIdx ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIdx(idx)}
                onClick={item.action}
              >
                <span className="walker-icon">{item.icon}</span>
                <span className="walker-text">
                  <strong>{item.label}</strong>
                  <small>{item.sub}</small>
                </span>
                <span className="walker-badge">{item.badge}</span>
              </button>
            ))}
            {walkerItems.length === 0 && (
              <div className="walker-empty">No matching Omarchy apps or commands.</div>
            )}
          </div>
        </div>
      )}

      {/* 2. OMARCHY CONTROL MENU */}
      {activeOverlay === 'omarchy-menu' && (
        <div className="omarchy-menu-modal" onClick={(e) => e.stopPropagation()}>
          <div className="menu-header">
            <div className="menu-title">
              <span className="arch-glyph">
                <OmarchyMark size={14} />
              </span>
              <span>Omarchy Control Center</span>
            </div>
            <button className="icon-close" onClick={() => setActiveOverlay('none')}>
              <X size={14} />
            </button>
          </div>

          <div className="menu-tabs">
            <button className={menuTab === 'style' ? 'active' : ''} onClick={() => setMenuTab('style')}>
              <Palette size={12} /> Style & Themes
            </button>
            <button className={menuTab === 'apps' ? 'active' : ''} onClick={() => setMenuTab('apps')}>
              <Terminal size={12} /> Apps
            </button>
            <button className={menuTab === 'duo' ? 'active' : ''} onClick={() => setMenuTab('duo')}>
              <FoldHorizontal size={12} /> iPhone Duo
            </button>
            <button className={menuTab === 'hypr' ? 'active' : ''} onClick={() => setMenuTab('hypr')}>
              <Columns2 size={12} /> Hyprland
            </button>
          </div>

          <div className="menu-body">
            {menuTab === 'style' && (
              <div className="theme-grid-wrap">
                <div className="menu-section-head">
                  <span>Wallpapers for {theme.name}</span>
                  <button className="mini-btn" onClick={cycleWallpaper}>
                    <Image size={11} /> Cycle (Alt+Ctrl+W)
                  </button>
                </div>
                <div className="wallpaper-strip">
                  {theme.wallpapers.map((wp, idx) => (
                    <button
                      key={wp.name}
                      className={`wp-thumb ${idx === wallpaperIndex ? 'active' : ''}`}
                      style={{ background: wp.css }}
                      onClick={() => setWallpaperIndex(idx)}
                    >
                      {wp.imageUrl && <img src={wp.imageUrl} alt={wp.name} />}
                      <span className="wp-thumb-label">
                        {wp.name}
                        {wp.imageUrl ? ' • Photo' : ''}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="menu-section-head" style={{ marginTop: 12 }}>
                  <span>Pick a Theme, Change Everything</span>
                </div>
                <div className="theme-cards">
                  {THEME_ORDER.map((tid: ThemeId) => {
                    const t = OMARCHY_THEMES[tid];
                    const active = tid === themeId;
                    const photoWp = t.wallpapers.find((w) => w.imageUrl);
                    return (
                      <button
                        key={tid}
                        className={`theme-card ${active ? 'active' : ''}`}
                        onClick={() => setThemeId(tid)}
                      >
                        {photoWp?.imageUrl ? (
                          <div className="theme-photo-preview">
                            <img src={photoWp.imageUrl} alt={t.name} />
                            <div className="theme-photo-swatches">
                              <span style={{ background: t.colors.accent }} />
                              <span style={{ background: t.colors.accent2 }} />
                              <span style={{ background: t.colors.green }} />
                              <span style={{ background: t.colors.orange }} />
                            </div>
                          </div>
                        ) : (
                          <div className="theme-preview-bar" style={{ background: t.colors.bg }}>
                            <span style={{ background: t.colors.accent }} />
                            <span style={{ background: t.colors.accent2 }} />
                            <span style={{ background: t.colors.green }} />
                            <span style={{ background: t.colors.orange }} />
                            <span style={{ background: t.colors.red }} />
                          </div>
                        )}
                        <div className="theme-card-meta">
                          <strong>
                            {t.name} {active && <Check size={11} />}
                          </strong>
                          <small>{t.tagline}</small>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {menuTab === 'apps' && (
              <div className="apps-grid">
                {APP_CATALOG.map((app) => (
                  <button key={app.id} className="app-tile-btn" onClick={() => openApp(app.id)}>
                    <span className="app-tile-icon">{appIcon(app.id, 18)}</span>
                    <span className="app-tile-name">{app.name}</span>
                    <span className="app-tile-kbd">{app.shortcut}</span>
                  </button>
                ))}
              </div>
            )}

            {menuTab === 'duo' && (
              <div className="duo-settings-pane">
                <div className="setting-group">
                  <label>Liquid-Metal Hinge Posture</label>
                  <div className="segmented-row">
                    {(
                      [
                        ['unfolded', '7.6" Unfolded'],
                        ['folded', '5.4" Cover'],
                        ['flex', '90° Flex Deck'],
                      ] as Array<[Posture, string]>
                    ).map(([p, label]) => (
                      <button
                        key={p}
                        className={posture === p ? 'active' : ''}
                        onClick={() => setPosture(p)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="setting-group">
                  <label>Grade 5 Titanium Chassis</label>
                  <div className="segmented-row">
                    <button
                      className={finish === 'night-sky' ? 'active' : ''}
                      onClick={() => setFinish('night-sky')}
                    >
                      Night Sky Titanium
                    </button>
                    <button
                      className={finish === 'star-white' ? 'active' : ''}
                      onClick={() => setFinish('star-white')}
                    >
                      Star White Titanium
                    </button>
                  </div>
                </div>

                <div className="setting-toggle-row">
                  <span>Nano-Texture Anti-Glare OLED Finish</span>
                  <button
                    className={`pill-toggle ${system.nanoTexture ? 'on' : ''}`}
                    onClick={() => updateSystem({ nanoTexture: !system.nanoTexture })}
                  >
                    {system.nanoTexture ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            )}

            {menuTab === 'hypr' && (
              <div className="hypr-settings-pane">
                <div className="slider-row">
                  <span>gaps_in: {hyprConfig.gapsIn}px</span>
                  <input
                    type="range"
                    min={0}
                    max={18}
                    value={hyprConfig.gapsIn}
                    onChange={(e) =>
                      setHyprConfig((c) => ({ ...c, gapsIn: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="slider-row">
                  <span>gaps_out: {hyprConfig.gapsOut}px</span>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={hyprConfig.gapsOut}
                    onChange={(e) =>
                      setHyprConfig((c) => ({ ...c, gapsOut: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="slider-row">
                  <span>rounding: {hyprConfig.rounding}px</span>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={hyprConfig.rounding}
                    onChange={(e) =>
                      setHyprConfig((c) => ({ ...c, rounding: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="setting-toggle-row">
                  <span>Hinge-Snap Split Padding (aligns split with fold)</span>
                  <button
                    className={`pill-toggle ${hyprConfig.hingeSnap ? 'on' : ''}`}
                    onClick={() => setHyprConfig((c) => ({ ...c, hingeSnap: !c.hingeSnap }))}
                  >
                    {hyprConfig.hingeSnap ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="setting-toggle-row">
                  <span>Waybar Top Panel (Alt+Shift+Space)</span>
                  <button
                    className={`pill-toggle ${system.waybarVisible ? 'on' : ''}`}
                    onClick={() => updateSystem({ waybarVisible: !system.waybarVisible })}
                  >
                    {system.waybarVisible ? 'SHOW' : 'HIDE'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. QUICKSHELL CONTROL DRAWER */}
      {activeOverlay === 'quickshell' && (
        <div className="quickshell-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="qs-header">
            <span>Quickshell • iPhone Duo</span>
            <button
              className="qs-power-btn"
              onClick={() => setActiveOverlay('power')}
              title="System Power Menu"
            >
              <Power size={12} />
            </button>
          </div>

          <div className="qs-toggles">
            <button
              className={`qs-tile ${system.wifi ? 'on' : ''}`}
              onClick={() => updateSystem({ wifi: !system.wifi })}
            >
              <Wifi size={14} />
              <span>Wi-Fi 7</span>
            </button>
            <button
              className={`qs-tile ${system.cellular5g ? 'on' : ''}`}
              onClick={() => updateSystem({ cellular5g: !system.cellular5g })}
            >
              <Signal size={14} />
              <span>5G UW</span>
            </button>
            <button
              className={`qs-tile ${system.bluetooth ? 'on' : ''}`}
              onClick={() => updateSystem({ bluetooth: !system.bluetooth })}
            >
              <Bluetooth size={14} />
              <span>BT 6.0</span>
            </button>
            <button
              className={`qs-tile ${system.dnd ? 'on' : ''}`}
              onClick={() => updateSystem({ dnd: !system.dnd })}
            >
              <Moon size={14} />
              <span>DND</span>
            </button>
            <button
              className={`qs-tile ${hyprConfig.hingeSnap ? 'on' : ''}`}
              onClick={() => setHyprConfig((c) => ({ ...c, hingeSnap: !c.hingeSnap }))}
            >
              <Columns2 size={14} />
              <span>Hinge Snap</span>
            </button>
            <button
              className={`qs-tile ${system.nanoTexture ? 'on' : ''}`}
              onClick={() => updateSystem({ nanoTexture: !system.nanoTexture })}
            >
              <Eye size={14} />
              <span>Nano Glass</span>
            </button>
          </div>

          <div className="qs-sliders">
            <div className="qs-slider">
              <Sun size={13} />
              <input
                type="range"
                min={35}
                max={100}
                value={system.brightness}
                onChange={(e) => updateSystem({ brightness: Number(e.target.value) })}
              />
              <span>{system.brightness}%</span>
            </div>
            <div className="qs-slider">
              <Volume2 size={13} />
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

          <div className="qs-theme-dots">
            <span>Theme</span>
            <div className="dot-row">
              {THEME_ORDER.map((tid) => (
                <button
                  key={tid}
                  className={`theme-dot ${tid === themeId ? 'active' : ''}`}
                  style={{ background: OMARCHY_THEMES[tid].colors.accent }}
                  onClick={() => setThemeId(tid)}
                  title={OMARCHY_THEMES[tid].name}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. KEYBINDINGS CHEATSHEET */}
      {activeOverlay === 'keybinds' && (
        <div className="keybinds-modal" onClick={(e) => e.stopPropagation()}>
          <div className="menu-header">
            <div className="menu-title">
              <Keyboard size={14} />
              <span>Omarchy Mobile Keybindings (Alt = SUPER)</span>
            </div>
            <button className="icon-close" onClick={() => setActiveOverlay('none')}>
              <X size={14} />
            </button>
          </div>
          <div className="keybinds-grid">
            {[
              ['Alt + Space', 'Walker Fuzzy Launcher'],
              ['Alt + Shift + M', 'Omarchy Control Center'],
              ['Alt + Enter', 'Launch Ghostty Terminal'],
              ['Alt + N', 'Launch Neovim (LazyVim)'],
              ['Alt + A', 'Launch AI Agentic Hub'],
              ['Alt + Shift + T', 'Launch btop++ Monitor'],
              ['Alt + M', 'Launch Omarchy Amp (Winamp)'],
              ['Alt + O', 'Launch Obsidian Vault'],
              ['Alt + B', 'Launch Chromium Browser'],
              ['Alt + E', 'Launch Yazi File Manager'],
              ['Alt + W / Q', 'Close Focused Window'],
              ['Alt + T', 'Toggle Floating / Tiling'],
              ['Alt + F', 'Toggle Fullscreen'],
              ['Alt + ← / →', 'Focus Adjacent Tile'],
              ['Alt + Shift + ← / →', 'Swap Tiled Windows'],
              ['Alt + 1..5', 'Switch Workspace'],
              ['Alt + Shift + 1..5', 'Move Window to Workspace'],
              ['Alt + Shift + Space', 'Toggle Waybar Visibility'],
              ['Alt + Ctrl + W', 'Cycle Theme Wallpaper'],
              ['Alt + L / Alt + P', 'Hyprlock / Screenshot'],
            ].map(([keys, desc]) => (
              <div key={keys} className="kb-row">
                <kbd>{keys}</kbd>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. SYSTEM POWER MENU */}
      {activeOverlay === 'power' && (
        <div className="power-modal" onClick={(e) => e.stopPropagation()}>
          <div className="power-title">Omarchy System Menu</div>
          <div className="power-grid">
            <button
              onClick={() => {
                setActiveOverlay('none');
                setLocked(true);
              }}
            >
              <Lock size={18} />
              <span>Hyprlock</span>
            </button>
            <button
              onClick={() => {
                setActiveOverlay('none');
                takeScreenshot();
              }}
            >
              <Camera size={18} />
              <span>Screenshot</span>
            </button>
            <button onClick={reboot}>
              <RefreshCw size={18} />
              <span>Reboot OS</span>
            </button>
            <button onClick={() => setActiveOverlay('none')}>
              <X size={18} />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
