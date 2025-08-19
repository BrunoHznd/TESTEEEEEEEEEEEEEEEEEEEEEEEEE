import React, { useEffect, useState } from 'react';
import { NetworkInfo } from '../types';
import { Wifi, WifiOff, Activity, Gauge, Clock, Send, AlertTriangle, Settings } from 'lucide-react';

interface NetworkMonitorProps {
  networkInfo: NetworkInfo;
}

export const NetworkMonitor: React.FC<NetworkMonitorProps> = ({ networkInfo }) => {
  const [lastSentData, setLastSentData] = useState<Date | null>(null);
  const [sendingData, setSendingData] = useState(false);
  const [sendingEnabled, setSendingEnabled] = useState(false);
  const [corsError, setCorsError] = useState(false);

  // Simular envio de dados para servidor central a cada 10 segundos
  useEffect(() => {
    if (!sendingEnabled) return;

    const sendNetworkData = async () => {
      if (!sendingEnabled) return;
      
      setSendingData(true);
      setCorsError(false);
      
      try {
        // Dados coletados pelo agente
        const dataToSend = {
          timestamp: new Date().toISOString(),
          agentId: `agent-${Date.now()}`, // ID único do agente
          isOnline: networkInfo.isOnline,
          effectiveType: networkInfo.effectiveType,
          downlink: networkInfo.downlink,
          rtt: networkInfo.rtt,
          userAgent: navigator.userAgent,
          location: window.location.hostname,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          platform: navigator.platform,
          cookieEnabled: navigator.cookieEnabled,
          onlineStatus: navigator.onLine,
          screenResolution: `${screen.width}x${screen.height}`,
          colorDepth: screen.colorDepth
        };

        console.log('Enviando dados para servidor 92.113.38.123:3999:', dataToSend);
        
        // Enviar dados para o servidor central
        const response = await fetch('http://92.113.38.123:3999/network-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'NetworkMonitorAgent/1.0',
            'X-Agent-Version': '1.0.0',
            'X-Agent-Location': window.location.hostname
          },
          body: JSON.stringify(dataToSend),
          // Timeout de 5 segundos
          signal: AbortSignal.timeout(5000)
        });

        if (response.ok) {
          console.log('Dados enviados com sucesso para o servidor central');
          const responseData = await response.json();
          console.log('✅ Resposta do servidor:', responseData);
        } else {
          console.error('❌ Erro na resposta do servidor:', response.status, response.statusText);
        }
        
        setLastSentData(new Date());
      } catch (error) {
        console.error('❌ Erro ao enviar dados para servidor 92.113.38.123:3999:', error);
        setCorsError(true);
        
        // Se for erro de CORS, mostrar mensagem específica
        if (error instanceof TypeError && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
          console.warn('⚠️ Possível erro de CORS. Verifique se o servidor permite requisições do domínio atual.');
          console.warn('💡 Dica: Configure CORS no servidor 92.113.38.123:3999 para permitir requisições de:', window.location.origin);
          console.warn('🔧 Exemplo de configuração CORS para Express.js:');
          console.warn(`
app.use(cors({
  origin: ['${window.location.origin}', 'http://localhost:5173', 'https://seu-dominio.com'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'User-Agent', 'X-Agent-Version']
}));`);
        }
      } finally {
        setSendingData(false);
      }
    };

    // Enviar dados imediatamente
    sendNetworkData();

    // Configurar interval para enviar a cada 10 segundos
    const interval = setInterval(sendNetworkData, 10000);

    return () => clearInterval(interval);
  }, [networkInfo, sendingEnabled]);

  const getConnectionQuality = () => {
    if (!networkInfo.isOnline) return 'offline';
    if (networkInfo.effectiveType === '4g' || networkInfo.downlink > 10) return 'excellent';
    if (networkInfo.effectiveType === '3g' || networkInfo.downlink > 1.5) return 'good';
    return 'poor';
  };

  const getQualityColor = () => {
    const quality = getConnectionQuality();
    switch (quality) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'poor': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'offline': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getQualityText = () => {
    const quality = getConnectionQuality();
    switch (quality) {
      case 'excellent': return 'Excelente';
      case 'good': return 'Boa';
      case 'poor': return 'Ruim';
      case 'offline': return 'Offline';
      default: return 'Desconhecida';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            {networkInfo.isOnline ? (
              <Wifi className="w-6 h-6 text-purple-600" />
            ) : (
              <WifiOff className="w-6 h-6 text-red-600" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Monitor de Rede</h2>
            <p className="text-sm text-gray-500">Agente de monitoramento ativo</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSendingEnabled(!sendingEnabled)}
            className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              sendingEnabled 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{sendingEnabled ? 'Ativo' : 'Pausado'}</span>
          </button>
          
          {sendingData && (
            <div className="flex items-center space-x-1 text-blue-600">
              <Send className="w-4 h-4 animate-pulse" />
              <span className="text-sm font-medium">Enviando...</span>
            </div>
          )}
          
          {corsError && (
            <div className="flex items-center space-x-1 text-red-600">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-medium">Erro CORS</span>
            </div>
          )}
          
          <div className={`w-3 h-3 rounded-full ${networkInfo.isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
        </div>
      </div>

      {corsError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-red-800 mb-2">Erro de CORS Detectado</h3>
              <p className="text-sm text-red-700 mb-3">
                O servidor <code className="bg-red-100 px-1 rounded">92.113.38.123:3999</code> não está 
                configurado para aceitar requisições deste domínio.
              </p>
              <div className="text-xs text-red-600 space-y-1">
                <p><strong>Solução:</strong> Configure CORS no seu servidor backend:</p>
                <pre className="bg-red-100 p-2 rounded text-xs overflow-x-auto">
{`app.use(cors({
  origin: ['${window.location.origin}'],
  methods: ['POST'],
  allowedHeaders: ['Content-Type']
}));`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className={`p-4 rounded-lg border ${getQualityColor()}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span className="font-medium">Qualidade</span>
            </div>
            <span className="font-bold text-lg">{getQualityText()}</span>
          </div>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Gauge className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Tipo</span>
            </div>
            <span className="font-bold text-lg text-blue-800">
              {networkInfo.effectiveType.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between py-2">
          <span className="text-sm font-medium text-gray-600">Status da Conexão</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            networkInfo.isOnline 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {networkInfo.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {networkInfo.downlink > 0 && (
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-gray-600">Velocidade de Download</span>
            <span className="text-sm font-semibold text-gray-900">
              {networkInfo.downlink} Mbps
            </span>
          </div>
        )}

        {networkInfo.rtt > 0 && (
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-gray-600">Latência (RTT)</span>
            <span className="text-sm font-semibold text-gray-900">
              {networkInfo.rtt}ms
            </span>
          </div>
        )}

        <div className="flex items-center justify-between py-2">
          <span className="text-sm font-medium text-gray-600">Última Atualização</span>
          <span className="text-sm text-gray-900">
            {networkInfo.lastUpdated.toLocaleTimeString('pt-BR', { 
              hour: '2-digit', 
              minute: '2-digit',
              second: '2-digit'
            })}
          </span>
        </div>

        {lastSentData && (
          <div className="flex items-center justify-between py-2 border-t pt-4">
            <div className="flex items-center space-x-2">
              <Send className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-600">
                Último Envio {sendingEnabled ? '' : '(Pausado)'}
              </span>
            </div>
            <span className="text-sm text-gray-900">
              {lastSentData.toLocaleTimeString('pt-BR', { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
              })}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between py-2">
          <span className="text-sm font-medium text-gray-600">Status do Agente</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            sendingEnabled && !corsError
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {sendingEnabled ? (corsError ? 'Erro de Conexão' : 'Funcionando') : 'Pausado'}
          </span>
        </div>
      </div>
    </div>
  );
};