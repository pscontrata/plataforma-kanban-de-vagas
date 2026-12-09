// Conta Google de cada pessoa (S6): envio de e-mail pelo Gmail e leitura da própria agenda.
// Cada pessoa conecta o próprio Gmail uma vez (Minha área). O Google devolve um acesso SÓ DE ENVIO (gmail.send):
// a plataforma não lê nenhum e-mail. O acesso fica cifrado no banco (tabela integracoes, nome "gmail:<id>"),
// com a mesma chave do Drive, e nunca vai para a tela. O e-mail sai da caixa da própria pessoa e fica nos Enviados dela.
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { config } from './config.js';
import { cifrar, decifrar } from './drive.js';

export const ESCOPO_GMAIL = 'https://www.googleapis.com/auth/gmail.send';
export const ESCOPO_AGENDA = 'https://www.googleapis.com/auth/calendar.events.readonly';   // só ler os compromissos
// registros antigos (v0.35) não guardavam a lista: eram só Gmail
const escoposDe = reg => (Array.isArray(reg?.dados?.escopos) ? reg.dados.escopos : reg?.segredo ? [ESCOPO_GMAIL] : []);
const COOKIE = 'kv_gmail_estado';
const nomeDe = id => 'gmail:' + id;
const EMAIL_OK = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
export const erroGmail = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });

// A rede da VPS às vezes falha por um instante ao achar o endereço do Google (EAI_AGAIN). Tenta até 3 vezes.
// soDns: só repete quando o pedido nem saiu (endereço não encontrado), para nunca mandar o mesmo e-mail duas vezes.
const codigoRede = e => e?.cause?.code || e?.code || '';
export async function comRede(fn, { soDns = false, espera = 700 } = {}) {
  for (let tentativa = 1; ; tentativa++) {
    try { return await fn(); }
    catch (e) {
      const dns = /EAI_AGAIN|ENOTFOUND|ECONNREFUSED/.test(codigoRede(e)) || /EAI_AGAIN|getaddrinfo/.test(String(e?.message || ''));
      const rede = dns || e instanceof TypeError || /ECONNRESET|ETIMEDOUT|socket hang up/.test(codigoRede(e) + String(e?.message || ''));
      if (e?.publico || tentativa >= 3 || !(soDns ? dns : rede)) throw e;
      await new Promise(ok => setTimeout(ok, espera * tentativa));
    }
  }
}

// Mensagem no formato que o Gmail recebe (texto simples, UTF-8). Sem quebra de linha nos cabeçalhos: ninguém injeta "Cc:".
export function montarMensagem({ para, assunto, corpo }) {
  const p = String(para || '').trim(), a = String(assunto || '').trim(), c = String(corpo || '');
  if (!EMAIL_OK.test(p)) throw erroGmail(400, 'E-mail do destinatário inválido.');
  if (/[\r\n]/.test(p + a)) throw erroGmail(400, 'Assunto ou destinatário com quebra de linha.');
  if (!a) throw erroGmail(400, 'Escreva o assunto.');
  if (a.length > 300) throw erroGmail(400, 'Assunto muito longo.');
  if (!c.trim()) throw erroGmail(400, 'Escreva a mensagem.');
  if (c.length > 20000) throw erroGmail(400, 'Mensagem muito longa.');
  const b64 = s => Buffer.from(s, 'utf8').toString('base64');
  const corpoB64 = b64(c.replace(/\r?\n/g, '\r\n')).replace(/.{76}/g, '$&\r\n');
  const texto = [`To: ${p}`, `Subject: =?UTF-8?B?${b64(a)}?=`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64', '', corpoB64].join('\r\n');
  return Buffer.from(texto, 'utf8').toString('base64url');
}

export async function rotasGmail(app, { banco, buscar = fetch, renovar = null, revogar = null }) {
  const ganchos = { depoisDeEnviar: null };   // v0.41: agendados.js guarda o envio feito na hora na lista do candidato
  const configurado = () => !!(config.googleClientId && config.googleClientSecret);
  const cliente = req => new OAuth2Client(config.googleClientId, config.googleClientSecret, config.retornoPara(req?.headers?.host));
  const dono = req => req.ctx.real.id === req.ctx.usuario.id;   // em "Ver como", ninguém conecta nem envia pela outra pessoa
  const registro = async id => (await banco.query('select dados, segredo from integracoes where nome = $1', [nomeDe(id)])).rows[0] || null;

  async function renovarNoGoogle(refresh) {
    const c = cliente(); c.setCredentials({ refresh_token: refresh });
    const r = await c.getAccessToken();
    return { token: r.token, vence: c.credentials.expiry_date || Date.now() + 30 * 60_000 };
  }
  const acessos = new Map();   // id -> { token, vence }
  async function tokenDe(id) {
    if (!configurado()) throw erroGmail(503, 'O acesso ao Google ainda não foi configurado no servidor.');
    const a = acessos.get(id);
    if (a?.token && Date.now() < a.vence - 60_000) return a.token;
    const reg = await registro(id);
    if (!reg?.segredo) throw erroGmail(409, 'Conecte o seu Gmail em Minha área para enviar e-mails pela plataforma.');
    let refresh;
    try { refresh = decifrar(reg.segredo); } catch { throw erroGmail(409, 'Conecte o seu Gmail de novo em Minha área.'); }
    try { const novo = await comRede(() => (renovar || renovarNoGoogle)(refresh)); acessos.set(id, novo); return novo.token; }
    catch (e) {
      if (/invalid_grant/i.test(String(e?.message || e?.response?.data?.error || '')))
        throw erroGmail(409, 'O Google cancelou a conexão com o seu Gmail. Conecte de novo em Minha área.');
      throw erroGmail(502, 'Não consegui falar com o Google agora. Tente de novo em instantes.');
    }
  }

  app.get('/api/google/gmail/situacao', async req => {
    const reg = configurado() ? await registro(req.ctx.usuario.id) : null;
    const esc = escoposDe(reg);
    return { configurado: configurado(), conectado: !!reg?.segredo && esc.includes(ESCOPO_GMAIL), agenda: !!reg?.segredo && esc.includes(ESCOPO_AGENDA),
      conta: reg?.dados?.conta || null, desde: reg?.dados?.desde || null, podeConectar: dono(req) };
  });

  app.get('/api/google/gmail/conectar', async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para conectar o Gmail de outra pessoa.' });
    if (!configurado()) return resp.code(503).send({ erro: 'Falta a chave do Google no servidor.' });
    const estado = crypto.randomBytes(24).toString('base64url');
    // o cookie vai para o endereço de volta do Drive (o único cadastrado no Google); lá, quem tem este cookie vem para cá
    resp.setCookie(COOKIE, estado, { path: '/api/google/drive', httpOnly: true, sameSite: 'lax', secure: config.ambiente !== 'local', maxAge: 600 });
    const url = cliente(req).generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: [ESCOPO_GMAIL, ESCOPO_AGENDA, 'openid', 'email'], include_granted_scopes: true,
      state: estado, hd: config.dominioPermitido, login_hint: req.ctx.real.email || undefined });
    return resp.redirect(url);
  });

  // chamado pelo retorno do Drive; devolve true se o pedido era do Gmail (e já respondeu)
  async function retorno(req, resp) {
    const estado = req.cookies?.[COOKIE];
    if (!estado) return false;
    resp.clearCookie(COOKIE, { path: '/api/google/drive' });
    const voltar = (ok, motivo) => { resp.redirect('/?gmail=' + (ok ? 'ok' : 'erro' + (motivo ? '&motivo=' + encodeURIComponent(motivo) : ''))); return true; };
    if (!dono(req)) return voltar(false, 'Em "Ver como" não dá para conectar o Gmail de outra pessoa.');
    if (req.query.error) return voltar(false, 'A autorização foi cancelada no Google.');
    if (typeof req.query.state !== 'string' || req.query.state.length !== estado.length
      || !crypto.timingSafeEqual(Buffer.from(req.query.state), Buffer.from(estado)))
      return voltar(false, 'O pedido expirou. Clique em Conectar meu Gmail de novo.');
    try {
      const c = cliente(req);
      const { tokens } = await c.getToken(String(req.query.code || ''));
      const escopos = [ESCOPO_GMAIL, ESCOPO_AGENDA].filter(e => String(tokens.scope || '').split(' ').includes(e));
      if (!escopos.length) return voltar(false, 'Nenhuma permissão foi marcada na tela do Google.');
      if (!tokens.refresh_token) return voltar(false, 'O Google não devolveu o acesso permanente. Tente de novo.');
      const ticket = await c.verifyIdToken({ idToken: tokens.id_token, audience: config.googleClientId });
      const conta = String(ticket.getPayload()?.email || '').toLowerCase();
      if (conta !== String(req.ctx.real.email || '').toLowerCase()) return voltar(false, 'Use a mesma conta Google com que você entrou na plataforma.');
      await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
        on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
        [nomeDe(req.ctx.real.id), { conta, desde: new Date().toISOString(), escopos }, cifrar(tokens.refresh_token), req.ctx.real.id]);
      acessos.delete(req.ctx.real.id);
      return voltar(true);
    } catch (e) {
      req.log?.warn?.({ err: String(e?.message || e) }, 'gmail: falha ao conectar');
      return voltar(false, 'O Google recusou a conexão. Tente de novo.');
    }
  }

  app.post('/api/google/gmail/desconectar', async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para desconectar o Gmail de outra pessoa.' });
    const id = req.ctx.real.id, reg = await registro(id);
    if (reg?.segredo && configurado()) { try { await (revogar || (r => cliente().revokeToken(r)))(decifrar(reg.segredo)); } catch { /* já estava cancelado */ } }
    await banco.query('delete from integracoes where nome = $1', [nomeDe(id)]);
    acessos.delete(id);
    return { ok: true };
  });

  // Envia pelo Gmail da pessoa (id). Usado pelo botão de enviar e pelos retornos agendados.
  // Erros com publico=true têm mensagem para a tela; statusCode 409 = conexão a refazer; 5xx do Google = nada saiu.
  async function enviarComo(id, mensagem, log) {
    const raw = montarMensagem(mensagem || {});
    const reg = await registro(id);
    if (reg?.segredo && !escoposDe(reg).includes(ESCOPO_GMAIL))
      throw erroGmail(409, 'Conecte o seu Gmail de novo em Minha área e marque a permissão de enviar e-mail.');
    const token = await tokenDe(id);
    let r;
    try {
      r = await comRede(() => buscar('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw }) }), { soDns: true });
    } catch (e) {
      if (e?.publico) throw e;
      log?.warn?.({ err: String(e?.cause?.code || e?.message || e) }, 'gmail: falha de rede');
      throw Object.assign(erroGmail(502, 'Não consegui falar com o Gmail agora (falha de rede no servidor). Confira nos seus Enviados antes de tentar de novo.'), { incerto: true });
    }
    if (r.ok) { const d = await r.json().catch(() => ({})); return { ok: true, id: d.id || null }; }
    const txt = await r.text().catch(() => '');
    log?.warn?.({ status: r.status, err: txt.slice(0, 300) }, 'gmail: envio recusado');
    if (r.status === 401) { acessos.delete(id); throw erroGmail(409, 'Conecte o seu Gmail de novo em Minha área.'); }
    if (r.status === 403 && /has not been used|is disabled|accessNotConfigured/i.test(txt))
      throw erroGmail(503, 'O envio pelo Gmail ainda não foi ligado no Google da PS. Avise a Master.');
    if (r.status === 403) throw erroGmail(409, 'O Gmail não deu permissão de envio. Conecte de novo em Minha área.');
    if (r.status === 400) throw erroGmail(400, 'O Gmail recusou a mensagem. Confira o e-mail do destinatário.');
    throw erroGmail(502, 'O Gmail não respondeu agora. Nada foi enviado; tente de novo em instantes.');
  }

  // { para, assunto, corpo } -> sai do Gmail da pessoa
  app.post('/api/email/enviar', { config: { rateLimit: { max: 30, timeWindow: '10 minutes' } } }, async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para enviar e-mail pela outra pessoa.' });
    try {
      const ok = await enviarComo(req.ctx.real.id, req.body, req.log);
      if (ganchos.depoisDeEnviar) await ganchos.depoisDeEnviar(req, req.body, ok).catch(e => req.log?.warn?.({ err: String(e?.message || e) }, 'gmail: envio saiu, mas não foi guardado na lista do candidato'));
      return ok;
    } catch (e) {
      if (e.publico) return resp.code(e.statusCode).send({ erro: e.message });
      throw e;
    }
  });

  // Agenda das responsáveis (planejamento da vaga): mesmo formato que o Apps Script devolvia.
  // Lê a agenda principal de cada pessoa que conectou a Agenda; quem não conectou volta em semAcesso.
  // Compromisso particular aparece só como "Ocupado".
  app.get('/api/google/agenda', async (req, resp) => {
    if (!req.ctx.perms.pipeline) return resp.code(403).send({ ok: false, erro: 'Seu perfil não tem acesso a isto.' });
    const dominio = '@' + config.dominioPermitido;
    const emails = [...new Set(String(req.query.emails || '').split(',').map(e => e.trim().toLowerCase()).filter(e => e.endsWith(dominio)))].slice(0, 8);
    const de = new Date(String(req.query.de || '')), ate = new Date(String(req.query.ate || ''));
    if (isNaN(de) || isNaN(ate) || ate <= de || ate - de > 62 * 864e5) return resp.code(400).send({ ok: false, erro: 'período inválido' });
    const eventos = [], semAcesso = [];
    for (const email of emails) {
      try {
        const u = (await banco.query('select id from usuarios where lower(email) = $1 and excluido_em is null', [email])).rows[0];
        const reg = u && await registro(u.id);
        if (!reg?.segredo || !escoposDe(reg).includes(ESCOPO_AGENDA)) { semAcesso.push(email); continue; }
        const token = await tokenDe(u.id);
        let pagina = '', voltas = 0;
        do {
          const q = new URLSearchParams({ timeMin: de.toISOString(), timeMax: ate.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250', timeZone: 'America/Sao_Paulo' });
          if (pagina) q.set('pageToken', pagina);
          const r = await comRede(() => buscar('https://www.googleapis.com/calendar/v3/calendars/primary/events?' + q, { headers: { Authorization: 'Bearer ' + token } }));
          if (!r.ok) throw new Error('agenda ' + r.status);
          const d = await r.json();
          for (const ev of d.items || []) {
            if (ev.status === 'cancelled' || !ev.start) continue;
            const diaTodo = !!ev.start.date;
            eventos.push({ email, titulo: ev.visibility === 'private' || ev.visibility === 'confidential' ? 'Ocupado' : (ev.summary || 'Ocupado'),
              inicio: diaTodo ? ev.start.date : horaSP(ev.start.dateTime), fim: diaTodo ? ev.end?.date : horaSP(ev.end?.dateTime), diaTodo });
          }
          pagina = d.nextPageToken || '';
        } while (pagina && ++voltas < 4);
      } catch (e) {
        req.log?.warn?.({ err: String(e?.cause?.code || e?.message || e) }, 'agenda: falha ao ler');
        semAcesso.push(email);
      }
    }
    return { ok: true, eventos, semAcesso };
  });

  // a pessoa tem o Gmail conectado com permissão de envio?
  const conectado = async id => { const reg = configurado() ? await registro(id) : null; return !!reg?.segredo && escoposDe(reg).includes(ESCOPO_GMAIL); };

  return { retorno, enviarComo, conectado, ganchos };
}

// "2026-12-10T09:00:00-03:00" -> "2026-12-10T09:00:00" no horário de São Paulo (o formato que a tela usa)
export function horaSP(texto) {
  if (!texto) return '';
  const d = new Date(texto);
  if (isNaN(d)) return '';
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .format(d).replace(' ', 'T');
}
