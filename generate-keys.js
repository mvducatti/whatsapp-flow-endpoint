const crypto = require('crypto');
const fs = require('fs');

console.log('🔐 Gerando par de chaves RSA...\n');

// Gerar par de chaves RSA de 2048 bits
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs1',
    format: 'pem'
  }
});

// Salvar chaves em arquivos
fs.writeFileSync('private_key.pem', privateKey);
fs.writeFileSync('public_key.pem', publicKey);

console.log('✅ Chaves geradas com sucesso!');
console.log('\n📄 Arquivos criados:');
console.log('   - private_key.pem (NUNCA compartilhe esta chave!)');
console.log('   - public_key.pem (envie para o WhatsApp Business API)');
console.log('\n📋 Chave pública para copiar:\n');
console.log(publicKey);
console.log('\n⚠️  Guarde a chave privada em segredo e configure no .env');
