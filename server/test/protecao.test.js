// Sem login, a API de dados não responde, em nenhum ambiente. A saúde continua aberta (não mostra dados).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarApp } from '../src/app.js';

const bancoFalso = { query: async () => ({ rows: [] }) };

test('sem sessão, a API de dados exige login', async () => {
  const app = await montarApp({ banco: bancoFalso });
  assert.equal((await app.inject('/api/vagas')).statusCode, 401);
  assert.equal((await app.inject({ method: 'PUT', url: '/api/vagas/v1', headers: { 'x-kanban': '1' }, payload: { dados: {}, versao: 0 } })).statusCode, 401);
  assert.equal((await app.inject({ method: 'GET', url: '/api/vagas', cookies: { kv_sessao: 'codigo-inventado' } })).statusCode, 401);
  assert.equal((await app.inject('/api/saude')).statusCode, 200);
  await app.close();
});

test('entrar sem Google só funciona no ambiente local com LOGIN_LOCAL=1', async () => {
  const antes = process.env.LOGIN_LOCAL;
  delete process.env.LOGIN_LOCAL;
  try {
    const app = await montarApp({ banco: bancoFalso });
    const r = await app.inject({ method: 'POST', url: '/api/entrar/local', headers: { 'x-kanban': '1' }, payload: { email: 'x@pscontrata.com.br' } });
    assert.equal(r.statusCode, 404);
    await app.close();
  } finally { if (antes !== undefined) process.env.LOGIN_LOCAL = antes; }
});
