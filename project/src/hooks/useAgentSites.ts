import { useCallback, useEffect, useState } from 'react';
import { AgentSiteSummary } from '../types';

export interface PingTarget {
  name: string;
  ip: string;
}

export interface PingTargetWithId extends PingTarget {
  id: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

export function useAgentSites(pollIntervalMs: number = 30000) {
  const [summaries, setSummaries] = useState<AgentSiteSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [testingSites, setTestingSites] = useState<Record<string, boolean>>({});
  const [pingTargets, setPingTargets] = useState<Record<string, PingTarget[]>>({});
  const [loadingTargets, setLoadingTargets] = useState<Record<string, boolean>>({});
  const [targetsError, setTargetsError] = useState<Record<string, string | null>>({});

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

  const testNetwork = useCallback(async (siteName: string) => {
    try {
      setTestingSites(prev => ({ ...prev, [siteName]: true }));
      
      const response = await fetch(`${API_BASE}/api/agent/run_network_test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_name: siteName
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao executar teste de rede');
      }

      // Atualiza o status após o teste
      await fetchStatus();
      
      return await response.json();
    } catch (error) {
      console.error('Erro ao testar rede:', error);
      throw error;
    } finally {
      setTestingSites(prev => ({ ...prev, [siteName]: false }));
    }
  }, [fetchStatus]);

  const testAllNetworks = useCallback(async () => {
    const results = [];
    for (const site of summaries) {
      try {
        const result = await testNetwork(site.site);
        results.push({ site: site.site, success: true, data: result });
      } catch (error) {
        results.push({ site: site.site, success: false, error });
      }
    }
    return results;
  }, [summaries, testNetwork]);

  useEffect(() => {
    fetchStatus();
    if (pollIntervalMs > 0) {
      const t = setInterval(fetchStatus, pollIntervalMs);
      return () => clearInterval(t);
    }
  }, [fetchStatus, pollIntervalMs]);

  // Funções para gerenciar alvos de ping
  const fetchPingTargets = useCallback(async (siteName: string) => {
    setLoadingTargets(prev => ({ ...prev, [siteName]: true }));
    setTargetsError(prev => ({ ...prev, [siteName]: null }));
    
    try {
      const response = await fetch(`${API_BASE}/api/agent/${siteName}/ping-targets`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setPingTargets(prev => ({
        ...prev,
        [siteName]: data.targets || []
      }));
      return data.targets || [];
    } catch (e: any) {
      const errorMsg = e?.message || 'Erro ao buscar alvos de ping';
      setTargetsError(prev => ({ ...prev, [siteName]: errorMsg }));
      throw new Error(errorMsg);
    } finally {
      setLoadingTargets(prev => ({ ...prev, [siteName]: false }));
    }
  }, []);

  const savePingTargets = useCallback(async (siteName: string, targets: PingTarget[]) => {
    setLoadingTargets(prev => ({ ...prev, [siteName]: true }));
    setTargetsError(prev => ({ ...prev, [siteName]: null }));
    
    try {
      const response = await fetch(`${API_BASE}/api/agent/${siteName}/ping-targets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ targets }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      setPingTargets(prev => ({
        ...prev,
        [siteName]: data.targets || []
      }));
      
      return data.targets || [];
    } catch (e: any) {
      const errorMsg = e?.message || 'Erro ao salvar alvos de ping';
      setTargetsError(prev => ({ ...prev, [siteName]: errorMsg }));
      throw new Error(errorMsg);
    } finally {
      setLoadingTargets(prev => ({ ...prev, [siteName]: false }));
    }
  }, []);

  const addPingTarget = useCallback(async (siteName: string, target: PingTarget) => {
    const currentTargets = pingTargets[siteName] || [];
    return savePingTargets(siteName, [...currentTargets, target]);
  }, [pingTargets, savePingTargets]);

  const removePingTarget = useCallback(async (siteName: string, targetIp: string) => {
    const currentTargets = pingTargets[siteName] || [];
    return savePingTargets(
      siteName, 
      currentTargets.filter(t => t.ip !== targetIp)
    );
  }, [pingTargets, savePingTargets]);

  return { 
    // Estados
    summaries, 
    loading, 
    error, 
    testingSites,
    pingTargets,
    loadingTargets,
    targetsError,
    
    // Funções
    fetchStatus, 
    testNetwork,
    testAllNetworks,
    fetchPingTargets,
    savePingTargets,
    addPingTarget,
    removePingTarget,
  };
}
