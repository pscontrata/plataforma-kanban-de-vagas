// Busca rápida da EligIA (Fase 7, v0.49): sem IA e sem custo.
// "advocacia, júnior, Campinas" → procura cada termo (e os sinônimos dele) no cargo, no título do LinkedIn, na carreira,
// nas competências, na formação, na cidade e nos comentários das entrevistas. Quem atende mais termos vem primeiro.
// Mesmas regras do resto do servidor: só quem pode ver candidatos busca; vaga restrita só para quem pode vê-la;
// comentários só entram para quem pode ver comentários; salário e pretensão nunca entram.
import { podeVerVaga } from './permissoes.js';
import { cursorAtual } from './registros.js';

// Texto comparável: sem acento, minúsculo, pontuação vira espaço. Mantém o mesmo tamanho do original
// (para recortar o trecho do texto original na mesma posição).
export function normalizar(s) {
  return String(s ?? '').normalize('NFC').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9&]/g, ' ');
}
const tamanhoIgual = (a, b) => String(a).normalize('NFC').length === b.length;

// Grupos de sinônimos (sem acento). Termo com 4+ letras vale como começo de palavra (advog → advogado, advogada).
// Cada grupo é um assunto estreito: "controladoria" acha controladoria e controller, não o financeiro inteiro.
// A palavra geral do assunto (AMPLOS) abre os grupos vizinhos: "financeiro" acha também controladoria, tesouraria, FP&A, contábil.
// Para acrescentar: uma linha nova com palavras do mesmo assunto.
export const SINONIMOS = [
  ['juridico', 'juridica', 'advocacia', 'advogado', 'advogada', 'advog', 'direito'],
  ['contencioso', 'litigio', 'contenciosa'], ['trabalhista', 'direito do trabalho'], ['tributarista', 'direito tributario'],
  ['compliance', 'conformidade', 'integridade'], ['societario', 'direito societario', 'm&a'],
  ['financeiro', 'financeira', 'financas', 'financ', 'finance'],
  ['controladoria', 'controller', 'controle financeiro'],
  ['tesouraria', 'tesoureiro', 'tesoureira', 'treasury', 'fluxo de caixa'],
  ['fp&a', 'planejamento financeiro', 'orcamento', 'budget', 'forecast'],
  ['contabil', 'contabilidade', 'contador', 'contadora', 'accounting'],
  ['fiscal', 'tributario', 'tributos', 'impostos'], ['contas a pagar', 'contas a receber', 'faturamento', 'cobranca'],
  ['custos', 'custeio', 'analista de custos'],
  ['rh', 'recursos humanos', 'gente e gestao', 'gente e cultura', 'human resources', 'people'],
  ['recrutamento', 'recrutador', 'recrutadora', 'talent acquisition', 'hunting', 'headhunter', 'selecao'],
  ['departamento pessoal', 'dp', 'folha de pagamento'], ['business partner', 'hrbp'],
  ['treinamento', 'desenvolvimento humano', 't&d', 'educacao corporativa'],
  ['comercial', 'vendas', 'vendedor', 'vendedora', 'sales'],
  ['key account', 'executivo de contas', 'executiva de contas', 'account manager', 'kam'],
  ['inside sales', 'pre vendas', 'sdr', 'bdr'], ['business development', 'novos negocios', 'desenvolvimento de negocios'],
  ['ti', 'tecnologia', 'tecnologia da informacao'],
  ['desenvolvedor', 'desenvolvedora', 'developer', 'programador', 'programadora', 'software', 'engenheiro de software'],
  ['infraestrutura', 'devops', 'redes', 'suporte tecnico', 'cloud'],
  ['dados', 'analytics', 'bi', 'business intelligence', 'cientista de dados', 'engenheiro de dados', 'power bi'],
  ['marketing', 'mkt'], ['branding', 'marca'], ['growth', 'performance digital', 'midia paga'], ['comunicacao', 'midias sociais', 'social media', 'conteudo'],
  ['logistica', 'armazem', 'transporte', 'distribuicao', 'expedicao'], ['supply chain', 'supply', 'cadeia de suprimentos'], ['pcp', 'planejamento e controle da producao'],
  ['compras', 'comprador', 'compradora', 'procurement', 'buyer'], ['suprimentos', 'sourcing', 'strategic sourcing'],
  ['agro', 'agronegocio'], ['agronomo', 'agronoma', 'agronomia', 'agricola', 'graos', 'lavoura'],
  ['pecuaria', 'pecuarista', 'zootecnia', 'zootecnista', 'bovinos'], ['confinamento', 'confinamentos'],
  ['fazenda', 'produtor rural', 'propriedade rural'], ['usina', 'sucroenergetico', 'sucroalcooleiro', 'cana'],
  ['engenharia', 'engenheiro', 'engenheira', 'engenh'],
  ['operacoes', 'operacional'], ['producao', 'industria', 'industrial', 'fabril', 'manufatura', 'planta'],
  ['administrativo', 'administrativa', 'backoffice', 'back office', 'assistente administrativo', 'auxiliar administrativo'],
  ['atendimento', 'sac', 'relacionamento com cliente'], ['customer success', 'sucesso do cliente'],
  // senioridade
  ['junior', 'jr', 'junior i', 'nivel i'],
  ['pleno', 'pl', 'nivel ii'],
  ['senior', 'sr', 'nivel iii'],
  ['especialista', 'specialist', 'expert'],
  ['estagio', 'estagiario', 'estagiaria', 'trainee', 'aprendiz'],
  ['coordenador', 'coordenadora', 'coordenacao', 'coord'], ['supervisor', 'supervisora', 'lider', 'lideranca'],
  ['gerente', 'gerencia', 'manager', 'head'],
  ['diretor', 'diretora', 'diretoria', 'director', 'c level', 'ceo', 'cfo', 'coo', 'cto'],
  // lugar e modelo
  ['sao paulo', 'sp'], ['belo horizonte', 'bh'], ['rio de janeiro', 'rj'], ['porto alegre', 'poa'],
  ['remoto', 'home office', 'remote', 'anywhere'], ['hibrido', 'hibrida', 'hybrid'],
];
// palavra geral → grupos vizinhos que ela também abre
export const AMPLOS = {
  juridico: ['contencioso', 'trabalhista', 'tributarista', 'compliance', 'societario'],
  financeiro: ['controladoria', 'tesouraria', 'fp&a', 'contabil', 'fiscal', 'contas a pagar', 'custos'],
  rh: ['recrutamento', 'departamento pessoal', 'business partner', 'treinamento'],
  comercial: ['key account', 'inside sales', 'business development'],
  ti: ['desenvolvedor', 'infraestrutura', 'dados'],
  marketing: ['branding', 'growth', 'comunicacao'],
  logistica: ['supply chain', 'pcp'],
  compras: ['suprimentos'],
  agro: ['agronomo', 'pecuaria', 'confinamento', 'fazenda', 'usina'],
  operacoes: ['producao', 'pcp'],
  atendimento: ['customer success'],
  coordenador: ['supervisor'],
};

// Palavras que só ligam a frase ("quem já trabalhou com advocacia nível júnior")
const VAZIAS = new Set(('a o as os de da do das dos e ou em no na nos nas com para por que quem ja trabalhou trabalha trabalhando atuou atua ' +
  'nivel area experiencia experiencias pessoa pessoas candidato candidata candidatos candidatas busco buscar quero procuro procurar ' +
  'encontrar achar me um uma uns umas seja sejam tenha tem tenham mais menos como onde sobre perfil perfis').split(' '));

const FRASES = SINONIMOS.flat().filter(t => t.includes(' ')).sort((a, b) => b.length - a.length);
const grupoDe = new Map();
for (const g of SINONIMOS) for (const t of g) if (!grupoDe.has(t)) grupoDe.set(t, g);
// variantes de um termo: o próprio termo, o grupo dele e, se for a palavra geral do assunto, os grupos vizinhos
function variantesDe(t) {
  const g = grupoDe.get(t) || [];
  const amplo = g.length ? AMPLOS[g[0]] || [] : [];
  return [...new Set([t, ...g, ...amplo.flatMap(x => grupoDe.get(x) || [x])])];
}

// "advocacia, júnior, Campinas" → [{ termo: 'advocacia', variantes: [...] }, ...]
export function lerPergunta(texto) {
  const termos = [];
  for (const pedaco of String(texto || '').slice(0, 300).split(/[,;\n]+/)) {
    let n = ' ' + normalizar(pedaco).replace(/\s+/g, ' ').trim() + ' ';
    if (!n.trim()) continue;
    for (const f of FRASES) if (n.includes(' ' + f + ' ')) { termos.push(f); n = n.replace(' ' + f + ' ', ' '); }
    const palavras = n.trim().split(' ').filter(p => p && !VAZIAS.has(p));
    termos.push(...palavras);   // "Ribeirão Preto" vira ribeirao + preto: as duas precisam aparecer para contar inteiro
  }
  const vistos = new Set(), out = [];
  for (const t of termos) {
    if (t.length < 2 || vistos.has(t)) continue;
    vistos.add(t);
    out.push({ termo: t, variantes: variantesDe(t) });
  }
  return out.slice(0, 8);
}

const escapar = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// variante com 4+ letras e uma palavra só: vale como começo de palavra; curta ou frase: palavra inteira
const padrao = v => new RegExp('(?:^|\\s)' + escapar(v) + (v.length >= 4 && !v.includes(' ') ? '' : '(?=\\s|$)'));

// Campos lidos de cada candidato, com o peso de cada um (cargo pesa mais que um comentário)
function camposDe(c, comComentarios) {
  const li = c.li && typeof c.li === 'object' ? c.li : {};
  const exps = Array.isArray(li.experiencias) ? li.experiencias : [];
  const lista = (x, f = y => y) => (Array.isArray(x) ? x.map(f).filter(Boolean).join(' · ') : typeof x === 'string' ? x : '');
  const campos = [
    ['Cargo', 5, c.cargo], ['Título no LinkedIn', 4, li.headline], ['Cidade', 4, c.cidade], ['Nome', 3, c.nome],
    ['Área', 3, c.area], ['Senioridade', 3, c.senioridade],   // estes dois só existem nas indicações
    ['Empresa', 2, c.empresa], ['Perfil', 2, c.perfil],
    ['Competências', 2, lista(li.competencias, y => (typeof y === 'string' ? y : y?.nome))],
    ['Sobre', 1, li.sobre], ['Formação', 1, lista(li.formacao, y => (typeof y === 'string' ? y : [y?.curso, y?.instituicao, y?.escola].filter(Boolean).join(', ')))],
  ];
  for (const e of exps.slice(0, 15)) {
    if (!e || typeof e !== 'object') continue;
    campos.push(['Carreira', 3, [e.cargo, e.empresa].filter(Boolean).join(' · ')], ['Carreira', 1, e.descricao], ['Carreira', 1, e.local]);
  }
  if (comComentarios && Array.isArray(c.anot)) for (const a of c.anot) if (a && a.texto) campos.push(['Comentário', 1, a.texto]);
  return campos.filter(x => typeof x[2] === 'string' && x[2].trim()).map(([rot, peso, orig]) => ({ rot, peso, orig: orig.slice(0, 6000), norm: ' ' + normalizar(orig.slice(0, 6000)) + ' ' }));
}

function trecho(campo, idx, tam) {
  const base = tamanhoIgual(campo.orig, campo.norm.slice(1, -1)) ? campo.orig.normalize('NFC') : campo.norm.slice(1, -1);
  const i = Math.max(0, idx - 1), ini = Math.max(0, i - 50), fim = Math.min(base.length, i + tam + 60);
  return (ini > 0 ? '…' : '') + base.slice(ini, fim).replace(/\s+/g, ' ').trim() + (fim < base.length ? '…' : '');
}

// Uma pessoa pode estar em várias vagas: junta pelo LinkedIn, e-mail ou telefone
const chavePessoa = c => {
  const li = String(c.linkedin || '').match(/linkedin\.com\/in\/([^/?#\s]+)/i);
  if (li) return 'li:' + decodeURIComponentSeguro(li[1]).toLowerCase();
  if (c.email && /@/.test(c.email)) return 'em:' + String(c.email).trim().toLowerCase();
  const tel = String(c.telefone || '').replace(/\D/g, '');
  if (tel.length >= 10) return 'tel:' + tel.slice(-11);
  return 'id:' + c.id;
};
function decodeURIComponentSeguro(s) { try { return decodeURIComponent(s); } catch { return s; } }

export function buscar(candidatos, pergunta, { comComentarios = false, limite = 100 } = {}) {
  const termos = lerPergunta(pergunta);
  if (!termos.length) return { termos: [], total: 0, pessoas: [] };
  const regs = termos.map(t => { const g = new Set([t.termo, ...(grupoDe.get(t.termo) || [])]); return t.variantes.map(v => ({ v, re: padrao(v), perto: g.has(v) })); });
  const pessoas = new Map();
  for (const c of candidatos) {
    const campos = camposDe(c, comComentarios);
    let atende = 0, pontos = 0; const motivos = [];
    termos.forEach((t, i) => {
      let melhor = null;
      for (const campo of campos) {
        if (melhor && campo.peso + 0.5 <= melhor.peso) continue;
        for (const { v, re, perto } of regs[i]) {
          const peso = campo.peso + (perto ? 0.5 : 0);   // a palavra digitada (ou do mesmo grupo) vale meio ponto a mais que a de um grupo vizinho
          if (melhor && peso <= melhor.peso) continue;
          const m = re.exec(campo.norm);
          if (m) { melhor = { peso, campo, idx: m.index + (m[0].length - v.length), v }; if (perto) break; }
        }
      }
      if (melhor) { atende++; pontos += melhor.peso; motivos.push({ termo: t.termo, achou: melhor.v, onde: melhor.campo.rot, trecho: trecho(melhor.campo, melhor.idx, melhor.v.length) }); }
    });
    if (!atende) continue;
    const k = chavePessoa(c), ap = c.__indicacao ? { indId: c.id, indicadoPor: c.indicadoPor || '' }
      : { candId: c.id, vagaId: c.vagaId || null, etapa: c.etapa || null, status: c.status || null };
    const atual = pessoas.get(k);
    if (!atual) pessoas.set(k, { nome: c.nome || '', cargo: c.cargo || '', empresa: c.empresa || '', cidade: c.cidade || '', atende, pontos, motivos, aparicoes: [ap] });
    else {
      atual.aparicoes.push(ap);
      if (atende > atual.atende || (atende === atual.atende && pontos > atual.pontos)) Object.assign(atual, { atende, pontos, motivos, cargo: c.cargo || atual.cargo, empresa: c.empresa || atual.empresa, cidade: c.cidade || atual.cidade });
    }
  }
  const lista = [...pessoas.values()].sort((a, b) => b.atende - a.atende || b.pontos - a.pontos || a.nome.localeCompare(b.nome, 'pt-BR'));
  return { termos: termos.map(t => t.termo), total: lista.length, pessoas: lista.slice(0, limite) };
}

export async function rotasBusca(app, { banco }) {
  // a lista de candidatos é relida só quando algo mudou no banco (o cursor do histórico avança a cada gravação)
  let cache = { cursor: -1, cands: [], inds: [] };
  async function atuais() {
    const cur = await cursorAtual(banco);
    if (cur !== cache.cursor) {
      const c = await banco.query('select id, dados from candidatos where excluido_em is null');
      const i = await banco.query('select id, dados from indicacoes where excluido_em is null');
      cache = { cursor: cur, cands: c.rows.map(x => ({ ...x.dados, id: x.id })),
        inds: i.rows.map(x => ({ ...x.dados, id: x.id, __indicacao: true, anot: undefined, vagaId: undefined })) };
    }
    return cache;
  }

  app.get('/api/busca', { config: { rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (req, resp) => {
    const ctx = req.ctx;
    if (!ctx.perms.candidatos && !ctx.perms.indicacoes) return resp.code(403).send({ erro: 'Seu perfil não tem acesso a candidatos.' });
    const q = String(req.query.q || '').slice(0, 300);
    const rv = await banco.query('select id, dados from vagas where excluido_em is null');
    const vagas = new Map(rv.rows.filter(x => podeVerVaga(x.dados, ctx.usuario, ctx.perms)).map(x => [x.id, x.dados]));
    const base = await atuais();
    const visiveis = [...(ctx.perms.candidatos ? base.cands.filter(c => !c.vagaId || vagas.has(c.vagaId)) : []),
      ...(ctx.perms.indicacoes ? base.inds : [])];
    const limite = Math.min(500, Math.max(1, Number(req.query.limite) || 100));   // a página pede 500 para filtrar na tela
    const r = buscar(visiveis, q, { comComentarios: !!ctx.perms.verComentarios, limite });
    for (const p of r.pessoas) for (const a of p.aparicoes) {
      if (a.indId) continue;
      const v = a.vagaId ? vagas.get(a.vagaId) : null;
      a.vaga = v ? { titulo: v.titulo || '', codigo: v.codigo || '' } : null;
    }
    return r;
  });
}
