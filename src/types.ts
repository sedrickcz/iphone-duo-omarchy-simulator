export type Posture = 'unfolded' | 'folded' | 'flex';
export type TitaniumFinish = 'night-sky' | 'star-white';

export type AppId =
  | 'terminal'
  | 'neovim'
  | 'btop'
  | 'agent'
  | 'winamp'
  | 'obsidian'
  | 'browser'
  | 'yazi';

export type ThemeId =
  | 'liftoff'
  | 'tokyo-night'
  | 'matte-black'
  | 'catppuccin'
  | 'catppuccin-latte'
  | 'gruvbox'
  | 'nord'
  | 'everforest'
  | 'kanagawa';

export interface OmarchyTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  isLight: boolean;
  colors: {
    bg: string;
    bgAlt: string;
    surface: string;
    surfaceHover: string;
    border: string;
    borderActive: string;
    borderActiveEnd: string;
    fg: string;
    fgMuted: string;
    fgDim: string;
    accent: string;
    accent2: string;
    green: string;
    yellow: string;
    orange: string;
    red: string;
    cyan: string;
    magenta: string;
    waybarBg: string;
  };
  wallpapers: Array<{
    name: string;
    css: string;
    pattern: 'topo' | 'grid' | 'waves' | 'aurora' | 'zen' | 'wordmark';
    imageUrl?: string;
  }>;
}

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  workspace: number;
  floating: boolean;
  fullscreen: boolean;
  floatRect: { x: number; y: number; w: number; h: number };
  payload?: Record<string, string>;
  createdAt: number;
}

export interface HyprConfig {
  gapsIn: number;
  gapsOut: number;
  rounding: number;
  borderSize: number;
  hingeSnap: boolean;
  blur: boolean;
  opacity: number;
}

export interface MakoNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  urgency: 'low' | 'normal' | 'critical';
  timestamp: number;
}

export interface VfsNode {
  type: 'file' | 'dir';
  content?: string;
  children?: Record<string, VfsNode>;
  modifiedAt: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  durationSec: number;
  scale: number[];
  bassLine: number[];
  mood: string;
}

export interface MusicState {
  playing: boolean;
  trackIndex: number;
  volume: number;
  progress: number;
  spectrum: number[];
}

export interface SystemControlsState {
  wifi: boolean;
  cellular5g: boolean;
  bluetooth: boolean;
  dnd: boolean;
  brightness: number;
  volume: number;
  battery: number;
  charging: boolean;
  waybarVisible: boolean;
  nanoTexture: boolean;
}

export interface AppCatalogItem {
  id: AppId;
  name: string;
  subtitle: string;
  shortcut: string;
  category: 'Core' | 'Dev' | 'AI' | 'Media' | 'Productivity';
  defaultTitle: string;
  exec: string;
  memMb: number;
  cpuBase: number;
}
