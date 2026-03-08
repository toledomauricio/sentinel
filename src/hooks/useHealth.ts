import { useEffect, useState, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const POLL_INTERVAL_MS = 30_000;

interface HealthState {
  status: 'ok' | 'offline';
  latencyMs: number | null;
}

export function useHealth() {
  const [health, setHealth] = useState<HealthState>({ status: 'ok', latencyMs: null });

  const check = useCallback(async () => {
    const start = performance.now();
    try {
      const res = await fetch(`${API_BASE}/health`);
      const latencyMs = Math.round(performance.now() - start);
      if (res.ok) {
        setHealth({ status: 'ok', latencyMs });
      } else {
        setHealth({ status: 'offline', latencyMs });
      }
    } catch {
      setHealth({ status: 'offline', latencyMs: null });
    }
  }, []);

  useEffect(() => {
    check();
    const interval = setInterval(check, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [check]);

  return health;
}
