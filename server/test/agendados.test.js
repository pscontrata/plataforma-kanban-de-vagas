// Retorno agendado ao candidato (F2). O Gmail é simulado: nenhum e-mail sai do computador. Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { quandoEnviar, diaUtil, hojeSP } from '../src/agendados.js';
import { cifrar } from '../src/drive.js';

test('data de envio: 9h de Brasília, sábado e domingo vão para a segunda', () => {
  const quarta = new Date('2026-12-09T15:00:00-03:00');   // quarta-feira
  assert.equal(hojeSP(quarta), '2026-12-09');
  assert.equal(quandoEnviar({}, quarta).dia, '2026-12-16');                 // padrão: 7 dias (quarta)
  assert.equal(quandoEnviar({ dias: 2 }, quarta).dia, '2026-12-11');        // sexta
  assert.equal(quandoEnviar({ dias: 5 }, quarta).dia, '2026-12-14');        // segunda (era 14, segunda)
  assert.equal(quandoEnviar({ dias: 15 }, quarta).dia, '2026-12-24');
  assert.equal(diaUtil('2026-12-12'), '2026-12-14');                        // sábado -> segunda
  assert.equal(diaUtil('2026-12-13'), '2026-12-14');                        // domingo -> segunda
  assert.equal(quandoEnviar({ data: '2026-12-19' }, quarta).dia, '2026-12-21');
  assert.equal(quandoEnviar({ dias: 2 }, quarta).quando.toISOString(), '2026-12-11T12:00:00.000Z');   // 9h em Brasília
  // às 23h30 de Brasília já é outro dia em UTC: a conta usa o dia de Brasília
  assert.equal(quandoEnviar({ dias: 2 }, new Date('2026-12-09T23:30:00-03:00')).dia, '2026-12-11');
  assert.throws(() => quandoEnviar({ dias: 3 }, quarta), /Prazo inválido/);
  assert.throws(() => quandoEnviar({ data: '2026-12-09' }, quarta), /a partir de amanhã/);
  assert.throws(() => quandoEnviar({ data: '2027-09-01' }, quarta), /até 120 dias/);
  assert.throws(() => quandoEnviar({ data: '10/12/2026' }, quarta), /Data inválida/);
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
const GM = 'https://www.googleapis.com/auth/gmail.send';

before(async () => {
  if (!URL_TESTE) return;
  process.env.GOOGLE_CLIENT_ID = 'cliente-ficticio.apps.googleusercontent.com';
  process.env.GOOGLE_CLIENT_SECRET = 'segredo-ficticio-de-teste';
  t = await preparar({ buscar, renovarGmail, revogarGmail: async () => {} });
  await t.como('gabu').put('/api/vagas/vag1', { versao: 0, dados: { titulo: 'Vaga fictícia', recrutador: 'bela' } });
  await t.como('gabu').put('/api/candidatos/cand1', { versao: 0, dados: { vagaId: 'vag1', nome: 'Pessoa Fictícia', email: 'pessoa.ficticia@exemplo.com', rej: { motivo: 'Teste' }, log: [] } });
});
after(async () => {
  if (t) { await t.app.close(); await t.banco.end(); }
  delete process.env.GOOGLE_CLIENT_SECRET;
});

const AG = { candidatoId: 'cand1', para: 'pessoa.ficticia@exemplo.com', assunto: 'Retorno do processo', corpo: 'Olá! Obrigada.', dias: 7, origem: 'rejeicao' };
const venceu = id => t.banco.query(`update envios_agendados set enviar_em = now() - interval '1 minute' where id = $1`, [id]);
// um "Enviar agora" de outro teste roda a fila em segundo plano (setImmediate) e pode pegar o envio no meio: espera terminar
const semEnviando = async () => { for (let i = 0; i < 60; i++) { if (!(await t.banco.query("select 1 from envios_agendados where situacao = 'enviando'")).rows.length) return; await new Promise(ok => setTimeout(ok, 50)); } };
const situacao = async id => (await t.banco.query('select situacao, erro from envios_agendados where id = $1', [id])).rows[0];
const logCand = async () => (await t.como('gabu').get('/api/candidatos/cand1')).json().dados.log.map(x => x.txt);

test('agendar: pede Gmail conectado; não agenda em "Ver como"; valida prazo', pular, async () => {
  let r = await t.como('bela').post('/api/email/agendar', AG);
  assert.equal(r.statusCode, 409); assert.match(r.json().erro, /Conecte o seu Gmail/);
  await t.banco.query('insert into integracoes (nome, dados, segredo, atualizado_por) values ($1,$2,$3,$4)',
    ['gmail:bela', { conta: 'bela.teste@pscontrata.com.br', escopos: [GM] }, cifrar('codigo-gmail-ficticio'), 'bela']);
  r = await t.como('bela').post('/api/email/agendar', { ...AG, dias: 3 });
  assert.equal(r.statusCode, 400);
  r = await t.como('gabu', { headers: { 'x-ver-como': 'bela' } }).post('/api/email/agendar', AG);
  assert.equal(r.statusCode, 403);
  r = await t.como('fin').post('/api/email/agendar', AG);
  assert.equal(r.statusCode, 404);
});

test('fila: envia na hora pelo Gmail de quem agendou e anota no histórico; antes da hora não envia', pular, async () => {
  const r = await t.como('bela').post('/api/email/agendar', AG);
  assert.equal(r.statusCode, 200);
  const id = r.json().envio.id;
  // a tela grava a tag do card com o id do envio (v0.40); o servidor atualiza quando sai
  const c0 = (await t.como('bela').get('/api/candidatos/cand1')).json();
  await t.como('bela').put('/api/candidatos/cand1', { versao: c0.versao, dados: { ...c0.dados, retorno: { situacao: 'agendado', envioId: id, em: r.json().envio.enviarEm } } });
  assert.equal(r.json().envio.situacao, 'agendado');
  await t.app.rodarFila();
  assert.equal(enviados.length, 0);
  await venceu(id);
  await t.app.rodarFila();
  assert.equal(enviados.length, 1);
  assert.equal(enviados[0].auth, 'Bearer acesso-gmail-ficticio');
  assert.equal((await situacao(id)).situacao, 'enviado');
  assert.match((await logCand())[0], /Retorno agendado enviado pelo Gmail para pessoa\.ficticia@exemplo\.com: "Retorno do processo" · Isabela/);
  assert.equal((await t.como('gabu').get('/api/candidatos/cand1')).json().dados.retorno.situacao, 'enviado');
  await t.app.rodarFila();
  assert.equal(enviados.length, 1, 'não envia duas vezes');
  // enviado não muda mais
  const c = await t.como('bela').post(`/api/email/agendados/${id}/cancelar`);
  assert.equal(c.statusCode, 409);
});

test('Gmail desconectado: para, avisa quem agendou e a Master, e só sai quando alguém decide', pular, async () => {
  enviados = [];
  const id = (await t.como('bela').post('/api/email/agendar', AG)).json().envio.id;
  // o Google cancelou a conexão: o Gmail recusa o acesso e a renovação também falha
  await t.banco.query("update integracoes set segredo = $1 where nome = 'gmail:bela'", [cifrar('codigo-cancelado')]);
  respostaGmail = () => new Response('{}', { status: 401 });
  await venceu(id);
  await t.app.rodarFila();
  respostaGmail = null;
  assert.equal(enviados.length, 1);   // a tentativa recusada
  const s = await situacao(id);
  assert.equal(s.situacao, 'parado'); assert.match(s.erro, /Conecte o seu Gmail de novo/);
  assert.match((await logCand())[0], /Retorno agendado parado/);
  assert.equal((await t.como('bela').get('/api/email/agendados/avisos')).json().meus.length, 1);
  assert.equal((await t.como('gabu').get('/api/email/agendados/avisos')).json().equipe.length, 1);
  assert.equal((await t.como('mari').get('/api/email/agendados/avisos')).json().equipe.length, 0);
  // continua parado nas próximas rodadas
  await t.app.rodarFila();
  assert.equal((await situacao(id)).situacao, 'parado');
  // outra recrutadora não mexe; parado com data vencida pede data nova ou "Enviar agora"
  const pm = await t.app.inject({ method: 'PATCH', url: `/api/email/agendados/${id}`, payload: { agora: true }, headers: { 'x-kanban': '1' }, cookies: { kv_sessao: t.cookies.mari } });
  assert.equal(pm.statusCode, 403);
  let r = await t.app.inject({ method: 'PATCH', url: `/api/email/agendados/${id}`, payload: {}, headers: { 'x-kanban': '1' }, cookies: { kv_sessao: t.cookies.bela } });
  assert.equal(r.statusCode, 400);
  // Bela reconecta e escolhe "Enviar agora"
  await t.banco.query("update integracoes set segredo = $1 where nome = 'gmail:bela'", [cifrar('codigo-gmail-ficticio')]);
  r = await t.app.inject({ method: 'PATCH', url: `/api/email/agendados/${id}`, payload: { agora: true }, headers: { 'x-kanban': '1' }, cookies: { kv_sessao: t.cookies.bela } });
  assert.equal(r.statusCode, 200);
  await t.app.rodarFila();
  assert.equal((await situacao(id)).situacao, 'enviado');
  assert.equal(enviados.length, 2);
});

test('rejeição desfeita antes da data: não envia, para', pular, async () => {
  enviados = [];
  const id = (await t.como('bela').post('/api/email/agendar', AG)).json().envio.id;
  const c = (await t.como('gabu').get('/api/candidatos/cand1')).json();
  await t.como('gabu').put('/api/candidatos/cand1', { versao: c.versao, dados: { ...c.dados, rej: null } });
  await venceu(id);
  await t.app.rodarFila();
  assert.equal(enviados.length, 0);
  const s = await situacao(id);
  assert.equal(s.situacao, 'parado'); assert.match(s.erro, /rejeição foi desfeita/);
});

test('card mudou de etapa depois do agendamento (tag retirada): não envia, para', pular, async () => {
  enviados = [];
  const id = (await t.como('bela').post('/api/email/agendar', { ...AG, origem: 'feedback' })).json().envio.id;
  const c = (await t.como('bela').get('/api/candidatos/cand1')).json();
  await t.como('bela').put('/api/candidatos/cand1', { versao: c.versao, dados: { ...c.dados, retorno: { situacao: 'retirado', envioId: id } } });
  await venceu(id);
  await t.app.rodarFila();
  assert.equal(enviados.length, 0);
  assert.match((await situacao(id)).erro, /mudou de etapa/);
});

test('Gmail fora do ar (5xx): tenta de novo mais tarde; editar e cancelar; lista do candidato', pular, async () => {
  enviados = [];
  const r0 = await t.como('bela').post('/api/email/agendar', { ...AG, origem: 'feedback', dias: 2 });
  const id = r0.json().envio.id;
  respostaGmail = () => new Response('erro', { status: 500 });
  await semEnviando();
  await venceu(id);
  await t.app.rodarFila();
  await semEnviando();
  respostaGmail = null;
  const s = (await t.banco.query('select situacao, tentativas, enviar_em > now() futuro from envios_agendados where id = $1', [id])).rows[0];
  assert.equal(s.situacao, 'agendado'); assert.equal(s.tentativas, 1); assert.equal(s.futuro, true);
  // Master muda o assunto e a data; depois cancela
  let r = await t.app.inject({ method: 'PATCH', url: `/api/email/agendados/${id}`, payload: { assunto: 'Assunto novo', dias: 15 }, headers: { 'x-kanban': '1' }, cookies: { kv_sessao: t.cookies.gabu } });
  assert.equal(r.statusCode, 200); assert.equal(r.json().envio.assunto, 'Assunto novo');
  r = await t.como('mari').post(`/api/email/agendados/${id}/cancelar`);
  assert.equal(r.statusCode, 403);
  r = await t.como('gabu').post(`/api/email/agendados/${id}/cancelar`);
  assert.equal(r.statusCode, 200); assert.equal(r.json().envio.situacao, 'cancelado');
  // envio feito na hora, com o candidato e o modelo: entra na lista como enviado
  enviados = [];
  r = await t.como('bela').post('/api/email/enviar', { candidatoId: 'cand1', para: AG.para, assunto: 'Na hora', corpo: 'Olá!', modelo: 'Feedback: vaga paralisada' });
  assert.equal(r.statusCode, 200); assert.equal(enviados.length, 1);
  const lista = (await t.como('mari').get('/api/email/agendados?candidatoId=cand1')).json().envios;
  assert.equal(lista[0].situacao, 'enviado'); assert.equal(lista[0].modelo, 'Feedback: vaga paralisada'); assert.equal(lista[0].assunto, 'Na hora');
  lista.shift();
  assert.ok(lista.length >= 5);
  assert.equal(lista[0].id, id);
  assert.equal((await t.como('fin').get('/api/email/agendados?candidatoId=cand1')).statusCode, 404);
});
