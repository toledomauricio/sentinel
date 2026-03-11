import type {
  Alert,
  AlertHistoryParams,
  AlertHistoryResponse,
  AlertStatsResponse,
  City,
  HealthResponse,
  MapCityState,
  NewsArticle,
} from '@/types/sentinel';

import { API_DEFAULTS } from '@/constants';

const API_BASE = import.meta.env.VITE_API_URL || API_DEFAULTS.BASE_URL;

async function fetchJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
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
      const query = qs.toString();
      return fetchJSON<AlertHistoryResponse>(`/alerts/history${query ? `?${query}` : ''}`);
    },

    stats: () => fetchJSON<AlertStatsResponse>('/alerts/stats'),
  },

  cities: {
    list: (zone?: string) =>
      fetchJSON<City[]>(zone ? `/cities?zone=${encodeURIComponent(zone)}` : '/cities'),

    getById: (id: string) => fetchJSON<City>(`/cities/${id}`),
  },

  map: {
    state: () => fetchJSON<MapCityState[]>('/map/state'),
  },

  news: {
    list: (limit = 50) => fetchJSON<NewsArticle[]>(`/news?limit=${limit}`),
  },
};
