import React from 'react';
import { Camera as CameraIcon, RefreshCw, Signal } from 'lucide-react';
import { useCameras } from '../hooks/useCameras';
import { Camera } from '../types';

export const CamerasTab: React.FC = () => {
  const { cameras, loading, error, health, fetchCameras, testCamera } = useCameras();

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <CameraIcon className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Câmeras</h2>
        </div>
        <button onClick={fetchCameras} className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
          <RefreshCw className="w-4 h-4 mr-1" /> Atualizar lista
        </button>
      </div>

      {loading && <div className="text-gray-500">Carregando...</div>}
      {error && <div className="text-red-600">{error}</div>}

      {cameras.length === 0 ? (
        <div className="text-gray-500 text-sm">Nenhuma câmera configurada. Edite o arquivo cameras.json na raiz do projeto.</div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {cameras.map((c: Camera) => {
            const h = health[c.id];
            const reachable = h?.reachable;
            return (
              <li key={c.id} className="py-3 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-gray-900">{c.name}</div>
                  <div className="text-sm text-gray-500">IP: {c.ip}</div>
                  {h && (
                    <div className={`text-xs mt-1 ${reachable ? 'text-green-700' : 'text-red-700'}`}>{reachable ? 'Alcance OK' : 'Sem resposta'}{h?.output ? ' • ' + h.output : ''}</div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => testCamera(c.id)} className="inline-flex items-center px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md">
                    <Signal className="w-4 h-4 mr-1" /> Testar agora
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
