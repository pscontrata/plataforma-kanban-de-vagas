// Testes da API de registros num banco só de teste (DATABASE_URL_TESTE). O banco de teste é zerado a cada rodada.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { criarBanco } from '../src/banco.js';
import { migrar } from '../src/migrar.js';
import { montarApp } from '../src/app.js';

const url = process.env.DATABASE_URL_TESTE;
const opts = { skip: url ? false : 'sem DATABASE_URL_TESTE' };
let banco, app;

before(async () => {
  if (!url) return;
  banco = criarBanco(url);
  await banco.query('drop schema public cascade; create schema public;');
  await migrar(banco);
  app = await montarApp({ banco, quemE: req => req.headers['x-teste-quem'] || 'teste' });
});
after(async () => { if (app) await app.close(); if (banco) await banco.end(); });

const put = (u, corpo, quem) => app.inject({ method: 'PUT', url: u, payload: corpo, headers: quem ? { 'x-teste-quem': quem } : {} });

test('cria, lê e altera uma vaga com versão e histórico', opts, async () => {
  let r = await put('/api/vagas/v1', { dados: { titulo: 'Analista Exemplo', cliente: 'ALFA HOLDING' }, versao: 0 }, 'gabu');
  assert.equal(r.statusCode, 200); assert.equal(r.json().versao, 1);
  r = await put('/api/vagas/v1', { dados: { titulo: 'Analista Exemplo Sênior', cliente: 'ALFA HOLDING' }, versao: 1 }, 'bela');
  assert.equal(r.json().versao, 2);
  r = await app.inject('/api/vagas/v1');
  assert.equal(r.json().dados.titulo, 'Analista Exemplo Sênior'); assert.equal(r.json().dados.id, 'v1'); assert.equal(r.json().atualizadoPor, 'bela');
  const h = (await app.inject('/api/vagas/v1/historico')).json();
  assert.deepEqual(h.map(x => [x.operacao, x.versao, x.quem]), [['criar', 1, 'gabu'], ['alterar', 2, 'bela']]);
  assert.equal(h[1].antes.titulo, 'Analista Exemplo');
});

test('duas pessoas na mesma vaga: a segunda recebe conflito e nada é sobrescrito', opts, async () => {
  await put('/api/vagas/v2', { dados: { titulo: 'Original' }, versao: 0 });
  const a = await put('/api/vagas/v2', { dados: { titulo: 'Mudança da Mari' }, versao: 1 }, 'mari');
  const b = await put('/api/vagas/v2', { dados: { titulo: 'Mudança da Bela' }, versao: 1 }, 'bela');
  assert.equal(a.statusCode, 200); assert.equal(b.statusCode, 409);
  assert.equal(b.json().atual.dados.titulo, 'Mudança da Mari');
  assert.equal((await app.inject('/api/vagas/v2')).json().dados.titulo, 'Mudança da Mari');
});

test('excluir só marca: some da lista, mas o registro e o histórico ficam', opts, async () => {
  await put('/api/candidatos/c1', { dados: { nome: 'Ana Exemplo', vagaId: 'v1' }, versao: 0 });
  await put('/api/candidatos/c2', { dados: { nome: 'Caio Fictício', vagaId: 'v2' }, versao: 0 });
  assert.deepEqual((await app.inject('/api/candidatos?vagaId=v1')).json().map(x => x.id), ['c1']);
  const d = await app.inject({ method: 'DELETE', url: '/api/candidatos/c1?versao=1' });
  assert.equal(d.statusCode, 200);
  assert.deepEqual((await app.inject('/api/candidatos')).json().map(x => x.id), ['c2']);
  const r = (await app.inject('/api/candidatos/c1')).json();
  assert.equal(r.excluido, true); assert.equal(r.dados.nome, 'Ana Exemplo');
  const h = (await app.inject('/api/candidatos/c1/historico')).json();
  assert.deepEqual(h.map(x => x.operacao), ['criar', 'excluir']);
  assert.equal((await put('/api/candidatos/c1', { dados: { nome: 'x' }, versao: 2 })).statusCode, 409, 'registro excluído não volta por gravação comum');
});

test('mudanças desde um ponto: a tela vê o que as colegas alteraram', opts, async () => {
  const { cursor } = (await app.inject('/api/mudancas?desde=0')).json();
  await put('/api/indicacoes/i1', { dados: { nome: 'Indicação Exemplo' }, versao: 0 }, 'paola');
  const m = (await app.inject(`/api/mudancas?desde=${cursor}`)).json();
  assert.equal(m.mudancas.length, 1);
  assert.deepEqual([m.mudancas[0].colecao, m.mudancas[0].id, m.mudancas[0].quem], ['indicacoes', 'i1', 'paola']);
  assert.ok(m.cursor > cursor);
});

test('configurações e auditoria', opts, async () => {
  assert.equal((await put('/api/configuracoes/listas', { dados: { senioridades: ['Júnior', 'Pleno'] }, versao: 0 })).statusCode, 200);
  assert.equal((await put('/api/configuracoes/listas', { dados: { senioridades: ['x'] }, versao: 0 })).statusCode, 409);
  const cfg = (await app.inject('/api/configuracoes')).json();
  assert.deepEqual(cfg.listas.dados.senioridades, ['Júnior', 'Pleno']);
  await app.inject({ method: 'POST', url: '/api/auditoria', payload: { txt: 'Teste de auditoria' } });
  assert.equal((await app.inject('/api/auditoria')).json()[0].dados.txt, 'Teste de auditoria');
});

test('usuário: e-mail copiado para o login e único', opts, async () => {
  assert.equal((await put('/api/usuarios/u1', { dados: { nome: 'Pessoa Exemplo', email: 'exemplo@pscontrata.com.br' }, versao: 0 })).statusCode, 200);
  const r = await put('/api/usuarios/u2', { dados: { nome: 'Outra', email: 'EXEMPLO@pscontrata.com.br' }, versao: 0 });
  assert.equal(r.statusCode, 409, 'mesmo e-mail em duas pessoas é recusado');
  assert.equal(r.json().erro, 'duplicado');
  const { rows } = await banco.query("select email from usuarios where id='u1'");
  assert.equal(rows[0].email, 'exemplo@pscontrata.com.br');
});

test('pedidos inválidos são recusados', opts, async () => {
  assert.equal((await put('/api/vagas/id com espaço', { dados: {}, versao: 0 })).statusCode, 400);
  assert.equal((await put('/api/vagas/v9', { dados: 'texto', versao: 0 })).statusCode, 400);
  assert.equal((await put('/api/vagas/v9', { dados: {}, versao: -1 })).statusCode, 400);
  assert.equal((await app.inject('/api/vagas/naoexiste')).statusCode, 404);
});
