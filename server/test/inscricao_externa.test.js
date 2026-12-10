// Inscrições pela página pública via receptor do Apps Script (v0.44). Receptor de mentira, dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { criarReceptor } from '../src/inscricao-externa.js';

const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(200, 32)]).toString('base64');
const URL_RECEPTOR = 'https://script.google.com/macros/s/AKfyc-receptor-de-teste-ficticio/exec';
process.env.GOOGLE_CLIENT_SECRET ||= 'segredo-ficticio-de-teste';

// Imita o receptor do Apps Script: chave gravada no primeiro contato, lista de vagas, inscrições em lotes de 5
const R = { chave: null, vagas: [], insc: [], chamadas: [], backups: {}, versaoAntiga: false };
async function buscarReceptor(url, op) {
  assert.equal(url, URL_RECEPTOR);
  const d = JSON.parse(op.body); R.chamadas.push(d.acao);
  const resp = o => ({ ok: true, status: 200, json: async () => o });
  if (d.acao === 'registrar') { if (R.chave && R.chave !== d.chave) return resp({ ok: false, erro: 'chave' }); R.chave = d.chave; return resp({ ok: true }); }
  if (d.chave !== R.chave) return resp({ ok: false, erro: 'chave' });
  if (d.acao === 'vagas') { R.vagas = d.vagas; return resp({ ok: true, vagas: d.vagas.length }); }
  if (d.acao === 'novas') { const p = R.insc.filter(x => !x.importada_em); return resp({ ok: true, itens: p.slice(0, 5), restam: Math.max(0, p.length - 5) }); }
  if (d.acao === 'marcar') { R.insc.forEach(x => { if (d.ids.includes(x.id)) x.importada_em = 'agora'; }); return resp({ ok: true }); }
  if (d.acao === 'backup' && !R.versaoAntiga) {
    const buf = Buffer.from(d.base64, 'base64');
    if (crypto.createHash('sha256').update(buf).digest('hex') !== d.sha256) return resp({ ok: false, erro: 'o arquivo chegou diferente do enviado' });
    R.backups[d.nome] = buf; return resp({ ok: true, guardados: Object.keys(R.backups).length });
  }
  return resp({ ok: false, erro: 'acao' });
}
const inscricao = (id, extra = {}) => ({ id, recebida_em: '2026-12-10T12:00:00.000Z', codigo_vaga: '76', titulo_vaga: 'Analista Fictício',
  nome: 'Pessoa ' + id, email: id + '@exemplo.com', telefone: '31999990000', cidade: 'BH', linkedin: '', salario: '', pretensao: '',
  cv_id: 'x', cv_nome: 'cv.pdf', cv_base64: PDF, importada_em: '', ...extra });

let t;
before(async () => {
  if (!URL_TESTE) return;
  t = await preparar({ buscarReceptor });
  const V = { titulo: 'Analista Fictício', cliente: 'Cliente Secreto Exemplo', etapa: 'triagem', local: 'Belo Horizonte', pub: { local: true }, descricao: 'Vaga de teste.' };
  await t.banco.query('insert into vagas (id, dados) values ($1,$2), ($3,$4), ($5,$6), ($7,$8)', [
    'v1', { id: 'v1', codigo: 76, ...V }, 'v2', { id: 'v2', codigo: 77, ...V, etapa: 'finalizada' },
    'v3', { id: 'v3', codigo: 78, ...V, sigilosa: true }, 'v4', { id: 'v4', codigo: 129.1, ...V, titulo: 'Vaga Ponto Um', segmento: 'Financeiro', pub: { local: true, lista: true } }]);
});
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('só a Master conecta; endereço precisa ser do Apps Script', pular, async () => {
  assert.equal((await t.como('bela').post('/api/inscricao-externa', { url: URL_RECEPTOR })).statusCode, 403);
  assert.equal((await t.como('gabu').post('/api/inscricao-externa', { url: 'https://exemplo.com/x' })).statusCode, 400);
  assert.equal((await t.app.inject('/api/saude')).json().inscricaoModelo, null);
});

test('conecta, manda só as vagas abertas sem o cliente e muda o link da tela', pular, async () => {
  const r = await t.como('gabu').post('/api/inscricao-externa', { url: URL_RECEPTOR });
  assert.equal(r.statusCode, 200, r.body);
  const s = r.json();
  assert.equal(s.conectado, true); assert.equal(s.ultimoErro, null); assert.equal(s.vagasAbertas, 2);
  assert.match(R.chave, /^[A-Za-z0-9_-]{40,}$/);
  assert.deepEqual(R.vagas.map(v => v.codigo).sort(), ['129.1', '76']);
  assert.ok(!JSON.stringify(R.vagas).includes('Cliente Secreto'));
  assert.equal(R.vagas.find(v => v.codigo === '76').local, 'Belo Horizonte');
  // v0.46: só a vaga marcada vai para a lista da página, com a área
  assert.deepEqual(R.vagas.map(v => [v.codigo, v.lista, v.area]).sort(), [['129.1', true, 'Financeiro'], ['76', false, '']]);
  assert.match((await t.app.inject('/api/saude')).json().inscricaoModelo, /\/\?v=\{codigo\}$/);
  // a chave nunca vai para a tela
  assert.ok(!r.body.includes(R.chave));
});

test('busca as inscrições em lotes, coloca na vaga e não duplica', pular, async () => {
  for (let i = 1; i <= 7; i++) R.insc.push(inscricao('p' + i));
  R.insc.push(inscricao('p8', { codigo_vaga: '1291' }));                     // vaga 129.1
  R.insc.push(inscricao('p9', { codigo_vaga: '555' }));                      // vaga que não existe: fica guardada
  R.insc.push(inscricao('p10', { linkedin: 'https://www.linkedin.com/in/p10-ficticio', cv_base64: Buffer.from('<html>').toString('base64') }));   // currículo recusado, entra pelo LinkedIn
  const r = await t.app.rodarReceptor();
  assert.equal(r.recebidas, 10, JSON.stringify(r));
  assert.ok(R.insc.every(x => x.importada_em));
  const c1 = (await t.banco.query("select dados from candidatos where vaga_id = 'v1'")).rows;
  assert.equal(c1.length, 8);
  assert.ok(c1.every(c => c.dados.origem === 'matriz' && c.dados.etapa === null));
  assert.equal(c1.filter(c => /^\/api\/inscricoes\//.test(c.dados.curriculoUrl || '')).length, 7);
  assert.equal((await t.banco.query("select count(*)::int n from candidatos where vaga_id = 'v4'")).rows[0].n, 1);
  const sem = (await t.banco.query("select vaga_id, dados from inscricoes where dados->>'externoId' = 'p9'")).rows[0];
  assert.equal(sem.vaga_id, ''); assert.match(sem.dados.aviso, /vaga não encontrada/);
  // a mesma inscrição entregue de novo (o receptor não chegou a marcar) não vira outra pessoa
  R.insc.find(x => x.id === 'p1').importada_em = '';
  await t.app.rodarReceptor();
  assert.equal((await t.banco.query("select count(*)::int n from candidatos where vaga_id = 'v1'")).rows[0].n, 8);
  assert.equal((await t.banco.query("select count(*)::int n from inscricoes where dados->>'externoId' = 'p1'")).rows[0].n, 1);
});

test('backup vai para o receptor inteiro e a situação aparece para a Master (v0.46)', pular, async () => {
  const rec = criarReceptor({ banco: t.banco, buscar: buscarReceptor, log: { info() {}, warn() {} } });
  const arq = crypto.randomBytes(300_000);
  const r = await rec.enviarBackup('kanban_2026-12-10.dump', arq);
  assert.equal(r.ok, true, r.erro);
  assert.ok(R.backups['kanban_2026-12-10.dump'].equals(arq));
  let s = (await t.como('gabu').get('/api/inscricao-externa')).json();
  assert.equal(s.backup.ultimo, 'kanban_2026-12-10.dump'); assert.equal(s.backup.tamanho, 300_000); assert.equal(s.backup.erro, null);
  // a busca de inscrições (outro registro) não apaga a situação do backup
  await t.app.rodarReceptor();
  assert.equal((await t.como('gabu').get('/api/inscricao-externa')).json().backup.ultimo, 'kanban_2026-12-10.dump');
  // receptor ainda na versão antiga: erro claro, a última cópia boa continua registrada
  R.versaoAntiga = true;
  const r2 = await rec.enviarBackup('kanban_2026-12-11.dump', arq);
  R.versaoAntiga = false;
  assert.equal(r2.ok, false); assert.match(r2.erro, /versão antiga/);
  s = (await t.como('gabu').get('/api/inscricao-externa')).json();
  assert.match(s.backup.erro, /versão antiga/); assert.equal(s.backup.ultimo, 'kanban_2026-12-10.dump');
  // só a Master vê o painel
  assert.equal((await t.como('bela').get('/api/inscricao-externa')).statusCode, 403);
});

test('chave que não confere aparece como erro para a Master', pular, async () => {
  R.chave = 'outra-chave-de-outro-servidor-ficticia-1234567890';
  await t.app.rodarReceptor();
  const s = (await t.como('gabu').get('/api/inscricao-externa')).json();
  assert.match(s.ultimoErro, /chave não confere/);
});
