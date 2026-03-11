export const POLLING = {
  ALERTS_MS: 10_000,
  MAP_STATE_MS: 15_000,
  HEALTH_MS: 30_000,
  STATS_MS: 30_000,
  NEWS_MS: 60_000,
} as const;

export const API_DEFAULTS = {
  BASE_URL: 'http://localhost:3000/api',
} as const;
