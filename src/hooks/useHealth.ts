import { useEffect, useState, useCallback } from 'react';
import { sentinelApi } from '@/services/api';
import { POLLING } from '@/constants';

interface HealthState {
  status: 'ok' | 'offline';
  latencyMs: number | null;
}

export function useHealth() {
  const [health, setHealth] = useState<HealthState>({ status: 'ok', latencyMs: null });

  const check = useCallback(async () => {
    const start = performance.now();
    try {
      await sentinelApi.health();
      const latencyMs = Math.round(performance.now() - start);
      setHealth({ status: 'ok', latencyMs });
    } catch {
      const latencyMs = Math.round(performance.now() - start);
      setHealth({ status: 'offline', latencyMs: latencyMs || null });
    }
  }, []);

  useEffect(() => {
    check();
    const interval = setInterval(check, POLLING.HEALTH_MS);
    return () => clearInterval(interval);
  }, [check]);

  return health;
}
