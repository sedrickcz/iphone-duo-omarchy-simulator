import { HyprConfig, VfsNode } from './types';

const now = Date.now();

export function createInitialVfs(): VfsNode {
  return {
    type: 'dir',
    modifiedAt: now,
    children: {
      home: {
        type: 'dir',
        modifiedAt: now,
        children: {
          omarchy: {
            type: 'dir',
            modifiedAt: now,
            children: {
              '.config': {
                type: 'dir',
                modifiedAt: now,
                children: {
                  hypr: {
                    type: 'dir',
                    modifiedAt: now,
                    children: {
                      'hyprland.conf': {
                        type: 'file',
                        modifiedAt: now,
                        content: `# Omarchy Mobile — Hyprland Configuration (iPhone Duo)
# Edit & save with :w in Neovim to live-reload compositor!

monitor = OLED-INNER, 2670x1878@120, 0x0, 2
monitor = OLED-COVER, 1398x2034@120, 0x0, 2

general {
    gaps_in = 6
    gaps_out = 8
    border_size = 2
    layout = dwindle
    hinge_snap = true
}

decoration {
    rounding = 10
    blur = true
    active_opacity = 0.96
}

input {
    touch_gestures = true
    flex_keyboard = auto
    apple_pencil = pressure_curve_linear
}

bind = SUPER, Return, exec, ghostty
bind = SUPER, Space, exec, walker
bind = SUPER ALT, Space, exec, omarchy-menu
bind = SUPER, N, exec, nvim
bind = SUPER SHIFT, T, exec, btop
bind = SUPER, W, killactive
`,
                      },
                    },
                  },
                  waybar: {
                    type: 'dir',
                    modifiedAt: now,
                    children: {
                      'config.jsonc': {
                        type: 'file',
                        modifiedAt: now,
                        content: `{
  "layer": "top",
  "position": "top",
  "height": 30,
  "modules-left": ["custom/omarchy", "hyprland/workspaces"],
  "modules-center": ["clock", "custom/dynamic-island"],
  "modules-right": ["custom/agent", "cpu", "network", "pulseaudio", "battery"]
}
`,
                      },
                    },
                  },
                },
              },
              projects: {
                type: 'dir',
                modifiedAt: now,
                children: {
                  'duo-kernel': {
                    type: 'dir',
                    modifiedAt: now,
                    children: {
                      'hinge.rs': {
                        type: 'file',
                        modifiedAt: now,
                        content: `//! Apple A20 Pro Liquid-Metal Hinge Telemetry Driver
//! Adapts Hyprland BSP split geometry to fold angle in real time.

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum DuoPosture {
    FoldedCover,    // 0°  — 5.4" OLED (1398x2034 @ 460ppi)
    FlexCyberdeck,  // 95° — Split Workspace + Tactile Deck
    UnfoldedTablet, // 180° — 7.6" OLED (2670x1878 @ 430ppi)
}

pub fn resolve_posture(angle_deg: f32) -> DuoPosture {
    match angle_deg {
        a if a < 22.0 => DuoPosture::FoldedCover,
        a if a < 145.0 => DuoPosture::FlexCyberdeck,
        _ => DuoPosture::UnfoldedTablet,
    }
}

pub fn hinge_gap_px(posture: DuoPosture, base_gap: u16) -> u16 {
    match posture {
        DuoPosture::UnfoldedTablet => base_gap + 6,
        _ => base_gap,
    }
}
`,
                      },
                      'Cargo.toml': {
                        type: 'file',
                        modifiedAt: now,
                        content: `[package]
name = "duo-hinge-daemon"
version = "0.4.2"
edition = "2024"

[dependencies]
hyprland-ipc = "0.9"
tokio = { version = "1.44", features = ["full"] }
`,
                      },
                    },
                  },
                  webapp: {
                    type: 'dir',
                    modifiedAt: now,
                    children: {
                      'index.html': {
                        type: 'file',
                        modifiedAt: now,
                        content: `<h1>Omarchy Localhost Dev Server</h1>
<p>Edit <code>~/projects/webapp/index.html</code> in Neovim and press <strong>:w</strong> — Chromium on <code>localhost:3000</code> updates live!</p>
<ul>
  <li>Device: iPhone Duo (Grade 5 Titanium, A20 Pro)</li>
  <li>OS: Omarchy Mobile 2.4 (Arch ARM64 + Hyprland)</li>
  <li>Display: 7.6" Nano-Texture Super Retina XDR @ 120Hz</li>
</ul>`,
                      },
                    },
                  },
                },
              },
              notes: {
                type: 'dir',
                modifiedAt: now,
                children: {
                  'omarchy-manifesto.md': {
                    type: 'file',
                    modifiedAt: now,
                    content: `# Omarchy Mobile on iPhone Duo

> "An opinionated Arch + Hyprland omakase — folded into your pocket."

## Why Foldable + Tiling WM?
Traditional phones waste screen real estate on single-app stacks. The **iPhone Duo** unfolds to a **7.6" 1.42:1 OLED canvas** (2670 × 1878) — the exact golden ratio for side-by-side **Hyprland BSP tiling**.

- Left pane of the hinge: **Neovim** or **Obsidian**
- Right pane of the hinge: **Ghostty Terminal**, **btop++**, or **AI Agent**
- Half-fold to **90° Flex Deck**: top screen keeps your tiled workspace while the lower half morphs into a tactile **Hyprland Cyberdeck Keyboard** with dedicated \`SUPER\` modifiers.

## Linked Notes
- See [[duo-hardware-specs]]
- See [[keybindings]]
`,
                  },
                  'duo-hardware-specs.md': {
                    type: 'file',
                    modifiedAt: now,
                    content: `# iPhone Duo Hardware Profile

- **Inner Display**: 7.6" Super Retina XDR OLED, 2670 × 1878 @ 430 ppi, ProMotion 120Hz, Nano-Texture glass
- **Outer Display**: 5.4" Cover OLED, 1398 × 2034 @ 460 ppi
- **Chassis**: Grade 5 Titanium (*Night Sky* / *Star White*), 5.2 mm unfolded, liquid-metal variable-torque hinge
- **Silicon**: Apple A20 Pro (10-core ARM64, 16GB LPDDR6 unified memory)
- **Biometrics**: Side-button Touch ID wired directly into \`hyprlock\`
- **Backlink**: [[omarchy-manifesto]]
`,
                  },
                  'keybindings.md': {
                    type: 'file',
                    modifiedAt: now,
                    content: `# Omarchy Mobile Quick Reference

In the browser simulator, **Alt** acts as the **SUPER** key (or tap the on-screen \`SUPER\` pill / Flex Deck):

- \`Alt + Space\` — Walker Fuzzy Launcher
- \`Alt + Shift + M\` — Omarchy Control Menu
- \`Alt + Enter\` — Ghostty Terminal
- \`Alt + N\` — Neovim (LazyVim)
- \`Alt + A\` — Omarchy Agentic AI Hub
- \`Alt + Shift + T\` — btop++ Activity Monitor
- \`Alt + M\` — Omarchy Amp (Winamp)
- \`Alt + O\` — Obsidian Vault
- \`Alt + B\` — Chromium Browser
- \`Alt + E\` — Yazi File Manager
- \`Alt + W\` — Close Focused Window
- \`Alt + T\` — Toggle Float / Tile
- \`Alt + F\` — Toggle Fullscreen
- \`Alt + 1..5\` — Switch Workspace
- \`Alt + K\` — Full Keybindings Cheat Sheet
`,
                  },
                },
              },
              Pictures: {
                type: 'dir',
                modifiedAt: now,
                children: {
                  Screenshots: {
                    type: 'dir',
                    modifiedAt: now,
                    children: {},
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}

export function normalizePath(path: string, cwd = '/home/omarchy'): string {
  let raw = path.trim();
  if (!raw || raw === '~') return '/home/omarchy';
  if (raw.startsWith('~/')) raw = '/home/omarchy/' + raw.slice(2);
  if (!raw.startsWith('/')) raw = cwd.replace(/\/$/, '') + '/' + raw;

  const parts = raw.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return '/' + stack.join('/');
}

export function displayPath(absPath: string): string {
  if (absPath === '/home/omarchy') return '~';
  if (absPath.startsWith('/home/omarchy/')) {
    return '~/' + absPath.slice('/home/omarchy/'.length);
  }
  return absPath;
}

export function getNode(root: VfsNode, absPath: string): VfsNode | null {
  const parts = normalizePath(absPath).split('/').filter(Boolean);
  let curr: VfsNode = root;
  for (const part of parts) {
    if (curr.type !== 'dir' || !curr.children || !curr.children[part]) {
      return null;
    }
    curr = curr.children[part];
  }
  return curr;
}

function cloneNode(node: VfsNode): VfsNode {
  if (node.type === 'file') {
    return { ...node };
  }
  const children: Record<string, VfsNode> = {};
  for (const [k, v] of Object.entries(node.children || {})) {
    children[k] = cloneNode(v);
  }
  return { ...node, children };
}

export function writeFileVfs(root: VfsNode, absPath: string, content: string): VfsNode {
  const next = cloneNode(root);
  const parts = normalizePath(absPath).split('/').filter(Boolean);
  if (parts.length === 0) return next;
  let curr = next;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!curr.children) curr.children = {};
    if (!curr.children[p] || curr.children[p].type !== 'dir') {
      curr.children[p] = { type: 'dir', children: {}, modifiedAt: Date.now() };
    }
    curr = curr.children[p];
  }
  const fileName = parts[parts.length - 1];
  if (!curr.children) curr.children = {};
  curr.children[fileName] = {
    type: 'file',
    content,
    modifiedAt: Date.now(),
  };
  return next;
}

export function mkdirVfs(root: VfsNode, absPath: string): VfsNode {
  const next = cloneNode(root);
  const parts = normalizePath(absPath).split('/').filter(Boolean);
  let curr = next;
  for (const p of parts) {
    if (!curr.children) curr.children = {};
    if (!curr.children[p]) {
      curr.children[p] = { type: 'dir', children: {}, modifiedAt: Date.now() };
    }
    curr = curr.children[p];
  }
  return next;
}

export function removeVfs(root: VfsNode, absPath: string): VfsNode {
  const next = cloneNode(root);
  const parts = normalizePath(absPath).split('/').filter(Boolean);
  if (parts.length === 0) return next;
  let curr = next;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!curr.children || !curr.children[p]) return next;
    curr = curr.children[p];
  }
  const target = parts[parts.length - 1];
  if (curr.children && curr.children[target]) {
    delete curr.children[target];
  }
  return next;
}

export function listAllFiles(root: VfsNode, basePath = '/home/omarchy'): string[] {
  const node = getNode(root, basePath);
  if (!node || node.type !== 'dir') return [];
  const results: string[] = [];
  const walk = (n: VfsNode, prefix: string) => {
    if (!n.children) return;
    for (const [name, child] of Object.entries(n.children)) {
      const full = `${prefix}/${name}`;
      if (child.type === 'file') results.push(full);
      else walk(child, full);
    }
  };
  walk(node, basePath);
  return results.sort();
}

export function parseHyprlandConf(content: string, current: HyprConfig): HyprConfig {
  const next = { ...current };
  const numMatch = (key: string) => {
    const m = content.match(new RegExp(`${key}\\s*=\\s*([0-9.]+)`));
    return m ? parseFloat(m[1]) : null;
  };
  const boolMatch = (key: string) => {
    const m = content.match(new RegExp(`${key}\\s*=\\s*(true|false)`, 'i'));
    return m ? m[1].toLowerCase() === 'true' : null;
  };

  const gi = numMatch('gaps_in');
  if (gi !== null) next.gapsIn = Math.max(0, Math.min(20, Math.round(gi)));
  const go = numMatch('gaps_out');
  if (go !== null) next.gapsOut = Math.max(0, Math.min(24, Math.round(go)));
  const r = numMatch('rounding');
  if (r !== null) next.rounding = Math.max(0, Math.min(22, Math.round(r)));
  const bs = numMatch('border_size');
  if (bs !== null) next.borderSize = Math.max(1, Math.min(5, Math.round(bs)));
  const op = numMatch('active_opacity');
  if (op !== null) next.opacity = Math.max(0.7, Math.min(1, op));
  const hs = boolMatch('hinge_snap');
  if (hs !== null) next.hingeSnap = hs;
  const bl = boolMatch('blur');
  if (bl !== null) next.blur = bl;

  return next;
}
