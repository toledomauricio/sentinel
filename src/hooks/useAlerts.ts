import { useEffect, useState, useCallback } from 'react';
import type { Alert } from '@/types/sentinel';
import { sentinelApi } from '@/services/api';
import { POLLING } from '@/constants';

export function useAlerts() {
  const [liveAlerts, setLiveAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    try {
      const alerts = await sentinelApi.alerts.live();
      setLiveAlerts(alerts);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, POLLING.ALERTS_MS);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return { liveAlerts, loading, error, refetch: fetchAlerts };
}
