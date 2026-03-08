import { useRef, useCallback } from 'react';

export function useSiren() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const activeRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const ctx = audioCtxRef.current;
    if (ctx && gainRef.current) {
      try {
        gainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        setTimeout(() => {
          ctx.close();
          audioCtxRef.current = null;
          gainRef.current = null;
        }, 300);
      } catch {}
    }
  }, []);

  const play = useCallback(() => {
    if (activeRef.current) stop();

    setTimeout(() => {
      try {
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        activeRef.current = true;

        const masterGain = ctx.createGain();
        gainRef.current = masterGain;
        masterGain.gain.value = 0.15;
        masterGain.connect(ctx.destination);

        function playBeepPattern() {
          if (!activeRef.current || !audioCtxRef.current) return;
          const now = audioCtxRef.current.currentTime;

          for (let i = 0; i < 3; i++) {
            const osc = audioCtxRef.current.createOscillator();
            const beepGain = audioCtxRef.current.createGain();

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

        setTimeout(() => { stop(); }, 20000);
      } catch (e) {
        console.warn('Web Audio API not available:', e);
      }
    }, 10);
  }, [stop]);

  return { play, stop, isActive: activeRef };
}
