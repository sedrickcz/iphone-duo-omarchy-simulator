import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PLAYLIST, synthEngine } from './audio';
import { APP_CATALOG, OMARCHY_THEMES, THEME_ORDER } from './themes';
import {
  AppId,
  HyprConfig,
  MakoNotification,
  MusicState,
  OmarchyTheme,
  Posture,
  SystemControlsState,
  ThemeId,
  TitaniumFinish,
  VfsNode,
  WindowInstance,
} from './types';
import {
  createInitialVfs,
  mkdirVfs,
  normalizePath,
  parseHyprlandConf,
  removeVfs,
  writeFileVfs,
} from './vfs';

export type OverlayKind =
  | 'none'
  | 'walker'
  | 'omarchy-menu'
  | 'keybinds'
  | 'power'
  | 'quickshell';

export interface OsdToast {
  label: string;
  value?: number;
  icon: 'volume' | 'brightness' | 'theme' | 'hinge' | 'screenshot';
}

interface OsContextValue {
  booted: boolean;
  skipBoot: () => void;
  reboot: () => void;
  locked: boolean;
  setLocked: (v: boolean) => void;
  posture: Posture;
  setPosture: (p: Posture) => void;
  hingeAngle: number;
  setHingeAngleManual: (angle: number) => void;
  isFolding: boolean;
  finish: TitaniumFinish;
  setFinish: (f: TitaniumFinish) => void;
  themeId: ThemeId;
  theme: OmarchyTheme;
  setThemeId: (id: ThemeId, silent?: boolean) => void;
  cycleTheme: () => void;
  wallpaperIndex: number;
  setWallpaperIndex: (idx: number) => void;
  cycleWallpaper: () => void;
  activeWorkspace: number;
  setActiveWorkspace: (ws: number) => void;
  windows: WindowInstance[];
  focusedWindowId: string | null;
  focusWindow: (id: string) => void;
  openApp: (appId: AppId, payload?: Record<string, string>, workspace?: number) => string;
  closeWindow: (id?: string) => void;
  toggleFloat: (id?: string) => void;
  toggleFullscreen: (id?: string) => void;
  swapWindowDirection: (dir: 'left' | 'right') => void;
  focusDirection: (dir: 'left' | 'right') => void;
  moveWindowToWorkspace: (ws: number, id?: string) => void;
  updateWindowFloatRect: (id: string, rect: Partial<WindowInstance['floatRect']>) => void;
  updateWindowTitle: (id: string, title: string) => void;
  hyprConfig: HyprConfig;
  setHyprConfig: React.Dispatch<React.SetStateAction<HyprConfig>>;
  vfs: VfsNode;
  saveFile: (path: string, content: string) => void;
  makeDir: (path: string) => void;
  deletePath: (path: string) => void;
  notifications: MakoNotification[];
  notify: (app: string, title: string, body: string, urgency?: MakoNotification['urgency']) => void;
  dismissNotification: (id: string) => void;
  system: SystemControlsState;
  updateSystem: (patch: Partial<SystemControlsState>) => void;
  adjustVolume: (delta: number) => void;
  music: MusicState;
  togglePlayMusic: () => void;
  selectTrack: (idx: number, autoPlay?: boolean) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  activeOverlay: OverlayKind;
  setActiveOverlay: (o: OverlayKind) => void;
  osd: OsdToast | null;
  screenshotFlash: boolean;
  takeScreenshot: () => void;
  activeAgent: string;
  setActiveAgent: (name: string) => void;
  virtualKeyEvent: { seq: number; key: string } | null;
  sendVirtualKey: (key: string) => void;
}

const OsContext = createContext<OsContextValue | null>(null);

let idCounter = 100;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

function createInitialWindows(): WindowInstance[] {
  const t = Date.now();
  return [
    {
      id: 'win-term-1',
      appId: 'terminal',
      title: 'ghostty — ~',
      workspace: 1,
      floating: false,
      fullscreen: false,
      floatRect: { x: 48, y: 48, w: 460, h: 320 },
      createdAt: t,
    },
    {
      id: 'win-nvim-1',
      appId: 'neovim',
      title: 'nvim — ~/.config/hypr/hyprland.conf',
      workspace: 1,
      floating: false,
      fullscreen: false,
      floatRect: { x: 110, y: 64, w: 500, h: 360 },
      payload: { file: '/home/omarchy/.config/hypr/hyprland.conf' },
      createdAt: t + 1,
    },
    {
      id: 'win-agent-2',
      appId: 'agent',
      title: 'omarchy-agent — claude',
      workspace: 2,
      floating: false,
      fullscreen: false,
      floatRect: { x: 60, y: 50, w: 480, h: 340 },
      createdAt: t + 2,
    },
    {
      id: 'win-btop-2',
      appId: 'btop',
      title: 'btop++ — Apple A20 Pro',
      workspace: 2,
      floating: false,
      fullscreen: false,
      floatRect: { x: 120, y: 70, w: 480, h: 340 },
      createdAt: t + 3,
    },
    {
      id: 'win-obs-3',
      appId: 'obsidian',
      title: 'obsidian — omarchy-manifesto.md',
      workspace: 3,
      floating: false,
      fullscreen: false,
      floatRect: { x: 60, y: 60, w: 480, h: 350 },
      payload: { file: '/home/omarchy/notes/omarchy-manifesto.md' },
      createdAt: t + 4,
    },
    {
      id: 'win-amp-3',
      appId: 'winamp',
      title: 'omarchy-amp — 48kHz',
      workspace: 3,
      floating: false,
      fullscreen: false,
      floatRect: { x: 140, y: 90, w: 420, h: 300 },
      createdAt: t + 5,
    },
    {
      id: 'win-browser-4',
      appId: 'browser',
      title: 'chromium — omarchy.org',
      workspace: 4,
      floating: false,
      fullscreen: false,
      floatRect: { x: 70, y: 50, w: 560, h: 380 },
      payload: { url: 'https://omarchy.org' },
      createdAt: t + 6,
    },
  ];
}

export const OsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [booted, setBooted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [posture, setPostureState] = useState<Posture>('unfolded');
  const [hingeAngle, setHingeAngle] = useState<number>(180);
  const [isFolding, setIsFolding] = useState<boolean>(false);
  const hingeRafRef = useRef<number | null>(null);
  const hingeAngleRef = useRef<number>(180);
  const [finish, setFinish] = useState<TitaniumFinish>('night-sky');
  const [themeId, setThemeIdState] = useState<ThemeId>('liftoff');
  const [wallpaperIndex, setWallpaperIndex] = useState(0);
  const [activeWorkspace, setActiveWorkspaceState] = useState(1);
  const [windows, setWindows] = useState<WindowInstance[]>(createInitialWindows);
  const [focusedWindowId, setFocusedWindowId] = useState<string | null>('win-term-1');
  const [hyprConfig, setHyprConfig] = useState<HyprConfig>({
    gapsIn: 6,
    gapsOut: 8,
    rounding: 10,
    borderSize: 2,
    hingeSnap: true,
    blur: true,
    opacity: 0.96,
  });
  const [vfs, setVfs] = useState<VfsNode>(createInitialVfs);
  const [notifications, setNotifications] = useState<MakoNotification[]>([]);
  const [activeOverlay, setActiveOverlay] = useState<OverlayKind>('none');
  const [osd, setOsd] = useState<OsdToast | null>(null);
  const [screenshotFlash, setScreenshotFlash] = useState(false);
  const [activeAgent, setActiveAgent] = useState('claude');
  const [virtualKeyEvent, setVirtualKeyEvent] = useState<{ seq: number; key: string } | null>(null);

  const [system, setSystem] = useState<SystemControlsState>({
    wifi: true,
    cellular5g: true,
    bluetooth: true,
    dnd: false,
    brightness: 92,
    volume: 64,
    battery: 94,
    charging: false,
    waybarVisible: true,
    nanoTexture: true,
  });

  const [music, setMusic] = useState<MusicState>({
    playing: false,
    trackIndex: 0,
    volume: 64,
    progress: 14,
    spectrum: Array(16).fill(0.12),
  });

  const osdTimerRef = useRef<number | null>(null);
  const vKeySeq = useRef(0);

  // Quick authentic boot sequence
  useEffect(() => {
    if (booted) return;
    const t = window.setTimeout(() => {
      setBooted(true);
    }, 1750);
    return () => window.clearTimeout(t);
  }, [booted]);

  const showOsd = useCallback((toast: OsdToast) => {
    setOsd(toast);
    if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);
    osdTimerRef.current = window.setTimeout(() => setOsd(null), 1600);
  }, []);

  const notify = useCallback(
    (
      app: string,
      title: string,
      body: string,
      urgency: MakoNotification['urgency'] = 'normal'
    ) => {
      const id = nextId('mako');
      setNotifications((prev) => [{ id, app, title, body, urgency, timestamp: Date.now() }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 4200);
    },
    []
  );

  // Welcome Mako toast after boot
  useEffect(() => {
    if (!booted) return;
    const t = window.setTimeout(() => {
      notify(
        'Omarchy Mobile',
        'Hyprland ready on iPhone Duo',
        'Press Alt+Space for Walker, Alt+Shift+M for Omarchy Menu, or fold into Flex Deck.'
      );
    }, 450);
    return () => window.clearTimeout(t);
  }, [booted, notify]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const cancelHingeAnim = useCallback(() => {
    if (hingeRafRef.current !== null) {
      window.cancelAnimationFrame(hingeRafRef.current);
      hingeRafRef.current = null;
    }
  }, []);

  const setHingeAngleManual = useCallback(
    (rawAngle: number) => {
      cancelHingeAnim();
      const clamped = Math.max(0, Math.min(180, Math.round(rawAngle)));
      hingeAngleRef.current = clamped;
      setHingeAngle(clamped);
      setIsFolding(clamped > 0 && clamped < 180);
      if (clamped === 0) {
        setPostureState('folded');
      } else if (clamped === 180) {
        setPostureState((prev) => (prev === 'flex' ? 'flex' : 'unfolded'));
      }
    },
    [cancelHingeAnim]
  );

  const animateHingeTo = useCallback(
    (targetAngle: number, targetPosture: Posture, durationMs: number) => {
      cancelHingeAnim();
      const startAngle = hingeAngleRef.current;
      const startTime = performance.now();
      setIsFolding(true);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Smooth variable-torque hinge motion (deliberate lift, fluid mid-swing, cushioned detent)
        const eased =
          t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const current = startAngle + (targetAngle - startAngle) * eased;
        hingeAngleRef.current = current;
        setHingeAngle(Math.round(current));

        if (t < 1) {
          hingeRafRef.current = window.requestAnimationFrame(step);
        } else {
          hingeAngleRef.current = targetAngle;
          setHingeAngle(targetAngle);
          setPostureState(targetPosture);
          setIsFolding(false);
          hingeRafRef.current = null;
        }
      };

      hingeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelHingeAnim]
  );

  const setPosture = useCallback(
    (p: Posture) => {
      const labelMap: Record<Posture, string> = {
        unfolded: 'Unfolded 7.6" OLED — 180°',
        folded: 'Folded 5.4" Cover — 0°',
        flex: 'Flex Cyberdeck — 92°',
      };

      if (p === 'folded') {
        synthEngine.playHingeSound('fold');
        showOsd({ label: labelMap[p], icon: 'hinge' });
        animateHingeTo(0, 'folded', 1150);
      } else if (p === 'unfolded') {
        synthEngine.playHingeSound('unfold');
        showOsd({ label: labelMap[p], icon: 'hinge' });
        if (posture === 'flex') {
          setPostureState('unfolded');
          hingeAngleRef.current = 180;
          setHingeAngle(180);
          setIsFolding(false);
        } else {
          animateHingeTo(180, 'unfolded', 1200);
        }
      } else {
        synthEngine.playHingeSound('flex');
        showOsd({ label: labelMap[p], icon: 'hinge' });
        if (posture === 'folded' || hingeAngleRef.current < 100) {
          animateHingeTo(180, 'flex', 1100);
        } else {
          setPostureState('flex');
          hingeAngleRef.current = 180;
          setHingeAngle(180);
          setIsFolding(false);
        }
      }
    },
    [posture, showOsd, animateHingeTo]
  );

  useEffect(() => () => cancelHingeAnim(), [cancelHingeAnim]);

  const setThemeId = useCallback(
    (id: ThemeId, silent = false) => {
      setThemeIdState(id);
      setWallpaperIndex(0);
      if (!silent) {
        const t = OMARCHY_THEMES[id];
        showOsd({ label: `Theme: ${t.name}`, icon: 'theme' });
        notify('omarchy-theme-set', t.name, 'Synced Waybar, Hyprland, Ghostty, Neovim, btop & Mako');
      }
    },
    [notify, showOsd]
  );

  const cycleTheme = useCallback(() => {
    const idx = THEME_ORDER.indexOf(themeId);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    setThemeId(next);
  }, [themeId, setThemeId]);

  const cycleWallpaper = useCallback(() => {
    const count = OMARCHY_THEMES[themeId].wallpapers.length;
    setWallpaperIndex((prev) => {
      const next = (prev + 1) % count;
      const wp = OMARCHY_THEMES[themeId].wallpapers[next];
      showOsd({ label: `Wallpaper: ${wp.name}`, icon: 'theme' });
      return next;
    });
  }, [themeId, showOsd]);

  const setActiveWorkspace = useCallback(
    (ws: number) => {
      const clamped = Math.max(1, Math.min(5, ws));
      setActiveWorkspaceState(clamped);
      const wsWins = windows.filter((w) => w.workspace === clamped);
      setFocusedWindowId(wsWins.length > 0 ? wsWins[0].id : null);
    },
    [windows]
  );

  const openApp = useCallback(
    (appId: AppId, payload?: Record<string, string>, workspace?: number) => {
      const cat = APP_CATALOG.find((c) => c.id === appId);
      const targetWs = workspace ?? activeWorkspace;
      const id = nextId(appId);
      const offset = (windows.length % 5) * 24;
      const newWin: WindowInstance = {
        id,
        appId,
        title: cat ? cat.defaultTitle : appId,
        workspace: targetWs,
        floating: false,
        fullscreen: false,
        floatRect: { x: 46 + offset, y: 38 + offset, w: 460, h: 320 },
        payload,
        createdAt: Date.now(),
      };
      setWindows((prev) => [...prev, newWin]);
      setActiveWorkspaceState(targetWs);
      setFocusedWindowId(id);
      setActiveOverlay('none');
      return id;
    },
    [activeWorkspace, windows.length]
  );

  const closeWindow = useCallback(
    (id?: string) => {
      const targetId = id ?? focusedWindowId;
      if (!targetId) return;
      setWindows((prev) => {
        const remaining = prev.filter((w) => w.id !== targetId);
        if (targetId === focusedWindowId) {
          const sameWs = remaining.filter((w) => w.workspace === activeWorkspace);
          setFocusedWindowId(sameWs.length > 0 ? sameWs[sameWs.length - 1].id : null);
        }
        return remaining;
      });
    },
    [focusedWindowId, activeWorkspace]
  );

  const toggleFloat = useCallback(
    (id?: string) => {
      const targetId = id ?? focusedWindowId;
      if (!targetId) return;
      setWindows((prev) =>
        prev.map((w) =>
          w.id === targetId ? { ...w, floating: !w.floating, fullscreen: false } : w
        )
      );
    },
    [focusedWindowId]
  );

  const toggleFullscreen = useCallback(
    (id?: string) => {
      const targetId = id ?? focusedWindowId;
      if (!targetId) return;
      setWindows((prev) =>
        prev.map((w) => (w.id === targetId ? { ...w, fullscreen: !w.fullscreen } : w))
      );
    },
    [focusedWindowId]
  );

  const focusDirection = useCallback(
    (dir: 'left' | 'right') => {
      const wsWins = windows.filter((w) => w.workspace === activeWorkspace);
      if (wsWins.length <= 1) return;
      const idx = wsWins.findIndex((w) => w.id === focusedWindowId);
      const nextIdx =
        dir === 'right'
          ? (idx + 1) % wsWins.length
          : (idx - 1 + wsWins.length) % wsWins.length;
      setFocusedWindowId(wsWins[nextIdx].id);
    },
    [windows, activeWorkspace, focusedWindowId]
  );

  const swapWindowDirection = useCallback(
    (dir: 'left' | 'right') => {
      if (!focusedWindowId) return;
      setWindows((prev) => {
        const wsIndices = prev
          .map((w, i) => (w.workspace === activeWorkspace && !w.floating ? i : -1))
          .filter((i) => i !== -1);
        const pos = wsIndices.findIndex((i) => prev[i].id === focusedWindowId);
        if (pos === -1 || wsIndices.length <= 1) return prev;
        const swapPos =
          dir === 'right'
            ? (pos + 1) % wsIndices.length
            : (pos - 1 + wsIndices.length) % wsIndices.length;
        const copy = [...prev];
        const a = wsIndices[pos];
        const b = wsIndices[swapPos];
        [copy[a], copy[b]] = [copy[b], copy[a]];
        return copy;
      });
    },
    [activeWorkspace, focusedWindowId]
  );

  const moveWindowToWorkspace = useCallback(
    (ws: number, id?: string) => {
      const targetId = id ?? focusedWindowId;
      if (!targetId) return;
      const clamped = Math.max(1, Math.min(5, ws));
      setWindows((prev) =>
        prev.map((w) => (w.id === targetId ? { ...w, workspace: clamped } : w))
      );
      setActiveWorkspaceState(clamped);
      setFocusedWindowId(targetId);
    },
    [focusedWindowId]
  );

  const updateWindowFloatRect = useCallback(
    (id: string, rect: Partial<WindowInstance['floatRect']>) => {
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, floatRect: { ...w.floatRect, ...rect } } : w))
      );
    },
    []
  );

  const updateWindowTitle = useCallback((id: string, title: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, title } : w)));
  }, []);

  const saveFile = useCallback(
    (path: string, content: string) => {
      const norm = normalizePath(path);
      setVfs((prev) => writeFileVfs(prev, norm, content));
      if (norm === '/home/omarchy/.config/hypr/hyprland.conf') {
        setHyprConfig((prev) => parseHyprlandConf(content, prev));
        notify(
          'hyprland',
          'Config Live-Reloaded',
          'Applied gaps, rounding, and hinge_snap from hyprland.conf'
        );
      }
    },
    [notify]
  );

  const makeDir = useCallback((path: string) => {
    setVfs((prev) => mkdirVfs(prev, normalizePath(path)));
  }, []);

  const deletePath = useCallback((path: string) => {
    setVfs((prev) => removeVfs(prev, normalizePath(path)));
  }, []);

  const updateSystem = useCallback((patch: Partial<SystemControlsState>) => {
    setSystem((prev) => {
      const next = { ...prev, ...patch };
      if (patch.volume !== undefined) {
        synthEngine.setVolume(next.volume / 100);
      }
      return next;
    });
  }, []);

  const adjustVolume = useCallback(
    (delta: number) => {
      setSystem((prev) => {
        const nextVol = Math.max(0, Math.min(100, prev.volume + delta));
        synthEngine.setVolume(nextVol / 100);
        showOsd({ label: `Audio ${nextVol}%`, value: nextVol, icon: 'volume' });
        return { ...prev, volume: nextVol };
      });
    },
    [showOsd]
  );

  // Music Controls
  const startTrackInternal = useCallback((idx: number) => {
    const safeIdx = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    const track = PLAYLIST[safeIdx];
    synthEngine.setVolume(system.volume / 100);
    synthEngine.start(track, (delta, spectrum) => {
      setMusic((prev) => {
        const nextProg = prev.progress + delta;
        if (nextProg >= track.durationSec) {
          return { ...prev, progress: 0, spectrum };
        }
        return { ...prev, progress: nextProg, spectrum };
      });
    });
    setMusic((prev) => ({
      ...prev,
      playing: true,
      trackIndex: safeIdx,
      progress: prev.trackIndex === safeIdx ? prev.progress : 0,
    }));
  }, [system.volume]);

  const togglePlayMusic = useCallback(() => {
    if (music.playing) {
      synthEngine.pause();
      setMusic((prev) => ({ ...prev, playing: false, spectrum: Array(16).fill(0.1) }));
    } else {
      startTrackInternal(music.trackIndex);
    }
  }, [music.playing, music.trackIndex, startTrackInternal]);

  const selectTrack = useCallback(
    (idx: number, autoPlay = true) => {
      const safeIdx = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
      if (autoPlay) {
        startTrackInternal(safeIdx);
      } else {
        setMusic((prev) => ({ ...prev, trackIndex: safeIdx, progress: 0 }));
      }
    },
    [startTrackInternal]
  );

  const nextTrack = useCallback(() => {
    selectTrack(music.trackIndex + 1, music.playing);
  }, [music.trackIndex, music.playing, selectTrack]);

  const prevTrack = useCallback(() => {
    selectTrack(music.trackIndex - 1, music.playing);
  }, [music.trackIndex, music.playing, selectTrack]);

  const takeScreenshot = useCallback(() => {
    setScreenshotFlash(true);
    window.setTimeout(() => setScreenshotFlash(false), 260);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filePath = `/home/omarchy/Pictures/Screenshots/omarchy-duo-${stamp}.png`;
    saveFile(filePath, `[PNG Binary Snapshot — iPhone Duo ${posture} — Theme: ${themeId}]`);
    showOsd({ label: 'Screenshot Saved', icon: 'screenshot' });
    notify('hyprshot', 'Screenshot Captured', `Saved to ~/Pictures/Screenshots/omarchy-duo-${stamp}.png`);
  }, [notify, posture, saveFile, showOsd, themeId]);

  const sendVirtualKey = useCallback((key: string) => {
    vKeySeq.current += 1;
    setVirtualKeyEvent({ seq: vKeySeq.current, key });
  }, []);

  const reboot = useCallback(() => {
    synthEngine.pause();
    setMusic((prev) => ({ ...prev, playing: false }));
    setActiveOverlay('none');
    setLocked(false);
    setBooted(false);
  }, []);

  // Global Omarchy Keyboard Shortcuts (Alt acts as Super in browser)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!booted) return;
      if (locked) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setLocked(false);
        }
        return;
      }

      if (e.key === 'Escape' && activeOverlay !== 'none') {
        e.preventDefault();
        setActiveOverlay('none');
        return;
      }

      if (!e.altKey) return;

      const k = e.key.toLowerCase();

      if (e.code === 'Space' && !e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'walker' ? 'none' : 'walker'));
        return;
      }
      if (e.code === 'Space' && e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
        updateSystem({ waybarVisible: !system.waybarVisible });
        return;
      }
      if ((e.code === 'Space' || k === 'w') && e.ctrlKey) {
        e.preventDefault();
        cycleWallpaper();
        return;
      }
      if (k === 'm' && e.shiftKey) {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'omarchy-menu' ? 'none' : 'omarchy-menu'));
        return;
      }
      if (k === 'k') {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'keybinds' ? 'none' : 'keybinds'));
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveOverlay((prev) => (prev === 'power' ? 'none' : 'power'));
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        openApp('terminal');
        return;
      }
      if (k === 'n') {
        e.preventDefault();
        openApp('neovim');
        return;
      }
      if (k === 'a') {
        e.preventDefault();
        openApp('agent');
        return;
      }
      if (k === 't' && e.shiftKey) {
        e.preventDefault();
        openApp('btop');
        return;
      }
      if (k === 'm' && !e.shiftKey) {
        e.preventDefault();
        openApp('winamp');
        return;
      }
      if (k === 'o') {
        e.preventDefault();
        openApp('obsidian');
        return;
      }
      if (k === 'b') {
        e.preventDefault();
        openApp('browser');
        return;
      }
      if (k === 'e') {
        e.preventDefault();
        openApp('yazi');
        return;
      }
      if (k === 'w' || k === 'q') {
        e.preventDefault();
        closeWindow();
        return;
      }
      if (k === 't' && !e.shiftKey) {
        e.preventDefault();
        toggleFloat();
        return;
      }
      if (k === 'f') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      if (k === 'l') {
        e.preventDefault();
        setLocked(true);
        return;
      }
      if (k === 'p') {
        e.preventDefault();
        takeScreenshot();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) swapWindowDirection('left');
        else focusDirection('left');
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) swapWindowDirection('right');
        else focusDirection('right');
        return;
      }
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        const ws = parseInt(e.key, 10);
        if (e.shiftKey) moveWindowToWorkspace(ws);
        else setActiveWorkspace(ws);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    booted,
    locked,
    activeOverlay,
    system.waybarVisible,
    updateSystem,
    cycleWallpaper,
    openApp,
    closeWindow,
    toggleFloat,
    toggleFullscreen,
    takeScreenshot,
    swapWindowDirection,
    focusDirection,
    moveWindowToWorkspace,
    setActiveWorkspace,
  ]);

  const theme = useMemo(() => OMARCHY_THEMES[themeId], [themeId]);

  const value: OsContextValue = {
    booted,
    skipBoot: () => setBooted(true),
    reboot,
    locked,
    setLocked,
    posture,
    setPosture,
    hingeAngle,
    setHingeAngleManual,
    isFolding,
    finish,
    setFinish,
    themeId,
    theme,
    setThemeId,
    cycleTheme,
    wallpaperIndex,
    setWallpaperIndex,
    cycleWallpaper,
    activeWorkspace,
    setActiveWorkspace,
    windows,
    focusedWindowId,
    focusWindow: setFocusedWindowId,
    openApp,
    closeWindow,
    toggleFloat,
    toggleFullscreen,
    swapWindowDirection,
    focusDirection,
    moveWindowToWorkspace,
    updateWindowFloatRect,
    updateWindowTitle,
    hyprConfig,
    setHyprConfig,
    vfs,
    saveFile,
    makeDir,
    deletePath,
    notifications,
    notify,
    dismissNotification,
    system,
    updateSystem,
    adjustVolume,
    music,
    togglePlayMusic,
    selectTrack,
    nextTrack,
    prevTrack,
    activeOverlay,
    setActiveOverlay,
    osd,
    screenshotFlash,
    takeScreenshot,
    activeAgent,
    setActiveAgent,
    virtualKeyEvent,
    sendVirtualKey,
  };

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>;
};

export function useOs(): OsContextValue {
  const ctx = useContext(OsContext);
  if (!ctx) throw new Error('useOs must be used inside OsProvider');
  return ctx;
}
