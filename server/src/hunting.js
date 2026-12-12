// v0.60: porta de entrada da sessão de hunting (Claude), que roda fora do navegador.
// - Só por token (Authorization: Bearer ...): estas rotas não aceitam o cookie de login. Por isso não pedem o X-Kanban
//   (o X-Kanban protege o cookie contra outro site; aqui não há cookie).
// - O token é gerado pela Master em Configurações › Integrações e aparece uma vez só. O banco guarda só o hash (SHA-256),
//   então nem o backup tem o token. Gerar outro troca na hora (o anterior para de funcionar); "Desligar" apaga.
// - O usuário de serviço "hunting-claude" só cria candidatos de hunting numa vaga e lê a conversão por rodada.
//   Não lê nem grava usuários, configurações, financeiro, e não exclui nada.
import crypto from 'node:crypto';
import { transacao } from './banco.js';
import { gravarEm, excluirEm } from './registros.js';

const NOME = 'hunting-token';
export const SERVICO = { id: 'hunting-claude', nome: 'Hunting (Claude)' };
const MAX_ITENS = 100;
const hashDe = t => crypto.createHash('sha256').update(t).digest('hex');
const FONTES = { 'hunting linkedin': 'hunting', 'banco de talentos': 'hunting', 'sam': 'hunting', 'indicação': 'indicacao', 'indicacao': 'indicacao' };
const STATUS_PADRAO = [{ nome: 'Ok', cor: 'verde' }];
const ENCERRADAS = new Set(['finalizada', 'cancelada']);
export const ROTULO_SEM_RODADA = 'Entrou antes da integração';
// v0.62: quem chega do hunting entra com o status "Hunting LinkedIn" (se ele existir em Configurações), que quer dizer
// "ainda não analisado": não conta como avaliado e não impede desfazer o lote. "Selecionado" é quem a recrutadora
// escolheu para pedir contato; conta junto quem já seguiu (status verde ou no Kanban), porque passou por essa etapa.
const ehEntrada = st => semAcento(st) === 'hunting linkedin';
const avaliado = d => !!d.etapa || (!!String(d.status || '').trim() && !ehEntrada(d.status));
const statusCfg = async c => { const d = (await c.query("select dados from configuracoes where chave = 'statusRascunho'")).rows[0]?.dados; return Array.isArray(d) ? d : STATUS_PADRAO; };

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

// v0.64: na rede privada (ZeroTier) o hunting entra sem token. A Gabu assumiu o risco (12/12): qualquer máquina do
// time na rede (dela, da máquina virtual, da Bela, da Mari, da Paola e de quem entrar) roda o hunting sem colar nada.
// A faixa da rede vem de HUNTING_REDE_LIVRE no deploy/.env (ex.: 10.0.0.0/24; várias separadas por vírgula), nunca do
// código. Sem a variável, vale só o token. Quem chega de fora da faixa (ex.: um dia pelo Cloudflare) continua precisando dele.
// O IP é o que o porteiro (Caddy) repassa: ele troca o X-Forwarded-For que vier de fora pelo endereço real.
const ipNum = ip => { const m = String(ip || '').replace(/^::ffff:/, '').match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/); return m && m.slice(1).every(x => +x < 256) ? m.slice(1).reduce((a, x) => a * 256 + Number(x), 0) : null; };
export function ipNaRede(ip, redes) {
  const n = ipNum(ip); if (n == null) return false;
  return String(redes || '').split(',').map(x => x.trim()).filter(Boolean).some(cidr => {
    const [base, bits] = cidr.split('/'), b = ipNum(base), k = bits === undefined ? 32 : Number(bits);
    if (b == null || !Number.isInteger(k) || k < 8 || k > 32) return false;   // nunca abre mais que um /8
    const div = 2 ** (32 - k); return Math.floor(n / div) === Math.floor(b / div);
  });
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
    if (!ok && !ipNaRede(req.ip, process.env.HUNTING_REDE_LIVRE)) return resp.code(401).send({ erro: 'token do hunting ausente ou inválido' });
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
        const existentes = (await c.query('select id, versao, dados from candidatos where vaga_id = $1 and excluido_em is null', [vaga.id])).rows;
        const porLi = new Map(), porNome = new Map(), nesteLote = new Set();
        for (const x of existentes) {
          const l = normLinkedin(x.dados.linkedin); if (l) porLi.set(l, x);
          porNome.set(chaveNomeEmpresa(x.dados.nome, x.dados.empresa), x);
        }
        const stEntrada = (await statusCfg(c)).find(s => s && ehEntrada(s.nome))?.nome || '';
        const ordMax = Number((await c.query(`select coalesce(max((dados->>'ord')::numeric), 0) as m from candidatos where dados->>'ord' ~ '^[0-9.]+$'`)).rows[0].m) || 0;
        const agora = new Date(), base = agora.getTime().toString(36) + crypto.randomBytes(2).toString('hex');
        const logLote = `Rodada ${rodada} · entregue pelo hunting (Claude) em ${dataBR(agora)}` + (texto(b.obs, 500) ? ` · ${texto(b.obs, 500)}` : '');
        const ids = [], duplicados = [], revistos = [];
        let n = 0;
        for (const it of itens) {
          const nome = texto(it.nome, 200), empresa = texto(it.empresa, 200), li = texto(it.linkedin, 500), nl = normLinkedin(li);
          const ja = nl ? porLi.get(nl) : porNome.get(chaveNomeEmpresa(nome, empresa));
          if (ja) {
            const por = nl ? 'linkedin' : 'nome e empresa';
            // duplicado: repetido no próprio lote ou já entregue nesta mesma rodada. Revisto: já estava na vaga e reapareceu numa rodada nova.
            if (nesteLote.has(ja.id)) { duplicados.push({ nome, motivo: `${por} repetido neste lote`, id: ja.id }); continue; }
            const revs = Array.isArray(ja.dados.revistas) ? ja.dados.revistas : [];
            if (ja.dados.rodada === rodada || revs.includes(rodada)) { duplicados.push({ nome, motivo: `${por} já entregue nesta rodada`, id: ja.id }); continue; }
            const dados = { ...ja.dados, revistas: [...revs, rodada].sort((x, y) => x - y),
              log: [{ data: agoraBR(agora), txt: `Apareceu também na rodada ${rodada} do hunting (Claude)` }, ...(Array.isArray(ja.dados.log) ? ja.dados.log : [])] };
            const g = await gravarEm(c, 'candidatos', ja.id, dados, ja.versao, SERVICO.id);
            Object.assign(ja, { versao: g.versao, dados: g.dados }); nesteLote.add(ja.id);
            revistos.push({ nome, id: ja.id, rodadaOriginal: Number.isInteger(ja.dados.rodada) ? ja.dados.rodada : null, por });
            continue;
          }
          const id = `h${base}${(n++).toString(36).padStart(2, '0')}`;
          const dados = {
            id, vagaId: vaga.id, nome, cargo: texto(it.cargo, 200), empresa, cidade: texto(it.cidade, 200), linkedin: li,
            email: texto(it.email, 200), telefone: texto(it.telefone, 60), perfil: texto(it.perfil, 6000), obs: texto(it.obs, 2000),
            salario: '', pretensao: '', origem: 'rascunho', fonte, procedencia, rodada, loteId,
            capturadoEm: it.capturadoEm ? new Date(it.capturadoEm).toISOString() : agora.toISOString(),
            status: stEntrada, matriz: '', etapa: null, anexos: [], anot: [], ord: ordMax + n,
            log: [{ data: agoraBR(agora), txt: logLote }],
          };
          await gravarEm(c, 'candidatos', id, dados, 0, SERVICO.id);
          ids.push(id);
          const reg = { id, versao: 1, dados }; nesteLote.add(id);
          if (nl) porLi.set(nl, reg); porNome.set(chaveNomeEmpresa(nome, empresa), reg);   // repetido dentro do próprio lote
        }
        const resultado = { vagaId: vaga.id, vaga: codigoTxt(vaga.dados), rodada, status: stEntrada, criados: ids.length, revistos: revistos.length, duplicados: duplicados.length,
          ids, revistos_detalhe: revistos, duplicados_detalhe: duplicados };
        await c.query('insert into hunting_lotes (lote_id, vaga_id, resultado, criado_por) values ($1,$2,$3,$4)', [loteId, vaga.id, resultado, SERVICO.id]);
        return resultado;
      });
    } catch (e) {
      if (e.vagaNaoAchada) return resp.code(404).send({ erro: 'vaga não encontrada', vaga: texto(b.vaga, 60), vagasAbertas: e.abertas });
      if (e.code === '23505') { const ja = await anterior(banco); if (ja) return { ...ja.resultado, repetido: true }; }   // mesmo lote chegou duas vezes ao mesmo tempo
      throw e;
    }
  });

  // Desfazer um lote: apaga só quem o lote criou e ninguém tocou (sem status, fora do Kanban e sem alteração de outra pessoa).
  // Apagar é marcar: o registro e o histórico continuam no banco. A anotação "apareceu também na rodada N" dos revistos fica.
  app.delete('/api/hunting/lote/:loteId', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async (req, resp) => {
    const loteId = texto(req.params.loteId, 120);
    const r = await transacao(banco, async c => {
      const row = (await c.query('select resultado from hunting_lotes where lote_id = $1 for update', [loteId])).rows[0];
      if (!row) return null;
      if (row.resultado.desfeito) return { ...row.resultado.desfeito, repetido: true };
      let apagados = 0; const mantidos = [];
      for (const id of row.resultado.ids || []) {
        const x = (await c.query('select versao, dados, excluido_em from candidatos where id = $1 for update', [id])).rows[0];
        if (!x || x.excluido_em) { mantidos.push({ id, nome: x?.dados?.nome || '', motivo: 'já tinha sido apagado' }); continue; }
        const d = x.dados;
        if (d.etapa) { mantidos.push({ id, nome: d.nome, motivo: 'já no Kanban' }); continue; }
        if (avaliado(d)) { mantidos.push({ id, nome: d.nome, motivo: `já avaliado (${d.status})` }); continue; }
        const outro = (await c.query('select 1 from historico where colecao = $1 and registro_id = $2 and quem <> $3 limit 1', ['candidatos', id, SERVICO.id])).rows[0];
        if (outro) { mantidos.push({ id, nome: d.nome, motivo: 'alterado por alguém da PS' }); continue; }
        await excluirEm(c, 'candidatos', id, x.versao, SERVICO.id);
        apagados++;
      }
      const desfeito = { loteId, vaga: row.resultado.vaga, rodada: row.resultado.rodada, apagados, mantidos: mantidos.length, mantidos_detalhe: mantidos, em: new Date().toISOString() };
      await c.query('update hunting_lotes set resultado = $2 where lote_id = $1', [loteId, { ...row.resultado, desfeito }]);
      return desfeito;
    });
    if (!r) return resp.code(404).send({ erro: 'lote não encontrado', loteId });
    return r;
  });

  // Conversão por rodada: entregues, avaliados (status preenchido, menos Hunting LinkedIn, ou já no Kanban), selecionados, verdes (status verde ou já no Kanban)
  app.get('/api/hunting/conversao', async (req, resp) => {
    const vagas = await vagasAtivas(banco);
    const verdes = new Set((await statusCfg(banco)).filter(s => s && s.cor === 'verde').map(s => semAcento(s.nome)));
    const tx = (a, b) => (b ? Math.round(a / b * 1000) / 1000 : null);
    // taxaAvaliados = verdes / avaliados (qualidade do recorte); taxaEntregues = verdes / entregues.
    // A diferença vem de semVeredito (entregues ainda sem status): é o passivo da recrutadora. "taxa" = taxaAvaliados (compatibilidade).
    const conta = (lista, revistos = 0) => {
      const entregues = lista.length;
      const avaliados = lista.filter(avaliado).length;
      const ehVerde = d => d.etapa || verdes.has(semAcento(d.status));
      const v = lista.filter(ehVerde).length;
      const selecionados = lista.filter(d => ehVerde(d) || /^selecionad/.test(semAcento(d.status))).length;
      return { entregues, avaliados, semVeredito: entregues - avaliados, selecionados, verdes: v, revistos,
        taxaAvaliados: tx(v, avaliados), taxaEntregues: tx(v, entregues), taxa: tx(v, avaliados) };
    };
    const huntingDa = async vagaId => (await banco.query(`select dados from candidatos where vaga_id = $1 and excluido_em is null and dados->>'origem' = 'rascunho'`, [vagaId])).rows.map(r => r.dados);
    if (req.query.vaga) {
      const vaga = acharVaga(vagas, req.query.vaga);
      if (!vaga) return resp.code(404).send({ erro: 'vaga não encontrada', vaga: texto(req.query.vaga, 60), vagasAbertas: abertas(vagas) });
      const lista = await huntingDa(vaga.id), rodadas = new Map();
      for (const d of lista) { const k = Number.isInteger(d.rodada) ? d.rodada : null; if (!rodadas.has(k)) rodadas.set(k, []); rodadas.get(k).push(d); }
      // revistos da rodada N: quem já estava na vaga e reapareceu na rodada N (não conta como entregue de novo)
      const rev = k => lista.filter(d => Array.isArray(d.revistas) && d.revistas.includes(k)).length;
      for (const d of lista) for (const k of (Array.isArray(d.revistas) ? d.revistas : [])) if (!rodadas.has(k)) rodadas.set(k, []);
      return [...rodadas.entries()].sort((a, b) => (a[0] ?? -1) - (b[0] ?? -1))
        .map(([rodada, l]) => ({ rodada, rotulo: rodada == null ? ROTULO_SEM_RODADA : `Rodada ${rodada}`, ...conta(l, rodada == null ? 0 : rev(rodada)) }));
    }
    const out = [];
    for (const v of vagas) {
      const lista = await huntingDa(v.id);
      const daIntegracao = lista.filter(d => Number.isInteger(d.rodada));
      if (lista.length) out.push({ vaga: codigoTxt(v.dados), vagaId: v.id, titulo: v.dados.titulo || '', ...conta(lista),
        integracao: conta(daIntegracao, lista.reduce((a, d) => a + (Array.isArray(d.revistas) ? d.revistas.length : 0), 0)) });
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
    return { redeLivre: !!String(process.env.HUNTING_REDE_LIVRE || '').trim(), ligado: !!reg?.segredo, desde: reg?.dados?.desde || null, por: reg?.dados?.por || null, final: reg?.dados?.final || null, ultimos: ult };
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
