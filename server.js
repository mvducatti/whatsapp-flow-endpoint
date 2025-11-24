require('dotenv').config();
const express = require('express');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());

// Carregar chave privada da variável de ambiente
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';

if (!PRIVATE_KEY) {
  console.error('❌ ERRO: Variável de ambiente PRIVATE_KEY não configurada!');
  process.exit(1);
}

console.log('🚀 Servidor WhatsApp Flow Endpoint iniciando...');

// Função para descriptografar requisição
const decryptRequest = (body, privatePem) => {
  const { encrypted_aes_key, encrypted_flow_data, initial_vector } = body;

  // Descriptografar a chave AES criada pelo cliente
  const decryptedAesKey = crypto.privateDecrypt(
    {
      key: crypto.createPrivateKey(privatePem),
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256',
    },
    Buffer.from(encrypted_aes_key, 'base64')
  );

  // Descriptografar os dados do Flow
  const flowDataBuffer = Buffer.from(encrypted_flow_data, 'base64');
  const initialVectorBuffer = Buffer.from(initial_vector, 'base64');

  const TAG_LENGTH = 16;
  const encrypted_flow_data_body = flowDataBuffer.subarray(0, -TAG_LENGTH);
  const encrypted_flow_data_tag = flowDataBuffer.subarray(-TAG_LENGTH);

  const decipher = crypto.createDecipheriv(
    'aes-128-gcm',
    decryptedAesKey,
    initialVectorBuffer
  );
  decipher.setAuthTag(encrypted_flow_data_tag);

  const decryptedJSONString = Buffer.concat([
    decipher.update(encrypted_flow_data_body),
    decipher.final(),
  ]).toString('utf-8');

  return {
    decryptedBody: JSON.parse(decryptedJSONString),
    aesKeyBuffer: decryptedAesKey,
    initialVectorBuffer,
  };
};

// Função para criptografar resposta
const encryptResponse = (response, aesKeyBuffer, initialVectorBuffer) => {
  // Inverter o vetor de inicialização
  const flipped_iv = [];
  for (const pair of initialVectorBuffer.entries()) {
    flipped_iv.push(~pair[1]);
  }

  // Criptografar os dados da resposta
  const cipher = crypto.createCipheriv(
    'aes-128-gcm',
    aesKeyBuffer,
    Buffer.from(flipped_iv)
  );

  return Buffer.concat([
    cipher.update(JSON.stringify(response), 'utf-8'),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString('base64');
};

// Endpoint principal para processar o Flow
app.post('/insurance-flow', async (req, res) => {
  try {
    console.log('📥 Requisição recebida');

    const { decryptedBody, aesKeyBuffer, initialVectorBuffer } = decryptRequest(
      req.body,
      PRIVATE_KEY
    );

    const { screen, data, version, action, flow_token } = decryptedBody;

    console.log(`📋 Action: ${action}, Screen: ${screen || 'N/A'}`);

    // Health Check
    if (action === 'ping') {
      const response = {
        data: {
          status: 'active',
        },
      };
      return res.send(encryptResponse(response, aesKeyBuffer, initialVectorBuffer));
    }

    // Data Exchange - Lógica do fluxo de seguro
    if (action === 'data_exchange') {
      // Aqui você pode adicionar validações personalizadas, consultar APIs, etc.
      
      // Por enquanto, apenas retorna sucesso para todas as telas
      // Você pode personalizar isso conforme necessário
      
      const response = {
        screen: 'SUCCESS',
        data: {
          extension_message_response: {
            params: {
              flow_token: flow_token,
              // Dados adicionais que você quer passar para o webhook
              coverage: data.coverage || '',
              brand: data.brand || '',
              model: data.model || '',
              storage: data.storage || '',
              imei: data.imei || '',
              client_name: data.full_name || '',
              client_cpf: data.cpf || '',
              client_email: data.email || '',
              client_phone: data.phone || '',
              client_birth_date: data.birth_date || '',
            },
          },
        },
      };

      console.log('✅ Enviando resposta de sucesso');
      return res.send(encryptResponse(response, aesKeyBuffer, initialVectorBuffer));
    }

    // Error Notification
    if (action === 'INIT' && data?.error) {
      console.error('❌ Erro recebido do cliente:', data.error_message);
      const response = {
        data: {
          acknowledged: true,
        },
      };
      return res.send(encryptResponse(response, aesKeyBuffer, initialVectorBuffer));
    }

    // Resposta padrão
    const response = {
      data: {
        acknowledged: true,
      },
    };
    res.send(encryptResponse(response, aesKeyBuffer, initialVectorBuffer));
  } catch (error) {
    console.error('❌ Erro ao processar requisição:', error);
    res.status(500).send('Internal Server Error');
  }
});

// Health check simples
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'WhatsApp Flow Endpoint - Seguro de Celular',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor rodando na porta ${PORT}`);
  console.log(`🌐 URL local: http://localhost:${PORT}`);
  console.log(`📡 Endpoint: /insurance-flow`);
});
