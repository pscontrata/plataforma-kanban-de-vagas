import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarApp } from '../src/app.js';

test('saúde responde e mostra a versão da tela', async () => {
  const app = await montarApp();
  const r = await app.inject({ method: 'GET', url: '/api/saude' });
  assert.equal(r.statusCode, 200);
  const corpo = r.json();
  assert.equal(corpo.ok, true);
  assert.match(corpo.tela, /^v\d+\.\d+/);
  await app.close();
});

test('a tela atual abre na raiz do site', async () => {
  const app = await montarApp();
  const r = await app.inject({ method: 'GET', url: '/' });
  assert.equal(r.statusCode, 200);
  assert.match(r.body, /APP_VERSAO/);
  await app.close();
});
