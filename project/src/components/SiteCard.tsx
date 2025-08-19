import React from 'react';
import { Site } from '../types';
import { Globe, Trash2, Activity, Clock, TrendingUp } from 'lucide-react';

interface SiteCardProps {
  site: Site;
  onRemove: (id: string) => void;
}

export const SiteCard: React.FC<SiteCardProps> = ({ site, onRemove }) => {
  const getStatusColor = () => {
    switch (site.status) {
      case 'online': return 'text-green-500 bg-green-50';
      case 'offline': return 'text-red-500 bg-red-50';
      case 'checking': return 'text-blue-500 bg-blue-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  const getStatusText = () => {
    switch (site.status) {
      case 'online': return 'Online';
      case 'offline': return 'Offline';
      case 'checking': return 'Verificando...';
      default: return 'Desconhecido';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all duration-300 border-l-4 border-gray-200 hover:border-blue-400">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Globe className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{site.name}</h3>
            <p className="text-sm text-gray-500 truncate max-w-48">{site.url}</p>
          </div>
        </div>
        <button
          onClick={() => onRemove(site.id)}
          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          title="Remover site"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">Status</span>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
            <div className={`w-2 h-2 rounded-full ${
              site.status === 'online' ? 'bg-green-500' : 
              site.status === 'offline' ? 'bg-red-500' : 
              'bg-blue-500 animate-pulse'
            }`}></div>
            <span>{getStatusText()}</span>
          </div>
        </div>

        {site.responseTime && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-600">Tempo de Resposta</span>
            </div>
            <span className="text-sm text-gray-900 font-semibold">{site.responseTime}ms</span>
          </div>
        )}

        {site.statusCode && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Código HTTP</span>
            <span className={`text-sm font-semibold ${
              site.statusCode >= 200 && site.statusCode < 300 ? 'text-green-600' : 
              site.statusCode >= 400 ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {site.statusCode}
            </span>
          </div>
        )}

        {site.checkContent && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Conteúdo</span>
            <div className="text-right">
              {site.errorMessage && site.errorMessage.includes('CORS') ? (
                <div>
                  <span className="text-sm font-semibold text-yellow-600">
                    Não verificável
                  </span>
                  <p className="text-xs text-yellow-600">CORS bloqueado</p>
                </div>
              ) : (
                <span className={`text-sm font-semibold ${
                  site.contentFound ? 'text-green-600' : 'text-red-600'
                }`}>
                  {site.contentFound ? 'Encontrado' : 'Não encontrado'}
                </span>
              )}
            </div>
          </div>
        )}

        {site.errorMessage && (
          <div className={`mt-3 p-2 rounded border ${
            site.errorMessage.includes('CORS') 
              ? 'bg-blue-50 border-blue-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <p className="text-xs font-medium ${
              site.errorMessage.includes('CORS') ? 'text-blue-700' : 'text-red-700'
            }">
              {site.errorMessage.includes('CORS') ? 'Informação:' : 'Erro:'}
            </p>
            <p className={`text-xs ${
              site.errorMessage.includes('CORS') ? 'text-blue-700' : 'text-red-600'
            }`}>
              {site.errorMessage}
            </p>
            {site.errorMessage.includes('CORS') && (
              <div className="text-xs text-blue-600 mt-2 space-y-1">
                <p>ℹ️ Site está funcionando normalmente</p>
                <p>🔒 Política de segurança impede verificação de conteúdo</p>
                <p>✅ Monitoramento de disponibilidade ativo</p>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600">Uptime</span>
          </div>
          <span className={`text-sm font-semibold ${
            site.uptime >= 98 ? 'text-green-600' : 
            site.uptime >= 90 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {site.uptime}%
          </span>
        </div>

        {site.expectedContent && (
          <div className={`mt-3 p-2 rounded border ${
            site.errorMessage && site.errorMessage.includes('CORS')
              ? 'bg-gray-50 border-gray-200'
              : 'bg-blue-50 border-blue-200'
          }`}>
            <p className={`text-xs font-medium ${
              site.errorMessage && site.errorMessage.includes('CORS')
                ? 'text-gray-600'
                : 'text-blue-700'
            }`}>
              {site.errorMessage && site.errorMessage.includes('CORS') 
                ? 'Texto configurado (não verificável):' 
                : 'Verificando texto:'
              }
            </p>
            <p className={`text-xs font-mono ${
              site.errorMessage && site.errorMessage.includes('CORS')
                ? 'text-gray-500'
                : 'text-blue-600'
            }`}>
              "{site.expectedContent}"
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Activity className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600">Última Verificação</span>
          </div>
          <span className="text-sm text-gray-900">
            {site.lastChecked.toLocaleTimeString('pt-BR', { 
              hour: '2-digit', 
              minute: '2-digit',
              second: '2-digit'
            })}
          </span>
        </div>
      </div>
    </div>
  );
};