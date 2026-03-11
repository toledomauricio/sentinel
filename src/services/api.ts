import type {
  Alert,
  AlertHistoryParams,
  AlertHistoryResponse,
  AlertStatsResponse,
  City,
  HealthResponse,
  MapStateResponse,
  NewsArticle,
} from '@/types/sentinel';

import { API_DEFAULTS } from '@/constants';

const API_BASE = import.meta.env.VITE_API_URL || API_DEFAULTS.BASE_URL;

async function fetchJSON<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, signal ? { signal } : undefined);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const sentinelApi = {
  health: () => fetchJSON<HealthResponse>('/health'),

  alerts: {
    live: () => fetchJSON<Alert[]>('/alerts/live'),

    history: (params?: AlertHistoryParams) => {
      const qs = new URLSearchParams();
      if (params?.from) qs.set('from', params.from);
      if (params?.to) qs.set('to', params.to);
      if (params?.page) qs.set('page', String(params.page));
      if (params?.limit) qs.set('limit', String(params.limit));
      if (params?.type) qs.set('type', params.type);
      if (params?.severity) qs.set('severity', params.severity);
      if (params?.region) qs.set('region', params.region);
      const query = qs.toString();
      return fetchJSON<AlertHistoryResponse>(`/alerts/history${query ? `?${query}` : ''}`);
    },

    stats: () => fetchJSON<AlertStatsResponse>('/alerts/stats'),
  },

  cities: {
    list: (zone?: string, signal?: AbortSignal) =>
      fetchJSON<City[]>(zone ? `/cities?zone=${encodeURIComponent(zone)}` : '/cities', signal),

    getById: (id: string) => fetchJSON<City>(`/cities/${id}`),
  },

  map: {
    state: (signal?: AbortSignal) => fetchJSON<MapStateResponse>('/map/state', signal),
  },

  news: {
    list: (limit = 50) => fetchJSON<NewsArticle[]>(`/news?limit=${limit}`),
  },
};
