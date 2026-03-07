import { useEffect, useState, useRef, useCallback } from 'react';
import type { Alert } from '@/types/sentinel';
import { sentinelApi } from '@/services/api';

const POLL_INTERVAL_MS = 10_000;

export function useAlerts() {
  const [liveAlerts, setLiveAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevAlertIdsRef = useRef<Set<string>>(new Set());

  const fetchAlerts = useCallback(async () => {
    try {
      const alerts = await sentinelApi.alerts.live();
      const newIds = new Set(alerts.map((a) => a._id));
      const prevIds = prevAlertIdsRef.current;

      const newArrivals = alerts.filter((a) => !prevIds.has(a._id));
      if (newArrivals.length > 0) {
        onNewAlerts(newArrivals);
      }

      prevAlertIdsRef.current = newIds;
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
    const interval = setInterval(fetchAlerts, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return { liveAlerts, loading, error, refetch: fetchAlerts };
}

function onNewAlerts(alerts: Alert[]) {
  console.log(`🚨 ${alerts.length} new alert(s) detected`);
}
