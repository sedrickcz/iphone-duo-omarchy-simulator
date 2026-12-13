import { HyprConfig, Posture, WindowInstance } from './types';

export interface TileRect {
  windowId: string;
  left: string;
  top: string;
  width: string;
  height: string;
}

/**
 * Computes authentic Hyprland Dwindle / BSP tiling geometry.
 * In Unfolded mode (7.6" landscape) with hingeSnap enabled,
 * the primary vertical split aligns cleanly with the center fold meridian!
 */
export function computeTiledRects(
  tiledWindows: WindowInstance[],
  posture: Posture,
  config: HyprConfig
): TileRect[] {
  const n = tiledWindows.length;
  if (n === 0) return [];

  const gapIn = config.gapsIn;
  const gapOut = config.gapsOut;
  const hingeExtra = posture === 'unfolded' && config.hingeSnap ? 6 : 0;

  // Folded 5.4" cover screen: single-focus stack or 2-row vertical split
  if (posture === 'folded') {
    if (n === 1) {
      return [
        {
          windowId: tiledWindows[0].id,
          left: `${gapOut}px`,
          top: `${gapOut}px`,
          width: `calc(100% - ${gapOut * 2}px)`,
          height: `calc(100% - ${gapOut * 2}px)`,
        },
      ];
    }
    const visible = tiledWindows.slice(0, 2);
    const halfH = `calc((100% - ${gapOut * 2 + gapIn}px) / 2)`;
    return [
      {
        windowId: visible[0].id,
        left: `${gapOut}px`,
        top: `${gapOut}px`,
        width: `calc(100% - ${gapOut * 2}px)`,
        height: halfH,
      },
      {
        windowId: visible[1].id,
        left: `${gapOut}px`,
        top: `calc(${gapOut}px + ${halfH} + ${gapIn}px)`,
        width: `calc(100% - ${gapOut * 2}px)`,
        height: halfH,
      },
    ];
  }

  // Flex 90° top screen or Unfolded 7.6" landscape screen: Dwindle BSP tiling
  if (n === 1) {
    return [
      {
        windowId: tiledWindows[0].id,
        left: `${gapOut}px`,
        top: `${gapOut}px`,
        width: `calc(100% - ${gapOut * 2}px)`,
        height: `calc(100% - ${gapOut * 2}px)`,
      },
    ];
  }

  const centerGap = gapIn + hingeExtra;
  const colW = `calc((100% - ${gapOut * 2 + centerGap}px) / 2)`;
  const rightX = `calc(${gapOut}px + ${colW} + ${centerGap}px)`;
  const fullH = `calc(100% - ${gapOut * 2}px)`;

  if (n === 2) {
    return [
      {
        windowId: tiledWindows[0].id,
        left: `${gapOut}px`,
        top: `${gapOut}px`,
        width: colW,
        height: fullH,
      },
      {
        windowId: tiledWindows[1].id,
        left: rightX,
        top: `${gapOut}px`,
        width: colW,
        height: fullH,
      },
    ];
  }

  const halfH = `calc((100% - ${gapOut * 2 + gapIn}px) / 2)`;
  const bottomY = `calc(${gapOut}px + ${halfH} + ${gapIn}px)`;

  if (n === 3) {
    // Classic Hyprland Dwindle: Left master + Right top/bottom split
    return [
      {
        windowId: tiledWindows[0].id,
        left: `${gapOut}px`,
        top: `${gapOut}px`,
        width: colW,
        height: fullH,
      },
      {
        windowId: tiledWindows[1].id,
        left: rightX,
        top: `${gapOut}px`,
        width: colW,
        height: halfH,
      },
      {
        windowId: tiledWindows[2].id,
        left: rightX,
        top: bottomY,
        width: colW,
        height: halfH,
      },
    ];
  }

  // 4+ windows: clean 2x2 grid (extra windows split bottom-right horizontally)
  const rects: TileRect[] = [
    {
      windowId: tiledWindows[0].id,
      left: `${gapOut}px`,
      top: `${gapOut}px`,
      width: colW,
      height: halfH,
    },
    {
      windowId: tiledWindows[1].id,
      left: rightX,
      top: `${gapOut}px`,
      width: colW,
      height: halfH,
    },
    {
      windowId: tiledWindows[2].id,
      left: `${gapOut}px`,
      top: bottomY,
      width: colW,
      height: halfH,
    },
  ];

  const rest = tiledWindows.slice(3);
  const subCount = rest.length;
  rest.forEach((win, idx) => {
    const subW = `calc((${colW} - ${gapIn * (subCount - 1)}px) / ${subCount})`;
    rects.push({
      windowId: win.id,
      left: `calc(${rightX} + ${idx} * (${subW} + ${gapIn}px))`,
      top: bottomY,
      width: subW,
      height: halfH,
    });
  });

  return rects;
}
