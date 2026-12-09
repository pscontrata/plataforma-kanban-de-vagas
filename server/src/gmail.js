// Envio de e-mail pelo Gmail de cada pessoa (S6).
// Cada pessoa conecta o próprio Gmail uma vez (Minha área). O Google devolve um acesso SÓ DE ENVIO (gmail.send):
// a plataforma não lê nenhum e-mail. O acesso fica cifrado no banco (tabela integracoes, nome "gmail:<id>"),
// com a mesma chave do Drive, e nunca vai para a tela. O e-mail sai da caixa da própria pessoa e fica nos Enviados dela.
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { config } from './config.js';
import { cifrar, decifrar } from './drive.js';

export const ESCOPO_GMAIL = 'https://www.googleapis.com/auth/gmail.send';
const COOKIE = 'kv_gmail_estado';
const nomeDe = id => 'gmail:' + id;
const EMAIL_OK = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const erroGmail = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });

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
  const configurado = () => !!(config.googleClientId && config.googleClientSecret);
  const cliente = () => new OAuth2Client(config.googleClientId, config.googleClientSecret, config.driveRetorno);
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
    try { const novo = await (renovar || renovarNoGoogle)(refresh); acessos.set(id, novo); return novo.token; }
    catch (e) {
      if (/invalid_grant/i.test(String(e?.message || e?.response?.data?.error || '')))
        throw erroGmail(409, 'O Google cancelou a conexão com o seu Gmail. Conecte de novo em Minha área.');
      throw erroGmail(502, 'Não consegui falar com o Google agora. Tente de novo em instantes.');
    }
  }

  app.get('/api/google/gmail/situacao', async req => {
    const reg = configurado() ? await registro(req.ctx.usuario.id) : null;
    return { configurado: configurado(), conectado: !!reg?.segredo, conta: reg?.dados?.conta || null, desde: reg?.dados?.desde || null, podeConectar: dono(req) };
  });

  app.get('/api/google/gmail/conectar', async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para conectar o Gmail de outra pessoa.' });
    if (!configurado()) return resp.code(503).send({ erro: 'Falta a chave do Google no servidor.' });
    const estado = crypto.randomBytes(24).toString('base64url');
    // o cookie vai para o endereço de volta do Drive (o único cadastrado no Google); lá, quem tem este cookie vem para cá
    resp.setCookie(COOKIE, estado, { path: '/api/google/drive', httpOnly: true, sameSite: 'lax', secure: config.ambiente !== 'local', maxAge: 600 });
    const url = cliente().generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: [ESCOPO_GMAIL, 'openid', 'email'],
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
      const c = cliente();
      const { tokens } = await c.getToken(String(req.query.code || ''));
      if (!String(tokens.scope || '').includes(ESCOPO_GMAIL)) return voltar(false, 'A permissão de enviar e-mail não foi marcada.');
      if (!tokens.refresh_token) return voltar(false, 'O Google não devolveu o acesso permanente. Tente de novo.');
      const ticket = await c.verifyIdToken({ idToken: tokens.id_token, audience: config.googleClientId });
      const conta = String(ticket.getPayload()?.email || '').toLowerCase();
      if (conta !== String(req.ctx.real.email || '').toLowerCase()) return voltar(false, 'Use a mesma conta Google com que você entrou na plataforma.');
      await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
        on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
        [nomeDe(req.ctx.real.id), { conta, desde: new Date().toISOString() }, cifrar(tokens.refresh_token), req.ctx.real.id]);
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

  // { para, assunto, corpo } -> sai do Gmail da pessoa
  app.post('/api/email/enviar', { config: { rateLimit: { max: 30, timeWindow: '10 minutes' } } }, async (req, resp) => {
    if (!dono(req)) return resp.code(403).send({ erro: 'Em "Ver como" não dá para enviar e-mail pela outra pessoa.' });
    try {
      const raw = montarMensagem(req.body || {});
      const token = await tokenDe(req.ctx.real.id);
      const r = await buscar('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw }) });
      if (r.ok) { const d = await r.json().catch(() => ({})); return { ok: true, id: d.id || null }; }
      const txt = await r.text().catch(() => '');
      req.log?.warn?.({ status: r.status, err: txt.slice(0, 300) }, 'gmail: envio recusado');
      if (r.status === 401) { acessos.delete(req.ctx.real.id); throw erroGmail(409, 'Conecte o seu Gmail de novo em Minha área.'); }
      if (r.status === 403 && /has not been used|is disabled|accessNotConfigured/i.test(txt))
        throw erroGmail(503, 'O envio pelo Gmail ainda não foi ligado no Google da PS. Avise a Master.');
      if (r.status === 403) throw erroGmail(409, 'O Gmail não deu permissão de envio. Conecte de novo em Minha área.');
      if (r.status === 400) throw erroGmail(400, 'O Gmail recusou a mensagem. Confira o e-mail do destinatário.');
      throw erroGmail(502, 'O Gmail não respondeu agora. Nada foi enviado; tente de novo em instantes.');
    } catch (e) {
      if (e.publico) return resp.code(e.statusCode).send({ erro: e.message });
      throw e;
    }
  });

  return { retorno };
}
