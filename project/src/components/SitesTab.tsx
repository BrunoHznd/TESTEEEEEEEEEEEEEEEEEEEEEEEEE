import React from 'react';
import { Globe } from 'lucide-react';
import { Site } from '../types';
import { SiteCard } from './SiteCard';
import { AddSiteForm } from './AddSiteForm';
import { MonitoringControls } from './MonitoringControls';

interface SitesTabProps {
  sites: Site[];
  isMonitoring: boolean;
  onAddSite: (name: string, url: string, expectedContent?: string) => void;
  onRemoveSite: (id: string) => void;
  onToggleMonitoring: (enabled: boolean) => void;
  onRefreshAll: () => void;
}

export const SitesTab: React.FC<SitesTabProps> = ({
  sites,
  isMonitoring,
  onAddSite,
  onRemoveSite,
  onToggleMonitoring,
  onRefreshAll
}) => {
  return (
    <div className="space-y-8">
      {/* Controles de Monitoramento */}
      <MonitoringControls
        isMonitoring={isMonitoring}
        onToggleMonitoring={onToggleMonitoring}
        onRefreshAll={onRefreshAll}
        siteCount={sites.length}
      />

      {/* Formulário para Adicionar Site */}
      <AddSiteForm onAddSite={onAddSite} />

      {/* Lista de Sites */}
      {sites.length > 0 ? (
        <div>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Sites Monitorados</h2>
            <p className="text-gray-600">
              {sites.length} site{sites.length !== 1 ? 's' : ''} sendo monitorado{sites.length !== 1 ? 's' : ''}
              {isMonitoring && ' • Verificação automática a cada 10 segundos'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {sites.map((site) => (
              <SiteCard
                key={site.id}
                site={site}
                onRemove={onRemoveSite}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <div className="p-4 bg-blue-100 rounded-full inline-block mb-4">
            <Globe className="w-12 h-12 text-blue-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Nenhum site cadastrado
          </h3>
          <p className="text-gray-500 mb-6">
            Adicione seus sites para começar a monitorar sua disponibilidade em tempo real.
          </p>
          <div className="text-sm text-gray-400 space-y-1">
            <p>• Monitoramento automático a cada 10 segundos</p>
            <p>• Relatórios de uptime e tempo de resposta</p>
            <p>• Notificações de status em tempo real</p>
            <p>• Histórico de disponibilidade</p>
          </div>
        </div>
      )}
    </div>
  );
};