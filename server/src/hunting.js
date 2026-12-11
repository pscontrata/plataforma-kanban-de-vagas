// v0.60: porta de entrada da sessão de hunting (Claude), que roda fora do navegador.
// - Só por token (Authorization: Bearer ...): estas rotas não aceitam o cookie de login. Por isso não pedem o X-Kanban
//   (o X-Kanban protege o cookie contra outro site; aqui não há cookie).
// - O token é gerado pela Master em Configurações › Integrações e aparece uma vez só. O banco guarda só o hash (SHA-256),
//   então nem o backup tem o token. Gerar outro troca na hora (o anterior para de funcionar); "Desligar" apaga.
// - O usuário de serviço "hunting-claude" só cria candidatos de hunting numa vaga e lê a conversão por rodada.
//   Não lê nem grava usuários, configurações, financeiro, e não exclui nada.
import crypto from 'node:crypto';
import { transacao } from './banco.js';
import { gravarEm } from './registros.js';

const NOME = 'hunting-token';
export const SERVICO = { id: 'hunting-claude', nome: 'Hunting (Claude)' };
const MAX_ITENS = 100;
const hashDe = t => crypto.createHash('sha256').update(t).digest('hex');
const FONTES = { 'hunting linkedin': 'hunting', 'banco de talentos': 'hunting', 'sam': 'hunting', 'indicação': 'indicacao', 'indicacao': 'indicacao' };
const STATUS_PADRAO = [{ nome: 'Ok', cor: 'verde' }];
const ENCERRADAS = new Set(['finalizada', 'cancelada']);

// LinkedIn comparável: minúsculas, sem protocolo/www/subdomínio de país, sem parâmetros e sem barra no fim
export function normLinkedin(u) {
  let s = String(u || '').trim().toLowerCase();
  if (!s) return '';
  s = s.replace(/[?#].*$/, '').replace(/^https?:\/\//, '').replace(/^([a-z]{2,3}\.|www\.)?linkedin\.com/, 'linkedin.com').replace(/\/+$/, '');
  try { s = decodeURIComponent(s); } catch { /* fica como veio */ }
  return s;
}
const semAcento = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const chaveNomeEmpresa = (n, e) => `${semAcento(n)}|${semAcento(e)}`;
const texto = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);
const codigoTxt = d => `PS ${d.codigo}`;
const dataBR = d => d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const agoraBR = d => `${dataBR(d)} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })}`;

// "PS 131", "131", 131, "PSC000131" ou o id interno ("v131_sam")
export function acharVaga(vagas, ref) {
  const s = String(ref ?? '').trim();
  if (!s) return null;
  const porId = vagas.find(v => v.id === s);
  if (porId) return porId;
  const m = s.replace(',', '.').match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0]);
  return vagas.find(v => Number(v.dados.codigo) === n)
    || vagas.find(v => { const k = String(v.dados.samCodigo || '').match(/\d+/); return k && Number(k[0]) === n; }) || null;
}

async function tokenGuardado(banco) {
  return (await banco.query('select dados, segredo from integracoes where nome = $1', [NOME])).rows[0] || null;
}

// Rotas só por token (fora do login por cookie)
export async function rotasHunting(app, { banco }) {
  app.addHook('onRequest', async (req, resp) => {
    const h = String(req.headers.authorization || '');
    const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
    const reg = token && token.length <= 200 ? await tokenGuardado(banco) : null;
    const ok = reg?.segredo && crypto.timingSafeEqual(Buffer.from(hashDe(token)), Buffer.from(reg.segredo));
    if (!ok) return resp.code(401).send({ erro: 'token do hunting ausente ou inválido' });
    req.servico = SERVICO;
  });

  const vagasAtivas = async c => (await c.query('select id, dados from vagas where excluido_em is null')).rows;
  const abertas = vs => vs.filter(v => !ENCERRADAS.has(v.dados.etapa)).map(v => ({ vaga: codigoTxt(v.dados), titulo: v.dados.titulo || '' }))
    .sort((a, b) => a.vaga.localeCompare(b.vaga, 'pt', { numeric: true }));

  app.post('/api/hunting/lote', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (req, resp) => {
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const loteId = texto(b.loteId, 120), rodada = Number(b.rodada);
    const itens = Array.isArray(b.itens) ? b.itens : null;
    const problemas = [];
    if (!/^[A-Za-z0-9_.:-]{3,120}$/.test(loteId)) problemas.push('loteId: obrigatório, só letras, números e - _ . : (3 a 120)');
    if (!Number.isInteger(rodada) || rodada < 1 || rodada > 999) problemas.push('rodada: número inteiro de 1 a 999');
    if (!itens || !itens.length) problemas.push('itens: lista com pelo menos 1 pessoa');
    else if (itens.length > MAX_ITENS) problemas.push(`itens: no máximo ${MAX_ITENS} por chamada (vieram ${itens.length})`);
    const procedencia = texto(b.fonte || 'Hunting LinkedIn', 60);
    const fonte = FONTES[procedencia.toLowerCase()];
    if (!fonte) problemas.push('fonte: use "Hunting LinkedIn", "Banco de talentos", "Indicação" ou "SAM"');
    if (problemas.length) return resp.code(400).send({ erro: 'pedido inválido', problemas });

    // cada item é conferido antes de gravar qualquer coisa: um item ruim recusa o lote inteiro
    const detalhe = itens.map((it, i) => {
      const p = [];
      if (!it || typeof it !== 'object') return { item: i, problemas: ['não é um objeto'] };
      if (!texto(it.nome, 200)) p.push('nome vazio');
      const li = texto(it.linkedin, 500);
      if (li && !/^https?:\/\/([a-z]{2,3}\.|www\.)?linkedin\.com\//i.test(li)) p.push('linkedin precisa ser um endereço linkedin.com');
      if (it.capturadoEm && Number.isNaN(Date.parse(it.capturadoEm))) p.push('capturadoEm não é uma data');
      return p.length ? { item: i, nome: texto(it.nome, 200), problemas: p } : null;
    }).filter(Boolean);
    if (detalhe.length) return resp.code(400).send({ erro: 'itens inválidos: nada foi gravado', itens: detalhe });

    const anterior = async c => (await c.query('select resultado from hunting_lotes where lote_id = $1', [loteId])).rows[0];
    try {
      return await transacao(banco, async c => {
        const ja = await anterior(c);
        if (ja) return { ...ja.resultado, repetido: true };
        const vagas = await vagasAtivas(c);
        const vaga = acharVaga(vagas, b.vaga);
        if (!vaga) { const e = new Error('vaga'); e.vagaNaoAchada = true; e.abertas = abertas(vagas); throw e; }
        const existentes = (await c.query('select id, dados from candidatos where vaga_id = $1 and excluido_em is null', [vaga.id])).rows;
        const porLi = new Map(), porNome = new Map();
        for (const x of existentes) {
          const l = normLinkedin(x.dados.linkedin); if (l) porLi.set(l, x.id);
          porNome.set(chaveNomeEmpresa(x.dados.nome, x.dados.empresa), x.id);
        }
        const ordMax = Number((await c.query(`select coalesce(max((dados->>'ord')::numeric), 0) as m from candidatos where dados->>'ord' ~ '^[0-9.]+$'`)).rows[0].m) || 0;
        const agora = new Date(), base = agora.getTime().toString(36) + crypto.randomBytes(2).toString('hex');
        const logLote = `Rodada ${rodada} · entregue pelo hunting (Claude) em ${dataBR(agora)}` + (texto(b.obs, 500) ? ` · ${texto(b.obs, 500)}` : '');
        const ids = [], duplicados = [];
        let n = 0;
        for (const it of itens) {
          const nome = texto(it.nome, 200), empresa = texto(it.empresa, 200), li = texto(it.linkedin, 500), nl = normLinkedin(li);
          const dup = nl ? porLi.get(nl) : porNome.get(chaveNomeEmpresa(nome, empresa));
          if (dup) { duplicados.push({ nome, motivo: nl ? 'linkedin já está na vaga' : 'nome e empresa já estão na vaga', id: dup }); continue; }
          const id = `h${base}${(n++).toString(36).padStart(2, '0')}`;
          const dados = {
            id, vagaId: vaga.id, nome, cargo: texto(it.cargo, 200), empresa, cidade: texto(it.cidade, 200), linkedin: li,
            email: texto(it.email, 200), telefone: texto(it.telefone, 60), perfil: texto(it.perfil, 6000), obs: texto(it.obs, 2000),
            salario: '', pretensao: '', origem: 'rascunho', fonte, procedencia, rodada, loteId,
            capturadoEm: it.capturadoEm ? new Date(it.capturadoEm).toISOString() : agora.toISOString(),
            status: '', matriz: '', etapa: null, anexos: [], anot: [], ord: ordMax + n,
            log: [{ data: agoraBR(agora), txt: logLote }],
          };
          await gravarEm(c, 'candidatos', id, dados, 0, SERVICO.id);
          ids.push(id);
          if (nl) porLi.set(nl, id); porNome.set(chaveNomeEmpresa(nome, empresa), id);   // repetido dentro do próprio lote
        }
        const resultado = { vagaId: vaga.id, vaga: codigoTxt(vaga.dados), rodada, criados: ids.length, duplicados: duplicados.length, ids, duplicados_detalhe: duplicados };
        await c.query('insert into hunting_lotes (lote_id, vaga_id, resultado, criado_por) values ($1,$2,$3,$4)', [loteId, vaga.id, resultado, SERVICO.id]);
        return resultado;
      });
    } catch (e) {
      if (e.vagaNaoAchada) return resp.code(404).send({ erro: 'vaga não encontrada', vaga: texto(b.vaga, 60), vagasAbertas: e.abertas });
      if (e.code === '23505') { const ja = await anterior(banco); if (ja) return { ...ja.resultado, repetido: true }; }   // mesmo lote chegou duas vezes ao mesmo tempo
      throw e;
    }
  });

  // Conversão por rodada: entregues, avaliados (status preenchido ou já no Kanban), verdes (status verde ou já no Kanban)
  app.get('/api/hunting/conversao', async (req, resp) => {
    const vagas = await vagasAtivas(banco);
    const cfg = (await banco.query("select dados from configuracoes where chave = 'statusRascunho'")).rows[0]?.dados;
    const verdes = new Set((Array.isArray(cfg) ? cfg : STATUS_PADRAO).filter(s => s && s.cor === 'verde').map(s => semAcento(s.nome)));
    const conta = lista => {
      const entregues = lista.length;
      const avaliados = lista.filter(d => d.etapa || String(d.status || '').trim()).length;
      const v = lista.filter(d => d.etapa || verdes.has(semAcento(d.status))).length;
      return { entregues, avaliados, verdes: v, taxa: entregues ? Math.round(v / entregues * 1000) / 1000 : 0 };
    };
    const huntingDa = async vagaId => (await banco.query(`select dados from candidatos where vaga_id = $1 and excluido_em is null and dados->>'origem' = 'rascunho'`, [vagaId])).rows.map(r => r.dados);
    if (req.query.vaga) {
      const vaga = acharVaga(vagas, req.query.vaga);
      if (!vaga) return resp.code(404).send({ erro: 'vaga não encontrada', vaga: texto(req.query.vaga, 60), vagasAbertas: abertas(vagas) });
      const lista = await huntingDa(vaga.id), rodadas = new Map();
      for (const d of lista) { const k = Number.isInteger(d.rodada) ? d.rodada : null; if (!rodadas.has(k)) rodadas.set(k, []); rodadas.get(k).push(d); }
      return [...rodadas.entries()].sort((a, b) => (a[0] ?? 1e9) - (b[0] ?? 1e9)).map(([rodada, l]) => ({ rodada, ...conta(l) }));
    }
    const out = [];
    for (const v of vagas) {
      const lista = await huntingDa(v.id);
      if (lista.length) out.push({ vaga: codigoTxt(v.dados), vagaId: v.id, titulo: v.dados.titulo || '', ...conta(lista) });
    }
    return out.sort((a, b) => a.vaga.localeCompare(b.vaga, 'pt', { numeric: true }));
  });
}

// Rotas da Master (com login): gerar, trocar e desligar o token
export async function rotasHuntingAdmin(app, { banco }) {
  const ehMaster = ctx => ctx.real.perfil === 'Master' && ctx.real.id === ctx.usuario.id;
  app.get('/api/integracoes/hunting', async (req, resp) => {
    if (!ehMaster(req.ctx)) return resp.code(403).send({ erro: 'Só a Master vê o token do hunting.' });
    const reg = await tokenGuardado(banco);
    const ult = (await banco.query('select lote_id, vaga_id, resultado, criado_em from hunting_lotes order by criado_em desc limit 5')).rows
      .map(r => ({ loteId: r.lote_id, vaga: r.resultado?.vaga || r.vaga_id, rodada: r.resultado?.rodada, criados: r.resultado?.criados, duplicados: r.resultado?.duplicados, quando: r.criado_em }));
    return { ligado: !!reg?.segredo, desde: reg?.dados?.desde || null, por: reg?.dados?.por || null, final: reg?.dados?.final || null, ultimos: ult };
  });
  // corpo { desligar: true } apaga; sem corpo gera um novo (o anterior para de funcionar na hora)
  app.post('/api/integracoes/hunting', { config: { rateLimit: { max: 10, timeWindow: '10 minutes' } } }, async (req, resp) => {
    if (!ehMaster(req.ctx)) return resp.code(403).send({ erro: 'Só a Master gera o token do hunting.' });
    if (req.body?.desligar) { await banco.query('delete from integracoes where nome = $1', [NOME]); return { ok: true, ligado: false }; }
    const token = 'psh_' + crypto.randomBytes(32).toString('base64url');
    const dados = { desde: new Date().toISOString(), por: req.ctx.real.id, final: token.slice(-4) };
    await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
      on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
    [NOME, dados, hashDe(token), req.ctx.real.id]);
    return { ok: true, ligado: true, token, ...dados };   // o token sai só nesta resposta
  });
}
