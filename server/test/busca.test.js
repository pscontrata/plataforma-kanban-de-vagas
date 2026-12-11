// Busca rápida da EligIA (v0.49). Pessoas e vagas fictícias.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { buscar, lerPergunta, normalizar } from '../src/busca.js';

const CANDS = [
  { id: 'c1', nome: 'Ana Exemplo', cargo: 'Advogada Júnior', cidade: 'Campinas - SP', linkedin: 'https://www.linkedin.com/in/ana-exemplo/' },
  { id: 'c2', nome: 'Bruno Teste', cargo: 'Analista Jurídico', cidade: 'São Paulo', li: { headline: 'Direito trabalhista', experiencias: [{ cargo: 'Estagiário', empresa: 'Escritório Fictício' }] } },
  { id: 'c3', nome: 'Carla Modelo', cargo: 'Analista de FP&A', cidade: 'Campinas', anot: [{ texto: 'Já atuou com negociação sindical por 2 anos.' }] },
  { id: 'c4', nome: 'Ana Exemplo', cargo: 'Advogada Jr', cidade: 'Campinas', linkedin: 'linkedin.com/in/ana-exemplo', vagaId: 'v2' },
  { id: 'c5', nome: 'Davi Ficção', cargo: 'Comprador', cidade: 'Ribeirão Preto', salario: 'advogado 9000' },
];

test('normalizar tira acento e mantém o tamanho', () => {
  assert.equal(normalizar('Jurídico São'), 'juridico sao');
  assert.equal(normalizar('Ribeirão-Preto').length, 'Ribeirão-Preto'.length);
});

test('lerPergunta separa termos, tira palavras de ligação e acha sinônimos', () => {
  const t = lerPergunta('quem já trabalhou com advocacia, nível júnior, Campinas');
  assert.deepEqual(t.map(x => x.termo), ['advocacia', 'junior', 'campinas']);
  assert.ok(t[0].variantes.includes('juridico'));
  assert.ok(t[1].variantes.includes('jr'));
  assert.deepEqual(lerPergunta('vendas em São Paulo').map(x => x.termo), ['sao paulo', 'vendas']);
  assert.deepEqual(lerPergunta('   ,, ').length, 0);
});

test('quem atende mais termos vem primeiro; a mesma pessoa em duas vagas aparece uma vez', () => {
  const r = buscar(CANDS, 'advocacia, júnior, Campinas');
  assert.equal(r.pessoas[0].nome, 'Ana Exemplo');
  assert.equal(r.pessoas[0].atende, 3);
  assert.equal(r.pessoas[0].aparicoes.length, 2);
  assert.ok(r.pessoas.some(p => p.nome === 'Bruno Teste'));       // jurídico (sinônimo de advocacia)
  assert.ok(!r.pessoas.some(p => p.nome === 'Davi Ficção'));      // salário nunca entra na busca
  assert.equal(r.pessoas[0].motivos[0].onde, 'Cargo');
  assert.match(r.pessoas[0].motivos[0].trecho, /Advogada/);
});

test('comentários só entram para quem pode ver comentários', () => {
  assert.ok(!buscar(CANDS, 'negociação sindical').pessoas.some(p => p.nome === 'Carla Modelo'));
  const r = buscar(CANDS, 'negociação sindical', { comComentarios: true });
  assert.equal(r.pessoas[0].nome, 'Carla Modelo');
  assert.equal(r.pessoas[0].motivos[0].onde, 'Comentário');
});

test('carreira do LinkedIn e cidade com duas palavras', () => {
  assert.equal(buscar(CANDS, 'estágio').pessoas[0].nome, 'Bruno Teste');
  assert.equal(buscar(CANDS, 'Ribeirão Preto').pessoas[0].nome, 'Davi Ficção');
  assert.equal(buscar(CANDS, 'fp&a').pessoas[0].nome, 'Carla Modelo');
});

let t;
before(async () => { if (URL_TESTE) t = await preparar(); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('rota /api/busca: perfil, vaga restrita e comentários', pular, async () => {
  const { como } = t;
  assert.equal((await como('gabu').put('/api/vagas/v1', { dados: { titulo: 'Advogado Pleno', codigo: '901' }, versao: 0 })).statusCode, 200);
  assert.equal((await como('gabu').put('/api/vagas/v2', { dados: { titulo: 'Vaga sigilosa', codigo: '902', visibilidade: 'restrita', recrutador: 'mari' }, versao: 0 })).statusCode, 200);
  await como('gabu').put('/api/candidatos/k1', { dados: { nome: 'Pessoa Um', cargo: 'Advogado', vagaId: 'v1', anot: [{ texto: 'forte em negociação sindical' }] }, versao: 0 });
  await como('gabu').put('/api/candidatos/k2', { dados: { nome: 'Pessoa Dois', cargo: 'Advogada', vagaId: 'v2' }, versao: 0 });

  const bela = await como('bela').get('/api/busca?q=' + encodeURIComponent('advocacia'));
  assert.equal(bela.statusCode, 200);
  assert.deepEqual(bela.json().pessoas.map(p => p.nome), ['Pessoa Um']);          // vaga restrita de outra pessoa fica de fora
  assert.equal(bela.json().pessoas[0].aparicoes[0].vaga.titulo, 'Advogado Pleno');

  const mari = await como('mari').get('/api/busca?q=advocacia');
  assert.equal(mari.json().total, 2);                                               // a responsável vê a restrita

  assert.equal((await como('mkt').get('/api/busca?q=advocacia')).statusCode, 403);  // Marketing não vê candidatos
  assert.equal((await como('gabu').get('/api/busca?q=sindical')).json().total, 1);

  // a lista é relida depois de uma gravação
  await como('gabu').put('/api/candidatos/k3', { dados: { nome: 'Pessoa Três', cargo: 'Advogado Sênior', vagaId: 'v1' }, versao: 0 });
  assert.equal((await como('bela').get('/api/busca?q=advogado')).json().total, 2);
});

test('indicações entram para quem pode ver indicações, e o nome também é buscado', pular, async () => {
  const { como } = t;
  await como('gabu').put('/api/indicacoes/i1', { dados: { nome: 'Indicada Exemplo', cargo: 'Compradora', area: 'Suprimentos', indicadoPor: 'gabu' }, versao: 0 });
  const r = (await como('bela').get('/api/busca?q=compras')).json();
  assert.equal(r.pessoas[0].nome, 'Indicada Exemplo');
  assert.equal(r.pessoas[0].aparicoes[0].indId, 'i1');
  assert.equal((await como('fin').get('/api/busca?q=compras')).statusCode, 403);   // Financeiro: sem candidatos e sem indicações
  assert.equal((await como('bela').get('/api/busca?q=' + encodeURIComponent('Pessoa Dois'))).json().total, 0);   // restrita continua fora
  assert.equal((await como('mari').get('/api/busca?q=' + encodeURIComponent('Pessoa Dois'))).json().pessoas[0].nome, 'Pessoa Dois');
});

test('termo específico não abre o assunto inteiro; a palavra geral abre; o termo exato vem primeiro', () => {
  const [ctrl] = lerPergunta('controladoria'), [fin] = lerPergunta('financeiro');
  assert.ok(ctrl.variantes.includes('controller') && !ctrl.variantes.includes('tesouraria'));
  assert.ok(fin.variantes.includes('controladoria') && fin.variantes.includes('tesouraria'));
  const base = [
    { id: 'f1', nome: 'Geral', cargo: 'Analista Financeiro' },
    { id: 'f2', nome: 'Exata', cargo: 'Analista de Controladoria' },
    { id: 'f3', nome: 'Vizinha', cargo: 'Analista de Tesouraria' },
  ];
  assert.deepEqual(buscar(base, 'controladoria').pessoas.map(p => p.nome), ['Exata']);
  const r = buscar(base, 'financeiro');
  assert.equal(r.total, 3);
  assert.equal(r.pessoas[0].nome, 'Geral');   // a palavra digitada pesa mais que o grupo vizinho
});
