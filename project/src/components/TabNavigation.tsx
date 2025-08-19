import React from 'react';
import { Globe, Wifi, Users, Camera as CameraIcon, Bot as BotIcon, MapPin } from 'lucide-react';

interface TabNavigationProps {
  activeTab: 'sites' | 'network' | 'users' | 'cameras' | 'bots' | 'agents';
  onTabChange: (tab: 'sites' | 'network' | 'users' | 'cameras' | 'bots' | 'agents') => void;
  siteCount: number;
  networkStatus: boolean;
  userCount?: number;
  cameraCount?: number;
  botCount?: number;
  agentSiteCount?: number;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  onTabChange,
  siteCount,
  networkStatus,
  userCount = 0,
  cameraCount = 0,
  botCount = 0,
  agentSiteCount = 0
}) => {
  return (
    <div className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8">
          <button
            onClick={() => onTabChange('sites')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'sites'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Globe className="w-5 h-5" />
            <span>Monitoramento de Sites</span>
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              activeTab === 'sites'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-gray-100 text-gray-600'
            }`}>
              {siteCount}
            </span>
          </button>
          
          <button
            onClick={() => onTabChange('agents')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'agents'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <MapPin className="w-5 h-5" />
            <span>Localidades</span>
            <span className={`${
              activeTab === 'agents' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-600'
            } px-2 py-1 rounded-full text-xs font-semibold`}>
              {agentSiteCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('users')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'users'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Usuários Auvo</span>
            <span className={`${
              activeTab === 'users' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-600'
            } px-2 py-1 rounded-full text-xs font-semibold`}>
              {userCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('cameras')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'cameras'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CameraIcon className="w-5 h-5" />
            <span>Câmeras</span>
            <span className={`${
              activeTab === 'cameras' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
            } px-2 py-1 rounded-full text-xs font-semibold`}>
              {cameraCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('bots')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'bots'
                ? 'border-yellow-500 text-yellow-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <BotIcon className="w-5 h-5" />
            <span>Bots</span>
            <span className={`${
              activeTab === 'bots' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
            } px-2 py-1 rounded-full text-xs font-semibold`}>
              {botCount}
            </span>
          </button>

          <button
            onClick={() => onTabChange('network')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'network'
                ? 'border-purple-500 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Wifi className={`w-5 h-5 ${networkStatus ? 'text-green-500' : 'text-red-500'}`} />
            <span>Monitoramento de Rede</span>
            <div className={`w-2 h-2 rounded-full ${
              networkStatus ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`}></div>
          </button>
        </nav>
      </div>
    </div>
  );
};