import React from 'react';
import { useOs } from '../OsContext';
import { OmarchyMark } from './OmarchyMark';

export const WallpaperLayer: React.FC = () => {
  const { theme, wallpaperIndex } = useOs();
  const wp = theme.wallpapers[wallpaperIndex % theme.wallpapers.length];
  const stroke = theme.isLight ? 'rgba(76,79,105,0.12)' : 'rgba(255,255,255,0.065)';
  const accentStroke = theme.colors.accent;

  return (
    <div
      className="omarchy-wallpaper"
      style={{ background: wp.css }}
      aria-hidden="true"
    >
      {wp.imageUrl ? (
        <>
          <img
            src={wp.imageUrl}
            alt=""
            className="wallpaper-photo"
            draggable={false}
          />
          <div className="wallpaper-photo-scrim" />
        </>
      ) : (
        <>
          {wp.pattern === 'topo' && (
            <svg className="wallpaper-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
              <g fill="none" stroke={stroke} strokeWidth="1.2">
                <path d="M-40,560 C180,470 310,620 530,520 C750,420 860,550 1060,460" />
                <path d="M-40,490 C190,390 340,540 560,430 C760,330 870,450 1060,360" />
                <path d="M-40,410 C210,310 380,460 600,340 C790,235 890,355 1060,260" />
                <path d="M-40,320 C220,220 420,370 640,250 C810,155 910,255 1060,170" />
                <path d="M-40,220 C200,140 430,270 670,150 C830,70 920,160 1060,90" />
                <ellipse cx="220" cy="180" rx="180" ry="95" stroke={accentStroke} strokeOpacity="0.14" />
                <ellipse cx="220" cy="180" rx="125" ry="62" stroke={accentStroke} strokeOpacity="0.18" />
                <ellipse cx="790" cy="540" rx="210" ry="110" stroke={accentStroke} strokeOpacity="0.12" />
              </g>
            </svg>
          )}

          {wp.pattern === 'grid' && (
            <svg className="wallpaper-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
              <defs>
                <pattern id="omarchy-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                  <path d="M 44 0 L 0 0 0 44" fill="none" stroke={stroke} strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="1000" height="700" fill="url(#omarchy-grid)" />
              <line x1="500" y1="0" x2="500" y2="700" stroke={accentStroke} strokeOpacity="0.14" strokeDasharray="4 8" />
            </svg>
          )}

          {wp.pattern === 'waves' && (
            <svg className="wallpaper-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
              <g fill="none" strokeWidth="1.4">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <path
                    key={i}
                    d={`M-50,${390 + i * 42} Q 250,${290 + i * 32} 500,${395 + i * 38} T 1050,${365 + i * 40}`}
                    stroke={i === 2 ? accentStroke : stroke}
                    strokeOpacity={i === 2 ? 0.22 : 1}
                  />
                ))}
              </g>
            </svg>
          )}

          {wp.pattern === 'aurora' && (
            <svg className="wallpaper-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
              <g fill="none" strokeWidth="1.2">
                <path d="M0,180 C260,80 440,280 720,140 C860,70 950,110 1020,85" stroke={accentStroke} strokeOpacity="0.24" />
                <path d="M0,220 C280,120 460,320 740,180 C880,110 960,150 1020,125" stroke={stroke} />
                <path d="M0,260 C300,160 480,360 760,220 C900,150 970,190 1020,165" stroke={stroke} />
                <circle cx="820" cy="140" r="140" stroke={accentStroke} strokeOpacity="0.1" />
              </g>
            </svg>
          )}

          {wp.pattern === 'wordmark' && (
            <div className="wallpaper-wordmark">
              <div className="wm-glow" style={{ background: accentStroke }} />
              <div className="wm-center">
                <span className="wm-mark" style={{ color: accentStroke }}>
                  <OmarchyMark size={44} />
                </span>
                <span className="wm-title">OMARCHY</span>
                <span className="wm-sub">ARCH ARM64 • HYPRLAND • IPHONE DUO</span>
              </div>
            </div>
          )}

          {wp.pattern === 'zen' && (
            <svg className="wallpaper-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
              <g fill="none" stroke={stroke} strokeWidth="1.1">
                {[110, 180, 250, 320, 410].map((r, i) => (
                  <circle
                    key={r}
                    cx="740"
                    cy="350"
                    r={r}
                    stroke={i === 1 ? accentStroke : stroke}
                    strokeOpacity={i === 1 ? 0.2 : 1}
                    strokeDasharray={i % 2 === 0 ? 'none' : '5 7'}
                  />
                ))}
              </g>
            </svg>
          )}
        </>
      )}

      {/* Subtle centered Omarchy emblem watermark */}
      <div className="wallpaper-emblem">
        <span className="emblem-glyph">
          <OmarchyMark size={16} />
        </span>
        <span className="emblem-label">OMARCHY // DUO</span>
      </div>
    </div>
  );
};
