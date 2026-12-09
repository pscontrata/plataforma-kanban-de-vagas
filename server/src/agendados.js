// Retorno agendado ao candidato (F2, pedido da Gabu e sugestão da Mari em 09/12).
// Ao rejeitar ou mandar o feedback, a pessoa escolhe enviar daqui a 2, 5, 7 (padrão) ou 15 dias, ou numa data.
// O e-mail sai às 9h (Brasília) do dia marcado; se cair no sábado ou domingo, vai na segunda.
// Sai do Gmail de quem agendou. Se não der para enviar (Gmail desconectado, rejeição desfeita, candidato excluído...),
// o envio fica PARADO e aparece um aviso para quem agendou e para a Master. Parado nunca sai sozinho:
// alguém precisa escolher "Enviar agora", mudar a data ou cancelar.
//
// POST  /api/email/agendar                       { candidatoId, para, assunto, corpo, dias | data, origem }
// GET   /api/email/agendados?candidatoId=        envios do candidato (todos, do mais novo para o mais antigo)
// GET   /api/email/agendados/avisos              parados (meus; e de todo o time, para a Master) e Gmail desconectado
// PATCH /api/email/agendados/:id                 { assunto?, corpo?, dias? | data? | agora? }  (volta a "agendado")
// POST  /api/email/agendados/:id/cancelar
import crypto from 'node:crypto';
import { ler, gravar, Conflito } from './registros.js';
import { podeVerVaga } from './permissoes.js';
import { montarMensagem } from './gmail.js';
import { quandoBR } from './inscricao.js';

export const PRAZOS = [2, 5, 7, 15];
export const PRAZO_PADRAO = 7;
const MAX_DIAS = 120;
const ABERTOS = ['agendado', 'parado'];
const DIA = 864e5;

// "AAAA-MM-DD" de hoje em Brasília
export function hojeSP(agora = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}
const somaDias = (dia, n) => new Date(Date.parse(dia + 'T12:00:00Z') + n * DIA).toISOString().slice(0, 10);
const diaSemana = dia => new Date(dia + 'T12:00:00Z').getUTCDay();   // 0 domingo ... 6 sábado

// Dia útil: sábado e domingo passam para a segunda. (Feriados: não tratados.)
export function diaUtil(dia) {
  const s = diaSemana(dia);
  return s === 6 ? somaDias(dia, 2) : s === 0 ? somaDias(dia, 1) : dia;
}

// { dias } ou { data } -> { dia: 'AAAA-MM-DD', quando: Date às 9h de Brasília }. Lança Error com publico=true se inválido.
export function quandoEnviar({ dias, data } = {}, agora = new Date()) {
  const hoje = hojeSP(agora);
  let dia;
  if (data != null && data !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data)) || isNaN(Date.parse(data + 'T12:00:00Z'))) throw publico(400, 'Data inválida.');
    dia = String(data);
    if (dia <= hoje) throw publico(400, 'Escolha uma data a partir de amanhã.');
    if (dia > somaDias(hoje, MAX_DIAS)) throw publico(400, `Escolha uma data em até ${MAX_DIAS} dias.`);
  } else {
    const n = dias == null || dias === '' ? PRAZO_PADRAO : Number(dias);
    if (!PRAZOS.includes(n)) throw publico(400, 'Prazo inválido: use 2, 5, 7 ou 15 dias, ou escolha uma data.');
    dia = somaDias(hoje, n);
  }
  dia = diaUtil(dia);
  return { dia, quando: new Date(dia + 'T09:00:00-03:00') };   // Brasília não tem horário de verão desde 2019
}

const publico = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });
const primeiroNome = u => String(u?.dados?.apelido || u?.dados?.nome || '').trim().split(/\s+/)[0] || 'Plataforma';

function saida(r) {
  return r && { id: r.id, usuarioId: r.usuario_id, candidatoId: r.candidato_id, vagaId: r.vaga_id, origem: r.origem, para: r.para,
    assunto: r.assunto, corpo: r.corpo, modelo: r.modelo || null, enviarEm: r.enviar_em, situacao: r.situacao, erro: r.erro, tentativas: r.tentativas,
    criadoEm: r.criado_em, atualizadoEm: r.atualizado_em, atualizadoPor: r.atualizado_por, enviadoEm: r.enviado_em };
}

// Uma linha no histórico do candidato (com a regra de versão: tenta de novo se alguém gravou junto)
// envioId + situacao: atualiza também a tag do card (dados.retorno), se ela for deste envio (v0.40)
export async function anotarCandidato(banco, candidatoId, txt, quem, { envioId, situacao } = {}) {
  for (let i = 0; i < 4; i++) {
    const c = await ler(banco, 'candidatos', candidatoId);
    if (!c || c.excluido) return false;
    const d = { ...c.dados, log: [{ data: quandoBR(), txt }, ...(Array.isArray(c.dados.log) ? c.dados.log : [])] };
    if (envioId && d.retorno && d.retorno.envioId === envioId)
      d.retorno = { ...d.retorno, situacao, ...(situacao === 'enviado' ? { em: new Date().toISOString() } : {}) };
    try { await gravar(banco, 'candidatos', candidatoId, d, c.versao, quem); return true; }
    catch (e) { if (!(e instanceof Conflito)) throw e; }
  }
  return false;
}

const nomeModelo = m => (typeof m === 'string' && m.trim() ? m.trim().slice(0, 120) : null);

const usuarioDe = async (banco, id) => (await banco.query('select id, dados, excluido_em from usuarios where id = $1', [id])).rows[0] || null;

// Fila: chamada a cada minuto pelo servidor (e logo depois de "Enviar agora").
export async function rodarFila({ banco, enviarComo, log }) {
  // envio interrompido no meio (servidor reiniciou): não dá para saber se saiu, então para e pede para conferir
  const presos = await banco.query(`update envios_agendados set situacao = 'parado', atualizado_em = now(), atualizado_por = 'Plataforma',
      erro = 'O envio foi interrompido no meio. Confira nos seus Enviados do Gmail antes de mandar de novo.'
    where situacao = 'enviando' and atualizado_em < now() - interval '10 minutes' returning *`);
  for (const r of presos.rows) await anotarCandidato(banco, r.candidato_id, `Retorno agendado parado: ${r.erro}`, 'Plataforma', { envioId: r.id, situacao: 'parado' }).catch(() => {});

  const fila = await banco.query(`select id from envios_agendados where situacao = 'agendado' and enviar_em <= now() order by enviar_em limit 20`);
  let enviados = 0, parados = 0;
  for (const { id } of fila.rows) {
    const r = (await banco.query(`update envios_agendados set situacao = 'enviando', atualizado_em = now()
      where id = $1 and situacao = 'agendado' returning *`, [id])).rows[0];
    if (!r) continue;   // outra rodada pegou
    const parar = async motivo => {
      await banco.query(`update envios_agendados set situacao = 'parado', erro = $2, atualizado_em = now(), atualizado_por = 'Plataforma' where id = $1`, [id, motivo]);
      await anotarCandidato(banco, r.candidato_id, `Retorno agendado parado: ${motivo}`, 'Plataforma', { envioId: r.id, situacao: 'parado' }).catch(() => {});
      parados++;
    };
    try {
      const cand = await ler(banco, 'candidatos', r.candidato_id);
      if (!cand || cand.excluido) { await parar('O candidato foi excluído.'); continue; }
      if (r.origem === 'rejeicao' && !cand.dados?.rej) { await parar('A rejeição foi desfeita depois do agendamento.'); continue; }
      // v0.40: o card mudou de etapa depois do agendamento (a tela marca a tag do retorno como "retirado")
      if (cand.dados?.retorno?.envioId === r.id && cand.dados.retorno.situacao === 'retirado') { await parar('O candidato mudou de etapa depois do agendamento.'); continue; }
      const u = await usuarioDe(banco, r.usuario_id);
      if (!u || u.excluido_em || u.dados?.ativo === false) { await parar('Quem agendou não está mais ativo na plataforma.'); continue; }
      try {
        const ok = await enviarComo(r.usuario_id, { para: r.para, assunto: r.assunto, corpo: r.corpo }, log);
        await banco.query(`update envios_agendados set situacao = 'enviado', erro = null, gmail_id = $2, enviado_em = now(), atualizado_em = now()
          where id = $1`, [id, ok?.id || null]);
        await anotarCandidato(banco, r.candidato_id, `Retorno agendado enviado pelo Gmail para ${r.para}: "${r.assunto}" · ${primeiroNome(u)}`, primeiroNome(u), { envioId: r.id, situacao: 'enviado' }).catch(() => {});
        enviados++;
      } catch (e) {
        const msg = e?.publico ? e.message : 'Erro inesperado ao enviar.';
        // o Google respondeu que não enviou (5xx): tenta de novo em 15 min, até 3 vezes. Qualquer outro caso: para.
        if (e?.publico && e.statusCode >= 500 && e.statusCode !== 503 && !e.incerto && r.tentativas < 2) {
          await banco.query(`update envios_agendados set situacao = 'agendado', tentativas = tentativas + 1, erro = $2,
            enviar_em = now() + interval '15 minutes', atualizado_em = now() where id = $1`, [id, msg]);
        } else await parar(msg);
        if (!e?.publico) log?.error?.(e);
      }
    } catch (e) {
      log?.error?.(e);
      await parar('Erro inesperado na plataforma.').catch(() => {});
    }
  }
  return { enviados, parados };
}

export async function rotasAgendados(app, { banco, gmail, log }) {
  const dono = req => req.ctx.real.id === req.ctx.usuario.id;
  const master = req => req.ctx.real.perfil === 'Master';
  const rodar = () => rodarFila({ banco, enviarComo: gmail.enviarComo, log: log || app.log }).catch(e => (log || app.log)?.error?.(e));

  async function candidatoVisivel(ctx, candidatoId) {
    if (!ctx.perms.candidatos) return null;   // e-mail e mensagem ao candidato: só quem vê candidatos
    const c = await ler(banco, 'candidatos', candidatoId);
    if (!c || c.excluido) return null;
    if (c.dados?.vagaId) {
      const v = await ler(banco, 'vagas', c.dados.vagaId);
      if (v && !podeVerVaga(v.dados, ctx.usuario, ctx.perms)) return null;
    }
    return c;
  }
  const responder = (resp, e) => { if (e?.publico) return resp.code(e.statusCode).send({ erro: e.message }); throw e; };

  app.post('/api/email/agendar', { config: { rateLimit: { max: 60, timeWindow: '10 minutes' } } }, async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para agendar e-mail pela outra pessoa.' });
    try {
      const b = req.body || {};
      const cand = typeof b.candidatoId === 'string' && await candidatoVisivel(req.ctx, b.candidatoId);
      if (!cand) return resp.code(404).send({ erro: 'Candidato não encontrado.' });
      montarMensagem(b);   // valida destinatário, assunto e mensagem
      const { quando } = quandoEnviar(b);
      if (!(await gmail.conectado(req.ctx.real.id))) return resp.code(409).send({ erro: 'Conecte o seu Gmail em Minha área para agendar o retorno.' });
      const id = 'ag' + crypto.randomBytes(9).toString('base64url');
      const origem = b.origem === 'rejeicao' ? 'rejeicao' : 'feedback';
      const r = (await banco.query(`insert into envios_agendados (id, usuario_id, candidato_id, vaga_id, origem, para, assunto, corpo, enviar_em, atualizado_por, modelo)
        values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning *`,
        [id, req.ctx.real.id, cand.id, cand.dados?.vagaId || null, origem, String(b.para).trim(), String(b.assunto).trim(), String(b.corpo), quando, req.ctx.real.id, nomeModelo(b.modelo)])).rows[0];
      return { ok: true, envio: saida(r) };
    } catch (e) { return responder(resp, e); }
  });

  app.get('/api/email/agendados', async (req, resp) => {
    const cid = String(req.query.candidatoId || '');
    if (!cid || !(await candidatoVisivel(req.ctx, cid))) return resp.code(404).send({ erro: 'Candidato não encontrado.' });
    const r = await banco.query('select * from envios_agendados where candidato_id = $1 order by criado_em desc limit 50', [cid]);
    return { envios: r.rows.map(saida) };
  });

  app.get('/api/email/agendados/avisos', async req => {
    const id = req.ctx.real.id;
    const meus = (await banco.query(`select * from envios_agendados where usuario_id = $1 and situacao = 'parado' order by enviar_em`, [id])).rows.map(saida);
    const equipe = master(req)
      ? (await banco.query(`select * from envios_agendados where usuario_id <> $1 and situacao = 'parado' order by enviar_em`, [id])).rows.map(saida) : [];
    const pend = Number((await banco.query(`select count(*) n from envios_agendados where usuario_id = $1 and situacao = 'agendado'`, [id])).rows[0].n);
    const semGmail = pend > 0 && !(await gmail.conectado(id));
    return { meus, equipe, agendadosSemGmail: semGmail ? pend : 0 };
  });

  async function doAcesso(req, resp) {
    const r = (await banco.query('select * from envios_agendados where id = $1', [String(req.params.id)])).rows[0];
    if (!r || !(await candidatoVisivel(req.ctx, r.candidato_id)) && !master(req)) { resp.code(404).send({ erro: 'Envio não encontrado.' }); return null; }
    if (r.usuario_id !== req.ctx.real.id && !master(req)) { resp.code(403).send({ erro: 'Só quem agendou ou a Master pode mudar este envio.' }); return null; }
    if (!ABERTOS.includes(r.situacao)) { resp.code(409).send({ erro: r.situacao === 'enviado' ? 'Este e-mail já foi enviado.' : r.situacao === 'enviando' ? 'Este e-mail está saindo agora.' : 'Este envio foi cancelado.' }); return null; }
    return r;
  }

  app.patch('/api/email/agendados/:id', async (req, resp) => {
    try {
      const r = await doAcesso(req, resp); if (!r) return resp;
      const b = req.body || {};
      const assunto = b.assunto != null ? String(b.assunto).trim() : r.assunto, corpo = b.corpo != null ? String(b.corpo) : r.corpo;
      montarMensagem({ para: r.para, assunto, corpo });
      let quando = r.enviar_em;
      if (b.agora === true) quando = new Date();
      else if (b.dias != null || b.data != null) quando = quandoEnviar(b).quando;
      else if (r.situacao === 'parado' && new Date(r.enviar_em) < new Date()) return resp.code(400).send({ erro: 'Escolha uma data nova ou "Enviar agora".' });
      const novo = (await banco.query(`update envios_agendados set assunto = $2, corpo = $3, enviar_em = $4, situacao = 'agendado', erro = null, tentativas = 0,
          atualizado_em = now(), atualizado_por = $5 where id = $1 and situacao in ('agendado','parado') returning *`,
        [r.id, assunto, corpo, quando, req.ctx.real.id])).rows[0];
      if (!novo) return resp.code(409).send({ erro: 'Este envio mudou enquanto você editava. Abra de novo.' });
      if (b.agora === true) setImmediate(rodar);
      return { ok: true, envio: saida(novo) };
    } catch (e) { return responder(resp, e); }
  });

  app.post('/api/email/agendados/:id/cancelar', async (req, resp) => {
    const r = await doAcesso(req, resp); if (!r) return resp;
    const novo = (await banco.query(`update envios_agendados set situacao = 'cancelado', atualizado_em = now(), atualizado_por = $2
      where id = $1 and situacao in ('agendado','parado') returning *`, [r.id, req.ctx.real.id])).rows[0];
    if (!novo) return resp.code(409).send({ erro: 'Este envio mudou agora há pouco. Abra de novo.' });
    return { ok: true, envio: saida(novo) };
  });

  // v0.41: e-mail enviado na hora pela ficha (POST /api/email/enviar com candidatoId) também entra na lista do candidato
  async function registrarEnvio(req, b, ok) {
    if (!b || typeof b.candidatoId !== 'string') return;
    const cand = await candidatoVisivel(req.ctx, b.candidatoId);
    if (!cand) return;
    const id = 'ag' + crypto.randomBytes(9).toString('base64url');
    await banco.query(`insert into envios_agendados (id, usuario_id, candidato_id, vaga_id, origem, para, assunto, corpo, enviar_em, situacao, gmail_id, enviado_em, atualizado_por, modelo)
      values ($1,$2,$3,$4,$5,$6,$7,$8,now(),'enviado',$9,now(),$2,$10)`,
      [id, req.ctx.real.id, cand.id, cand.dados?.vagaId || null, b.origem === 'rejeicao' ? 'rejeicao' : 'feedback', String(b.para).trim(), String(b.assunto).trim(), String(b.corpo), ok?.id || null, nomeModelo(b.modelo)]);
  }

  return { rodar, registrarEnvio };
}
