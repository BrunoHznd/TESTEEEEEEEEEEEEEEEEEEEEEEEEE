import React, { useState } from 'react';
import { MapPin, RefreshCw, AlertTriangle, CheckCircle2, Wifi, ChevronDown, ChevronUp } from 'lucide-react';
import { useAgentSites } from '../hooks/useAgentSites';
import { AgentSiteSummary } from '../types';
import { toast } from 'react-hot-toast';
import PingTargetsManager from './PingTargetsManager';
import Speedometer from './Speedometer';

function StatusPill({ status }: { status: AgentSiteSummary['status'] }) {
  const base = 'px-2 py-0.5 rounded-full text-xs font-semibold';
  if (status === 'ok') return <span className={`${base} bg-green-100 text-green-800`}>OK</span>;
  if (status === 'degraded') return <span className={`${base} bg-yellow-100 text-yellow-800`}>Degradado</span>;
  return <span className={`${base} bg-red-100 text-red-800`}>Offline</span>;
}

export const AgentSitesTab: React.FC = () => {
  const { 
    summaries, 
    loading, 
    error, 
    fetchStatus, 
    testNetwork, 
    testAllNetworks, 
    testingSites,
    pingTargets,
    fetchPingTargets,
    savePingTargets,
  } = useAgentSites(5000);
  
  const [isTestingAll, setIsTestingAll] = useState(false);
  const [expandedSites, setExpandedSites] = useState<Record<string, boolean>>({});

  // Carrega os alvos de ping quando um site é expandido
  const handleToggleExpand = async (siteName: string) => {
    const isExpanded = !expandedSites[siteName];
    setExpandedSites(prev => ({ ...prev, [siteName]: isExpanded }));
    
    if (isExpanded) {
      try {
        await fetchPingTargets(siteName);
      } catch (error) {
        console.error('Erro ao carregar alvos de ping:', error);
      }
    }
  };

  const handleTestNetwork = async (siteName: string) => {
    try {
      await testNetwork(siteName);
      toast.success(`Teste de rede iniciado para ${siteName}`);
    } catch (error) {
      toast.error(`Erro ao testar rede de ${siteName}`);
    }
  };

  const handleTestAllNetworks = async () => {
    setIsTestingAll(true);
    try {
      const results = await testAllNetworks();
      const successCount = results.filter(r => r.success).length;
      toast.success(`Testes concluídos: ${successCount} de ${results.length} com sucesso`);
    } catch (error) {
      toast.error('Erro ao testar redes');
    } finally {
      setIsTestingAll(false);
    }
  };

  const handleSavePingTargets = async (siteName: string, targets: Array<{ name: string; ip: string }>) => {
    try {
      await savePingTargets(siteName, targets);
      toast.success(`Alvos de ping atualizados para ${siteName}`);
      return true;
    } catch (error) {
      toast.error(`Erro ao salvar alvos de ping para ${siteName}`);
      return false;
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Monitoramento de Rede por Localidade</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleTestAllNetworks} 
            disabled={isTestingAll || summaries.length === 0}
            className={`inline-flex items-center px-3 py-1.5 text-sm rounded-md ${
              isTestingAll || summaries.length === 0
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            <Wifi className="w-4 h-4 mr-1" />
            {isTestingAll ? 'Testando...' : 'Testar Todas as Redes'}
          </button>
          <button 
            onClick={fetchStatus} 
            disabled={loading}
            className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> 
            Atualizar
          </button>
        </div>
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
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {summaries.map((s) => (
                <React.Fragment key={s.site}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleToggleExpand(s.site)}
                          className="text-gray-500 hover:text-gray-700"
                          aria-label={expandedSites[s.site] ? 'Recolher' : 'Expandir'}
                        >
                          {expandedSites[s.site] ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        <span>{s.site}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-700">{s.host ?? '-'}</td>
                    <td className="px-4 py-2"><StatusPill status={s.status} /></td>
                    <td className="px-4 py-2 text-gray-700">
                      {s.camera_up}/{s.camera_total}
                      {pingTargets[s.site]?.length > 0 && (
                        <span className="ml-1 text-xs text-gray-500">
                          +{pingTargets[s.site]?.length} alvos
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                      {s.last_report_at 
                        ? new Date(s.last_report_at).toLocaleString() 
                        : 'Nunca'}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium space-x-1">
                      <button
                        onClick={() => handleTestNetwork(s.site)}
                        disabled={testingSites[s.site]}
                        className={`inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded ${
                          testingSites[s.site]
                            ? 'bg-gray-100 text-gray-500 cursor-wait'
                            : 'text-blue-700 bg-blue-100 hover:bg-blue-200'
                        }`}
                        title="Testar rede desta localidade"
                      >
                        <Wifi className="w-3 h-3 mr-1" />
                        {testingSites[s.site] ? 'Testando...' : 'Testar Rede'}
                      </button>
                    </td>
                  </tr>
                  {expandedSites[s.site] && (
                    <tr>
                      <td colSpan={6} className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                        <div className="max-w-4xl mx-auto">
                          {/* Velocímetros de Download/Upload */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                            <div className="bg-white rounded-lg shadow p-4 border">
                              <Speedometer
                                label="DOWNLOAD"
                                value={(s as any)?.download_mbps ?? null}
                                max={1000}
                                color="emerald"
                              />
                            </div>
                            <div className="bg-white rounded-lg shadow p-4 border">
                              <Speedometer
                                label="UPLOAD"
                                value={(s as any)?.upload_mbps ?? null}
                                max={1000}
                                color="blue"
                              />
                            </div>
                          </div>

                          <PingTargetsManager
                            initialTargets={pingTargets[s.site] || []}
                            onSave={async (targets) => {
                              return handleSavePingTargets(s.site, targets);
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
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
