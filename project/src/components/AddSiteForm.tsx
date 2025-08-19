import React, { useState } from 'react';
import { Plus, Globe } from 'lucide-react';

interface AddSiteFormProps {
  onAddSite: (name: string, url: string, expectedContent?: string) => void;
}

export const AddSiteForm: React.FC<AddSiteFormProps> = ({ onAddSite }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [expectedContent, setExpectedContent] = useState('');
  const [checkContent, setCheckContent] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && url.trim()) {
      let formattedUrl = url.trim();
      if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = `https://${formattedUrl}`;
      }
      
      onAddSite(name.trim(), formattedUrl, checkContent ? expectedContent.trim() : undefined);
      setName('');
      setUrl('');
      setExpectedContent('');
      setCheckContent(false);
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
      >
        <Plus className="w-5 h-5" />
        <span>Adicionar Novo Site</span>
      </button>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-200">
      <div className="flex items-center space-x-2 mb-4">
        <Globe className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Adicionar Site</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="siteName" className="block text-sm font-medium text-gray-700 mb-2">
            Nome do Site
          </label>
          <input
            type="text"
            id="siteName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Meu Site Principal"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            required
          />
        </div>
        
        <div>
          <label htmlFor="siteUrl" className="block text-sm font-medium text-gray-700 mb-2">
            URL do Site
          </label>
          <input
            type="url"
            id="siteUrl"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Ex: meusite.com.br"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            required
          />
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="checkContent"
              checked={checkContent}
              onChange={(e) => setCheckContent(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="checkContent" className="text-sm font-medium text-gray-700">
              Verificar conteúdo específico na página
            </label>
          </div>
          
          {checkContent && (
            <div>
              <label htmlFor="expectedContent" className="block text-sm font-medium text-gray-700 mb-2">
                Texto esperado na página
              </label>
              <input
                type="text"
                id="expectedContent"
                value={expectedContent}
                onChange={(e) => setExpectedContent(e.target.value)}
                placeholder="Ex: Bem-vindo, Login, Copyright 2024"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
              <p className="text-xs text-gray-500 mt-1">
                O site será considerado offline se este texto não for encontrado.
                <br />
                <strong>Nota:</strong> Sites com CORS bloqueado não podem ter conteúdo verificado.
              </p>
            </div>
          )}
        </div>
        
        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setName('');
              setUrl('');
              setExpectedContent('');
              setCheckContent(false);
            }}
            className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-400 transition-all duration-200"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};