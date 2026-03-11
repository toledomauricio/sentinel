import { useEffect, useState, useCallback } from 'react';
import { sentinelApi } from '@/services/api';
import type { AlertStatsResponse } from '@/types/sentinel';
import { POLLING } from '@/constants';

export function useStats() {
  const [stats, setStats] = useState<AlertStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await sentinelApi.alerts.stats();
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, POLLING.STATS_MS);
    return () => clearInterval(interval);
  }, [refresh]);

  return { stats, loading, error, refresh };
}
