import type { Alert, AlertFilters } from '@/types/sentinel';

export const DEFAULT_FILTERS: AlertFilters = {
  types: [],
  severities: [],
  status: 'all',
};

export function applyAlertFilters(alerts: Alert[], filters: AlertFilters): Alert[] {
  return alerts.filter((alert) => {
    if (filters.types.length > 0 && !filters.types.includes(alert.type)) {
      return false;
    }

    if (filters.severities.length > 0 && !filters.severities.includes(alert.severity)) {
      return false;
    }

    if (filters.status === 'active' && !alert.active) {
      return false;
    }
    if (filters.status === 'resolved' && alert.active) {
      return false;
    }

    return true;
  });
}
