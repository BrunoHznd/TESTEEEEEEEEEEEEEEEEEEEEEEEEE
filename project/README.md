# Dashboard de Monitoramento - Guia de Instalação

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- Servidor web para hospedar a aplicação
- Servidor backend em `92.113.38.123:3999` configurado

## ▶️ Desenvolvimento local (API + Frontend)

### 1) Backend (FastAPI)

- Requisitos: Python 3.10+ e pip
- Arquivo de variáveis: `.env` na raiz já é carregado automaticamente (via `python-dotenv`)

Iniciar a API (Windows PowerShell):

```powershell
# No diretório raiz do projeto (c:\monitoramento)
python -m venv .venv
.\.venv\Scripts\Activate
pip install -r requirements.txt

# Porta padrão: 9000 (definida em FAST_API_PORT no .env)
python .\api_server.py
# ou, se preferir uvicorn diretamente:
# uvicorn api_server:app --host 0.0.0.0 --port 9000 --reload
```

Testes rápidos da API:

- Healthcheck: http://localhost:9000/health
- Usuários: http://localhost:9000/api/users
- Câmeras: http://localhost:9000/api/cameras
- Bots: http://localhost:9000/api/bots e http://localhost:9000/api/bots/1/health

Variáveis relevantes no `.env` (raiz):

- `FAST_API_PORT=9000` (porta da API)
- `ALLOW_ALL_CORS=1` por padrão permite todas as origens (útil em dev)
- Para status dos bots (opcional): `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `FB_PAGE_TOKEN`, `IG_BUSINESS_ID`

### 2) Frontend (React + Vite)

No diretório `project/`:

```powershell
cd project
npm install

# O frontend usa VITE_API_BASE_URL para falar com a API.
# Se não definir, o fallback é http://localhost:9000

# Opção A: usar fallback (nenhuma ação)

# Opção B: definir explicitamente para esta sessão do terminal
$env:VITE_API_BASE_URL="http://localhost:9000"

# Iniciar o servidor de desenvolvimento (porta padrão do Vite é 5173)
npm run dev

# Opcional: rodar na porta 9002 (alinha com REACT_PORT do .env da raiz)
npm run dev -- --port 9002
```

Abrir o frontend:

- http://localhost:5173 (padrão) ou http://localhost:9002 (se usar a flag de porta)

Observação: a API já permite todas as origens em dev quando `ALLOW_ALL_CORS=1`. Em produção, restrinja CORS.

## 🚀 Instalação e Deploy

### 1. Preparar a aplicação para produção

```bash
# Instalar dependências
npm install

# Gerar build de produção
npm run build
```

### 2. Configurar seu servidor backend (92.113.38.123:3999)

Seu servidor precisa aceitar requisições POST no endpoint `/network-data`. Exemplo em Node.js:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

// Configurar CORS para aceitar requisições de qualquer origem
app.use(cors({
  origin: '*', // Em produção, especifique os domínios permitidos
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization', 'User-Agent', 'X-Agent-Version']
}));

app.use(express.json());

// Endpoint para receber dados do agente
app.post('/network-data', (req, res) => {
  console.log('Dados recebidos do agente:', req.body);
  
  // Processar os dados aqui
  // Salvar no banco de dados, logs, etc.
  
  res.json({ 
    status: 'success', 
    message: 'Dados recebidos com sucesso',
    timestamp: new Date().toISOString()
  });
});

app.listen(3999, '0.0.0.0', () => {
  console.log('Servidor rodando em 92.113.38.123:3999');
});
```

### 3. Deploy da aplicação web

#### Opção A: Servidor próprio
```bash
# Copiar arquivos da pasta 'dist' para seu servidor web
scp -r dist/* usuario@seu-servidor:/var/www/html/monitor/
```

#### Opção B: Netlify/Vercel
```bash
# Para Netlify
npm run build
# Fazer upload da pasta 'dist'

# Para Vercel
npx vercel --prod
```

### 4. Configurações de rede necessárias

#### No servidor backend (92.113.38.123:3999):
- Abrir porta 3999 no firewall
- Configurar CORS adequadamente
- Certificar-se que o serviço está rodando

#### No servidor web da aplicação:
- Configurar HTTPS se possível (recomendado)
- Certificar-se que pode fazer requisições para 92.113.38.123:3999

## 🔧 Configurações Avançadas

### Personalizar endpoint do servidor
Edite o arquivo `src/components/NetworkMonitor.tsx` linha ~45:

```javascript
const response = await fetch('http://SEU_SERVIDOR:PORTA/network-data', {
```

### Ajustar frequência de envio
Edite o arquivo `src/components/NetworkMonitor.tsx` linha ~85:

```javascript
const interval = setInterval(sendNetworkData, 30000); // 30 segundos
```

## 🛠️ Troubleshooting

### Erro de CORS
- **Problema**: O navegador bloqueia requisições para domínios diferentes (política CORS)
- **Solução**: Configure o servidor backend para aceitar requisições do seu domínio
- **Para desenvolvimento local**: Adicione `http://localhost:5173` nas origens permitidas
- **Para produção**: Adicione o domínio real da sua aplicação

**Exemplo de configuração CORS completa:**
```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',    // Para desenvolvimento
    'https://seu-dominio.com',  // Para produção
    'http://192.168.1.100:5173' // Para rede local
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'User-Agent', 'X-Agent-Version'],
  credentials: false
}));
```

### Agente não envia dados
- **Teste de conectividade**: `ping 92.113.38.123` ou `telnet 92.113.38.123 3999`
- Verifique se o servidor está rodando e acessível
- Confirme se a porta 3999 está aberta
- Verifique os logs no console do navegador (F12 → Console)
- **Firewall**: Certifique-se que não há bloqueios de firewall

### Sites não são monitorados
- Muitos sites bloqueiam requisições CORS
- Para monitoramento real, implemente um backend que faça as verificações

## 📊 Dados enviados pelo agente

O agente envia os seguintes dados a cada 10 segundos:

```json
{
  "timestamp": "2025-01-27T10:30:00.000Z",
  "agentId": "agent-1738058400000",
  "isOnline": true,
  "effectiveType": "4g",
  "downlink": 10.5,
  "rtt": 50,
  "userAgent": "Mozilla/5.0...",
  "location": "meusite.com",
  "timezone": "America/Sao_Paulo",
  "language": "pt-BR",
  "platform": "Win32",
  "cookieEnabled": true,
  "onlineStatus": true,
  "screenResolution": "1920x1080",
  "colorDepth": 24
}
```

## 🔒 Segurança

- Configure HTTPS sempre que possível
- Limite as origens CORS no servidor backend
- Monitore os logs para detectar uso indevido
- Considere implementar autenticação se necessário