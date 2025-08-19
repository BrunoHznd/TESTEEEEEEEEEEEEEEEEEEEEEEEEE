import React from 'react';
import { Wifi, Activity, Server, Globe } from 'lucide-react';
import { NetworkInfo } from '../types';
import { NetworkMonitor } from './NetworkMonitor';

interface NetworkTabProps {
  networkInfo: NetworkInfo;
}

export const NetworkTab: React.FC<NetworkTabProps> = ({ networkInfo }) => {
  return (
    <div className="space-y-8">
      {/* Header da Aba de Rede */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Wifi className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Monitoramento de Rede</h2>
              <p className="text-gray-600">Agente ativo coletando dados da rede em tempo real</p>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold ${
              networkInfo.isOnline 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                networkInfo.isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'
              }`}></div>
              <span>{networkInfo.isOnline ? 'Conectado' : 'Desconectado'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Estatísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <p className={`text-2xl font-bold ${
                networkInfo.isOnline ? 'text-green-600' : 'text-red-600'
              }`}>
                {networkInfo.isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
            <Activity className={`w-8 h-8 ${
              networkInfo.isOnline ? 'text-green-500' : 'text-red-500'
            }`} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tipo de Rede</p>
              <p className="text-2xl font-bold text-gray-900">
                {networkInfo.effectiveType.toUpperCase()}
              </p>
            </div>
            <Globe className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Download</p>
              <p className="text-2xl font-bold text-gray-900">
                {networkInfo.downlink > 0 ? `${networkInfo.downlink} Mbps` : 'N/A'}
              </p>
            </div>
            <Server className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Latência</p>
              <p className="text-2xl font-bold text-gray-900">
                {networkInfo.rtt > 0 ? `${networkInfo.rtt}ms` : 'N/A'}
              </p>
            </div>
            <Activity className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Monitor de Rede Detalhado */}
      <NetworkMonitor networkInfo={networkInfo} />

      {/* Informações Técnicas */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações do Agente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Servidor Central:</span>
              <span className="text-sm text-gray-900 font-mono">92.113.38.123:3999</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Endpoint:</span>
              <span className="text-sm text-gray-900 font-mono">/network-data</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Frequência de Envio:</span>
              <span className="text-sm text-gray-900">10 segundos</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Método:</span>
              <span className="text-sm text-gray-900">POST</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Formato de Dados:</span>
              <span className="text-sm text-gray-900">JSON</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Timeout:</span>
              <span className="text-sm text-gray-900">5 segundos</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Agent ID:</span>
              <span className="text-sm text-gray-900 font-mono">agent-{Date.now()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Versão:</span>
              <span className="text-sm text-gray-900">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">User Agent:</span>
              <span className="text-sm text-gray-900 truncate">
                {navigator.userAgent.substring(0, 30)}...
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Localização:</span>
              <span className="text-sm text-gray-900">{window.location.hostname}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Timezone:</span>
              <span className="text-sm text-gray-900">
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Plataforma:</span>
              <span className="text-sm text-gray-900">{navigator.platform}</span>
            </div>
          </div>
        </div>
        
        {/* Status de Conexão com Servidor */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Status da Conexão com Servidor</h4>
          <div className="text-xs text-gray-600 space-y-1">
            <p>• O agente envia dados automaticamente a cada 10 segundos</p>
            <p>• Verifique o console do navegador para logs detalhados</p>
            <p>• Certifique-se de que o servidor aceita requisições CORS</p>
            <p>• Endpoint: POST http://92.113.38.123:3999/network-data</p>
          </div>
        </div>
      </div>
    </div>
  );
};