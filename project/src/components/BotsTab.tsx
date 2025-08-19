import React from 'react';
import { Bot as BotIcon, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useBots } from '../hooks/useBots';
import { Bot } from '../types';

export const BotsTab: React.FC = () => {
  const { bots, loading, error, health, fetchBots, testBot } = useBots();

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <BotIcon className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Bots</h2>
        </div>
        <button onClick={fetchBots} className="inline-flex items-center px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md">
          <RefreshCw className="w-4 h-4 mr-1" /> Atualizar lista
        </button>
      </div>

      {loading && <div className="text-gray-500">Carregando...</div>}
      {error && <div className="text-red-600">{error}</div>}

      {bots.length === 0 ? (
        <div className="text-gray-500 text-sm">Nenhum bot configurado. Configure as variáveis no .env para ver o status de saúde.</div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {bots.map((b: Bot) => {
            const h = health[b.id];
            const configured = h?.configured;
            return (
              <li key={b.id} className="py-3 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-gray-900">{b.name}</div>
                  <div className="text-sm text-gray-500">Tipo: {b.kind}</div>
                  {h && (
                    <div className={`text-xs mt-1 ${configured ? 'text-green-700' : 'text-yellow-700'}`}>
                      {configured ? (
                        <span className="inline-flex items-center"><CheckCircle2 className="w-4 h-4 mr-1" /> Configuração detectada</span>
                      ) : (
                        <span className="inline-flex items-center"><AlertTriangle className="w-4 h-4 mr-1" /> Variáveis ausentes</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button onClick={() => testBot(b.id)} className="inline-flex items-center px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md">
                    Testar agora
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
