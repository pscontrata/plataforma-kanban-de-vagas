// A15 · Feedback da plataforma: qualquer pessoa envia; quem não acessa Configurações só vê os seus. Dados fictícios.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { validarFeedback, feedbacksVisiveis } from '../src/feedbacks.js';

const PRINT = 'data:image/jpeg;base64,' + Buffer.from('imagem de teste').toString('base64');

test('validação do feedback', () => {
  assert.deepEqual(validarFeedback({ texto: '  queria ver o telefone  ' }), { texto: 'queria ver o telefone', prints: [] });
  assert.match(validarFeedback({ texto: '' }).erro, /Escreva/);
  assert.match(validarFeedback({ texto: 'x', prints: [PRINT, PRINT, PRINT, PRINT] }).erro, /Até 3/);
  assert.match(validarFeedback({ prints: ['javascript:alert(1)'] }).erro, /imagem válida/);
  assert.equal(validarFeedback({ prints: [PRINT] }).prints.length, 1);
  const lista = [{ id: 'a', autor: 'bela' }, { id: 'b', autor: 'mari' }];
  assert.equal(feedbacksVisiveis(lista, { perms: { config: false }, usuario: { id: 'bela' } }).length, 1);
  assert.equal(feedbacksVisiveis(lista, { perms: { config: true }, usuario: { id: 'gabu' } }).length, 2);
});

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('envio: Recrutador grava; cada uma vê só os seus; Master vê todos e muda a situação', pular, async () => {
  let r = await t.como('bela').post('/api/feedbacks', { texto: 'Feedback fictício da Bela', prints: [PRINT] });
  assert.equal(r.statusCode, 200);
  assert.equal(r.json().item.autor, 'bela'); assert.equal(r.json().item.status, 'Recebido'); assert.equal(r.json().lista.length, 1);
  r = await t.como('mari').post('/api/feedbacks', { texto: 'Feedback fictício da Mari', autor: 'gabu', status: 'Feito' });
  assert.equal(r.json().item.autor, 'mari', 'autor vem do login, não do pedido'); assert.equal(r.json().item.status, 'Recebido');
  assert.deepEqual(r.json().lista.map(f => f.autor), ['mari']);

  // o que cada uma recebe ao abrir e nas mudanças
  const fbDe = async id => (await t.como(id).get('/api/carregar')).json().configuracoes.feedbacks.dados;
  assert.deepEqual((await fbDe('bela')).map(f => f.autor), ['bela']);
  assert.deepEqual((await fbDe('gabu')).map(f => f.autor), ['mari', 'bela']);
  const mud = (await t.como('bela').get('/api/mudancas?desde=0')).json().mudancas.filter(m => m.id === 'feedbacks');
  assert.ok(mud.length && mud.every(m => m.dados.every(f => f.autor === 'bela')));
  assert.deepEqual((await t.como('bela').get('/api/configuracoes')).json().feedbacks.dados.map(f => f.autor), ['bela']);

  // Recrutador não regrava a lista inteira; Master sim
  const atual = (await t.como('gabu').get('/api/configuracoes')).json().feedbacks;
  r = await t.como('bela').put('/api/configuracoes/feedbacks', { dados: [], versao: atual.versao });
  assert.equal(r.statusCode, 403);
  const mudada = atual.dados.map(f => (f.autor === 'bela' ? { ...f, status: 'Em avaliação' } : f));
  r = await t.como('gabu').put('/api/configuracoes/feedbacks', { dados: mudada, versao: atual.versao });
  assert.equal(r.statusCode, 200);
  assert.equal((await fbDe('bela'))[0].status, 'Em avaliação');

  // pedido sem conteúdo
  r = await t.como('bela').post('/api/feedbacks', { texto: ' ' });
  assert.equal(r.statusCode, 400);
});
