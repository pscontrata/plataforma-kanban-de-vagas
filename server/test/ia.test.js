// Gemini gratuito (v0.51): só a pergunta vai para o Google, sem e-mail, telefone, link nem CPF; chave cifrada e só Master configura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, pular, URL_TESTE } from './ajuda.js';
import { limparTexto, ehFragmento } from '../src/ia.js';

test('limparTexto tira o que identifica alguém', () => {
  const t = limparTexto('liga pro (31) 99999-0000 ou ana@exemplo.com, cpf 123.456.789-09, https://www.linkedin.com/in/ana-exemplo/ e veja a PS 129.1');
  assert.doesNotMatch(t, /99999|ana@|123\.456|linkedin\.com\/in/);
  assert.match(t, /\[telefone\]/); assert.match(t, /\[e-mail\]/); assert.match(t, /\[documento\]/); assert.match(t, /\[link\]/);
  assert.match(t, /PS 129\.1/);
});

const CHAVE = 'chaveFicticiaDeTeste_0123456789abcdefghij';   // fictícia (não começa com AIza para não parecer chave real)
const enviados = [];
let resposta = { tipo: 'busca', termos: ['financeiro', 'Goiânia'] };
let status = 200;
let ocupado = 0;   // quantas respostas 503 o Google falso dá antes de responder
let modeloSumiu = false;   // simula o Google sem o modelo antigo (nomes novos como gemini-4-hydrogen)
const geminiFalso = async (url, op = {}) => {
  enviados.push({ url, headers: op.headers || {}, corpo: op.body ? JSON.parse(op.body) : null });
  if (/\/models\?/.test(url)) return { ok: true, status: 200, json: async () => ({ models: [
    { name: 'models/gemini-4-pro', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-4-hydrogen', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-embedding-2', supportedGenerationMethods: ['embedContent'] },
    { name: 'models/gemini-4-hydrogen-preview-tts', supportedGenerationMethods: ['generateContent'] }] }) };
  if (modeloSumiu && !/hydrogen/.test(url)) return { ok: false, status: 404, json: async () => ({}) };
  if (ocupado > 0 && /generateContent/.test(url)) { ocupado--; return { ok: false, status: 503, json: async () => ({}) }; }
  if (status !== 200) return { ok: false, status, json: async () => ({ error: { message: status === 400 ? 'API key not valid' : 'x' } }) };
  return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(resposta) }] } }] }) };
};

let t;
before(async () => { if (URL_TESTE) t = await preparar({ buscarGemini: geminiFalso }); });
after(async () => { if (t) { await t.app.close(); await t.banco.end(); } });

test('chave: só Master guarda; testa antes; fica cifrada; desligar apaga', pular, async () => {
  const { como, banco } = t;
  assert.equal((await como('bela').post('/api/ia/chave', { chave: CHAVE })).statusCode, 403);
  assert.equal((await como('gabu').post('/api/ia/chave', { chave: 'curta' })).statusCode, 400);
  status = 200;
  assert.equal((await como('gabu').post('/api/ia/chave', { chave: ' "AQ.Ab8RN6Formato-Novo_0123456789.abcdefghijklmnop"\n' })).statusCode, 200);   // formato novo, com aspas e quebra de linha do copiar
  status = 400;
  assert.match((await como('gabu').post('/api/ia/chave', { chave: CHAVE })).json().erro, /não foi aceita/);
  status = 200;
  const r = await como('gabu').post('/api/ia/chave', { chave: CHAVE });
  assert.equal(r.statusCode, 200); assert.equal(r.json().ligado, true);
  assert.equal(enviados.at(-1).headers['x-goog-api-key'], CHAVE);          // a chave vai no cabeçalho, nunca no endereço
  assert.doesNotMatch(enviados.at(-1).url, /key=/);
  const guardado = (await banco.query("select segredo from integracoes where nome='gemini'")).rows[0].segredo;
  assert.ok(guardado && !guardado.includes(CHAVE));
  const sit = (await como('bela').get('/api/ia/situacao')).json();
  assert.equal(sit.ligado, true); assert.equal(sit.podeConfigurar, false);
  assert.ok(!JSON.stringify(sit).includes(CHAVE));
});

test('interpretar: manda só a pergunta limpa e devolve a intenção', pular, async () => {
  const { como } = t;
  resposta = { tipo: 'busca', termos: ['financeiro', 'coordenador', 'Goiânia'] };
  const r = await como('bela').post('/api/ia/interpretar', { texto: 'quem de finanças já liderou equipe em Goiânia? fala com ana@exemplo.com', anteriores: ['oi'] });
  assert.equal(r.statusCode, 200);
  const { usoHoje, limiteDia, ...intencao } = r.json();
  assert.deepEqual(intencao, { tipo: 'busca', termos: ['financeiro', 'coordenador', 'Goiânia'], vaga: '', etapa: '', atalho: '', resposta: '' });
  assert.ok(usoHoje >= 1 && limiteDia > 0);
  let corpo = enviados.at(-1).corpo;
  // pergunta completa vai sozinha: as anteriores não entram
  assert.equal(corpo.contents.length, 1);
  assert.doesNotMatch(JSON.stringify(corpo.contents), /"oi"/);
  assert.doesNotMatch(JSON.stringify(corpo.contents), /ana@exemplo/);
  assert.match(corpo.systemInstruction.parts[0].text, /NÃO tem acesso a dados de candidatos/);
  assert.match(corpo.systemInstruction.parts[0].text, /Extensão LinkedIn/);
  // resposta curta e solta leva as anteriores como contexto
  resposta = { tipo: 'contagem', vaga: 'tagpro', etapa: 'hunting' };
  await como('bela').post('/api/ia/interpretar', { texto: 'tagpro', anteriores: ['quantas pessoas no hunting?'] });
  corpo = enviados.at(-1).corpo;
  assert.equal(corpo.contents.length, 1);
  assert.match(corpo.contents[0].parts[0].text, /quantas pessoas no hunting\?.*\n.*tagpro/s);
  status = 429;
  assert.equal((await como('bela').post('/api/ia/interpretar', { texto: 'teste' })).statusCode, 429);
  status = 200;
  assert.equal((await como('gabu').post('/api/ia/chave', { chave: '' })).json().ligado, false);
  assert.equal((await como('bela').post('/api/ia/interpretar', { texto: 'teste' })).statusCode, 409);
});

test('modelo com nome novo: se o Google responder 404, escolhe na lista o mais leve que não seja pro', pular, async () => {
  const { como } = t;
  modeloSumiu = true; enviados.length = 0; status = 200; resposta = { tipo: 'ajuda', resposta: 'ok' };
  const r = await como('gabu').post('/api/ia/chave', { chave: CHAVE });
  assert.equal(r.statusCode, 200);
  assert.equal(r.json().modelo, 'gemini-4-hydrogen');
  assert.ok(enviados.some(e => /\/models\?/.test(e.url)));
  assert.match(enviados.at(-1).url, /gemini-4-hydrogen:generateContent/);
  modeloSumiu = false;
});

test('ehFragmento: só mensagem curta e que não é pergunta de uso', () => {
  assert.equal(ehFragmento('tagpro'), true);
  assert.equal(ehFragmento('PS 129'), true);
  assert.equal(ehFragmento('como eu adiciono a extensão do linkedin?'), false);
  assert.equal(ehFragmento('onde fica?'), false);
  assert.equal(ehFragmento('me diz o tamanho do hunting da vaga de gerente'), false);
});

test('Google ocupado (503): tenta de novo uma vez; se continuar, avisa sem erro genérico', pular, async () => {
  const { como } = t;
  process.env.GEMINI_PAUSA_MS = '5';
  assert.equal((await como('gabu').post('/api/ia/chave', { chave: 'chaveFicticiaDeTeste_0123456789abcdefghij' })).statusCode, 200);
  resposta = { tipo: 'ajuda', resposta: 'Em Configurações.' };
  ocupado = 1;
  const r1 = await como('bela').post('/api/ia/interpretar', { texto: 'onde mudo o status do hunting?' });
  assert.equal(r1.statusCode, 200);
  assert.equal(r1.json().resposta, 'Em Configurações.');
  ocupado = 2;
  const r2 = await como('bela').post('/api/ia/interpretar', { texto: 'onde mudo o status do hunting?' });
  assert.equal(r2.statusCode, 502);
  assert.match(r2.json().erro, /ocupado/);
  ocupado = 0;
});

test('gerar (v0.68): parecer com o material, em texto livre, pela chave do servidor', pular, async () => {
  const { como } = t;
  status = 200; resposta = 'Parecer de teste';
  assert.equal((await como('bela').post('/api/ia/gerar', { instrucao: '', conversa: [] })).statusCode, 400);
  const r = await como('bela').post('/api/ia/gerar', { instrucao: 'Prompt do parecer (fictício)', conversa: ['Material fictício', 'Perguntas', 'pode seguir'] });
  assert.equal(r.statusCode, 200, r.body); assert.equal(r.json().texto, JSON.stringify('Parecer de teste'));
  const env = enviados.at(-1);
  assert.equal(env.headers['x-goog-api-key'], CHAVE); assert.doesNotMatch(env.url, /key=/);
  assert.deepEqual(env.corpo.contents.map(c => c.role), ['user', 'model', 'user']);
  assert.equal(env.corpo.systemInstruction.parts[0].text, 'Prompt do parecer (fictício)');
  assert.equal(env.corpo.generationConfig.responseMimeType, undefined, 'texto livre, não JSON');
  status = 400;
  assert.match((await como('bela').post('/api/ia/gerar', { instrucao: 'x', conversa: ['y'] })).json().erro, /não foi aceita/);
  status = 200;
});
