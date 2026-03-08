import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, X, Volume2, VolumeX } from 'lucide-react';
import { useSiren } from './useSiren';

interface SimulationOverlayProps {
  active: boolean;
  onDismiss: () => void;
}

function CompactCountdown({ initialSeconds }: { initialSeconds: number }) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return;
    const interval = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <span
      className="font-mono text-sm tabular-nums font-bold"
      style={{ color: seconds < 60 ? '#dc143c' : '#ff6600' }}
    >
      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </span>
  );
}

export function SimulationOverlay({ active, onDismiss }: SimulationOverlayProps) {
  const [soundOn, setSoundOn] = useState(true);
  const { play, stop } = useSiren();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!active) {
      hasStartedRef.current = false;
      stop();
      return;
    }

    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      play();
    }

    return () => { stop(); };
  }, [active, play, stop]);

  const handleToggleSound = () => {
    setSoundOn((s) => {
      if (s) stop();
      else play();
      return !s;
    });
  };

  if (!active) return null;

  return (
    <>
      {/* Subtle screen-edge glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 9998,
          boxShadow: 'inset 0 0 40px 8px rgba(220,20,60,0.15)',
          border: '1px solid rgba(220,20,60,0.3)',
        }}
      />

      {/* Alert banner — persistent, non-blocking */}
      <div
        className="fixed left-0 right-0"
        style={{ top: '56px', zIndex: 9999 }}
      >
        <div
          className="flex items-center gap-3 px-4 py-2.5"
          style={{
            background: 'linear-gradient(90deg, rgba(139,0,0,0.95), rgba(100,0,0,0.9))',
            borderBottom: '1px solid rgba(220,20,60,0.5)',
            boxShadow: '0 2px 16px rgba(220,20,60,0.3)',
          }}
        >
          {/* Alert icon */}
          <AlertTriangle
            size={16}
            className="text-white shrink-0"
            style={{ animation: 'status-blink 1.5s infinite' }}
          />

          {/* Alert text */}
          <div className="flex-1 flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs tracking-wider text-white font-semibold whitespace-nowrap">
              MISSILE ALERT
            </span>
            <span className="font-mono text-[10px] text-white/60 hidden sm:inline">—</span>
            <span className="font-mono text-[10px] text-white/80 hidden sm:inline truncate">
              Central Israel · Dan · Seek Shelter
            </span>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[9px] text-white/50 hidden md:inline">ETA</span>
            <CompactCountdown initialSeconds={90} />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            <button
              onClick={handleToggleSound}
              className="p-1.5 rounded transition-all hover:bg-white/10"
              style={{ color: 'white' }}
              title={soundOn ? 'Mute' : 'Unmute'}
            >
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button
              onClick={onDismiss}
              className="p-1.5 rounded transition-all hover:bg-white/10"
              style={{ color: 'white/70' }}
              title="Dismiss simulation"
            >
              <X size={14} />
            </button>
          </div>

          {/* SIMULATION badge */}
          <span
            className="font-mono text-[8px] tracking-widest px-2 py-0.5 rounded shrink-0"
            style={{
              background: 'rgba(255,215,0,0.15)',
              border: '1px solid rgba(255,215,0,0.3)',
              color: '#ffd700',
            }}
          >
            SIMULATION
          </span>
        </div>
      </div>
    </>
  );
}
