import { useRef, useCallback } from 'react';

export function useSiren() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const activeRef = useRef(false);

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    const ctx = audioCtxRef.current;
    if (ctx && gainRef.current) {
      try {
        gainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
        setTimeout(() => {
          nodesRef.current.forEach((n) => {
            try { (n as OscillatorNode).stop?.(); } catch {}
          });
          nodesRef.current = [];
          ctx.close();
          audioCtxRef.current = null;
          gainRef.current = null;
        }, 500);
      } catch {}
    }
  }, []);

  const play = useCallback(() => {
    // Stop any existing siren
    if (activeRef.current) stop();

    setTimeout(() => {
      try {
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        activeRef.current = true;

        const masterGain = ctx.createGain();
        gainRef.current = masterGain;
        masterGain.gain.setValueAtTime(0, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.3);
        masterGain.connect(ctx.destination);

        // Main wailing oscillator
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.6;
        osc.connect(oscGain);
        oscGain.connect(masterGain);

        // Sub oscillator for depth
        const osc2 = ctx.createOscillator();
        osc2.type = 'square';
        const osc2Gain = ctx.createGain();
        osc2Gain.gain.value = 0.15;
        osc2.connect(osc2Gain);
        osc2Gain.connect(masterGain);

        // Create wailing effect - frequency sweeps up and down
        const now = ctx.currentTime;
        const LOW_FREQ = 440;
        const HIGH_FREQ = 960;
        const CYCLE = 1.8; // seconds per wail cycle

        for (let i = 0; i < 12; i++) {
          const t = now + i * CYCLE;
          osc.frequency.setValueAtTime(LOW_FREQ, t);
          osc.frequency.linearRampToValueAtTime(HIGH_FREQ, t + CYCLE * 0.6);
          osc.frequency.linearRampToValueAtTime(LOW_FREQ, t + CYCLE);

          osc2.frequency.setValueAtTime(LOW_FREQ * 0.5, t);
          osc2.frequency.linearRampToValueAtTime(HIGH_FREQ * 0.5, t + CYCLE * 0.6);
          osc2.frequency.linearRampToValueAtTime(LOW_FREQ * 0.5, t + CYCLE);
        }

        // Add distortion/buzz effect
        const waveshaper = ctx.createWaveShaper();
        const curve = new Float32Array(512);
        for (let i = 0; i < 512; i++) {
          const x = (i * 2) / 512 - 1;
          curve[i] = ((Math.PI + 80) * x) / (Math.PI + 80 * Math.abs(x));
        }
        waveshaper.curve = curve;
        waveshaper.oversample = '4x';
        oscGain.connect(waveshaper);
        waveshaper.connect(masterGain);

        // High-pass filter to cut rumble
        const hpFilter = ctx.createBiquadFilter();
        hpFilter.type = 'highpass';
        hpFilter.frequency.value = 300;
        masterGain.connect(hpFilter);
        hpFilter.connect(ctx.destination);

        osc.start(now);
        osc2.start(now);
        nodesRef.current = [osc, osc2, waveshaper, hpFilter];

        // Auto-stop after 20 seconds
        const timeout = window.setTimeout(() => {
          stop();
        }, 20000);

        nodesRef.current.push({ stop: () => clearTimeout(timeout) } as unknown as AudioNode);
      } catch (e) {
        console.warn('Web Audio API not available:', e);
      }
    }, 10);
  }, [stop]);

  return { play, stop, isActive: activeRef };
}
