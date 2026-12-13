import React, { useState } from 'react';
import { ArrowLeft, Globe, RefreshCw, Sparkles } from 'lucide-react';
import { useOs } from '../../OsContext';
import { OMARCHY_THEMES, THEME_ORDER } from '../../themes';
import { WindowInstance } from '../../types';
import { getNode } from '../../vfs';

const BOOKMARKS = [
  { label: 'omarchy.org', url: 'https://omarchy.org' },
  { label: 'localhost:3000', url: 'http://localhost:3000' },
  { label: 'archlinux.org', url: 'https://archlinux.org' },
  { label: 'github/omarchy', url: 'https://github.com/basecamp/omarchy' },
];

export const BrowserApp: React.FC<{ win: WindowInstance }> = ({ win }) => {
  const { vfs, setThemeId, themeId, openApp, setPosture } = useOs();
  const [url, setUrl] = useState(win.payload?.url || 'https://omarchy.org');
  const [inputUrl, setInputUrl] = useState(url);

  const navigate = (nextUrl: string) => {
    const clean = nextUrl.trim() || 'https://omarchy.org';
    setUrl(clean);
    setInputUrl(clean);
  };

  const localHtml = getNode(vfs, '/home/omarchy/projects/webapp/index.html')?.content ?? '';

  return (
    <div className="browser-app">
      <div className="browser-bar">
        <button className="browser-nav-btn" onClick={() => navigate('https://omarchy.org')}>
          <ArrowLeft size={12} />
        </button>
        <button className="browser-nav-btn" onClick={() => navigate(url)}>
          <RefreshCw size={11} />
        </button>
        <form
          className="browser-url-form"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(inputUrl);
          }}
        >
          <Globe size={11} />
          <input
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            aria-label="Address bar"
          />
        </form>
      </div>

      <div className="browser-bookmarks">
        {BOOKMARKS.map((bm) => (
          <button
            key={bm.url}
            className={url === bm.url ? 'active' : ''}
            onClick={() => navigate(bm.url)}
          >
            {bm.label}
          </button>
        ))}
      </div>

      <div className="browser-viewport">
        {url.includes('localhost:3000') ? (
          <div className="web-page localhost-page">
            <div className="localhost-banner">
              <span>LIVE VFS SERVER • ~/projects/webapp/index.html</span>
              <button
                onClick={() =>
                  openApp('neovim', { file: '/home/omarchy/projects/webapp/index.html' })
                }
              >
                Edit in Neovim
              </button>
            </div>
            <div className="localhost-rendered" dangerouslySetInnerHTML={{ __html: localHtml }} />
          </div>
        ) : url.includes('archlinux') ? (
          <div className="web-page">
            <div className="web-kicker">ARCH LINUX ARM64 • ROLLING RELEASE</div>
            <h1>Arch Linux for Apple A20 Pro</h1>
            <p>
              Omarchy Mobile pairs a lean Arch ARM64 base with a hardware-calibrated liquid-metal
              hinge daemon, Hyprland compositor, and Quickshell widgets.
            </p>
            <div className="web-pkg-table">
              <div><strong>hyprland-duo</strong><span>0.49.0-2</span><span>Foldable-aware Wayland compositor</span></div>
              <div><strong>quickshell-omarchy</strong><span>2.4.1-1</span><span>Waybar, Walker & Mako shell layer</span></div>
              <div><strong>duo-hinge-daemon</strong><span>0.4.2-1</span><span>0° / 92° / 180° posture IPC</span></div>
              <div><strong>omarchy-agents</strong><span>1.8.0-1</span><span>claude, agy, codex, opencode</span></div>
            </div>
          </div>
        ) : url.includes('github') ? (
          <div className="web-page">
            <div className="web-kicker">REPOSITORY • BASECAMP / OMARCHY</div>
            <h1>omarchy-mobile-duo</h1>
            <p>
              Opinionated Arch + Hyprland developer environment adapted for book-style foldables.
              Zero mouse clutter, unified theme engine, instant agentic CLIs.
            </p>
            <div className="web-actions">
              <button onClick={() => openApp('terminal')}>Open in Ghostty</button>
              <button onClick={() => setPosture('flex')}>Test 90° Flex Cyberdeck</button>
            </div>
          </div>
        ) : (
          <div className="web-page omarchy-home">
            <div className="web-kicker">OMAKASE ARCH + HYPRLAND • MOBILE EDITION</div>
            <h1>Omarchy on iPhone Duo</h1>
            <p>
              An uncompromising keyboard-first tiling OS running natively across 7.6 inches of
              Nano-Texture Super Retina XDR OLED. Pick a theme below and watch the entire phone
              transform in real time.
            </p>
            <div className="web-theme-pills">
              {THEME_ORDER.map((tid) => (
                <button
                  key={tid}
                  className={tid === themeId ? 'active' : ''}
                  onClick={() => setThemeId(tid)}
                >
                  <i style={{ background: OMARCHY_THEMES[tid].colors.accent }} />
                  {OMARCHY_THEMES[tid].name}
                </button>
              ))}
            </div>
            <div className="web-actions">
              <button onClick={() => navigate('http://localhost:3000')}>
                <Sparkles size={12} /> Open Live Localhost:3000
              </button>
              <button onClick={() => openApp('agent')}>Launch AI Agent Hub</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
