import React, { useEffect, useState } from 'react';
import {
  Battery,
  BatteryCharging,
  Bot,
  Camera,
  Fingerprint,
  FoldHorizontal,
  Lock,
  Music2,
  Palette,
  Pause,
  Play,
  Signal,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { PLAYLIST } from '../audio';
import { useOs } from '../OsContext';
import { FlexCyberdeck } from './FlexCyberdeck';
import { OmarchyMark } from './OmarchyMark';
import { WallpaperLayer } from './WallpaperLayer';

interface Props {
  children: React.ReactNode;
}

const BOOT_LOGS = [
  '[  0.004] Apple A20 Pro ARM64 SMP (10 cores, 16GB LPDDR6) initialized',
  '[  0.142] duo-hinge-driver: Liquid-metal variable torque sensor ready (180°)',
  '[  0.318] systemd[1]: Starting Omarchy Mobile 2.4 (Arch Linux ARM64)...',
  '[  0.544] drm: OLED-INNER 2670x1878@120Hz + OLED-COVER 1398x2034@120Hz bound',
  '[  0.812] hyprland: Loading ~/.config/hypr/hyprland.conf (hinge_snap=true)',
  '[  1.064] quickshell: Waybar, Walker, Mako, and Agentic CLI hooks online',
  '[  1.340] omarchy-theme-set: Syncing global theme across all modules [OK]',
];

export const IphoneDuoChassis: React.FC<Props> = ({ children }) => {
  const {
    booted,
    skipBoot,
    locked,
    setLocked,
    posture,
    hingeAngle,
    finish,
    theme,
    wallpaperIndex,
    system,
    adjustVolume,
    setActiveOverlay,
    music,
    togglePlayMusic,
    osd,
    screenshotFlash,
    activeAgent,
    openApp,
    windows,
    activeWorkspace,
  } = useOs();

  const [now, setNow] = useState(() => new Date());
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [bootLineCount, setBootLineCount] = useState(1);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (booted) return;
    setBootLineCount(1);
    const interval = window.setInterval(() => {
      setBootLineCount((c) => Math.min(BOOT_LOGS.length, c + 1));
    }, 210);
    return () => window.clearInterval(interval);
  }, [booted]);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
  const currentTrack = PLAYLIST[music.trackIndex];
  const activeWp = theme.wallpapers[wallpaperIndex % theme.wallpapers.length];
  const wsWins = windows.filter((w) => w.workspace === activeWorkspace);
  const leftTile = wsWins[0];

  // =========================================================================
  // TRUE iPHONE DUO BOOK-FOLD 3D GEOMETRY + FROSTED TRACING PAPER OPTICS
  // Closed (0°): Spine on LEFT, 5.4" Cover facing you.
  // Opening (0° -> 180°): Cover lifts on RIGHT edge & swings LEFT around spine!
  // Closing (180° -> 0°): Left half swings FORWARD & RIGHT (+0° -> +180°) onto Right half!
  // =========================================================================
  const isMidFold = hingeAngle > 0 && hingeAngle < 180 && posture !== 'flex';
  const isFoldedFlat = hingeAngle === 0 && posture !== 'flex';
  const u = hingeAngle / 180; // 0 = closed cover, 1 = fully unfolded 180°

  // Left wing hinged at center spine (transform-origin: right center):
  // 180° open -> rotateY(0deg); 90° mid -> rotateY(+90deg) toward viewer; 0° closed -> rotateY(+180deg)
  const wingRotateY = 180 - hingeAngle;

  // Center the chassis cleanly: when closed on right half (518..1036), shift left by -259px!
  const rigShiftX = isMidFold ? -(1 - u) * 259 : 0;
  // Subtle elevated 3D studio angle during opening/closing so 3D book motion & depth pop clearly
  const midPeak = Math.sin(u * Math.PI);
  const rigPitchX = isMidFold ? midPeak * 15 : 0;
  const rigYawY = isMidFold ? midPeak * 7 : 0;
  const rigScale = isMidFold ? 1 - midPeak * 0.09 : 1;

  // Frosted Tracing Paper progressive blur intensity on each side of the swinging left/cover wing:
  const frostInner = isMidFold ? Math.pow(Math.min(1, Math.max(0, (180 - hingeAngle) / 90)), 1.05) : 0;
  const frostCover = isMidFold ? Math.pow(Math.min(1, Math.max(0, hingeAngle / 90)), 1.05) : 0;

  const themeVars = {
    '--om-bg': theme.colors.bg,
    '--om-bg-alt': theme.colors.bgAlt,
    '--om-surface': theme.colors.surface,
    '--om-surface-hover': theme.colors.surfaceHover,
    '--om-border': theme.colors.border,
    '--om-border-active': theme.colors.borderActive,
    '--om-border-active-end': theme.colors.borderActiveEnd,
    '--om-fg': theme.colors.fg,
    '--om-fg-muted': theme.colors.fgMuted,
    '--om-fg-dim': theme.colors.fgDim,
    '--om-accent': theme.colors.accent,
    '--om-accent2': theme.colors.accent2,
    '--om-green': theme.colors.green,
    '--om-yellow': theme.colors.yellow,
    '--om-orange': theme.colors.orange,
    '--om-red': theme.colors.red,
    '--om-cyan': theme.colors.cyan,
    '--om-magenta': theme.colors.magenta,
    '--om-waybar-bg': theme.colors.waybarBg,
  } as React.CSSProperties;

  return (
    <div className="duo-3d-stage" style={themeVars}>
      <div
        className={`duo-book-rig ${isMidFold ? 'is-mid-fold' : ''} ${
          isFoldedFlat ? 'is-folded-flat' : ''
        } finish-${finish}`}
        style={
          isMidFold
            ? {
                width: '1036px',
                transform: `translateX(${rigShiftX.toFixed(1)}px) rotateX(${rigPitchX.toFixed(
                  2
                )}deg) rotateY(${rigYawY.toFixed(2)}deg) scale(${rigScale.toFixed(4)})`,
              }
            : {
                width: isFoldedFlat ? '518px' : '1036px',
              }
        }
      >
        {/* Dynamic cast shadow underneath the folding phone */}
        {isMidFold && (
          <div
            className="duo-floor-shadow"
            style={{
              right: 0,
              left: 'auto',
              width: `${Math.round(518 + 518 * u)}px`,
              opacity: 0.55 + midPeak * 0.3,
            }}
            aria-hidden="true"
          />
        )}

        {/* =================================================================
            SWINGING LEFT / COVER BOOK WING (0° Cover <-> 180° Inner Left)
            Hinged at its RIGHT edge (center titanium spine x = 518px).
            ================================================================= */}
        {isMidFold && (
          <>
            <div
              className={`duo-swing-wing-left finish-${finish}`}
              style={{
                transform: `rotateY(${wingRotateY.toFixed(2)}deg)`,
              }}
              aria-hidden="true"
            >
              {/* Solid metallic Grade 5 Titanium outer edge thickness visible as wing passes 90° */}
              <div className={`wing-edge-plate-left finish-${finish}`} />

              {/* FRONT FACE: Inner Left Half OLED (visible 180° -> 90°) */}
              <div className={`wing-face wing-face-inner-left finish-${finish}`}>
                <div className="wing-bezel-inner-left">
                  <div className="wing-screen-inner-left">
                    {/* Left half of the anchored wallpaper (aligned pixel-perfect at left: 0!) */}
                    <div className="wing-wallpaper-mirror" style={{ background: activeWp.css }}>
                      {activeWp.imageUrl && (
                        <img
                          src={activeWp.imageUrl}
                          alt=""
                          className="wing-photo-left"
                          draggable={false}
                        />
                      )}
                      <div className="wallpaper-photo-scrim" />
                    </div>

                    {/* Left Waybar segment */}
                    <div className="wing-waybar-mirror">
                      <span className="wing-wb-arch">
                        <OmarchyMark size={11} /> omarchy • 1 2 3 4 5
                      </span>
                      <span className="wing-wb-clock">{timeStr}</span>
                    </div>

                    {/* Left Hyprland Tile visual mirror */}
                    {leftTile && (
                      <div className="wing-tile-mirror left-pane">
                        <div className="wing-tile-bar">
                          <span className="wing-tile-dot" />
                          <span>{leftTile.title}</span>
                        </div>
                        <div className="wing-tile-skeleton">
                          <div className="skel-line w75" />
                          <div className="skel-line w90" />
                          <div className="skel-line w55" />
                          <div className="skel-line w80" />
                          <div className="skel-line w45" />
                          <div className="skel-line w70" />
                        </div>
                      </div>
                    )}

                    {/* Frosted Tracing Paper Variable Blur (0px at RIGHT hinge -> 56px at swinging LEFT edge) */}
                    {frostInner > 0.01 && (
                      <div className="duo-tracing-paper dir-rtl">
                        <div
                          className="tp-blur-band band-1"
                          style={{
                            backdropFilter: `blur(${(6 * frostInner).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(6 * frostInner).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-2"
                          style={{
                            backdropFilter: `blur(${(18 * frostInner).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(18 * frostInner).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-3"
                          style={{
                            backdropFilter: `blur(${(36 * frostInner).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(36 * frostInner).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-4"
                          style={{
                            backdropFilter: `blur(${(56 * frostInner).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(56 * frostInner).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-scrim rtl"
                          style={{ opacity: Math.min(0.92, frostInner * 0.88) }}
                        />
                        <div
                          className="tp-hinge-scatter rtl"
                          style={{ opacity: Math.min(0.85, frostInner * 0.8) }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* BACK FACE: 5.4" Cover Display OLED (visible 90° -> 0°, Spine on LEFT!) */}
              <div className={`wing-face wing-face-cover-real finish-${finish}`}>
                <div className="wing-bezel-cover">
                  <div className="wing-screen-cover">
                    <div className="wing-wallpaper-cover" style={{ background: activeWp.css }}>
                      {activeWp.imageUrl && (
                        <img
                          src={activeWp.imageUrl}
                          alt=""
                          className="wing-photo-cover"
                          draggable={false}
                        />
                      )}
                      <div className="wallpaper-photo-scrim" />
                    </div>

                    {/* Cover Display Waybar + Dynamic Island */}
                    <div className="wing-waybar-mirror cover">
                      <span className="wing-wb-arch">
                        <OmarchyMark size={11} /> ws {activeWorkspace}
                      </span>
                      <span className="wing-wb-clock">{timeStr}</span>
                      <span className="wing-wb-right">
                        <Wifi size={10} />
                        <Signal size={10} />
                        <Battery size={11} /> {system.battery}%
                      </span>
                    </div>
                    <div className="wing-cover-island">
                      <span className="island-camera-dot" />
                      <span>A20 Pro</span>
                    </div>

                    {leftTile && (
                      <div className="wing-tile-mirror cover-tile">
                        <div className="wing-tile-bar">
                          <span className="wing-tile-dot" />
                          <span>{leftTile.title}</span>
                        </div>
                        <div className="wing-tile-skeleton">
                          <div className="skel-line w80" />
                          <div className="skel-line w60" />
                          <div className="skel-line w90" />
                          <div className="skel-line w55" />
                          <div className="skel-line w75" />
                        </div>
                      </div>
                    )}

                    {/* Reverse Frosted Tracing Paper Blur (0px at LEFT spine -> 56px at moving RIGHT edge) */}
                    {frostCover > 0.01 && (
                      <div className="duo-tracing-paper dir-ltr">
                        <div
                          className="tp-blur-band band-1"
                          style={{
                            backdropFilter: `blur(${(6 * frostCover).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(6 * frostCover).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-2"
                          style={{
                            backdropFilter: `blur(${(18 * frostCover).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(18 * frostCover).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-3"
                          style={{
                            backdropFilter: `blur(${(36 * frostCover).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(36 * frostCover).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-blur-band band-4"
                          style={{
                            backdropFilter: `blur(${(56 * frostCover).toFixed(1)}px)`,
                            WebkitBackdropFilter: `blur(${(56 * frostCover).toFixed(1)}px)`,
                          }}
                        />
                        <div
                          className="tp-scrim"
                          style={{ opacity: Math.min(0.92, frostCover * 0.88) }}
                        />
                        <div
                          className="tp-hinge-scatter"
                          style={{ opacity: Math.min(0.85, frostCover * 0.8) }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Gleaming Liquid-Metal Titanium Hinge Barrel right down the center */}
            <div className={`duo-hinge-cylinder finish-${finish}`} aria-hidden="true">
              <div
                className="hinge-specular-bar"
                style={{ opacity: 0.35 + midPeak * 0.65 }}
              />
            </div>
          </>
        )}

        {/* =================================================================
            BASE CHASSIS (Full screen at 180°/0°; stationary Right Half 518px during 1°..179°)
            Holds the ONE live mounted {children} so apps never unmount or lose state!
            ================================================================= */}
        <div
          className={`duo-device posture-${posture} finish-${finish} ${
            isMidFold ? 'mid-right-half' : ''
          }`}
          style={{
            marginLeft: isMidFold ? '518px' : '0px',
            width: isMidFold || isFoldedFlat ? '518px' : '1036px',
            paddingLeft: isMidFold ? '0px' : isFoldedFlat ? '20px' : '13px',
            paddingRight: '13px',
          }}
        >
          {/* Physical Grade 5 Titanium hardware buttons */}
          <button
            className="hw-btn hw-vol-up"
            onClick={() => adjustVolume(8)}
            title="Volume Up"
            aria-label="Volume Up"
          />
          <button
            className="hw-btn hw-vol-down"
            onClick={() => adjustVolume(-8)}
            title="Volume Down"
            aria-label="Volume Down"
          />
          {!isMidFold && (
            <button
              className="hw-btn hw-action"
              onClick={() => setActiveOverlay('walker')}
              title="Action Button — Walker Launcher"
              aria-label="Action Button"
            />
          )}
          <button
            className={`hw-btn hw-touchid ${locked ? 'pulsing' : ''}`}
            onClick={() => setLocked(!locked)}
            title="Touch ID / Power Button — Lock or Unlock Hyprlock"
            aria-label="Touch ID Power Button"
          />

          <div className={`duo-bezel ${isMidFold ? 'bezel-right-half' : ''}`}>
            <div
              className={`duo-screen ${isMidFold ? 'screen-right-half' : ''} ${
                system.nanoTexture ? 'nano-texture' : 'glossy'
              }`}
              style={{ filter: `brightness(${0.45 + (system.brightness / 100) * 0.55})` }}
            >
              {/* Dynamic Island */}
              {booted && !isMidFold && (
                <div
                  className={`dynamic-island ${islandExpanded || music.playing ? 'expanded' : ''} ${
                    posture === 'folded' ? 'island-center' : 'island-right'
                  }`}
                  onClick={() => setIslandExpanded((v) => !v)}
                  title="Dynamic Island — Click to expand"
                >
                  <div className="island-camera-dot" />
                  {music.playing ? (
                    <div className="island-music">
                      <div className="island-bars">
                        {music.spectrum.slice(0, 5).map((v, i) => (
                          <span key={i} style={{ height: `${Math.max(25, v * 100)}%` }} />
                        ))}
                      </div>
                      <span className="island-track">
                        {currentTrack.title.replace(/^\d+\.\s*/, '')}
                      </span>
                      <button
                        className="island-play-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlayMusic();
                        }}
                      >
                        {music.playing ? <Pause size={10} /> : <Play size={10} />}
                      </button>
                    </div>
                  ) : islandExpanded ? (
                    <div className="island-expanded-info">
                      <button
                        className="island-pill-action"
                        onClick={(e) => {
                          e.stopPropagation();
                          openApp('agent');
                        }}
                      >
                        <Bot size={11} />
                        <span>{activeAgent}</span>
                      </button>
                      <button
                        className="island-pill-action"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlayMusic();
                        }}
                      >
                        <Music2 size={11} />
                        <span>Play</span>
                      </button>
                    </div>
                  ) : (
                    <span className="island-idle-label">A20 Pro</span>
                  )}
                </div>
              )}

              {/* Boot Screen */}
              {!booted && (
                <div className="omarchy-boot" onClick={skipBoot}>
                  <div className="boot-emblem">
                    <div className="boot-arch-mark">
                      <OmarchyMark size={42} />
                    </div>
                    <div className="boot-title">OMARCHY MOBILE</div>
                    <div className="boot-sub">ARCH ARM64 • HYPRLAND • IPHONE DUO</div>
                  </div>
                  <div className="boot-logs">
                    {BOOT_LOGS.slice(0, bootLineCount).map((line, i) => (
                      <div key={i} className="boot-log-line">
                        {line}
                      </div>
                    ))}
                  </div>
                  <div className="boot-skip">Click anywhere to skip</div>
                </div>
              )}

              {/* Hyprlock Screen */}
              {booted && locked && (
                <div className="hyprlock-screen">
                  <WallpaperLayer />
                  <div className="hyprlock-backdrop" />
                  <div className="hyprlock-content">
                    <div className="hyprlock-status">
                      <span>
                        <Wifi size={12} /> Wi-Fi 7
                      </span>
                      <span>5G UW</span>
                      <span>
                        <BatteryCharging size={12} /> {system.battery}%
                      </span>
                    </div>
                    <div className="hyprlock-time">{timeStr}</div>
                    <div className="hyprlock-date">{dateStr}</div>
                    <div className="hyprlock-theme-pill">
                      <Lock size={11} />
                      <span>hyprlock — {theme.name}</span>
                    </div>
                    <button className="hyprlock-touchid-btn" onClick={() => setLocked(false)}>
                      <Fingerprint size={26} />
                      <span>Touch ID to Unlock</span>
                    </button>
                    <div className="hyprlock-hint">Click Touch ID or press the titanium side button</div>
                  </div>
                </div>
              )}

              {/* Live OS Display (anchored at 992px shifted -496px during mid-fold so right half matches seamlessly!) */}
              {booted && !locked && (
                <div
                  className={`duo-os-layout ${posture === 'flex' ? 'is-flex' : ''}`}
                  style={
                    isMidFold
                      ? {
                          width: '992px',
                          minWidth: '992px',
                          marginLeft: '-496px',
                          flexShrink: 0,
                        }
                      : undefined
                  }
                >
                  <div className="duo-primary-viewport">{children}</div>

                  {posture === 'flex' && (
                    <>
                      <div className="flex-hinge-bar">
                        <span className="hinge-screw" />
                        <span className="hinge-telemetry">
                          LIQUID-METAL HINGE • 92° FLEX DECK • GRADE 5 TITANIUM
                        </span>
                        <span className="hinge-screw" />
                      </div>
                      <div className="duo-flex-lower">
                        <FlexCyberdeck />
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Realistic shadow cast onto the stationary Right Half by the closing Left Wing */}
              {isMidFold && (
                <div
                  className="right-wing-cast-shadow"
                  style={{
                    opacity: Math.min(0.92, (1 - u) * 0.95),
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Subtle center vertical hinge refraction crease when flat Unfolded */}
              {!isMidFold && !isFoldedFlat && posture === 'unfolded' && (
                <div className="duo-hinge-crease" aria-hidden="true" />
              )}

              {/* OSD Toast */}
              {osd && booted && !isMidFold && (
                <div className="omarchy-osd">
                  {osd.icon === 'volume' && <Volume2 size={15} />}
                  {osd.icon === 'brightness' && <Sun size={15} />}
                  {osd.icon === 'theme' && <Palette size={15} />}
                  {osd.icon === 'hinge' && <FoldHorizontal size={15} />}
                  {osd.icon === 'screenshot' && <Camera size={15} />}
                  <span>{osd.label}</span>
                  {osd.value !== undefined && (
                    <div className="osd-bar">
                      <div className="osd-bar-fill" style={{ width: `${osd.value}%` }} />
                    </div>
                  )}
                </div>
              )}

              {screenshotFlash && <div className="screenshot-flash" />}

              {booted && !locked && !isMidFold && posture !== 'flex' && (
                <div
                  className="duo-gesture-bar"
                  onClick={() => setActiveOverlay('walker')}
                  title="Tap for Walker Launcher"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
