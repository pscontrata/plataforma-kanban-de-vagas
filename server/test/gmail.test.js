// Envio de e-mail pelo Gmail de cada pessoa (S6). O Google é simulado: nenhum pedido sai do computador. Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { montarMensagem } from '../src/gmail.js';
import { cifrar } from '../src/drive.js';

const decodificar = raw => Buffer.from(raw, 'base64url').toString('utf8');

test('mensagem: cabeçalhos em UTF-8 e nada de injetar destinatário', () => {
  const m = decodificar(montarMensagem({ para: 'pessoa@exemplo.com', assunto: 'Retorno do processo · Analista', corpo: 'Olá, Pessoa!\nObrigada.' }));
  assert.match(m, /^To: pessoa@exemplo\.com\r\n/);
  assert.match(m, /Subject: =\?UTF-8\?B\?/);
  const corpo = m.split('\r\n\r\n')[1].replace(/\r\n/g, '');
  assert.equal(Buffer.from(corpo, 'base64').toString('utf8'), 'Olá, Pessoa!\r\nObrigada.');
  assert.throws(() => montarMensagem({ para: 'a@exemplo.com\r\nBcc: b@exemplo.com', assunto: 'x', corpo: 'y' }), /inválido|quebra/);
  assert.throws(() => montarMensagem({ para: 'a@exemplo.com', assunto: 'x\nBcc: b@exemplo.com', corpo: 'y' }), /quebra de linha/);
  assert.throws(() => montarMensagem({ para: 'sem-arroba', assunto: 'x', corpo: 'y' }), /inválido/);
  assert.throws(() => montarMensagem({ para: 'a@exemplo.com', assunto: 'x', corpo: '  ' }), /mensagem/);
});

let t, enviados = [], respostaGmail = null;
const buscar = async (url, opcoes) => {
  if (url.startsWith('https://gmail.googleapis.com/')) {
    enviados.push({ auth: opcoes.headers.Authorization, raw: JSON.parse(opcoes.body).raw });
    return respostaGmail ? respostaGmail() : new Response(JSON.stringify({ id: 'msg-ficticia' }), { status: 200 });
  }
  return new Response('{}', { status: 404 });
};
const renovarGmail = async refresh => {
  if (refresh !== 'codigo-gmail-ficticio') throw new Error('invalid_grant');
  return { token: 'acesso-gmail-ficticio', vence: Date.now() + 3600_000 };
};

before(async () => {
  if (!URL_TESTE) return;
  process.env.GOOGLE_CLIENT_ID = 'cliente-ficticio.apps.googleusercontent.com';
  process.env.GOOGLE_CLIENT_SECRET = 'segredo-ficticio-de-teste';
  t = await preparar({ buscar, renovarGmail, revogarGmail: async () => {} });
});
after(async () => {
  if (t) { await t.app.close(); await t.banco.end(); }
  delete process.env.GOOGLE_CLIENT_SECRET;
});

const EMAIL = { para: 'candidata.ficticia@exemplo.com', assunto: 'Retorno do processo', corpo: 'Olá! Obrigada pela participação.' };

test('sem Gmail conectado: pede para conectar; conectar manda ao Google só com permissão de envio', pular, async () => {
  const s = (await t.como('bela').get('/api/google/gmail/situacao')).json();
  assert.equal(s.conectado, false); assert.equal(s.podeConectar, true);
  let r = await t.como('bela').post('/api/email/enviar', EMAIL);
  assert.equal(r.statusCode, 409); assert.match(r.json().erro, /Conecte o seu Gmail/);
  r = await t.como('bela').get('/api/google/gmail/conectar');
  assert.equal(r.statusCode, 302);
  const u = new URL(r.headers.location);
  assert.equal(u.searchParams.get('scope'), 'https://www.googleapis.com/auth/gmail.send openid email');
  assert.match(u.searchParams.get('redirect_uri'), /\/api\/google\/drive\/retorno$/);
  const c = r.cookies.find(x => x.name === 'kv_gmail_estado');
  assert.ok(c?.httpOnly); assert.equal(c.path, '/api/google/drive');
  assert.equal((await t.como('gabu', { headers: { 'x-ver-como': 'bela' } }).get('/api/google/gmail/conectar')).statusCode, 403);
});

test('volta do Google com o cookie do Gmail vai para o Gmail; estado errado não grava', pular, async () => {
  const r = await t.app.inject({ method: 'GET', url: '/api/google/drive/retorno?code=x&state=forjado-forjado-forjado-forj',
    headers: { 'x-kanban': '1' }, cookies: { kv_sessao: t.cookies.bela, kv_gmail_estado: 'outro-estado-outro-estado-ou' } });
  assert.equal(r.statusCode, 302); assert.match(r.headers.location, /^\/\?gmail=erro/);
  assert.equal((await t.banco.query('select count(*)::int n from integracoes')).rows[0].n, 0);
});

test('conectado: o e-mail sai do Gmail da própria pessoa; "Ver como" não envia; Google desligado avisa', pular, async () => {
  await t.banco.query('insert into integracoes (nome, dados, segredo, atualizado_por) values ($1,$2,$3,$4)',
    ['gmail:bela', { conta: 'bela.teste@pscontrata.com.br' }, cifrar('codigo-gmail-ficticio'), 'bela']);
  assert.equal((await t.como('bela').get('/api/google/gmail/situacao')).json().conectado, true);
  assert.equal((await t.como('mari').get('/api/google/gmail/situacao')).json().conectado, false, 'cada pessoa tem o seu');

  let r = await t.como('bela').post('/api/email/enviar', EMAIL);
  assert.equal(r.statusCode, 200); assert.equal(r.json().id, 'msg-ficticia');
  assert.equal(enviados.length, 1); assert.equal(enviados[0].auth, 'Bearer acesso-gmail-ficticio');
  assert.match(decodificar(enviados[0].raw), /To: candidata\.ficticia@exemplo\.com/);

  r = await t.como('gabu', { headers: { 'x-ver-como': 'bela' } }).post('/api/email/enviar', EMAIL);
  assert.equal(r.statusCode, 403); assert.equal(enviados.length, 1);
  r = await t.como('bela').post('/api/email/enviar', { ...EMAIL, para: 'x@exemplo.com\nBcc: y@exemplo.com' });
  assert.equal(r.statusCode, 400); assert.equal(enviados.length, 1);

  respostaGmail = () => new Response('{"error":{"message":"Gmail API has not been used in project 1 before or it is disabled"}}', { status: 403 });
  r = await t.como('bela').post('/api/email/enviar', EMAIL);
  assert.equal(r.statusCode, 503); assert.match(r.json().erro, /ainda não foi ligado/);
  respostaGmail = null;

  r = await t.como('bela').post('/api/google/gmail/desconectar', {});
  assert.equal(r.statusCode, 200);
  assert.equal((await t.como('bela').get('/api/google/gmail/situacao')).json().conectado, false);
});
