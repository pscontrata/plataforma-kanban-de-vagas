// Revisão de segurança (v0.48): o registro do servidor não guarda códigos do Google nem chaves que vêm no endereço.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Writable } from 'node:stream';
import Fastify from 'fastify';
import { urlSegura, opcoesLog } from '../src/app.js';

test('urlSegura esconde code, state, token e chave e mantém o resto', () => {
  assert.equal(urlSegura('/api/saude'), '/api/saude');
  assert.equal(urlSegura('/api/mudancas?desde=120'), '/api/mudancas?desde=120');
  assert.equal(urlSegura('/api/google/drive/retorno?state=abc&code=4%2F0Axyz&scope=email'),
    '/api/google/drive/retorno?state=***&code=***&scope=email');
  assert.equal(urlSegura('/x?token=segredo&acao=ping&CHAVE=k'), '/x?token=***&acao=ping&CHAVE=***');
  assert.equal(urlSegura('/x?code'), '/x?code');
});

test('o registro do servidor sai sem o código de acesso', async () => {
  let saida = '';
  const stream = new Writable({ write(c, _e, ok) { saida += c; ok(); } });
  const app = Fastify({ logger: { ...opcoesLog(), stream } });
  app.get('/api/google/drive/retorno', async () => ({ ok: true }));
  await app.inject({ method: 'GET', url: '/api/google/drive/retorno?state=ESTADO123&code=CODIGO456' });
  await app.close();
  assert.match(saida, /incoming request/);
  assert.match(saida, /retorno\?state=\*\*\*&code=\*\*\*/);
  assert.doesNotMatch(saida, /CODIGO456|ESTADO123/);
});
