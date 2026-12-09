// Meu cadastro (v0.34): toda pessoa ajusta o próprio cadastro, sem mudar perfil, e-mail ou ativo. Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('Financeiro grava o próprio telefone; não muda o perfil nem o cadastro de outra pessoa', pular, async () => {
  const eu = (await t.como('fin').get('/api/usuarios/fin')).json();
  let r = await t.como('fin').put('/api/usuarios/fin', { dados: { ...eu.dados, telefone: '31999990000', apelido: 'Fin', perfil: 'Master' }, versao: eu.versao });
  assert.equal(r.statusCode, 200);
  assert.equal(r.json().dados.telefone, '31999990000');
  assert.equal(r.json().dados.perfil, 'Financeiro', 'perfil continua o do banco');
  const outra = (await t.como('fin').get('/api/usuarios/mari')).json();
  r = await t.como('fin').put('/api/usuarios/mari', { dados: { ...outra.dados, telefone: '1' }, versao: outra.versao });
  assert.equal(r.statusCode, 403);
  r = await t.como('fin').put('/api/usuarios/novo', { dados: { id: 'novo', nome: 'Nova' }, versao: 0 });
  assert.equal(r.statusCode, 403);
});
