import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';

interface PingTarget {
  id: string;
  name: string;
  ip: string;
}

interface PingTargetsManagerProps {
  initialTargets?: Array<{ name: string; ip: string }>;
  onSave?: (targets: Array<{ name: string; ip: string }>) => Promise<boolean>;
}

export const PingTargetsManager: React.FC<PingTargetsManagerProps> = ({
  initialTargets = [],
  onSave,
}) => {
  const [targets, setTargets] = useState<PingTarget[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTarget, setNewTarget] = useState<{ name: string; ip: string }>({ name: '', ip: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inicializa os alvos com os valores iniciais
  useEffect(() => {
    if (initialTargets) {
      setTargets(
        initialTargets.map((t) => ({
          id: Math.random().toString(36).substr(2, 9),
          ...t,
        }))
      );
    }
  }, [initialTargets]);

  const handleAddTarget = () => {
    if (!newTarget.name.trim() || !newTarget.ip.trim()) {
      setError('Nome e IP são obrigatórios');
      return;
    }

    // Validação simples de IP
    const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    if (!ipRegex.test(newTarget.ip)) {
      setError('Formato de IP inválido');
      return;
    }

    setTargets([
      ...targets,
      {
        id: Math.random().toString(36).substr(2, 9),
        name: newTarget.name.trim(),
        ip: newTarget.ip.trim(),
      },
    ]);
    setNewTarget({ name: '', ip: '' });
    setIsAdding(false);
    setError(null);
  };

  const handleRemoveTarget = (id: string) => {
    setTargets(targets.filter((t) => t.id !== id));
  };

  const handleSave = async () => {
    if (!onSave) return;
    
    setIsSaving(true);
    try {
      await onSave(targets.map(({ name, ip }) => ({ name, ip })));
    } catch (err) {
      setError('Erro ao salvar os alvos de ping');
      console.error('Erro ao salvar alvos:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-6 border-t border-gray-200 pt-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-md font-medium text-gray-900">Alvos de Ping</h3>
        {!isAdding ? (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Adicionar IP
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewTarget({ name: '', ip: '' });
              setError(null);
            }}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Cancelar
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-4 rounded-md mb-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="target-name" className="block text-sm font-medium text-gray-700">
                Nome
              </label>
              <input
                type="text"
                id="target-name"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="Ex: Câmera Principal"
                value={newTarget.name}
                onChange={(e) => setNewTarget({ ...newTarget, name: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="target-ip" className="block text-sm font-medium text-gray-700">
                Endereço IP
              </label>
              <input
                type="text"
                id="target-ip"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="Ex: 192.168.1.100"
                value={newTarget.ip}
                onChange={(e) => setNewTarget({ ...newTarget, ip: e.target.value })}
              />
            </div>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleAddTarget}
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Adicionar
            </button>
          </div>
        </div>
      )}

      {targets.length > 0 ? (
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                  Nome
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  IP
                </th>
                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {targets.map((target) => (
                <tr key={target.id}>
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                    {target.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <code className="bg-gray-100 px-2 py-1 rounded">{target.ip}</code>
                  </td>
                  <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                    <button
                      type="button"
                      onClick={() => handleRemoveTarget(target.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {onSave && (
            <div className="bg-gray-50 px-4 py-3 text-right sm:px-6">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="-ml-1 mr-2 h-4 w-4" />
                    Salvar alterações
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum alvo de ping</h3>
          <p className="mt-1 text-sm text-gray-500">Adicione um IP para começar a monitorar.</p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="-ml-1 mr-2 h-5 w-5" />
              Adicionar IP
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PingTargetsManager;
