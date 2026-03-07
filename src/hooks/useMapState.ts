import { useEffect, useState, useCallback } from 'react';
import { sentinelApi } from '@/services/api';
import type { MapCityState } from '@/types/sentinel';

const POLL_INTERVAL_MS = 15_000;

export function useMapState() {
  const [mapState, setMapState] = useState<MapCityState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await sentinelApi.map.state();
      setMapState(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch map state');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refresh]);

  return { mapState, loading, error, refresh };
}
