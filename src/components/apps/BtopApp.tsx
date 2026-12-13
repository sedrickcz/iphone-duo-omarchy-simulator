import React, { useEffect, useState } from 'react';
import { Skull } from 'lucide-react';
import { useOs } from '../../OsContext';
import { APP_CATALOG } from '../../themes';
import { WindowInstance } from '../../types';

export const BtopApp: React.FC<{ win: WindowInstance }> = ({ win }) => {
  const { windows, closeWindow, system, music, notify } = useOs();

  const [cpuHistory, setCpuHistory] = useState<number[]>(() =>
    Array.from({ length: 28 }, () => 16 + Math.random() * 24)
  );
  const [cores, setCores] = useState<number[]>(() =>
    Array.from({ length: 10 }, () => 12 + Math.round(Math.random() * 35))
  );
  const [netDown, setNetDown] = useState<number[]>(() =>
    Array.from({ length: 18 }, () => 10 + Math.random() * 45)
  );
  const [selectedPid, setSelectedPid] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => {
      const base = 10 + windows.length * 3.8 + (music.playing ? 6 : 0);
      const nextCpu = Math.min(96, Math.max(6, base + (Math.random() - 0.35) * 18));
      setCpuHistory((prev) => [...prev.slice(1), nextCpu]);
      setCores((prev) =>
        prev.map((c, idx) => {
          const bias = idx < 4 ? 1.25 : 0.72; // 4 Perf + 6 Eff cores on A20 Pro
          return Math.min(98, Math.max(4, Math.round(c * 0.45 + nextCpu * bias * 0.55 + (Math.random() - 0.5) * 14)));
        })
      );
      setNetDown((prev) => [
        ...prev.slice(1),
        system.wifi || system.cellular5g ? Math.max(2, Math.random() * 78) : 0,
      ]);
    }, 950);
    return () => window.clearInterval(t);
  }, [windows.length, music.playing, system.wifi, system.cellular5g]);

  const totalMemGb = 16.0;
  const appMemMb = windows.reduce((sum, w) => {
    const item = APP_CATALOG.find((c) => c.id === w.appId);
    return sum + (item?.memMb ?? 80);
  }, 1820);
  const usedMemGb = Math.min(15.2, appMemMb / 1024);
  const memPct = Math.round((usedMemGb / totalMemGb) * 100);
  const avgCpu = Math.round(cores.reduce((a, b) => a + b, 0) / cores.length);
  const tempC = 34 + Math.round(avgCpu * 0.24);

  return (
    <div className="btop-app">
      {/* Top CPU Panel */}
      <div className="btop-box">
        <div className="btop-box-title">
          <span>CPU — Apple A20 Pro ARM64 (4P+6E)</span>
          <span className="btop-stat-accent">
            {avgCpu}% • {tempC}°C • 4.35GHz
          </span>
        </div>
        <div className="btop-cpu-grid">
          <div className="btop-sparkline">
            {cpuHistory.map((val, i) => (
              <div
                key={i}
                className="btop-bar"
                style={{
                  height: `${Math.max(8, val)}%`,
                  opacity: 0.45 + (i / cpuHistory.length) * 0.55,
                }}
              />
            ))}
          </div>
          <div className="btop-cores">
            {cores.map((c, idx) => (
              <div key={idx} className="btop-core-row">
                <span>C{idx}</span>
                <div className="btop-meter">
                  <div className="btop-meter-fill" style={{ width: `${c}%` }} />
                </div>
                <span>{c}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom split: Memory/Net + Interactive Processes */}
      <div className="btop-lower">
        <div className="btop-box">
          <div className="btop-box-title">
            <span>MEM & NET</span>
            <span>{usedMemGb.toFixed(1)} / 16 GiB</span>
          </div>
          <div className="btop-mem-row">
            <span>LPDDR6</span>
            <div className="btop-meter">
              <div className="btop-meter-fill mem" style={{ width: `${memPct}%` }} />
            </div>
            <span>{memPct}%</span>
          </div>
          <div className="btop-mem-row">
            <span>NVMe 1T</span>
            <div className="btop-meter">
              <div className="btop-meter-fill disk" style={{ width: '31%' }} />
            </div>
            <span>31%</span>
          </div>
          <div className="btop-net-label">
            <span>{system.wifi ? 'wlan0 (Wi-Fi 7)' : system.cellular5g ? 'wwan0 (5G UW)' : 'offline'}</span>
            <span>{Math.round(netDown[netDown.length - 1])} Mb/s</span>
          </div>
          <div className="btop-net-graph">
            {netDown.map((v, i) => (
              <span key={i} style={{ height: `${Math.max(6, v)}%` }} />
            ))}
          </div>
        </div>

        <div className="btop-box">
          <div className="btop-box-title">
            <span>PROCESSES ({windows.length + 2})</span>
            <span className="btop-dim">Click Kill to close live tile</span>
          </div>
          <div className="btop-proc-list">
            <div className="btop-proc-head">
              <span>PID</span>
              <span>CMD</span>
              <span>WS</span>
              <span>MEM</span>
              <span>ACT</span>
            </div>
            {windows.map((w, i) => {
              const cat = APP_CATALOG.find((c) => c.id === w.appId);
              const pid = 1024 + i * 37;
              const isSelf = w.id === win.id;
              return (
                <div
                  key={w.id}
                  className={`btop-proc-row ${selectedPid === w.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPid(w.id)}
                >
                  <span>{pid}</span>
                  <span className="proc-cmd">{cat?.exec ?? w.appId}</span>
                  <span>ws{w.workspace}</span>
                  <span>{cat?.memMb ?? 90}M</span>
                  <span>
                    {!isSelf ? (
                      <button
                        className="btop-kill-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          closeWindow(w.id);
                          notify('btop++', `SIGTERM ${pid}`, `Terminated ${cat?.exec ?? w.appId}`);
                        }}
                        title="Send SIGTERM (Close Window)"
                      >
                        <Skull size={10} />
                      </button>
                    ) : (
                      <em className="btop-self">self</em>
                    )}
                  </span>
                </div>
              );
            })}
            <div className="btop-proc-row sys">
              <span>412</span>
              <span className="proc-cmd">Hyprland</span>
              <span>*</span>
              <span>214M</span>
              <span>sys</span>
            </div>
            <div className="btop-proc-row sys">
              <span>508</span>
              <span className="proc-cmd">quickshell</span>
              <span>*</span>
              <span>128M</span>
              <span>sys</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
