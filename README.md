# WhatsApp Flow Endpoint - Seguro de Celular

Endpoint para processar o fluxo de seguro de celular do WhatsApp Flows.

## 🚀 Instalação Local

1. **Instalar dependências:**
```bash
npm install
```

2. **Gerar chaves RSA:**
```bash
npm run generate-keys
```

3. **Configurar variáveis de ambiente:**
```bash
# Copie o arquivo de exemplo
copy .env.example .env

# Edite .env e cole o conteúdo de private_key.pem na variável PRIVATE_KEY
```

4. **Iniciar servidor:**
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 📤 Upload da Chave Pública

Após gerar as chaves, você precisa fazer upload da chave pública para o WhatsApp:

```bash
curl -X POST "https://graph.facebook.com/v21.0/YOUR_PHONE_NUMBER_ID/whatsapp_business_encryption" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "business_public_key": "-----BEGIN PUBLIC KEY-----\nCOLE_AQUI_A_CHAVE_PUBLICA\n-----END PUBLIC KEY-----"
  }'
```

## 🌐 Deploy para Produção

### Opção 1: Render.com (Recomendado)

1. Crie uma conta em https://render.com
2. Clique em "New +" → "Web Service"
3. Conecte seu repositório GitHub
4. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Adicione variável de ambiente:
   - Key: `PRIVATE_KEY`
   - Value: Conteúdo completo do `private_key.pem`
6. Deploy!

Sua URL será: `https://seu-app.onrender.com`

### Opção 2: Railway.app

1. Crie uma conta em https://railway.app
2. "New Project" → "Deploy from GitHub repo"
3. Selecione o repositório
4. Adicione variável de ambiente `PRIVATE_KEY`
5. Deploy automático!

Sua URL será: `https://seu-app.up.railway.app`

### Opção 3: Vercel

1. Instale Vercel CLI: `npm i -g vercel`
2. Na pasta do projeto: `vercel`
3. Configure a variável de ambiente no dashboard
4. Deploy!

## 🔧 Atualizar o Flow JSON

Após fazer deploy, atualize o arquivo `whatsappflow.json`:

```json
{
  "routing_model": {
    "endpoint": "https://sua-url-aqui.onrender.com/insurance-flow"
  }
}
```

## 📝 Endpoints Disponíveis

- `GET /` - Health check simples
- `POST /insurance-flow` - Endpoint principal do Flow (recebe dados criptografados)

## 🔐 Segurança

- Nunca compartilhe o arquivo `private_key.pem`
- Nunca commite o arquivo `.env` no git
- A chave privada deve estar apenas nas variáveis de ambiente do servidor
