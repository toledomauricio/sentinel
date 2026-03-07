import { useState, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  X,
  Volume2,
  VolumeX,
  Navigation,
  MapPin,
  Clock,
  Shield,
  ChevronRight,
  Radio,
} from 'lucide-react';
import { useSiren } from './useSiren';

const SIMULATION_ALERT = {
  region: 'Central Israel',
  heading: 'Ballistic Missile Threat — Seek Shelter Immediately',
  threatSource: 'Iran-backed Militia',
  trajectoryOrigin: 'Eastern Syria',
  affectedCities: ['Tel Aviv', 'Rishon LeZion', 'Petah Tikva', 'Ashdod', 'Netanya'],
  instructions: [
    'Move to the nearest shelter or protected space immediately',
    'Stay away from windows and exterior walls',
    'If outdoors, lie flat on the ground and cover your head',
    'Do not use elevators',
    'Wait for the all-clear signal before leaving shelter',
  ],
};

interface SimulationOverlayProps {
  active: boolean;
  onDismiss: () => void;
}

function CountdownTimer({ initialSeconds }: { initialSeconds: number }) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return;
    const interval = setInterval(() => {
      setSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const pct = (seconds / initialSeconds) * 100;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="font-mono text-4xl tabular-nums glow-red"
        style={{ color: seconds < 60 ? '#dc143c' : '#ff6600' }}
      >
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>
      <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${pct}%`,
            background: seconds < 60
              ? 'linear-gradient(90deg, #8b0000, #dc143c)'
              : 'linear-gradient(90deg, #8b4000, #ff6600)',
          }}
        />
      </div>
      <span className="font-mono text-[10px]" style={{ color: '#64748b' }}>
        ESTIMATED TIME TO IMPACT
      </span>
    </div>
  );
}

export function SimulationOverlay({ active, onDismiss }: SimulationOverlayProps) {
  const [showModal, setShowModal] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [step, setStep] = useState(0);
  const { play, stop } = useSiren();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      setShowModal(false);
      setShowBanner(false);
      setStep(0);
      stop();
      return;
    }

    // Step 1: Show banner
    setShowBanner(true);
    setStep(1);

    // Step 2: Play siren
    play();

    // Step 3: Show modal after delay
    timerRef.current = setTimeout(() => {
      setShowModal(true);
      setStep(2);
    }, 1200);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stop();
    };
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
      {/* Screen-edge pulsing border overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-40"
        style={{
          boxShadow: 'inset 0 0 80px 20px rgba(220,20,60,0.35)',
          animation: 'sentinel-screen-pulse 1.2s ease-in-out infinite',
          border: '3px solid rgba(220,20,60,0.7)',
        }}
      />

      {/* Alert banner */}
      {showBanner && (
        <div
          className="fixed left-0 right-0 z-50 alert-banner-enter"
          style={{ top: '56px' }}
        >
          <div
            className="flex items-center gap-3 px-4 py-3"
            style={{
              background: 'linear-gradient(135deg, #4a0000 0%, #8b0000 40%, #dc143c 100%)',
              borderBottom: '2px solid #ff2244',
              boxShadow: '0 4px 30px rgba(220,20,60,0.6)',
            }}
          >
            {/* Flashing icon */}
            <div
              className="flex items-center justify-center w-9 h-9 rounded shrink-0"
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                animation: 'status-blink 0.5s infinite',
              }}
            >
              <AlertTriangle size={18} className="text-white" />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Radio size={12} className="text-white" style={{ animation: 'status-blink 0.7s infinite' }} />
                <span className="font-mono text-xs tracking-widest text-white">
                  SENTINEL EMERGENCY ALERT — CRITICAL LEVEL
                </span>
              </div>
              <div className="font-mono text-[11px] text-white/90 mt-0.5 tracking-wide">
                BALLISTIC MISSILE DETECTED · {SIMULATION_ALERT.region.toUpperCase()} · SEEK SHELTER IMMEDIATELY
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleSound}
                className="p-1.5 rounded transition-all"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                {soundOn ? <Volume2 size={13} className="text-white" /> : <VolumeX size={13} className="text-white" />}
              </button>
              <button
                onClick={onDismiss}
                className="px-3 py-1 rounded font-mono text-xs transition-all"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                }}
              >
                DISMISS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="w-full max-w-2xl rounded-xl overflow-hidden modal-enter"
            style={{
              background: '#060a0e',
              border: '1px solid rgba(220,20,60,0.5)',
              boxShadow: '0 0 60px rgba(220,20,60,0.4), 0 0 120px rgba(220,20,60,0.15)',
            }}
          >
            {/* Modal header */}
            <div
              className="px-5 py-4 flex items-start justify-between"
              style={{
                background: 'linear-gradient(135deg, rgba(139,0,0,0.4), rgba(220,20,60,0.2))',
                borderBottom: '1px solid rgba(220,20,60,0.3)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #8b0000, #dc143c)',
                    boxShadow: '0 0 20px rgba(220,20,60,0.6)',
                    animation: 'threat-pulse 1s infinite',
                  }}
                >
                  <Navigation size={20} className="text-white" />
                </div>
                <div>
                  <div
                    className="font-mono text-sm tracking-wider glow-red"
                    style={{ color: '#dc143c' }}
                  >
                    {SIMULATION_ALERT.heading}
                  </div>
                  <div className="font-mono text-[10px] mt-0.5" style={{ color: '#64748b' }}>
                    DEMO SIMULATION · SENTINEL v2.4 · {new Date().toLocaleTimeString('en-US')}
                  </div>
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="p-1.5 rounded transition-all shrink-0 ml-4"
                style={{
                  background: 'rgba(220,20,60,0.1)',
                  border: '1px solid rgba(220,20,60,0.3)',
                  color: '#64748b',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Countdown + threat info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Countdown */}
                <div
                  className="p-4 rounded-lg"
                  style={{
                    background: 'rgba(220,20,60,0.06)',
                    border: '1px solid rgba(220,20,60,0.25)',
                  }}
                >
                  <CountdownTimer initialSeconds={390} />
                </div>

                {/* Threat info */}
                <div className="space-y-2.5">
                  <div
                    className="flex items-center gap-2 p-2.5 rounded"
                    style={{ background: 'rgba(20,30,45,0.6)', border: '1px solid rgba(30,40,60,0.8)' }}
                  >
                    <Navigation size={13} style={{ color: '#dc143c' }} className="shrink-0" />
                    <div>
                      <div className="font-mono text-[9px]" style={{ color: '#4a5568' }}>THREAT TYPE</div>
                      <div className="font-mono text-xs text-white">Medium-Range Ballistic Missile</div>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-2 p-2.5 rounded"
                    style={{ background: 'rgba(20,30,45,0.6)', border: '1px solid rgba(30,40,60,0.8)' }}
                  >
                    <MapPin size={13} style={{ color: '#ff6600' }} className="shrink-0" />
                    <div>
                      <div className="font-mono text-[9px]" style={{ color: '#4a5568' }}>ORIGIN / TRAJECTORY</div>
                      <div className="font-mono text-xs text-white">{SIMULATION_ALERT.threatSource}</div>
                      <div className="font-mono text-[9px]" style={{ color: '#64748b' }}>{SIMULATION_ALERT.trajectoryOrigin}</div>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-2 p-2.5 rounded"
                    style={{ background: 'rgba(20,30,45,0.6)', border: '1px solid rgba(30,40,60,0.8)' }}
                  >
                    <Clock size={13} style={{ color: '#ffd700' }} className="shrink-0" />
                    <div>
                      <div className="font-mono text-[9px]" style={{ color: '#4a5568' }}>AFFECTED REGIONS</div>
                      <div className="font-mono text-xs text-white">
                        {SIMULATION_ALERT.affectedCities.join(' · ')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Safety instructions */}
              <div
                className="p-4 rounded-lg"
                style={{
                  background: 'rgba(20,30,45,0.5)',
                  border: '1px solid rgba(30,40,60,0.8)',
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Shield size={13} style={{ color: '#00a86b' }} />
                  <span className="font-mono text-[10px] tracking-widest" style={{ color: '#00a86b' }}>
                    SAFETY INSTRUCTIONS
                  </span>
                </div>
                <div className="space-y-2">
                  {SIMULATION_ALERT.instructions.map((inst, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <ChevronRight
                        size={11}
                        className="shrink-0 mt-0.5"
                        style={{ color: '#dc143c' }}
                      />
                      <span className="text-xs leading-relaxed" style={{ color: '#94a3b8' }}>
                        {inst}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Demo disclaimer + action buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div
                  className="px-3 py-2 rounded text-center sm:text-left"
                  style={{
                    background: 'rgba(255,215,0,0.06)',
                    border: '1px solid rgba(255,215,0,0.2)',
                  }}
                >
                  <span className="font-mono text-[9px]" style={{ color: '#ffd700' }}>
                    ⚠ THIS IS A SIMULATION — NOT A REAL ALERT
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleToggleSound}
                    className="flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs transition-all"
                    style={{
                      background: 'rgba(20,30,45,0.8)',
                      border: '1px solid rgba(30,40,60,0.8)',
                      color: soundOn ? '#00a86b' : '#dc143c',
                    }}
                  >
                    {soundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}
                    {soundOn ? 'SOUND ON' : 'SOUND OFF'}
                  </button>
                  <button
                    onClick={onDismiss}
                    className="px-4 py-2 rounded font-mono text-xs transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #8b0000, #dc143c)',
                      border: '1px solid rgba(220,20,60,0.5)',
                      color: 'white',
                      boxShadow: '0 0 12px rgba(220,20,60,0.3)',
                    }}
                  >
                    END SIMULATION
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
