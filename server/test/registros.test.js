// API de registros (fase S1), agora com login: versão, conflito, histórico, exclusão que só marca.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('cria, lê e altera uma vaga com versão e histórico', pular, async () => {
  let r = await t.como('gabu').put('/api/vagas/v1', { dados: { titulo: 'Analista Exemplo', cliente: 'ALFA HOLDING' }, versao: 0 });
  assert.equal(r.statusCode, 200); assert.equal(r.json().versao, 1);
  r = await t.como('bela').put('/api/vagas/v1', { dados: { titulo: 'Analista Exemplo Sênior', cliente: 'ALFA HOLDING' }, versao: 1 });
  assert.equal(r.json().versao, 2);
  r = await t.como('gabu').get('/api/vagas/v1');
  assert.equal(r.json().dados.titulo, 'Analista Exemplo Sênior'); assert.equal(r.json().dados.id, 'v1'); assert.equal(r.json().atualizadoPor, 'bela');
  const h = (await t.como('gabu').get('/api/vagas/v1/historico')).json();
  assert.deepEqual(h.map(x => [x.operacao, x.versao, x.quem]), [['criar', 1, 'gabu'], ['alterar', 2, 'bela']]);
  assert.equal(h[1].antes.titulo, 'Analista Exemplo');
});

test('duas pessoas na mesma vaga: a segunda recebe conflito e nada é sobrescrito', pular, async () => {
  await t.como('gabu').put('/api/vagas/v2', { dados: { titulo: 'Original' }, versao: 0 });
  const a = await t.como('mari').put('/api/vagas/v2', { dados: { titulo: 'Mudança da Mari' }, versao: 1 });
  const b = await t.como('bela').put('/api/vagas/v2', { dados: { titulo: 'Mudança da Bela' }, versao: 1 });
  assert.equal(a.statusCode, 200); assert.equal(b.statusCode, 409);
  assert.equal(b.json().atual.dados.titulo, 'Mudança da Mari');
  assert.equal((await t.como('gabu').get('/api/vagas/v2')).json().dados.titulo, 'Mudança da Mari');
});

test('excluir só marca: some da lista, mas o registro e o histórico ficam', pular, async () => {
  const g = t.como('gabu');
  await g.put('/api/candidatos/c1', { dados: { nome: 'Ana Exemplo', vagaId: 'v1' }, versao: 0 });
  await g.put('/api/candidatos/c2', { dados: { nome: 'Caio Fictício', vagaId: 'v2' }, versao: 0 });
  assert.deepEqual((await g.get('/api/candidatos?vagaId=v1')).json().map(x => x.id), ['c1']);
  assert.equal((await g.del('/api/candidatos/c1?versao=1')).statusCode, 200);
  assert.deepEqual((await g.get('/api/candidatos')).json().map(x => x.id), ['c2']);
  const r = (await g.get('/api/candidatos/c1')).json();
  assert.equal(r.excluido, true); assert.equal(r.dados.nome, 'Ana Exemplo');
  assert.deepEqual((await g.get('/api/candidatos/c1/historico')).json().map(x => x.operacao), ['criar', 'excluir']);
  assert.equal((await g.put('/api/candidatos/c1', { dados: { nome: 'x' }, versao: 2 })).statusCode, 409, 'registro excluído não volta por gravação comum');
});

test('mudanças desde um ponto: a tela vê o que as colegas alteraram', pular, async () => {
  const { cursor } = (await t.como('gabu').get('/api/mudancas?desde=0')).json();
  await t.como('bela').put('/api/indicacoes/i1', { dados: { nome: 'Indicação Exemplo' }, versao: 0 });
  const m = (await t.como('gabu').get(`/api/mudancas?desde=${cursor}`)).json();
  assert.equal(m.mudancas.length, 1);
  assert.deepEqual([m.mudancas[0].colecao, m.mudancas[0].id, m.mudancas[0].quem], ['indicacoes', 'i1', 'bela']);
  assert.ok(m.cursor > cursor);
});

test('configurações e auditoria', pular, async () => {
  const g = t.como('gabu');
  assert.equal((await g.put('/api/configuracoes/listas', { dados: { senioridades: ['Júnior', 'Pleno'] }, versao: 0 })).statusCode, 200);
  assert.equal((await g.put('/api/configuracoes/listas', { dados: { senioridades: ['x'] }, versao: 0 })).statusCode, 409);
  assert.deepEqual((await g.get('/api/configuracoes')).json().listas.dados.senioridades, ['Júnior', 'Pleno']);
  await g.post('/api/auditoria', { txt: 'Teste de auditoria' });
  assert.equal((await g.get('/api/auditoria')).json()[0].dados.txt, 'Teste de auditoria');
});

test('usuário: e-mail único', pular, async () => {
  const g = t.como('gabu');
  assert.equal((await g.put('/api/usuarios/u1', { dados: { nome: 'Pessoa Exemplo', email: 'exemplo@pscontrata.com.br', perfil: 'Recrutador' }, versao: 0 })).statusCode, 200);
  const r = await g.put('/api/usuarios/u2', { dados: { nome: 'Outra', email: 'EXEMPLO@pscontrata.com.br', perfil: 'Recrutador' }, versao: 0 });
  assert.equal(r.statusCode, 409); assert.equal(r.json().erro, 'duplicado');
});

test('pedidos inválidos são recusados', pular, async () => {
  const g = t.como('gabu');
  assert.equal((await g.put('/api/vagas/id com espaço', { dados: {}, versao: 0 })).statusCode, 400);
  assert.equal((await g.put('/api/vagas/v9', { dados: 'texto', versao: 0 })).statusCode, 400);
  assert.equal((await g.put('/api/vagas/v9', { dados: {}, versao: -1 })).statusCode, 400);
  assert.equal((await g.get('/api/vagas/naoexiste')).statusCode, 404);
});
