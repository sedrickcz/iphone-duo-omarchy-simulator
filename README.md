# iphone-duo-omarchy-simulator

An interactive web simulator of **Omarchy Mobile** (Arch Linux ARM64 + Hyprland + Quickshell) running on Apple's foldable **iPhone Duo** (7.6" inner Super Retina XDR OLED / 5.4" cover display / 90° Flex Cyberdeck).

## Live Demo (GitHub Pages)

Automatically deployed via GitHub Actions on push to `main`:
`https://sedrickcz.github.io/iphone-duo-omarchy-simulator/`

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5178`.

## Features

- **3 Physical iPhone Duo Hardware Postures**:
  - **7.6" Unfolded (2670×1878 @ 120Hz)**: Full landscape Hyprland Dwindle/BSP tiling with hinge-snap split alignment.
  - **5.4" Cover Screen (1398×2034 @ 120Hz)**: Compact passport-ratio cover display.
  - **90° Flex Cyberdeck**: Top tiled workspace + bottom interactive mechanical keyboard, `SUPER` modifier strip, and haptic trackpad.
- **Grade 5 Titanium Chassis**: Switch between *Night Sky* and *Star White*, toggle Nano-Texture OLED glass, and use physical side Touch ID (Hyprlock), Volume Up/Down, and Action Button (Walker).
- **Unified Omarchy Theme Engine**: Instant global sync across Waybar, Hyprland borders, Ghostty, Neovim, btop++, Winamp, Obsidian, Chromium, Yazi, Walker, and Mako (`Tokyo Night`, `Catppuccin Mocha`, `Catppuccin Latte`, `Gruvbox Dark`, `Nord`, `Everforest`, `Kanagawa`).
- **8 Stateful Interactive Apps** over a shared in-memory Virtual Filesystem:
  - **Ghostty Terminal** (`fastfetch`, `theme`, `hyprctl`, `duo`, `pacman -Syu`, `cmatrix`, `claude`/`agy`, VFS commands)
  - **Neovim / LazyVim** (modal editing; saving `~/.config/hypr/hyprland.conf` live-reloads Hyprland gaps & rounding)
  - **btop++** (live Apple A20 Pro 10-core metrics + SIGTERM kill on real open windows)
  - **Omarchy AI Agents** (`claude`, `agy`, `codex`, `opencode` with live OS IPC control)
  - **Omarchy Amp** (retro Winamp with live Web Audio procedural synth + FFT equalizer + Dynamic Island sync)
  - **Obsidian Vault** (live markdown + clickable `[[wikilinks]]`)
  - **Chromium** (live `localhost:3000` preview of `~/projects/webapp/index.html`)
  - **Yazi** (3-column Miller file manager)

## Keybindings (`Alt` acts as `SUPER`)

- `Alt + Space` — Walker Fuzzy Launcher
- `Alt + Shift + M` — Omarchy Control Menu
- `Alt + Enter` — Ghostty Terminal
- `Alt + N` — Neovim
- `Alt + A` — Omarchy AI Agents
- `Alt + Shift + T` — btop++
- `Alt + M` — Omarchy Amp
- `Alt + O` — Obsidian
- `Alt + B` — Chromium
- `Alt + E` — Yazi
- `Alt + W` — Close Active Window
- `Alt + T` / `Alt + F` — Toggle Float / Fullscreen
- `Alt + 1..5` — Switch Workspace (`Alt + Shift + 1..5` moves active window)
- `Alt + K` — Keybindings Cheat Sheet
