import { useEffect, useState, useCallback, useRef } from 'react';
import { sentinelApi } from '@/services/api';
import type { City, MapCityState } from '@/types/sentinel';
import { POLLING } from '@/constants';

function buildFingerprint(states: MapCityState[]): string {
  const parts: string[] = [];
  for (const cs of states) {
    if (cs.hasActiveAlert) {
      parts.push(`${cs.city.name.he}:${cs.alerts.length}`);
    }
  }
  return parts.join('|');
}

export function useMapState() {
  const [mapState, setMapState] = useState<MapCityState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cityCacheRef = useRef<City[] | null>(null);
  const fingerprintRef = useRef<string>('');
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const [stateResponse, cities] = await Promise.all([
        sentinelApi.map.state(controller.signal),
        cityCacheRef.current
          ? Promise.resolve(cityCacheRef.current)
          : sentinelApi.cities.list(undefined, controller.signal),
      ]);

      if (controller.signal.aborted) return;

      if (!cityCacheRef.current) {
        cityCacheRef.current = cities;
      }

      // O(n) merge using Map lookup instead of O(n*m) .find()
      const alertMap = new Map<string, MapCityState>();
      for (const cs of stateResponse.citiesWithAlerts) {
        const key = cs.city.name?.he ?? cs.city._id;
        alertMap.set(key, cs);
      }

      const merged: MapCityState[] = cities.map((city) => {
        const match = alertMap.get(city.name.he);
        return match ?? { city, alerts: [], hasActiveAlert: false };
      });

      // Skip state update if data hasn't changed
      const newFingerprint = buildFingerprint(merged);
      if (newFingerprint === fingerprintRef.current && mapState.length > 0) {
        return;
      }
      fingerprintRef.current = newFingerprint;

      setMapState(merged);
      setError(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Failed to fetch map state');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, POLLING.MAP_STATE_MS);
    return () => {
      clearInterval(interval);
      abortRef.current?.abort();
    };
  }, [refresh]);

  return { mapState, loading, error, refresh };
}
