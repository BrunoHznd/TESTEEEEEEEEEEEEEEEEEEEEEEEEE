#!/bin/bash

# Script de deploy para o Dashboard de Monitoramento
# Execute: chmod +x deploy.sh && ./deploy.sh

echo "🚀 Iniciando deploy do Dashboard de Monitoramento..."

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale Node.js primeiro."
    exit 1
fi

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado. Instale npm primeiro."
    exit 1
fi

echo "📦 Instalando dependências..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências."
    exit 1
fi

echo "🔨 Gerando build de produção..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erro ao gerar build."
    exit 1
fi

echo "✅ Build gerado com sucesso!"
echo "📁 Arquivos estão na pasta 'dist/'"
echo ""
echo "📋 Próximos passos:"
echo "1. Copie os arquivos da pasta 'dist/' para seu servidor web"
echo "2. Configure seu servidor backend em 92.113.38.123:3999"
echo "3. Certifique-se que o CORS está configurado corretamente"
echo ""
echo "🌐 Para testar localmente: npm run preview"