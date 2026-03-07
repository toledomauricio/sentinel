import { useEffect, useState, useCallback } from 'react';
import { sentinelApi } from '@/services/api';
import type { Alert, AlertHistoryParams } from '@/types/sentinel';

export function useAlertHistory(initialParams?: AlertHistoryParams) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(initialParams?.page ?? 1);
  const [limit] = useState(initialParams?.limit ?? 20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({
    from: initialParams?.from,
    to: initialParams?.to,
  });

  const fetchHistory = useCallback(
    (params: AlertHistoryParams) => {
      setLoading(true);
      sentinelApi.alerts
        .history(params)
        .then((res) => {
          setAlerts(res.data);
          setTotal(res.total);
          setError(null);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    fetchHistory({ page, limit, ...dateRange });
  }, [page, limit, dateRange, fetchHistory]);

  const goToPage = useCallback((p: number) => setPage(p), []);

  const setFilter = useCallback((from?: string, to?: string) => {
    setDateRange({ from, to });
    setPage(1);
  }, []);

  const totalPages = Math.ceil(total / limit);

  return {
    alerts,
    total,
    page,
    limit,
    totalPages,
    loading,
    error,
    goToPage,
    setFilter,
  };
}
