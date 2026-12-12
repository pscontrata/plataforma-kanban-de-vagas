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
  assert.equal(j.vagaId, 'v131_sam'); assert.equal(j.criados, 2); assert.equal(j.duplicados, 0); assert.equal(j.revistos, 1);
  assert.deepEqual(j.revistos_detalhe, [{ nome: 'Pessoa Dois', id: 'c1', rodadaOriginal: null, por: 'linkedin' }]);
  const c1 = (await t.como('bela').get('/api/candidatos/c1')).json().dados;
  assert.deepEqual(c1.revistas, [1]); assert.equal(c1.log[0].txt, 'Apareceu também na rodada 1 do hunting (Claude)');
  const c = (await t.como('bela').get(`/api/candidatos/${j.ids[0]}`)).json().dados;
  assert.equal(c.origem, 'rascunho'); assert.equal(c.fonte, 'hunting'); assert.equal(c.procedencia, 'Hunting LinkedIn');
  assert.equal(c.rodada, 1); assert.equal(c.status, ''); assert.equal(c.etapa, null); assert.equal(c.obs, 'C1 de teste');
  assert.ok(c.capturadoEm); assert.match(c.log[0].txt, /^Rodada 1 · entregue pelo hunting \(Claude\) em \d\d\/\d\d\/\d{4} · Rodada de teste$/);
  const m = (await t.como('bela').get('/api/mudancas?desde=0')).json().mudancas.filter(x => x.colecao === 'candidatos' && j.ids.includes(x.id));
  assert.equal(m.length, 2); assert.equal(m[0].quem, 'hunting-claude');
  const de_novo = (await comToken(token, 'POST', '/api/hunting/lote', lote())).json();
  assert.equal(de_novo.repetido, true); assert.deepEqual(de_novo.ids, j.ids);
  const outro = (await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'ps131-r1-outro' }))).json();
  assert.equal(outro.criados, 0); assert.equal(outro.revistos, 0); assert.equal(outro.duplicados, 3, 'mesma rodada: duplicado (nome + empresa também vale)');
  assert.match(outro.duplicados_detalhe[0].motivo, /já entregue nesta rodada/);
  const r2 = (await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'ps131-r2', rodada: 2, itens: [...lote().itens, { nome: 'Pessoa Um', linkedin: 'https://linkedin.com/in/pessoa-um' }] }))).json();
  assert.equal(r2.criados, 0); assert.equal(r2.revistos, 3, 'rodada nova: reaparição vira revisto'); assert.equal(r2.duplicados, 1);
  assert.match(r2.duplicados_detalhe[0].motivo, /repetido neste lote/);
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

test('desfazer lote: apaga só quem ninguém tocou', pular, async () => {
  const j = (await comToken(token, 'POST', '/api/hunting/lote', lote({ loteId: 'ps131-r3', rodada: 3, itens: [
    { nome: 'Nova A', linkedin: 'https://linkedin.com/in/nova-a' }, { nome: 'Nova B', linkedin: 'https://linkedin.com/in/nova-b' },
    { nome: 'Nova C', linkedin: 'https://linkedin.com/in/nova-c' }, { nome: 'Nova D', linkedin: 'https://linkedin.com/in/nova-d' }] }))).json();
  const [a, b, c] = j.ids;
  const ler = async id => (await t.como('bela').get(`/api/candidatos/${id}`)).json();
  let x = await ler(a); await t.como('bela').put(`/api/candidatos/${a}`, { dados: { ...x.dados, status: 'Acima da faixa' }, versao: x.versao });
  x = await ler(b); await t.como('bela').put(`/api/candidatos/${b}`, { dados: { ...x.dados, etapa: 'k_e1' }, versao: x.versao });
  x = await ler(c); await t.como('bela').put(`/api/candidatos/${c}`, { dados: { ...x.dados, telefone: '31 90000-0000' }, versao: x.versao });
  assert.equal((await comToken(token, 'DELETE', '/api/hunting/lote/nao-existe')).statusCode, 404);
  const d = (await comToken(token, 'DELETE', '/api/hunting/lote/ps131-r3')).json();
  assert.equal(d.apagados, 1); assert.equal(d.mantidos, 3);
  assert.deepEqual(d.mantidos_detalhe.map(m => m.motivo), ['já avaliado (Acima da faixa)', 'já no Kanban', 'alterado por alguém da PS']);
  assert.equal((await t.como('bela').get(`/api/candidatos/${j.ids[3]}`)).json().excluido, true, 'apagado (só marcado, o histórico fica)');
  assert.equal((await comToken(token, 'DELETE', '/api/hunting/lote/ps131-r3')).json().repetido, true);
  for (const id of [a, b, c]) { const y = await ler(id); await t.como('gabu').del(`/api/candidatos/${id}?versao=${y.versao}`); }   // limpa para o próximo teste
});

test('status de entrada "Hunting LinkedIn" e selecionados', pular, async () => {
  const cfg = [{ nome: 'Ok · movido para o Kanban', cor: 'verde', move: true }, { nome: 'Hunting Linkedin', cor: '' }, { nome: 'Selecionado', cor: 'amarelo' }, { nome: 'Acima da faixa', cor: 'vermelho' }];
  await t.banco.query("insert into configuracoes (chave, dados) values ('statusRascunho', $1) on conflict (chave) do update set dados = excluded.dados", [JSON.stringify(cfg)]);
  await t.como('gabu').put('/api/vagas/v132', { dados: { titulo: 'Outra vaga', codigo: 132, etapa: 'abertura' }, versao: 0 });
  const j = (await comToken(token, 'POST', '/api/hunting/lote', lote({ vaga: 'PS 132', loteId: 'ps132-r1', itens: [
    { nome: 'Ent A', linkedin: 'https://linkedin.com/in/ent-a' }, { nome: 'Ent B', linkedin: 'https://linkedin.com/in/ent-b' },
    { nome: 'Ent C', linkedin: 'https://linkedin.com/in/ent-c' }, { nome: 'Ent D', linkedin: 'https://linkedin.com/in/ent-d' }] }))).json();
  assert.equal(j.status, 'Hunting Linkedin');
  const ler = async id => (await t.como('bela').get(`/api/candidatos/${id}`)).json();
  const pos = async (id, status) => { const x = await ler(id); await t.como('bela').put(`/api/candidatos/${id}`, { dados: { ...x.dados, status }, versao: x.versao }); };
  assert.equal((await ler(j.ids[0])).dados.status, 'Hunting Linkedin');
  await pos(j.ids[0], 'Selecionado'); await pos(j.ids[1], 'Ok · movido para o Kanban'); await pos(j.ids[2], 'Acima da faixa');
  const [r] = (await comToken(token, 'GET', '/api/hunting/conversao?vaga=PS%20132')).json();
  assert.deepEqual([r.entregues, r.avaliados, r.semVeredito, r.selecionados, r.verdes], [4, 3, 1, 2, 1]);
  const d = (await comToken(token, 'DELETE', '/api/hunting/lote/ps132-r1')).json();
  assert.equal(d.apagados, 1, 'só o que continua Hunting Linkedin sai'); assert.equal(d.mantidos, 3);
  await t.banco.query("delete from configuracoes where chave = 'statusRascunho'");
  for (const id of j.ids.slice(0, 3)) { const y = await ler(id); await t.como('gabu').del(`/api/candidatos/${id}?versao=${y.versao}`); }
});

test('rede privada: entra sem token só de dentro da faixa', pular, async () => {
  const { ipNaRede } = await import('../src/hunting.js');
  assert.equal(ipNaRede('10.20.30.40', '10.20.30.0/24'), true);
  assert.equal(ipNaRede('::ffff:10.20.30.40', '10.20.30.0/24'), true);
  assert.equal(ipNaRede('10.20.31.40', '10.20.30.0/24'), false);
  assert.equal(ipNaRede('10.20.31.40', '192.168.0.0/16, 10.20.31.40'), true);
  assert.equal(ipNaRede('10.20.30.40', '0.0.0.0/0'), false, 'nunca abre a internet inteira');
  assert.equal(ipNaRede('10.20.30.40', ''), false);
  const sem = (ip) => t.app.inject({ method: 'GET', url: '/api/hunting/conversao', remoteAddress: ip });
  const antes = process.env.HUNTING_REDE_LIVRE;
  try {
    delete process.env.HUNTING_REDE_LIVRE;
    assert.equal((await sem('10.20.30.40')).statusCode, 401, 'sem a variável, só com token');
    process.env.HUNTING_REDE_LIVRE = '10.20.30.0/24';
    assert.equal((await sem('10.20.30.40')).statusCode, 200);
    assert.equal((await sem('203.0.113.9')).statusCode, 401, 'fora da rede precisa do token');
  } finally { if (antes === undefined) delete process.env.HUNTING_REDE_LIVRE; else process.env.HUNTING_REDE_LIVRE = antes; }
});

test('conversão por rodada e consolidada; trocar o token derruba o anterior', pular, async () => {
  const ids = (await t.banco.query("select id, versao, dados from candidatos where dados->>'rodada' = '1' order by id")).rows;
  await t.como('bela').put(`/api/candidatos/${ids[0].id}`, { dados: { ...ids[0].dados, status: 'Ok' }, versao: ids[0].versao });
  await t.como('bela').put(`/api/candidatos/${ids[1].id}`, { dados: { ...ids[1].dados, status: 'Acima da faixa' }, versao: ids[1].versao });
  const r = (await comToken(token, 'GET', '/api/hunting/conversao?vaga=PS%20131')).json();
  assert.deepEqual(r, [
    { rodada: null, rotulo: 'Entrou antes da integração', entregues: 1, avaliados: 1, semVeredito: 0, selecionados: 1, verdes: 1, revistos: 0, taxaAvaliados: 1, taxaEntregues: 1, taxa: 1 },
    { rodada: 1, rotulo: 'Rodada 1', entregues: 2, avaliados: 2, semVeredito: 0, selecionados: 1, verdes: 1, revistos: 1, taxaAvaliados: 0.5, taxaEntregues: 0.5, taxa: 0.5 },
    { rodada: 2, rotulo: 'Rodada 2', entregues: 0, avaliados: 0, semVeredito: 0, selecionados: 0, verdes: 0, revistos: 3, taxaAvaliados: null, taxaEntregues: null, taxa: null }]);
  const tudo = (await comToken(token, 'GET', '/api/hunting/conversao')).json();
  assert.equal(tudo[0].vaga, 'PS 131'); assert.equal(tudo[0].entregues, 3); assert.equal(tudo[0].integracao.entregues, 2);
  const novo = (await t.como('gabu').post('/api/integracoes/hunting', {})).json().token;
  assert.equal((await comToken(token, 'GET', '/api/hunting/conversao')).statusCode, 401, 'o token antigo parou');
  assert.equal((await comToken(novo, 'GET', '/api/hunting/conversao')).statusCode, 200);
  await t.como('gabu').post('/api/integracoes/hunting', { desligar: true });
  assert.equal((await comToken(novo, 'GET', '/api/hunting/conversao')).statusCode, 401);
});
