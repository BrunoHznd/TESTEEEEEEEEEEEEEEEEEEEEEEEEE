import { useCallback, useEffect, useState } from 'react';
import { AgentSiteSummary } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

export function useAgentSites(pollIntervalMs: number = 30000) {
  const [summaries, setSummaries] = useState<AgentSiteSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/status`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSummaries(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Erro ao buscar status das localidades');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    if (pollIntervalMs > 0) {
      const t = setInterval(fetchStatus, pollIntervalMs);
      return () => clearInterval(t);
    }
  }, [fetchStatus, pollIntervalMs]);

  return { summaries, loading, error, fetchStatus };
}
