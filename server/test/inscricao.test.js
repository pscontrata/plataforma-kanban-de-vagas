// Página pública de inscrição (S6). Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { tipoArquivo, validar } from '../src/inscricao.js';

const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(200, 32)]).toString('base64');
const base = { nome: 'Pessoa Fictícia', email: 'Pessoa.Ficticia@exemplo.com', telefone: '(31) 99999-0000', linkedin: 'https://br.linkedin.com/in/pessoa-ficticia?x=1', lgpd: true };

test('validação: mesmas regras da página do Apps Script', () => {
  assert.equal(validar(base).linkedin, 'https://www.linkedin.com/in/pessoa-ficticia/');
  assert.equal(validar(base).email, 'pessoa.ficticia@exemplo.com');
  assert.equal(validar({ ...base, telefone: '+55 31 99999-0000' }).telefone, '31999990000');
  assert.throws(() => validar({ ...base, nome: '' }), /nome, e-mail e telefone/);
  assert.throws(() => validar({ ...base, email: 'sem-arroba' }), /E-mail inválido/);
  assert.throws(() => validar({ ...base, telefone: '9999' }), /DDD/);
  assert.throws(() => validar({ ...base, linkedin: 'https://exemplo.com/perfil' }), /perfil do LinkedIn/);
  assert.throws(() => validar({ ...base, linkedin: '' }), /LinkedIn, o currículo ou os dois/);
  assert.throws(() => validar({ ...base, lgpd: false }), /aceitar o uso dos dados/);
  assert.throws(() => validar({ ...base, cv: { nome: 'cv.pdf', base64: Buffer.from('<html>').toString('base64') } }), /PDF ou Word/);
  assert.equal(tipoArquivo(Buffer.from(PDF, 'base64'), 'qualquer.pdf'), 'pdf');
  assert.equal(tipoArquivo(Buffer.from('PK\u0003\u0004resto'), 'cv.exe'), null);
});

let t;
const VAGA = { codigo: 76, titulo: 'Analista Fictício', cliente: 'Cliente Secreto Exemplo', etapa: 'triagem', local: 'Belo Horizonte', pub: { local: true }, descricao: 'Vaga de teste.' };
before(async () => {
  if (!URL_TESTE) return;
  t = await preparar();
  await t.banco.query('insert into vagas (id, dados) values ($1,$2), ($3,$4), ($5,$6)', [
    'v1', { id: 'v1', ...VAGA }, 'v2', { id: 'v2', ...VAGA, codigo: 77, etapa: 'finalizada' }, 'v3', { id: 'v3', ...VAGA, codigo: 78, inscricoesFechadas: true }]);
});
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });
const enviar = (codigo, corpo, ip = '10.0.0.1') => t.app.inject({ method: 'POST', url: '/api/publico/inscricao/' + codigo, headers: { 'x-kanban': '1' }, payload: corpo, remoteAddress: ip });

test('página: mostra a vaga sem o cliente; encerrada e inexistente avisam', pular, async () => {
  const r = await t.app.inject('/inscricao/000076');
  assert.equal(r.statusCode, 200);
  assert.match(r.body, /Analista Fictício/); assert.match(r.body, /Local: Belo Horizonte/); assert.match(r.body, /Quero me candidatar/);
  assert.ok(!r.body.includes('Cliente Secreto'));
  assert.match((await t.app.inject('/inscricao/77')).body, /foram encerradas/);
  assert.match((await t.app.inject('/inscricao/78')).body, /foram encerradas/);
  assert.equal((await t.app.inject('/inscricao/999')).statusCode, 404);
});

test('envio: entra na vaga, currículo só com login, repetida não duplica', pular, async () => {
  const r = await enviar('76', { ...base, cv: { nome: 'curriculo ficticio.pdf', base64: PDF } });
  assert.equal(r.statusCode, 200, r.body); assert.equal(r.json().ok, true);
  const c = (await t.banco.query("select id, dados from candidatos where vaga_id = 'v1'")).rows;
  assert.equal(c.length, 1);
  assert.equal(c[0].dados.origem, 'matriz'); assert.equal(c[0].dados.nome, 'Pessoa Fictícia'); assert.equal(c[0].dados.etapa, null);
  assert.match(c[0].dados.curriculoUrl, /^\/api\/inscricoes\/[0-9a-f-]{36}\/curriculo$/);
  // currículo: sem login não sai; com login sai igual ao enviado; perfil sem candidatos não vê
  assert.equal((await t.app.inject(c[0].dados.curriculoUrl)).statusCode, 401);
  const cv = await t.como('bela').get(c[0].dados.curriculoUrl);
  assert.equal(cv.statusCode, 200); assert.equal(cv.headers['content-type'], 'application/pdf');
  assert.equal(cv.rawPayload.toString('base64'), PDF);
  assert.equal((await t.como('mkt').get(c[0].dados.curriculoUrl)).statusCode, 403);
  // a tela das colegas recebe a pessoa nova pelo histórico
  const h = (await t.banco.query("select quem from historico where colecao = 'candidatos'")).rows;
  assert.equal(h[0].quem, 'Página de inscrição');
  // mesma pessoa de novo (outro jeito de escrever o LinkedIn): não duplica, junta no histórico
  const r2 = await enviar('76', { ...base, email: 'outro@exemplo.com', linkedin: 'linkedin.com/in/pessoa-ficticia', cidade: 'Contagem' }, '10.0.0.2');
  assert.equal(r2.json().ok, true);
  const c2 = (await t.banco.query("select dados from candidatos where vaga_id = 'v1'")).rows;
  assert.equal(c2.length, 1); assert.equal(c2[0].dados.inscIds.length, 1); assert.equal(c2[0].dados.cidade, 'Contagem');
  assert.match(c2[0].dados.log[0].txt, /de novo/);
  assert.equal((await t.banco.query('select count(*)::int n from inscricoes')).rows[0].n, 2);
});

test('envio: vaga encerrada recusa, robô não grava, erro claro e limite por endereço', pular, async () => {
  assert.equal((await enviar('77', base, '10.0.0.3')).statusCode, 409);
  const antes = (await t.banco.query('select count(*)::int n from inscricoes')).rows[0].n;
  assert.equal((await enviar('76', { ...base, site: 'http://spam' }, '10.0.0.4')).json().ok, true);
  assert.equal((await t.banco.query('select count(*)::int n from inscricoes')).rows[0].n, antes);
  const e = await enviar('76', { ...base, telefone: '12' }, '10.0.0.5');
  assert.equal(e.statusCode, 400); assert.match(e.json().erro, /DDD/);
  for (let i = 0; i < 4; i++) await enviar('76', { ...base, telefone: '12' }, '10.0.0.6');
  assert.equal((await enviar('76', base, '10.0.0.6')).statusCode, 200);
  const r = await enviar('76', base, '10.0.0.6');
  assert.equal(r.statusCode, 429); assert.match(r.json().erro, /Espere alguns minutos/);
});
