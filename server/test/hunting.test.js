// v0.60 · Entrada da sessão de hunting (Claude) por token. Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { normLinkedin, acharVaga } from '../src/hunting.js';

test('LinkedIn normalizado e vaga achada por código, SAM ou id', () => {
  assert.equal(normLinkedin('https://www.LinkedIn.com/in/Pessoa-Teste/?utm=x'), 'linkedin.com/in/pessoa-teste');
  assert.equal(normLinkedin('https://br.linkedin.com/in/pessoa-teste/'), 'linkedin.com/in/pessoa-teste');
  const vs = [{ id: 'v131_sam', dados: { codigo: 131, samCodigo: 'PSC000131' } }, { id: 'v7', dados: { codigo: 7 } }];
  assert.equal(acharVaga(vs, 'PS 131').id, 'v131_sam');
  assert.equal(acharVaga(vs, 'PSC000131').id, 'v131_sam');
  assert.equal(acharVaga(vs, 131).id, 'v131_sam');
  assert.equal(acharVaga(vs, 'v7').id, 'v7');
  assert.equal(acharVaga(vs, 'PS 999'), null);
});

let t, token;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

const lote = (extra = {}) => ({
  loteId: 'ps131-r1-teste', vaga: 'PS 131', rodada: 1, fonte: 'Hunting LinkedIn', obs: 'Rodada de teste',
  itens: [
    { nome: 'Pessoa Um', cargo: 'Analista', empresa: 'Empresa A', linkedin: 'https://www.linkedin.com/in/pessoa-um/', obs: 'C1 de teste' },
    { nome: 'Pessoa Dois', cargo: 'Gerente', empresa: 'Empresa B', linkedin: 'https://www.linkedin.com/in/pessoa-dois' },
    { nome: 'Pessoa Três', empresa: 'Empresa C' },
  ], ...extra });
const comToken = (tk, metodo, url, payload) => t.app.inject({ method: metodo, url, payload, headers: tk ? { authorization: `Bearer ${tk}` } : {} });

test('token: só a Master gera; sem token ou com token errado não entra', pular, async () => {
  await t.como('gabu').put('/api/vagas/v131_sam', { dados: { titulo: 'Vaga de teste', cliente: 'Cliente Teste', codigo: 131, samCodigo: 'PSC000131', etapa: 'abertura' }, versao: 0 });
  await t.como('gabu').put('/api/candidatos/c1', { dados: { vagaId: 'v131_sam', nome: 'Já Estava', linkedin: 'https://linkedin.com/in/pessoa-dois/', origem: 'rascunho', status: 'Ok' }, versao: 0 });
  assert.equal((await t.como('bela').post('/api/integracoes/hunting', {})).statusCode, 403);
  assert.equal((await comToken(null, 'POST', '/api/hunting/lote', lote())).statusCode, 401);
  const r = await t.como('gabu').post('/api/integracoes/hunting', {});
  assert.equal(r.statusCode, 200); token = r.json().token; assert.match(token, /^psh_/);
  const s = (await t.como('gabu').get('/api/integracoes/hunting')).json();
  assert.equal(s.ligado, true); assert.equal(s.token, undefined, 'o token não aparece de novo');
  const banco = (await t.banco.query("select segredo from integracoes where nome = 'hunting-token'")).rows[0].segredo;
  assert.notEqual(banco, token, 'o banco guarda só o hash');
  assert.equal((await comToken('psh_errado', 'POST', '/api/hunting/lote', lote())).statusCode, 401);
  // o cookie de login não abre a porta do hunting
  assert.equal((await t.como('gabu').post('/api/hunting/lote', lote())).statusCode, 401);
  // o token não abre as outras rotas
  assert.equal((await comToken(token, 'GET', '/api/carregar')).statusCode, 401);
});

test('lote: cria, derruba duplicado, entra no histórico e é idempotente', pular, async () => {
  const r = await comToken(token, 'POST', '/api/hunting/lote', lote());
  assert.equal(r.statusCode, 200, r.body);
  const j = r.json();
  assert.equal(j.vagaId, 'v131_sam'); assert.equal(j.criados, 2); assert.equal(j.duplicados, 1);
  assert.deepEqual(j.duplicados_detalhe, [{ nome: 'Pessoa Dois', motivo: 'linkedin já está na vaga', id: 'c1' }]);
  const c = (await t.como('bela').get(`/api/candidatos/${j.ids[0]}`)).json().dados;
  assert.equal(c.origem, 'rascunho'); assert.equal(c.fonte, 'hunting'); assert.equal(c.procedencia, 'Hunting LinkedIn');
  assert.equal(c.rodada, 1); assert.equal(c.status, ''); assert.equal(c.etapa, null); assert.equal(c.obs, 'C1 de teste');
  assert.ok(c.capturadoEm); assert.match(c.log[0].txt, /^Rodada 1 · entregue pelo hunting \(Claude\) em \d\d\/\d\d\/\d{4} · Rodada de teste$/);
  const m = (await t.como('bela').get('/api/mudancas?desde=0')).json().mudancas.filter(x => x.colecao === 'candidatos' && j.ids.includes(x.id));
  assert.equal(m.length, 2); assert.equal(m[0].quem, 'hunting-claude');
  const de_novo = (await comToken(token, 'POST', '/api/hunting/lote', lote())).json();
  assert.equal(de_novo.repetido, true); assert.deepEqual(de_novo.ids, j.ids);
  const outro = (await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'ps131-r1-outro' }))).json();
  assert.equal(outro.criados, 0); assert.equal(outro.duplicados, 3, 'nome + empresa também derruba quem não tem LinkedIn');
});

test('lote: vaga inexistente, item ruim e limite não gravam nada', pular, async () => {
  let r = await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'x-404', vaga: 'PS 999' }));
  assert.equal(r.statusCode, 404); assert.deepEqual(r.json().vagasAbertas, [{ vaga: 'PS 131', titulo: 'Vaga de teste' }]);
  const antes = (await t.banco.query('select count(*)::int n from candidatos')).rows[0].n;
  r = await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'x-ruim', itens: [{ nome: 'Ok', linkedin: 'https://linkedin.com/in/ok' }, { nome: '' }] }));
  assert.equal(r.statusCode, 400); assert.equal(r.json().itens[0].item, 1);
  r = await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'x-grande', itens: Array.from({ length: 101 }, (_, i) => ({ nome: 'P' + i })) }));
  assert.equal(r.statusCode, 400);
  assert.equal((await t.banco.query('select count(*)::int n from candidatos')).rows[0].n, antes);
});

test('conversão por rodada e consolidada; trocar o token derruba o anterior', pular, async () => {
  const ids = (await t.banco.query("select id, versao, dados from candidatos where dados->>'rodada' = '1' order by id")).rows;
  await t.como('bela').put(`/api/candidatos/${ids[0].id}`, { dados: { ...ids[0].dados, status: 'Ok' }, versao: ids[0].versao });
  await t.como('bela').put(`/api/candidatos/${ids[1].id}`, { dados: { ...ids[1].dados, status: 'Acima da faixa' }, versao: ids[1].versao });
  const r = (await comToken(token, 'GET', '/api/hunting/conversao?vaga=PS%20131')).json();
  assert.deepEqual(r, [{ rodada: 1, entregues: 2, avaliados: 2, verdes: 1, taxa: 0.5 }, { rodada: null, entregues: 1, avaliados: 1, verdes: 1, taxa: 1 }]);
  const tudo = (await comToken(token, 'GET', '/api/hunting/conversao')).json();
  assert.equal(tudo[0].vaga, 'PS 131'); assert.equal(tudo[0].entregues, 3);
  const novo = (await t.como('gabu').post('/api/integracoes/hunting', {})).json().token;
  assert.equal((await comToken(token, 'GET', '/api/hunting/conversao')).statusCode, 401, 'o token antigo parou');
  assert.equal((await comToken(novo, 'GET', '/api/hunting/conversao')).statusCode, 200);
  await t.como('gabu').post('/api/integracoes/hunting', { desligar: true });
  assert.equal((await comToken(novo, 'GET', '/api/hunting/conversao')).statusCode, 401);
});
