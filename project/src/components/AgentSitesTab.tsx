import React from 'react';
import { MapPin, RefreshCw, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { useAgentSites } from '../hooks/useAgentSites';
import { AgentSiteSummary } from '../types';

function StatusPill({ status }: { status: AgentSiteSummary['status'] }) {
  const base = 'px-2 py-0.5 rounded-full text-xs font-semibold';
  if (status === 'ok') return <span className={`${base} bg-green-100 text-green-800`}>OK</span>;
  if (status === 'degraded') return <span className={`${base} bg-yellow-100 text-yellow-800`}>Degradado</span>;
  return <span className={`${base} bg-red-100 text-red-800`}>Offline</span>;
}

export const AgentSitesTab: React.FC = () => {
  const { summaries, loading, error, fetchStatus } = useAgentSites(30000);

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Localidades (Agentes)</h2>
        </div>
        <button onClick={fetchStatus} className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
          <RefreshCw className="w-4 h-4 mr-1" /> Atualizar
        </button>
      </div>

      {loading && <div className="text-gray-500">Carregando...</div>}
      {error && (
        <div className="text-red-600 flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {summaries.length === 0 ? (
        <div className="text-gray-500 text-sm">
          Nenhuma localidade encontrada. Cadastre câmeras por site no arquivo <code>cameras.json</code> (campo <code>site</code>) e execute o agente em cada local.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Host</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Câmeras</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Último relatório</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {summaries.map((s) => (
                <tr key={s.site}>
                  <td className="px-4 py-2 font-medium text-gray-900">{s.site}</td>
                  <td className="px-4 py-2 text-gray-700">{s.host ?? '-'}</td>
                  <td className="px-4 py-2"><StatusPill status={s.status} /></td>
                  <td className="px-4 py-2 text-gray-700">{s.camera_up}/{s.camera_total}</td>
                  <td className="px-4 py-2 text-gray-700 flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{s.last_report_at ? new Date(s.last_report_at).toLocaleString('pt-BR') : '-'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500 flex items-center space-x-2">
        <CheckCircle2 className="w-4 h-4" />
        <span>Os agentes enviam relatórios a cada 60s (configurável no servidor ou no agente).</span>
      </div>
    </div>
  );
};
