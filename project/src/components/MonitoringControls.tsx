import React from 'react';
import { Play, Pause, RefreshCw } from 'lucide-react';

interface MonitoringControlsProps {
  isMonitoring: boolean;
  onToggleMonitoring: (enabled: boolean) => void;
  onRefreshAll: () => void;
  siteCount: number;
}

export const MonitoringControls: React.FC<MonitoringControlsProps> = ({
  isMonitoring,
  onToggleMonitoring,
  onRefreshAll,
  siteCount
}) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Controles de Monitoramento</h2>
          <p className="text-sm text-gray-500">
            {siteCount} site{siteCount !== 1 ? 's' : ''} cadastrado{siteCount !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
          isMonitoring 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {isMonitoring ? 'Monitorando' : 'Parado'}
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          onClick={() => onToggleMonitoring(!isMonitoring)}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 ${
            isMonitoring
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isMonitoring ? (
            <>
              <Pause className="w-5 h-5" />
              <span>Parar Monitoramento</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Iniciar Monitoramento</span>
            </>
          )}
        </button>

        <button
          onClick={onRefreshAll}
          className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all duration-300 flex items-center space-x-2"
          disabled={siteCount === 0}
        >
          <RefreshCw className="w-5 h-5" />
          <span>Atualizar</span>
        </button>
      </div>
    </div>
  );
};