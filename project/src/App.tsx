import React, { useRef, useEffect } from 'react';
import { Monitor, FileText } from 'lucide-react';
// @ts-ignore: No type definitions for html2canvas
import html2canvas from 'html2canvas';
// @ts-ignore: No type definitions for jsPDF
import { jsPDF } from 'jspdf';
import { useSiteMonitor } from './hooks/useSiteMonitor';
import { useNetworkMonitor } from './hooks/useNetworkMonitor';
import { TabNavigation } from './components/TabNavigation';
import { SitesTab } from './components/SitesTab';
import { NetworkTab } from './components/NetworkTab';
import { useUsers } from './hooks/useUsers';
import { UsersTab } from './components/UsersTab';
import { CamerasTab } from './components/CamerasTab';
import { useCameras } from './hooks/useCameras';
import { BotsTab } from './components/BotsTab';
import { useBots } from './hooks/useBots';
import { AgentSitesTab } from './components/AgentSitesTab';
import { useAgentSites } from './hooks/useAgentSites';

function App() {
  const [showReportOptions, setShowReportOptions] = React.useState(false);
  const [selectedSections, setSelectedSections] = React.useState<string[]>(['sites','agents','users','cameras','bots','network']);
  const reportButtonRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showReportOptions && reportButtonRef.current && !reportButtonRef.current.contains(event.target as Node)) {
        setShowReportOptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showReportOptions]);

  const toggleReportOptions = () => {
    setShowReportOptions((prev) => !prev);
  };

  const generatePdfReport = () => {
    // Hide sections not selected
    const allSections = ['sites','agents','users','cameras','bots','network'];
    const hiddenElements: {el: HTMLElement; originalDisplay: string}[] = [];
    allSections.forEach((sec) => {
      const el = document.getElementById(`section-${sec}`);
      if (el) {
        if (!selectedSections.includes(sec)) {
          hiddenElements.push({ el, originalDisplay: el.style.display });
          el.style.display = 'none';
        }
      }
    });
    if (!appRef.current) {
      console.warn('App ref not available');
      return;
    }
    html2canvas(appRef.current)
      .then((canvas: HTMLCanvasElement) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [canvas.width, canvas.height]
        });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`relatorio-${new Date().toISOString().slice(0,10)}.pdf`);
      })
      .catch((err: unknown) => {
        console.error('Erro ao gerar relatório PDF:', err);
      })
      .finally(() => {
        // Restore hidden sections
        hiddenElements.forEach(({ el, originalDisplay }) => {
          el.style.display = originalDisplay;
        });
        setShowReportOptions(false);
      });
  };


  const generatePngReport = () => {
    // Hide sections not selected
    const allSections = ['sites','agents','users','cameras','bots','network'];
    const hiddenElements: {el: HTMLElement; originalDisplay: string}[] = [];
    allSections.forEach((sec) => {
      const el = document.getElementById(`section-${sec}`);
      if (el) {
        if (!selectedSections.includes(sec)) {
          hiddenElements.push({ el, originalDisplay: el.style.display });
          el.style.display = 'none';
        }
      }
    });
    if (!appRef.current) {
      console.warn('App ref not available');
      return;
    }
    html2canvas(appRef.current)
      .then((canvas: HTMLCanvasElement) => {
        canvas.toBlob((blob: Blob | null) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `relatorio-${new Date().toISOString().slice(0,10)}.png`;
          link.click();
          URL.revokeObjectURL(url);
        }, 'image/png');
      })
      .catch((err: unknown) => {
        console.error('Erro ao gerar relatório PNG:', err);
      })
      .finally(() => {
        hiddenElements.forEach(({ el, originalDisplay }) => {
          el.style.display = originalDisplay;
        });
        setShowReportOptions(false);
      });
  };

  const { sites, isMonitoring, addSite, removeSite, setIsMonitoring, checkAllSites } = useSiteMonitor();
  const networkInfo = useNetworkMonitor();
  const { users, isLoading: isLoadingUsers } = useUsers();
  const { cameras } = useCameras();
  const { bots } = useBots();
  const { summaries: agentSummaries } = useAgentSites(30000);
  const [activeTab, setActiveTab] = React.useState<'sites' | 'network' | 'users' | 'cameras' | 'bots' | 'agents'>('sites');

  const appRef = useRef<HTMLDivElement>(null);
  // Moved appRef definition here so it is available to report functions defined above

  return (
    <div ref={appRef} className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">

            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Monitor className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard de Monitoramento</h1>
                <p className="text-sm text-gray-500">
                  Sistema completo de monitoramento de sites e rede
                </p>
              </div>
            </div>
            {/* Botão Gerar Relatório */}
            <div className="relative inline-block" ref={reportButtonRef}>
              <button
                onClick={toggleReportOptions}
                className="flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <FileText className="w-4 h-4 mr-2" />
                Gerar Relatório
              </button>
              {showReportOptions && (
                <div className="bg-white border border-gray-200 rounded shadow-lg p-2 z-10">
                  <p className="font-semibold mb-2">Selecione seções para o relatório:</p>
                  <div className="flex flex-col space-y-1">
                    {['sites','agents','users','cameras','bots','network'].map((sec) => (
                      <label key={sec} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedSections.includes(sec)}
                          onChange={() => {
                            setSelectedSections((prev) =>
                              prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]
                            );
                          }}
                          className="mr-2"
                        />
                        {(() => {
                          switch (sec) {
                            case 'sites': return 'Monitoramento de Sites';
                            case 'agents': return 'Localidades';
                            case 'users': return 'Usuários Auvo';
                            case 'cameras': return 'Câmeras';
                            case 'bots': return 'Bots';
                            case 'network': return 'Monitoramento de Rede';
                            default: return sec;
                          }
                        })()}
                      </label>
                    ))}
                  </div>
                  <div className="mt-2 flex space-x-2">
                    <button
                      onClick={generatePdfReport}
                      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      PDF
                    </button>
                    <button
                      onClick={generatePngReport}
                      className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700"
                    >
                      PNG
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <TabNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        siteCount={sites.length}
        networkStatus={networkInfo.isOnline}
        userCount={users.length}
        cameraCount={cameras.length}
        botCount={bots.length}
        agentSiteCount={agentSummaries.length}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Content */}
        {activeTab === 'sites' ? (
          <div id="section-sites"><SitesTab
            sites={sites}
            isMonitoring={isMonitoring}
            onAddSite={addSite}
            onRemoveSite={removeSite}
            onToggleMonitoring={setIsMonitoring}
            onRefreshAll={checkAllSites}
          /></div>
        ) : activeTab === 'agents' ? (
          <div id="section-agents"><AgentSitesTab /></div>
        ) : activeTab === 'network' ? (
          <div id="section-network"><NetworkTab networkInfo={networkInfo} /></div>
        ) : activeTab === 'users' ? (
          <div id="section-users"><UsersTab users={users} loading={isLoadingUsers} /></div>
        ) : activeTab === 'cameras' ? (
          <div id="section-cameras"><CamerasTab /></div>
        ) : (
          <div id="section-bots"><BotsTab /></div>
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            <p>
              Dashboard de Monitoramento • Agente ativo • 
              Última atualização: {new Date().toLocaleTimeString('pt-BR')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;