// Monitoramento pós-admissão (v0.84): coleção própria, com versão e histórico como as outras.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

const exemplo = { empresa: 'ALFA HOLDING', vaga: 'Analista Exemplo', candidato: 'Ana Exemplo', admissao: '2026-12-01', garantiaDias: 45, saiu: 'Não', contatos: [] };

test('recrutadora cria e atualiza um monitoramento, com histórico', pular, async () => {
  let r = await t.como('bela').put('/api/monitoramentos/m1', { dados: exemplo, versao: 0 });
  assert.equal(r.statusCode, 200);
  r = await t.como('mari').put('/api/monitoramentos/m1', { dados: { ...exemplo, contatos: [{ n: 1, feito: 'Sim' }] }, versao: 1 });
  assert.equal(r.json().versao, 2);
  const h = (await t.como('gabu').get('/api/monitoramentos/m1/historico')).json();
  assert.deepEqual(h.map(x => x.quem), ['bela', 'mari']);
});

test('financeiro lê e grava; marketing não vê', pular, async () => {
  assert.equal((await t.como('fin').get('/api/monitoramentos')).json().length, 1);
  const atual = (await t.como('fin').get('/api/monitoramentos/m1')).json();
  assert.equal((await t.como('fin').put('/api/monitoramentos/m1', { dados: { ...atual.dados, atualizacaoFin: 'Cobrada' }, versao: atual.versao })).statusCode, 200);
  assert.equal((await t.como('mkt').get('/api/monitoramentos')).statusCode, 403);
  const c = (await t.como('mkt').get('/api/carregar')).json();
  assert.deepEqual(c.colecoes.monitoramentos, []);
});
