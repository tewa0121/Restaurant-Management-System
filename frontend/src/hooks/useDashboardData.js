import { useCallback, useEffect, useRef, useState } from 'react';
import usePolling from './usePolling';

// Loads a dashboard, shows a spinner only the first time, and refreshes quietly.
export default function useDashboardData(fetcher, intervalMs = 60000) {
  const mounted = useRef(true);
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const result = await fetcherRef.current();
      if (mounted.current) setData(result);
    } catch (err) {
      if (mounted.current && !silent) setError(err?.message || 'Could not load the dashboard.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  usePolling(() => load({ silent: true }), intervalMs);

  return { data, loading, error, reload: () => load() };
}