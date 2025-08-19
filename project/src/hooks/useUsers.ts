import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '../types';

// Resolve API base URL (Vite env or default localhost:9000)
const API_BASE = (import.meta as any)?.env?.VITE_API_BASE_URL || 'http://localhost:9000';

export function useUsers(pollMs: number = 15000) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const url = useMemo(() => `${API_BASE}/api/users`, []);

  const fetchUsers = async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Falha ao buscar usuários: ${res.status} ${text}`);
      }
      const data = await res.json();
      // Basic validation and normalization
      const list: User[] = Array.isArray(data)
        ? data.map((u: any) => ({
            userId: Number(u.userId),
            name: u.name ?? '',
            email: u.email ?? '',
            login: u.login ?? '',
            jobPosition: u.jobPosition ?? undefined,
            active: Boolean(u.active),
            isAdmin: Boolean(u.isAdmin),
            pictureUrl: u.pictureUrl ?? undefined,
          }))
        : [];
      setUsers(list);
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      setError(e?.message || 'Erro inesperado ao buscar usuários');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    const id = setInterval(fetchUsers, pollMs);
    return () => {
      abortRef.current?.abort();
      clearInterval(id);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollMs]);

  return { users, isLoading, error, refresh: fetchUsers };
}
