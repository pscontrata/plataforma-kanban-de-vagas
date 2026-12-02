// Login e permissões (fase S2): quem não pode ver um dado nem recebe esse dado.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';

let t;
before(async () => {
  if (!URL_TESTE) return;
  t = await preparar();
  const g = t.como('gabu');
  await g.put('/api/vagas/aberta', { dados: { titulo: 'Vaga aberta', visibilidade: 'todos', recrutador: 'mari', faturamento: 30000, comissaoPagar: 'Sim', atrasoCliente: true }, versao: 0 });
  await g.put('/api/vagas/restritaMari', { dados: { titulo: 'Vaga restrita da Mari', visibilidade: 'restrita', recrutador: 'mari', apoio: [] }, versao: 0 });
  await g.put('/api/vagas/restritaApoio', { dados: { titulo: 'Restrita com a Bela de apoio', visibilidade: 'restrita', recrutador: 'mari', apoio: ['bela'] }, versao: 0 });
  await g.put('/api/candidatos/cAberta', { dados: { nome: 'Ana Exemplo', vagaId: 'aberta', salario: 8000, pretensao: 9000, anot: [{ texto: 'boa E1' }] }, versao: 0 });
  await g.put('/api/candidatos/cRestrita', { dados: { nome: 'Caio Fictício', vagaId: 'restritaMari' }, versao: 0 });
});
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('sem login não há dado nenhum; com login, /api/eu diz quem é', pular, async () => {
  assert.equal((await t.app.inject('/api/vagas')).statusCode, 401);
  assert.equal((await t.app.inject({ method: 'PUT', url: '/api/vagas/x', headers: { 'x-kanban': '1' }, payload: { dados: {}, versao: 0 } })).statusCode, 401);
  const eu = (await t.como('bela').get('/api/eu')).json();
  assert.equal(eu.usuario.id, 'bela'); assert.equal(eu.permissoes.config, false); assert.equal(eu.permissoes.candidatos, true);
});

test('gravar sem o cabeçalho X-Kanban é recusado (proteção contra site de fora)', pular, async () => {
  const r = await t.app.inject({ method: 'PUT', url: '/api/vagas/aberta', cookies: { kv_sessao: t.cookies.gabu }, payload: { dados: {}, versao: 1 } });
  assert.equal(r.statusCode, 403);
});

test('e-mail fora da lista e pessoa suspensa não entram', pular, async () => {
  const entrar = email => t.app.inject({ method: 'POST', url: '/api/entrar/local', headers: { 'x-kanban': '1' }, payload: { email } });
  assert.equal((await entrar('desconhecida@pscontrata.com.br')).statusCode, 403);
  assert.equal((await entrar('saiu.teste@pscontrata.com.br')).statusCode, 403);
  assert.equal(t.cookies.saiu, undefined);
});

test('suspender a pessoa derruba a sessão que ela já tinha', pular, async () => {
  const g = t.como('gabu');
  const mkt = (await g.get('/api/usuarios/mkt')).json();
  assert.equal((await t.como('mkt').get('/api/eu')).statusCode, 200);
  assert.equal((await g.put('/api/usuarios/mkt', { dados: { ...mkt.dados, ativo: false }, versao: mkt.versao })).statusCode, 200);
  assert.equal((await t.como('mkt').get('/api/eu')).statusCode, 401);
});

test('vaga restrita: só Master e as recrutadoras da vaga (responsável e apoio)', pular, async () => {
  const ids = async quem => (await t.como(quem).get('/api/vagas')).json().map(x => x.id).sort();
  assert.deepEqual(await ids('gabu'), ['aberta', 'restritaApoio', 'restritaMari']);
  assert.deepEqual(await ids('mari'), ['aberta', 'restritaApoio', 'restritaMari']);
  assert.deepEqual(await ids('bela'), ['aberta', 'restritaApoio']);
  assert.equal((await t.como('bela').get('/api/vagas/restritaMari')).statusCode, 404);
  assert.equal((await t.como('bela').put('/api/vagas/restritaMari', { dados: { titulo: 'x' }, versao: 1 })).statusCode, 403);
});

test('candidatos de vaga restrita não aparecem para quem não vê a vaga', pular, async () => {
  assert.deepEqual((await t.como('bela').get('/api/candidatos')).json().map(x => x.id), ['cAberta']);
  assert.equal((await t.como('bela').get('/api/candidatos/cRestrita')).statusCode, 404);
  assert.equal((await t.como('bela').put('/api/candidatos/novo', { dados: { nome: 'x', vagaId: 'restritaMari' }, versao: 0 })).statusCode, 403);
  const m = (await t.como('bela').get('/api/mudancas?desde=0')).json();
  assert.ok(!m.mudancas.some(x => x.id === 'cRestrita' || x.id === 'restritaMari'), 'nem nas mudanças');
});

test('faturamento e comissão: escondidos de quem não é do financeiro, e preservados quando ela grava', pular, async () => {
  const v = (await t.como('bela').get('/api/vagas/aberta')).json();
  assert.equal(v.dados.faturamento, undefined); assert.equal(v.dados.comissaoPagar, undefined);
  assert.equal(v.dados.atrasoCliente, true, 'atraso do cliente continua visível: muda o status do SLA2');
  assert.equal((await t.como('fin').get('/api/vagas/aberta')).json().dados.faturamento, 30000);
  const r = await t.como('bela').put('/api/vagas/aberta', { dados: { ...v.dados, titulo: 'Vaga aberta (editada)' }, versao: v.versao });
  assert.equal(r.statusCode, 200);
  const doBanco = (await t.banco.query("select dados from vagas where id='aberta'")).rows[0].dados;
  assert.equal(doBanco.faturamento, 30000, 'a Bela não recebeu o faturamento, então não pode apagá-lo');
  assert.equal(doBanco.titulo, 'Vaga aberta (editada)');
});

test('salário e anotações seguem os perfis gravados em Configurações', pular, async () => {
  const g = t.como('gabu');
  const perfis = { Recrutador: { pipeline: true, candidatos: true, verSalario: false, verComentarios: false, banco: true, dashboard: true, config: false, todasVagas: false, financeiro: false, indicacoes: true } };
  assert.equal((await g.put('/api/configuracoes/perfis', { dados: perfis, versao: 0 })).statusCode, 200);
  const c = (await t.como('bela').get('/api/candidatos/cAberta')).json();
  assert.equal(c.dados.salario, undefined); assert.equal(c.dados.anot, undefined); assert.equal(c.dados.nome, 'Ana Exemplo');
  assert.equal((await t.como('bela').put('/api/candidatos/cAberta', { dados: { ...c.dados, etapa: 'k_e1' }, versao: c.versao })).statusCode, 200);
  const doBanco = (await t.banco.query("select dados from candidatos where id='cAberta'")).rows[0].dados;
  assert.equal(doBanco.salario, 8000); assert.deepEqual(doBanco.anot, [{ texto: 'boa E1' }]); assert.equal(doBanco.etapa, 'k_e1');
  const p = (await g.get('/api/configuracoes')).json().perfis;
  await g.put('/api/configuracoes/perfis', { dados: { ...p.dados, Recrutador: { ...p.dados.Recrutador, verSalario: true, verComentarios: true } }, versao: p.versao });
  assert.equal((await t.como('bela').get('/api/candidatos/cAberta')).json().dados.salario, 8000);
});

test('perfil sem acesso a candidatos não recebe candidatos', pular, async () => {
  assert.equal((await t.como('fin').get('/api/candidatos')).statusCode, 403);
  assert.equal((await t.como('fin').put('/api/candidatos/x', { dados: { nome: 'x' }, versao: 0 })).statusCode, 403);
});

test('usuários: recrutadora não cria pessoa nem muda o próprio perfil', pular, async () => {
  const b = t.como('bela');
  assert.equal((await b.put('/api/usuarios/nova', { dados: { nome: 'Nova', email: 'nova@pscontrata.com.br', perfil: 'Master' }, versao: 0 })).statusCode, 403);
  const eu = (await b.get('/api/usuarios/bela')).json();
  const r = await b.put('/api/usuarios/bela', { dados: { ...eu.dados, perfil: 'Master', jornada: { ini: '08:00' } }, versao: eu.versao });
  assert.equal(r.statusCode, 200);
  const doBanco = (await t.banco.query("select dados from usuarios where id='bela'")).rows[0].dados;
  assert.equal(doBanco.perfil, 'Recrutador', 'perfil não muda'); assert.equal(doBanco.jornada.ini, '08:00', 'jornada muda');
});

test('integrações (endereços e chaves) só para quem acessa Configurações', pular, async () => {
  await t.como('gabu').put('/api/configuracoes/integr', { dados: { urlApp: 'https://exemplo.invalid' }, versao: 0 });
  assert.ok('integr' in (await t.como('gabu').get('/api/configuracoes')).json());
  assert.ok(!('integr' in (await t.como('bela').get('/api/configuracoes')).json()));
  assert.equal((await t.como('bela').put('/api/configuracoes/listas', { dados: {}, versao: 1 })).statusCode, 403);
});

test('"Ver como": Master vê com os olhos da outra pessoa; quem não é Master não pode', pular, async () => {
  const comoBela = t.como('gabu', { headers: { 'x-ver-como': 'bela' } });
  const eu = (await comoBela.get('/api/eu')).json();
  assert.equal(eu.usuario.id, 'bela'); assert.deepEqual(eu.verComo, { de: 'gabu' });
  assert.ok(!(await comoBela.get('/api/vagas')).json().some(x => x.id === 'restritaMari'));
  const r = await comoBela.put('/api/indicacoes/i9', { dados: { nome: 'Indicação' }, versao: 0 });
  assert.equal(r.statusCode, 200);
  assert.equal((await t.banco.query("select atualizado_por from indicacoes where id='i9'")).rows[0].atualizado_por, 'gabu (como bela)');
  assert.equal((await t.como('bela', { headers: { 'x-ver-como': 'gabu' } }).get('/api/vagas')).statusCode, 403);
});

test('LOGIN_SOMENTE: só os e-mails da lista entram, e quem já tinha sessão perde o acesso', pular, async () => {
  process.env.LOGIN_SOMENTE = 'GABU.teste@pscontrata.com.br';
  try {
    assert.equal((await t.como('gabu').get('/api/eu')).statusCode, 200);
    assert.equal((await t.como('bela').get('/api/eu')).statusCode, 401);
    const r = await t.app.inject({ method: 'POST', url: '/api/entrar/local', headers: { 'x-kanban': '1' }, payload: { email: 'bela.teste@pscontrata.com.br' } });
    assert.equal(r.statusCode, 403);
    assert.equal((await t.banco.query("select dados from usuarios where id='bela'")).rows[0].dados.ativo, true, 'o cadastro não muda');
  } finally { delete process.env.LOGIN_SOMENTE; }
  assert.equal((await t.como('bela').get('/api/eu')).statusCode, 200, 'sem a lista, volta a valer para todos');
});

test('sair encerra a sessão; Google recusa token falso (ou avisa que falta o ID)', pular, async () => {
  const r = await t.como('mari').post('/api/sair', {});
  assert.equal(r.statusCode, 200);
  assert.equal((await t.como('mari').get('/api/eu')).statusCode, 401);
  const g = await t.app.inject({ method: 'POST', url: '/api/entrar/google', headers: { 'x-kanban': '1' }, payload: { credential: 'x' } });
  assert.equal(g.statusCode, process.env.GOOGLE_CLIENT_ID ? 401 : 503);
});
