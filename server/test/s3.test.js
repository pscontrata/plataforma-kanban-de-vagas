// Fase S3: carregar tudo de uma vez, configurações em lista, importação do backup da tela.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { importarBackup } from '../src/importar.js';

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

const BACKUP = {
  app: 'psvagas', versao: 'v0.24',
  VAGAS: [{ id: 'v76', codigo: 76, titulo: 'Gerente Financeiro TESTE', cliente: 'ALFA HOLDING', visibilidade: 'todos', recrutador: 'bela', faturamento: 20000 },
    { id: 'vSig', codigo: 77, titulo: 'Vaga restrita', cliente: 'GRUPO BETA', visibilidade: 'restrita', recrutador: 'mari' }],
  CANDS: [{ id: 'c1', vagaId: 'v76', nome: 'Ana Exemplo', salario: 5000 }, { id: 'c2', vagaId: 'vSig', nome: 'Caio Fictício' }],
  USERS: [{ id: 'bela', nome: 'Isabela', apelido: 'Bela', email: 'outro.email@pscontrata.com.br', perfil: 'Master', jornada: { ini: '09:00' } },
    { id: 'MM', nome: 'MM (a confirmar)', email: '(a confirmar)', perfil: 'Recrutador', ativo: true }],
  INDIC: [{ id: 'i1', nome: 'Indicação Exemplo' }],
  AUDIT: [{ data: '02/12/2026', quem: 'Gabriela', txt: 'mais nova' }, { data: '01/12/2026', quem: 'Gabriela', txt: 'mais antiga' }],
  CONFIG: { etapasVaga: [{ id: 'alinhamento', nome: 'Alinhamento' }], perfis: null, prompts: { x: 1 } },
};

test('importar o backup: entra tudo, com histórico; pessoa existente mantém e-mail e perfil do banco', pular, async () => {
  const sim = await importarBackup(t.banco, BACKUP, { simular: true });
  assert.equal(sim.novos.vagas, 2);
  assert.equal((await t.banco.query('select count(*)::int n from vagas')).rows[0].n, 0, 'simular não grava');
  const r = await importarBackup(t.banco, BACKUP);
  assert.deepEqual([r.novos.vagas, r.novos.candidatos, r.novos.usuarios, r.atualizados.usuarios, r.novos.indicacoes], [2, 2, 1, 1, 1]);
  const bela = (await t.banco.query("select email, dados from usuarios where id='bela'")).rows[0];
  assert.equal(bela.email, 'bela.teste@pscontrata.com.br'); assert.equal(bela.dados.perfil, 'Recrutador'); assert.equal(bela.dados.apelido, 'Bela');
  assert.equal((await t.banco.query("select email from usuarios where id='MM'")).rows[0].email, null, '"(a confirmar)" não vira e-mail de login');
  assert.deepEqual((await t.banco.query('select dados from configuracoes where chave=$1', ['etapasVaga'])).rows[0].dados, [{ id: 'alinhamento', nome: 'Alinhamento' }]);
  assert.equal((await t.banco.query("select 1 from configuracoes where chave='prompts'")).rows.length, 0, 'prompts vêm do código, não do backup');
  assert.deepEqual((await t.como('gabu').get('/api/auditoria')).json().map(x => x.dados.txt), ['mais nova', 'mais antiga']);
  assert.equal((await t.como('gabu').get('/api/vagas/v76/historico')).json()[0].quem, 'importação');
});

test('importar de novo não duplica nem sobrescreve', pular, async () => {
  await t.como('gabu').put('/api/vagas/v76', { dados: { ...BACKUP.VAGAS[0], titulo: 'Mudado depois' }, versao: 1 });
  const r = await importarBackup(t.banco, BACKUP);
  assert.equal(r.novos.vagas, 0); assert.equal(r.jaExistiam.vagas, 2); assert.equal(r.auditoria, 0);
  assert.equal((await t.como('gabu').get('/api/vagas/v76')).json().dados.titulo, 'Mudado depois');
});

test('config do backup substitui a padrão gravada antes, e a anterior fica no histórico', pular, async () => {
  const atual = (await t.como('gabu').get('/api/configuracoes')).json().etapasVaga;
  await t.como('gabu').put('/api/configuracoes/etapasVaga', { dados: [{ id: 'padrao', nome: 'Padrão' }], versao: atual.versao });
  const sem = await importarBackup(t.banco, BACKUP);
  assert.deepEqual(sem.configSubstituidas, []);
  const r = await importarBackup(t.banco, BACKUP, { configDoBackup: true });
  assert.deepEqual(r.configSubstituidas, ['etapasVaga']);
  assert.deepEqual((await t.como('gabu').get('/api/configuracoes')).json().etapasVaga.dados, BACKUP.CONFIG.etapasVaga);
  const h = (await t.banco.query("select antes from historico where colecao='configuracoes' and registro_id='etapasVaga' order by id desc limit 1")).rows[0];
  assert.deepEqual(h.antes, [{ id: 'padrao', nome: 'Padrão' }]);
  assert.equal(r.novos.vagas, 0, 'registros que já existem continuam intocados');
});

test('carregar: tudo num pedido, filtrado pelo perfil, com o cursor', pular, async () => {
  const g = (await t.como('gabu').get('/api/carregar')).json();
  assert.deepEqual(g.colecoes.vagas.map(x => x.id).sort(), ['v76', 'vSig']);
  assert.ok(g.cursor > 0); assert.ok(g.configuracoes.etapasVaga); assert.equal(g.auditoria.length, 2);
  const b = (await t.como('bela').get('/api/carregar')).json();
  assert.deepEqual(b.colecoes.vagas.map(x => x.id), ['v76']);
  assert.deepEqual(b.colecoes.candidatos.map(x => x.id), ['c1']);
  assert.equal(b.colecoes.vagas[0].dados.faturamento, undefined);
  assert.equal(b.auditoria.length, 0);
  const f = (await t.como('fin').get('/api/carregar')).json();
  assert.deepEqual(f.colecoes.candidatos, []); assert.equal(f.colecoes.vagas[0].dados.faturamento, 20000);
});

test('configuração em forma de lista grava e volta como lista', pular, async () => {
  const etapas = [{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }];
  const atual = (await t.como('gabu').get('/api/configuracoes')).json().etapasVaga;
  assert.equal((await t.como('gabu').put('/api/configuracoes/etapasVaga', { dados: etapas, versao: atual.versao })).statusCode, 200);
  assert.deepEqual((await t.como('gabu').get('/api/configuracoes')).json().etapasVaga.dados, etapas);
});
