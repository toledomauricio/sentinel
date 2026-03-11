import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Volume2, VolumeX, X } from 'lucide-react';
import { useSiren } from '@/hooks/useSiren';

import type { Alert } from '@/types/sentinel';

interface RealAlertBannerProps {
  liveAlerts: Alert[];
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#dc143c',
  high: '#ff6600',
  moderate: '#ffd700',
  low: '#7dd3c8',
};

export function RealAlertBanner({ liveAlerts }: RealAlertBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [soundOn, setSoundOn] = useState(() => {
    return localStorage.getItem('sentinel_sim_mute') !== 'true';
  });
  const { play, stop } = useSiren();
  const seenIdsRef = useRef<Set<string>>(new Set());
  const dismissedBatchRef = useRef<Set<string>>(new Set());

  const activeAlerts = liveAlerts.filter((a) => a.active);
  const activeCount = activeAlerts.length;

  const sevOrder = ['critical', 'high', 'moderate', 'low'];
  const topAlert = activeAlerts.length > 0
    ? [...activeAlerts].sort((a, b) => sevOrder.indexOf(a.severity) - sevOrder.indexOf(b.severity))[0]
    : null;

  useEffect(() => {
    if (activeCount === 0) {
      seenIdsRef.current.clear();
      dismissedBatchRef.current.clear();
      setDismissed(false);
      stop();
      return;
    }

    const currentIds = activeAlerts.map((a) => a._id);
    const newIds = currentIds.filter((id) => !seenIdsRef.current.has(id));

    if (newIds.length > 0) {
      // Truly new alerts arrived
      newIds.forEach((id) => seenIdsRef.current.add(id));

      // Check if any new ID is outside what was dismissed
      const hasUnseen = newIds.some((id) => !dismissedBatchRef.current.has(id));
      if (hasUnseen) {
        setDismissed(false);
        if (soundOn) {
          stop();
          setTimeout(() => play(), 100);
        }
      }
    }
  }, [liveAlerts, soundOn, play, stop]);

  const handleDismiss = () => {
    setDismissed(true);
    stop();
    // Remember which IDs were dismissed so only truly new ones re-trigger
    activeAlerts.forEach((a) => dismissedBatchRef.current.add(a._id));
  };

  const handleToggleSound = () => {
    setSoundOn((s) => {
      const next = !s;
      localStorage.setItem('sentinel_sim_mute', next ? 'false' : 'true');
      if (next && activeCount > 0 && !dismissed) {
        play();
      } else {
        stop();
      }
      return next;
    });
  };

  if (activeCount === 0 || dismissed || !topAlert) return null;

  const color = SEVERITY_COLORS[topAlert.severity] ?? '#ffd700';
  const bgGrad = topAlert.severity === 'critical'
    ? 'linear-gradient(90deg, rgba(139,0,0,0.95), rgba(100,0,0,0.9))'
    : topAlert.severity === 'high'
    ? 'linear-gradient(90deg, rgba(120,50,0,0.95), rgba(80,30,0,0.9))'
    : 'linear-gradient(90deg, rgba(60,60,0,0.95), rgba(40,40,0,0.9))';

  return (
    <>
      {/* Screen-edge glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 9998,
          boxShadow: `inset 0 0 40px 8px ${color}25`,
          border: `1px solid ${color}40`,
        }}
      />

      {/* Alert banner */}
      <div
        className="fixed left-0 right-0"
        style={{ top: '56px', zIndex: 9999 }}
        role="alert"
        aria-live="assertive"
      >
        <div
          className="flex items-center gap-3 px-4 py-3 md:py-2.5"
          style={{
            background: bgGrad,
            borderBottom: `1px solid ${color}80`,
            boxShadow: `0 2px 16px ${color}40`,
          }}
        >
          <AlertTriangle
            size={16}
            className="text-white shrink-0"
            style={{ animation: 'status-blink 1.5s infinite' }}
          />

          <div className="flex-1 flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs tracking-wider text-white font-semibold whitespace-nowrap truncate">
              {topAlert.type?.toUpperCase()} ALERT
            </span>
            <span className="font-mono text-[10px] text-white/60 hidden sm:inline">—</span>
            <span className="font-mono text-[10px] text-white/80 hidden sm:inline truncate min-w-0">
              {topAlert.city} · {topAlert.region} · Seek Shelter
            </span>
          </div>

          {/* Alert count */}
          {activeCount > 1 && (
            <span
              className="font-mono text-[9px] px-2 py-0.5 rounded shrink-0 hidden sm:inline-block"
              style={{ background: `${color}30`, border: `1px solid ${color}50`, color: 'white' }}
            >
              {activeCount} ACTIVE
            </span>
          )}

          {/* ETA */}
          {topAlert.estimatedImpact && (
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[9px] text-white/50 hidden md:inline">SHELTER</span>
              <span className="font-mono text-sm font-bold" style={{ color }}>
                {topAlert.estimatedImpact.replace(/[^\d]/g, '')}s
              </span>
            </div>
          )}

          {/* Controls — 44px minimum touch targets */}
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <button
              onClick={handleToggleSound}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-all hover:bg-white/10 active:bg-white/20"
              style={{ color: 'white' }}
              aria-label={soundOn ? 'Mute alert sound' : 'Unmute alert sound'}
            >
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={handleDismiss}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-all hover:bg-white/10 active:bg-white/20"
              style={{ color: 'rgba(255,255,255,0.7)' }}
              aria-label="Dismiss alert banner"
            >
              <X size={18} />
            </button>
          </div>

          {/* LIVE badge */}
          <span
            className="font-mono text-[8px] tracking-widest px-2 py-0.5 rounded shrink-0"
            style={{
              background: `${color}20`,
              border: `1px solid ${color}40`,
              color,
            }}
          >
            ⚡ LIVE
          </span>
        </div>
      </div>
    </>
  );
}
