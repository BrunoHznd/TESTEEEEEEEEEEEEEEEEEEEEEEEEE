import { useEffect, useState } from 'react';
import { Bot } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

export interface BotHealth {
  id: number;
  kind: 'whatsapp' | 'instagram';
  configured: boolean;
  name?: string;
}

export function useBots() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<Record<number, BotHealth | undefined>>({});

  const fetchBots = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/bots`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setBots(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Erro ao buscar bots');
    } finally {
      setLoading(false);
    }
  };

  const testBot = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/bots/${id}/health`);
      const data = await res.json();
      setHealth((prev) => ({ ...prev, [id]: data }));
      return data as BotHealth;
    } catch (e) {
      const prev = bots.find(b => b.id === id);
      const failed: BotHealth = { id, kind: (prev?.kind as any) || 'whatsapp', configured: false };
      setHealth((prevH) => ({ ...prevH, [id]: failed }));
      return failed;
    }
  };

  useEffect(() => {
    fetchBots();
  }, []);

  return { bots, loading, error, health, fetchBots, testBot };
}
