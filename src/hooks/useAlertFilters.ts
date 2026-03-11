import { useState, useCallback } from 'react';
import type { AlertFilters } from '@/types/sentinel';
import { ThreatType, SeverityLevel } from '@/types/sentinel';
import { DEFAULT_FILTERS } from '@/utils/filters';

export function useAlertFilters() {
  const [filters, setFilters] = useState<AlertFilters>(DEFAULT_FILTERS);

  const toggleType = useCallback((type: ThreatType) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  }, []);

  const toggleSeverity = useCallback((severity: SeverityLevel) => {
    setFilters((prev) => ({
      ...prev,
      severities: prev.severities.includes(severity)
        ? prev.severities.filter((s) => s !== severity)
        : [...prev.severities, severity],
    }));
  }, []);

  const setStatus = useCallback((status: AlertFilters['status']) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const activeFilterCount =
    filters.types.length +
    filters.severities.length +
    (filters.status !== 'all' ? 1 : 0);

  return {
    filters,
    toggleType,
    toggleSeverity,
    setStatus,
    resetFilters,
    activeFilterCount,
  };
}
