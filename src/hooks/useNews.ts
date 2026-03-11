import { useEffect, useState, useCallback } from 'react';
import type { NewsArticle } from '@/types/sentinel';
import { sentinelApi } from '@/services/api';
import { POLLING } from '@/constants';

export function useNews(limit = 50) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    try {
      const data = await sentinelApi.news.list(limit);
      setArticles(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch news');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, POLLING.NEWS_MS);
    return () => clearInterval(interval);
  }, [fetchNews]);

  return { articles, loading, error, refetch: fetchNews };
}
