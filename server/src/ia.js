// EligIA com o Gemini gratuito (Fase 7, v0.51). Decisão da Gabu em 11/12/2026.
// Regra que não muda: o Gemini gratuito NUNCA recebe dado de candidato. As regras do Google para a versão gratuita
// permitem que pessoas leiam o que é enviado e que o conteúdo seja usado para melhorar os produtos deles.
// Por isso ele só recebe a pergunta que a pessoa escreveu (sem e-mail, telefone, link, CPF) e devolve a INTENÇÃO
// (buscar, contar, atalho ou ajuda). Quem busca e conta é o nosso servidor e a tela, com os dados que ficam aqui.
// A chave (criada no Google AI Studio com uma conta da PS) fica cifrada no banco, como a do Drive; nunca volta para a tela.
import { cifrar, decifrar } from './drive.js';

const NOME = 'gemini';
const URL_API = 'https://generativelanguage.googleapis.com/v1beta';
// 11/12: o AI Studio passou a gerar chaves em formato novo; aqui só barra o que claramente não é chave (quem decide é o teste no Google)
const CHAVE_OK = /^[\x21-\x7E]{20,400}$/;
const erroIa = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });

// Tira do texto o que identifica alguém antes de mandar para o Google
export function limparTexto(texto) {
  return String(texto || '').slice(0, 400)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-mail]')
    .replace(/https?:\/\/\S+|www\.\S+|linkedin\.com\/\S+/gi, '[link]')
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento]')
    .replace(/(\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[telefone]')
    .replace(/\s+/g, ' ').trim();
}

const INSTRUCAO = `Você é a EligIA, assistente da plataforma de recrutamento da PS Contrata (headhunting). Responda em português do Brasil.
Sua única tarefa é entender o que a recrutadora quer e devolver JSON. Você NÃO tem acesso a dados de candidatos nem de vagas.
Tipos:
- "busca": procurar pessoas na base. Em "termos", devolva de 1 a 5 termos curtos e objetivos (cargo, área, senioridade, cidade, competência, empresa), sem palavras de ligação. Ex.: "quem da área de finanças já liderou equipe em Goiânia?" -> ["financeiro","coordenador","Goiânia"].
- "contagem": quantas pessoas numa vaga ou etapa. Em "vaga", o que identifica a vaga (código como "PS 140", cliente ou cargo); em "etapa", a etapa citada (ex.: "hunting", "Entrevista 1"), ou vazio.
- "atalho": "dia" (tarefas e agenda de hoje), "resumo" (resumo da vaga aberta), "parados" (quem está parado), "atencao" (pontos de atenção).
- "ajuda": dúvida sobre como usar a plataforma ("como eu…", "onde fica…", "como faço…") ou conversa geral. Em "resposta", até 4 frases curtas, usando SÓ o guia abaixo. Se o guia não cobre a dúvida, diga que ainda não sabe responder isso e sugira perguntar a quem é Master. Nunca invente telas, botões, números ou nomes de pessoas.
Mensagens anteriores só chegam quando a nova é curta. Junte com a anterior SÓ se a nova for um pedaço solto que completa a anterior (ex.: a anterior era "quantas pessoas no hunting?" e agora "tagpro"). Uma pergunta completa nova é sempre tratada sozinha.

Guia da plataforma:
- Menu à esquerda: Cadastro de vagas, Pipeline de vagas, Pesquisa (EligIA), Banco de talentos, Banco de indicações, Monitoramento, Dashboard, Configurações e Minha área.
- Cadastrar vaga: botão "+ Nova vaga" no Cadastro de vagas ou no Pipeline de vagas (perfis Master e Recrutador). O botão "Baixar planilha" exporta a lista.
- Extensão do LinkedIn (traz perfis do LinkedIn para a vaga): no Pipeline de vagas, botão "Extensão LinkedIn", que abre o passo a passo. Resumo: baixar o .zip pelo botão da janela, extrair em Documentos › pscontrata › extensao-linkedin, abrir chrome://extensions, ligar "Modo do desenvolvedor" (ou "Modo de programador"), clicar em "Carregar sem compactação" (ou "Carregar expandida"), escolher a pasta extensao-linkedin e recarregar a plataforma (F5). Para usar: no perfil da pessoa no LinkedIn, clicar na aba azul "+" na lateral direita e escolher a vaga.
- Pesquisa de pessoas: menu Pesquisa (EligIA), com termos separados por vírgula (ex.: "controladoria, sênior, Campinas"); dá para filtrar por cidade, cargo, empresa, vaga e etapa.
- Vagas publicadas (página de vagas para candidatos): botão "Vagas publicadas" no Pipeline de vagas. Para a vaga aparecer, marcar "Aparece na lista de vagas da página?" no cadastro da vaga.
- Gmail e Agenda: conectar em Minha área.
- Feedback sobre a plataforma: Minha área › Feedback da plataforma.
- Configurações (conforme a permissão): Usuários, Status do hunting, Modelos de e-mail, IA e prompts, Integrações, Dados e backup e Fases do projeto.`;

// mensagem curta (até 4 palavras) que não é pergunta de uso: pode ser a resposta de uma pergunta anterior
export function ehFragmento(texto) {
  const t = String(texto || '').trim();
  const palavras = t.split(/\s+/).filter(Boolean).length;
  return palavras > 0 && palavras <= 4 && !/^(como|onde|o que|oq|por ?que|pq|qual|quais|quem|quant)/i.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
}

const ESQUEMA = {
  type: 'OBJECT',
  properties: {
    tipo: { type: 'STRING', enum: ['busca', 'contagem', 'atalho', 'ajuda'] },
    termos: { type: 'ARRAY', items: { type: 'STRING' } },
    vaga: { type: 'STRING' }, etapa: { type: 'STRING' },
    atalho: { type: 'STRING', enum: ['dia', 'resumo', 'parados', 'atencao', 'nenhum'] },
    resposta: { type: 'STRING' },
  },
  required: ['tipo'],
};

export async function rotasIa(app, { banco, buscar = fetch }) {
  const limiteDia = () => Number(process.env.GEMINI_LIMITE_DIA || 200);
  let modelo = process.env.GEMINI_MODELO || 'gemini-flash-lite-latest';
  const uso = { dia: '', n: 0 };
  const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Los_Angeles' });   // a cota grátis do Google vira à meia-noite do Pacífico
  const usoHoje = () => (uso.dia === hoje() ? uso.n : 0);
  const ehMaster = ctx => ctx.real.perfil === 'Master' && ctx.real.id === ctx.usuario.id;
  const registro = async () => (await banco.query('select dados, segredo from integracoes where nome = $1', [NOME])).rows[0] || null;

  // texto: { instrucao } devolve texto livre (parecer); sem ele, a resposta em JSON da EligIA
  async function chamar(chave, conteudos, texto = null) {
    const corpo = texto
      ? { systemInstruction: { parts: [{ text: texto.instrucao }] }, contents: conteudos, generationConfig: { temperature: 0.3, maxOutputTokens: 8192 } }
      : { systemInstruction: { parts: [{ text: INSTRUCAO }] }, contents: conteudos,
        generationConfig: { responseMimeType: 'application/json', responseSchema: ESQUEMA, temperature: 0.1, maxOutputTokens: 400 } };
    for (let tentativa = 1; ; tentativa++) {
      let r;
      try { r = await buscar(`${URL_API}/models/${modelo}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave }, body: JSON.stringify(corpo) }); }
      catch { throw erroIa(502, 'Não consegui falar com o Google agora. Tente de novo em instantes.'); }
      // modelo trocado ou aposentado pelo Google: procura o Flash-Lite (ou Flash) gratuito mais novo e tenta de novo
      if (r.status === 404 && tentativa === 1 && await escolherModelo(chave)) continue;
      // Google ocupado (500, 503, 504): tenta mais uma vez, depois de uma pausa curta
      if (r.status >= 500 && tentativa === 1) { await new Promise(ok => setTimeout(ok, Number(process.env.GEMINI_PAUSA_MS || 1200))); continue; }
      if (r.status === 429) throw erroIa(429, 'O limite gratuito do Gemini acabou por hoje (ou muitas perguntas seguidas). A busca continua funcionando sem ele.');
      if (r.status === 400 || r.status === 401 || r.status === 403) {
        const j = await r.json().catch(() => ({}));
        const msg = String(j?.error?.message || '');
        if (/api key|API_KEY/i.test(msg)) throw erroIa(400, 'A chave do Gemini não foi aceita pelo Google. Confira em Configurações › Integrações.');
        throw erroIa(502, r.status === 403 ? 'O Google recusou o acesso (o AI Studio pode estar bloqueado na conta da PS).' : 'O Gemini recusou a pergunta.');
      }
      if (r.status >= 500) throw erroIa(502, 'O Google está ocupado agora e o Gemini não respondeu.');
      if (!r.ok) throw erroIa(502, `O Gemini respondeu com erro (${r.status}).`);
      const j = await r.json();
      const txt = j?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      if (texto) { if (!txt.trim()) throw erroIa(502, 'O Gemini não devolveu texto (pode ter bloqueado o conteúdo). Tente de novo.'); return txt; }
      try { return JSON.parse(txt); } catch { throw erroIa(502, 'O Gemini respondeu num formato inesperado.'); }
    }
  }
  async function escolherModelo(chave) {
    try {
      const r = await buscar(`${URL_API}/models?pageSize=200`, { headers: { 'x-goog-api-key': chave } });
      if (!r.ok) return false;
      const nomes = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, '')).filter(n => !/preview|exp|image|tts|audio|live|embed|aqa|imagen|veo|robotics|computer/.test(n));
      // o Google muda os nomes (ex.: 11/12/2026 o AI Studio mostra "gemini-4-hydrogen"): prefere o mais leve (lite), depois flash,
      // depois qualquer gemini estável que não seja pro (pro costuma sair do plano gratuito)
      const ordem = n => (/lite/.test(n) ? 0 : /flash/.test(n) ? 1 : /^gemini/.test(n) && !/pro/.test(n) ? 2 : 3);
      const novo = nomes.filter(n => ordem(n) < 3).sort((a, b) => ordem(a) - ordem(b) || b.localeCompare(a))[0];
      if (!novo || novo === modelo) return false;
      modelo = novo; return true;
    } catch { return false; }
  }
  async function chaveGuardada() {
    const reg = await registro();
    if (!reg?.segredo) return null;
    try { return decifrar(reg.segredo); } catch { return null; }
  }

  app.get('/api/ia/situacao', async req => {
    const reg = await registro();
    return { ligado: !!reg?.segredo, modelo, usoHoje: usoHoje(), limiteDia: limiteDia(),
      desde: reg?.dados?.desde || null, por: reg?.dados?.por || null, podeConfigurar: ehMaster(req.ctx) };
  });

  // Master: guarda a chave (testando antes) ou apaga (chave vazia)
  app.post('/api/ia/chave', { config: { rateLimit: { max: 10, timeWindow: '10 minutes' } } }, async (req, resp) => {
    if (!ehMaster(req.ctx)) return resp.code(403).send({ erro: 'Só a Master configura o Gemini.' });
    const chave = String(req.body?.chave || '').replace(/\s+/g, '').replace(/^["'`]+|["'`]+$/g, '');   // tira espaço, quebra de linha e aspas que vêm junto ao copiar
    if (!chave) { await banco.query('delete from integracoes where nome = $1', [NOME]); return { ok: true, ligado: false }; }
    if (!CHAVE_OK.test(chave)) return resp.code(400).send({ erro: 'Isso não parece uma chave do Gemini (copie a chave inteira do AI Studio).' });
    try { await chamar(chave, [{ role: 'user', parts: [{ text: 'bom dia' }] }]); }
    catch (e) { if (e.publico) return resp.code(e.statusCode === 429 ? 429 : 400).send({ erro: e.message }); throw e; }
    const dados = { desde: new Date().toISOString(), por: req.ctx.real.id };
    await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
      on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
    [NOME, dados, cifrar(chave), req.ctx.real.id]);
    return { ok: true, ligado: true, modelo };
  });

  // Corpo: { texto, anteriores: [até 2 mensagens anteriores da própria pessoa] }
  app.post('/api/ia/interpretar', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, resp) => {
    const chave = await chaveGuardada();
    if (!chave) return resp.code(409).send({ erro: 'O Gemini não está ligado.' });
    if (usoHoje() >= limiteDia()) return resp.code(429).send({ erro: 'A EligIA já usou o limite de perguntas ao Gemini de hoje. A busca continua funcionando sem ele.' });
    const texto = limparTexto(req.body?.texto);
    if (!texto) return resp.code(400).send({ erro: 'Escreva a pergunta.' });
    // contexto só para mensagem curta (resposta solta, ex.: "tagpro"); pergunta completa vai sozinha, para não misturar assuntos
    const anteriores = ehFragmento(texto) ? (Array.isArray(req.body?.anteriores) ? req.body.anteriores : []).slice(-2).map(limparTexto).filter(Boolean) : [];
    const conteudos = anteriores.length
      ? [{ role: 'user', parts: [{ text: `Mensagens anteriores (contexto): ${anteriores.map(t => `"${t}"`).join(' / ')}\nMensagem nova: ${texto}` }] }]
      : [{ role: 'user', parts: [{ text: texto }] }];
    if (uso.dia !== hoje()) { uso.dia = hoje(); uso.n = 0; }
    uso.n++;
    try {
      const r = await chamar(chave, conteudos);
      const termos = (Array.isArray(r.termos) ? r.termos : []).map(t => String(t).slice(0, 60)).filter(Boolean).slice(0, 5);
      return { tipo: ['busca', 'contagem', 'atalho', 'ajuda'].includes(r.tipo) ? r.tipo : 'busca', termos,
        vaga: String(r.vaga || '').slice(0, 80), etapa: String(r.etapa || '').slice(0, 60),
        atalho: String(r.atalho || ''), resposta: String(r.resposta || '').slice(0, 800), usoHoje: usoHoje(), limiteDia: limiteDia() };
    } catch (e) { if (e.publico) return resp.code(e.statusCode).send({ erro: e.message }); throw e; }
  });

  // v0.68: parecer do candidato pelo Gemini, com a chave guardada no servidor (a Gabu liberou o envio do material, 14/12).
  // Corpo: { instrucao: prompt do parecer, conversa: [textos alternando pessoa e IA, começando pela pessoa] }
  app.post('/api/ia/gerar', { bodyLimit: 2 * 1024 * 1024, config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req, resp) => {
    const chave = await chaveGuardada();
    if (!chave) return resp.code(409).send({ erro: 'O Gemini não está ligado. A Master cola a chave em Configurações › Integrações.' });
    if (usoHoje() >= limiteDia()) return resp.code(429).send({ erro: 'O limite de uso do Gemini de hoje acabou. Tente amanhã.' });
    const instrucao = String(req.body?.instrucao || '').slice(0, 200000);
    const conversa = (Array.isArray(req.body?.conversa) ? req.body.conversa : []).map(t => String(t || '').slice(0, 400000)).filter(Boolean).slice(0, 8);
    if (!instrucao.trim() || !conversa.length) return resp.code(400).send({ erro: 'Faltou o prompt ou o material.' });
    if (uso.dia !== hoje()) { uso.dia = hoje(); uso.n = 0; }
    uso.n++;
    try {
      const txt = await chamar(chave, conversa.map((t, i) => ({ role: i % 2 ? 'model' : 'user', parts: [{ text: t }] })), { instrucao });
      return { texto: txt, modelo };
    } catch (e) { if (e.publico) return resp.code(e.statusCode).send({ erro: e.message }); throw e; }
  });
}
