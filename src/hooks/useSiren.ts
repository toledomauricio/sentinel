import { useRef, useCallback } from 'react';

let sharedCtx: AudioContext | null = null;
let warmUpInstalled = false;

function getAudioContext(): AudioContext {
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioContext();
  }
  return sharedCtx;
}

function ensureResumed(): void {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
}

function installWarmUp(): void {
  if (warmUpInstalled || typeof window === 'undefined') return;
  warmUpInstalled = true;

  const unlock = () => {
    ensureResumed();
    for (const evt of ['click', 'touchstart', 'keydown'] as const) {
      window.removeEventListener(evt, unlock, true);
    }
  };

  for (const evt of ['click', 'touchstart', 'keydown'] as const) {
    window.addEventListener(evt, unlock, { capture: true, once: false });
  }
}

installWarmUp();

export function useSiren() {
  const gainRef = useRef<GainNode | null>(null);
  const activeRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const ctx = sharedCtx;
    if (ctx && gainRef.current) {
      try {
        gainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        setTimeout(() => {
          try { gainRef.current?.disconnect(); } catch {}
          gainRef.current = null;
        }, 300);
      } catch {}
    }
  }, []);

  const play = useCallback(() => {
    if (activeRef.current) stop();

    setTimeout(() => {
      try {
        const ctx = getAudioContext();
        ensureResumed();

        activeRef.current = true;

        const masterGain = ctx.createGain();
        gainRef.current = masterGain;
        masterGain.gain.value = 0.15;
        masterGain.connect(ctx.destination);

        function playBeepPattern() {
          if (!activeRef.current || !sharedCtx || sharedCtx.state === 'closed') return;
          const now = sharedCtx.currentTime;

          for (let i = 0; i < 3; i++) {
            const osc = sharedCtx.createOscillator();
            const beepGain = sharedCtx.createGain();

            osc.type = 'sine';
            osc.frequency.value = 880;
            osc.connect(beepGain);
            beepGain.connect(masterGain);

            const start = now + i * 0.25;
            beepGain.gain.setValueAtTime(0, start);
            beepGain.gain.linearRampToValueAtTime(1, start + 0.02);
            beepGain.gain.setValueAtTime(1, start + 0.12);
            beepGain.gain.linearRampToValueAtTime(0, start + 0.15);

            osc.start(start);
            osc.stop(start + 0.16);
          }
        }

        playBeepPattern();
        intervalRef.current = setInterval(playBeepPattern, 1500);

        timeoutRef.current = setTimeout(() => { stop(); }, 20000);
      } catch (e) {
        console.warn('Web Audio API not available:', e);
      }
    }, 10);
  }, [stop]);

  return { play, stop, isActive: activeRef };
}
