import { useEffect, useState } from 'react';
import { Camera } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

export interface CameraHealth {
  id: number;
  reachable: boolean;
  output?: string;
  name?: string;
  ip?: string;
}

export function useCameras() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<Record<number, CameraHealth | undefined>>({});

  const fetchCameras = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/cameras`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCameras(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Erro ao buscar câmeras');
    } finally {
      setLoading(false);
    }
  };

  const testCamera = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/cameras/${id}/health`);
      const data = await res.json();
      setHealth((prev) => ({ ...prev, [id]: data }));
      return data as CameraHealth;
    } catch (e) {
      const failed: CameraHealth = { id, reachable: false };
      setHealth((prev) => ({ ...prev, [id]: failed }));
      return failed;
    }
  };

  useEffect(() => {
    fetchCameras();
  }, []);

  return { cameras, loading, error, health, fetchCameras, testCamera };
}
