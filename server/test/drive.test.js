// Leitura dos prompts no Google Drive pelo servidor (S6). O Google é simulado: nenhum pedido sai do computador.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { infoPrompt, maisRecentes, parteA, chave, _teste } from '../src/drive.js';

const DOC = 'application/vnd.google-apps.document';
const ARQUIVOS = [
  { id: 'k1', name: 'Prompt Mestre de Kickoff - PS Contrata (v1.2)', mimeType: DOC },
  { id: 'k2', name: 'Prompt Mestre de Kickoff - PS Contrata (v1.10)', mimeType: DOC },
  { id: 'k3', name: '[OBSOLETO] Prompt Mestre de Kickoff - PS Contrata (v2.0)', mimeType: DOC },
  { id: 'r1', name: 'Prompt · Resumo de Reunião · v1.0', mimeType: DOC },
  { id: 'pdf', name: 'Prompt Mestre de Hunting - PS Contrata (v3.0)', mimeType: 'application/pdf' },
  { id: 'x', name: 'Anotações soltas', mimeType: DOC },
];
const TEXTO = 'Cabeçalho\nPARTE A — Prompt\nVocê é um assistente fictício.\n__________\nPARTE B — Notas\nnão vai junto';

test('nomes e versões: pega a versão mais alta, ignora OBSOLETO, PDF e o que não é prompt', () => {
  assert.deepEqual(infoPrompt('Prompt · Resumo de Reunião · v1.0'), { nome: 'Resumo de Reunião', n: 1000, versao: 'v1.0' });
  assert.equal(infoPrompt('[OBSOLETO] Prompt Mestre de Kickoff - PS Contrata (v2.0)'), null);
  const m = maisRecentes(ARQUIVOS);
  assert.deepEqual([...m.keys()].sort(), ['kickoff', 'resumo de reuniao']);
  assert.equal(m.get('kickoff').versao, 'v1.10');
  assert.equal(chave('  Dossiê de Cliente '), 'dossie de cliente');
  assert.equal(parteA(TEXTO), 'Você é um assistente fictício.');
  assert.equal(parteA('sem partes'), 'sem partes');
});

let t, pedidos = [], falhasDeRede = 0;
const buscar = async (url, opcoes) => {
  if (falhasDeRede > 0) { falhasDeRede--; throw new TypeError('fetch failed'); }
  pedidos.push({ url, auth: opcoes?.headers?.Authorization });
  const u = new URL(url);
  if (u.pathname === '/drive/v3/files') return new Response(JSON.stringify({ files: ARQUIVOS }), { status: 200 });
  if (u.pathname === '/drive/v3/files/k2/export') return new Response(TEXTO, { status: 200 });
  return new Response('{}', { status: 404 });
};
const renovarDrive = async refresh => {
  if (refresh !== 'codigo-ficticio') throw new Error('invalid_grant');
  return { token: 'acesso-ficticio', vence: Date.now() + 3600_000 };
};

before(async () => {
  if (!URL_TESTE) return;
  process.env.GOOGLE_CLIENT_ID = 'cliente-ficticio.apps.googleusercontent.com';
  process.env.GOOGLE_CLIENT_SECRET = 'segredo-ficticio-de-teste';
  t = await preparar({ buscar, renovarDrive, revogarDrive: async () => {} });
});
after(async () => {
  if (t) { await t.app.close(); await t.banco.end(); }
  delete process.env.GOOGLE_CLIENT_SECRET;
});

test('sem conexão: a tela sabe que falta conectar e só a Master pode', pular, async () => {
  const g = (await t.como('gabu').get('/api/google/drive/situacao')).json();
  assert.equal(g.conectado, false); assert.equal(g.podeConectar, true);
  assert.equal((await t.como('bela').get('/api/google/drive/situacao')).json().podeConectar, false);
  const r = await t.como('bela').get('/api/google/drive/prompts');
  assert.equal(r.statusCode, 409); assert.match(r.json().erro, /ainda não foi conectado/);
  assert.equal((await t.app.inject('/api/google/drive/situacao')).statusCode, 401);
});

test('conectar: só Master (nem com "Ver como"), e manda para o Google com o estado no cookie', pular, async () => {
  assert.equal((await t.como('bela').get('/api/google/drive/conectar')).statusCode, 403);
  assert.equal((await t.como('gabu', { headers: { 'x-ver-como': 'bela' } }).get('/api/google/drive/conectar')).statusCode, 403);
  const r = await t.como('gabu').get('/api/google/drive/conectar');
  assert.equal(r.statusCode, 302);
  const u = new URL(r.headers.location);
  assert.equal(u.hostname, 'accounts.google.com');
  assert.match(u.searchParams.get('scope'), /drive\.readonly/);
  assert.equal(u.searchParams.get('access_type'), 'offline');
  assert.ok(r.cookies.find(c => c.name === 'kv_drive_estado')?.httpOnly);
});

test('retorno com estado errado não grava nada', pular, async () => {
  const r = await t.como('gabu').get('/api/google/drive/retorno?code=x&state=forjado');
  assert.equal(r.statusCode, 302); assert.match(r.headers.location, /drive=erro/);
  assert.equal((await t.banco.query('select count(*)::int n from integracoes')).rows[0].n, 0);
});

test('conectado: qualquer pessoa com login lê a lista e a PARTE A; o código fica cifrado no banco', pular, async () => {
  await t.banco.query("insert into integracoes (nome, dados, segredo) values ('googleDrive', $1, $2)",
    [{ conta: 'gabu.teste@pscontrata.com.br', desde: '2026-12-04T12:00:00Z', por: 'gabu' }, _teste.cifrar('codigo-ficticio')]);
  const seg = (await t.banco.query("select segredo from integracoes")).rows[0].segredo;
  assert.ok(!seg.includes('codigo-ficticio'));
  const l = (await t.como('mari').get('/api/google/drive/prompts')).json();
  assert.deepEqual(l, { ok: true, prompts: [{ nome: 'Kickoff', versao: 'v1.10' }, { nome: 'Resumo de Reunião', versao: 'v1.0' }] });
  assert.ok(pedidos[0].url.includes('in+parents') && pedidos[0].auth === 'Bearer acesso-ficticio');
  const p = (await t.como('bela').get('/api/google/drive/prompt?nome=kickoff')).json();
  assert.equal(p.ok, true); assert.equal(p.versao, 'v1.10'); assert.equal(p.texto, 'Você é um assistente fictício.');
  assert.equal((await t.como('bela').get('/api/google/drive/prompt?nome=Inexistente')).statusCode, 404);
  // a situação não entrega o código de acesso
  const s = (await t.como('gabu').get('/api/google/drive/situacao')).json();
  assert.equal(s.conectado, true); assert.equal(s.conta, 'gabu.teste@pscontrata.com.br'); assert.ok(!JSON.stringify(s).includes(seg));
});

test('desconectar: só Master, e apaga o acesso guardado', pular, async () => {
  assert.equal((await t.como('bela').post('/api/google/drive/desconectar', {})).statusCode, 403);
  assert.equal((await t.como('gabu').post('/api/google/drive/desconectar', {})).statusCode, 200);
  assert.equal((await t.banco.query('select count(*)::int n from integracoes')).rows[0].n, 0);
  assert.equal((await t.como('gabu').get('/api/google/drive/situacao')).json().conectado, false);
});

test('falha de rede por um instante: tenta de novo; se continuar, avisa sem erro 500', pular, async () => {
  await t.banco.query("insert into integracoes (nome, dados, segredo) values ('googleDrive', '{}', $1) on conflict (nome) do update set segredo = excluded.segredo", [_teste.cifrar('codigo-ficticio')]);
  falhasDeRede = 1;
  const r1 = await t.como('bela').get('/api/google/drive/prompt?nome=Kickoff');
  assert.equal(r1.statusCode, 200); assert.equal(r1.json().versao, 'v1.10');
  falhasDeRede = 10;
  const r2 = await t.como('bela').get('/api/google/drive/prompt?nome=Kickoff');
  assert.equal(r2.statusCode, 502); assert.match(r2.json().erro, /falha de rede/);
  falhasDeRede = 0;
});
