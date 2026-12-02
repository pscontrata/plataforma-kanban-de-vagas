// Sem login (antes da fase S2), a API de dados não pode responder fora deste computador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/config.js';
import { montarApp } from '../src/app.js';

const bancoFalso = { query: async () => ({ rows: [] }) };

test('fora do ambiente local, a API de dados exige login', async () => {
  const antes = config.ambiente;
  config.ambiente = 'producao';
  try {
    const app = await montarApp({ banco: bancoFalso });
    assert.equal((await app.inject('/api/vagas')).statusCode, 401);
    assert.equal((await app.inject({ method: 'PUT', url: '/api/vagas/v1', payload: { dados: {}, versao: 0 } })).statusCode, 401);
    assert.equal((await app.inject('/api/saude')).statusCode, 200, 'a saúde continua aberta (não mostra dados)');
    await app.close();
  } finally { config.ambiente = antes; }
});
