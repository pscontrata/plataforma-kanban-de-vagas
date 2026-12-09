// Leitura da pasta de prompts (PROMPTS PS) no Google Drive, pelo servidor.
// Quem é Master conecta uma vez ("Conectar Google Drive"): o Google devolve um código de acesso só de leitura,
// guardado cifrado no banco (a chave fica no .env). A partir daí, qualquer pessoa com login lê os prompts pela plataforma,
// sem Apps Script e sem token na tela. O código só abre a pasta de prompts.
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { config } from './config.js';

const ESCOPO_DRIVE = 'https://www.googleapis.com/auth/drive.readonly';
const COOKIE_ESTADO = 'kv_drive_estado';
const NOME = 'googleDrive';
const DOC_GOOGLE = 'application/vnd.google-apps.document';

// ---------- nomes e versões (iguais ao script do Google v0.6) ----------
// "Prompt Mestre de X - PS Contrata (v1.2)" ou "Prompt · X · v1.2"; [OBSOLETO] fica de fora.
export function infoPrompt(titulo) {
  const t = String(titulo || '');
  let m = t.match(/^Prompt Mestre de (.+?) - PS Contrata \(v(\d+)\.(\d+)\)/i);
  if (!m) m = t.match(/^Prompt · (.+?) · v(\d+)\.(\d+)/i);
  if (!m || /OBSOLETO/i.test(t)) return null;
  return { nome: m[1].trim(), n: +m[2] * 1000 + +m[3], versao: `v${m[2]}.${m[3]}` };
}
export const chave = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Versão mais alta de cada prompt, a partir da lista de arquivos da pasta
export function maisRecentes(arquivos) {
  const melhor = new Map();
  for (const f of arquivos) {
    if (f.mimeType !== DOC_GOOGLE) continue;
    const i = infoPrompt(f.name);
    if (!i) continue;
    const k = chave(i.nome);
    if (!melhor.has(k) || i.n > melhor.get(k).n) melhor.set(k, { ...i, id: f.id, titulo: f.name });
  }
  return melhor;
}

// Só a PARTE A do documento (ou o texto todo, se não houver partes)
export function parteA(texto) {
  const tx = String(texto || '').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const ini = tx.search(/PARTE A\s*[—–-]/i), fim = tx.search(/PARTE B\s*[—–-]/i);
  const a = ini >= 0 ? tx.slice(ini, fim > ini ? fim : undefined) : tx;
  return a.replace(/^PARTE A[^\n]*\n/i, '').replace(/_{5,}\s*$/, '').trim();
}

// ---------- código de acesso cifrado ----------
const chaveCifra = () => crypto.createHash('sha256').update('kanban-drive:' + config.googleClientSecret).digest();
export function cifrar(texto) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', chaveCifra(), iv);
  const dados = Buffer.concat([c.update(texto, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), dados].map(b => b.toString('base64url')).join('.');
}
export function decifrar(guardado) {
  const [iv, tag, dados] = String(guardado).split('.').map(s => Buffer.from(s, 'base64url'));
  const d = crypto.createDecipheriv('aes-256-gcm', chaveCifra(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(dados), d.final()]).toString('utf8');
}

const erroDrive = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });
const ehMaster = ctx => ctx.real.perfil === 'Master' && ctx.real.id === ctx.usuario.id;   // "Ver como" não conecta nem desconecta

export const _teste = { cifrar };

export async function rotasDrive(app, { banco, buscar = fetch, renovar = null, revogar = null, outroRetorno = null }) {
  const configurado = () => !!(config.googleClientId && config.googleClientSecret);
  const cliente = req => new OAuth2Client(config.googleClientId, config.googleClientSecret, config.retornoPara(req?.headers?.host));

  async function registro() {
    const r = await banco.query('select dados, segredo from integracoes where nome = $1', [NOME]);
    return r.rows[0] || null;
  }

  async function renovarNoGoogle(refresh) {
    const c = cliente();
    c.setCredentials({ refresh_token: refresh });
    const r = await c.getAccessToken();
    return { token: r.token, vence: c.credentials.expiry_date || Date.now() + 30 * 60_000 };
  }

  // Código de acesso de curta duração, renovado pelo Google a partir do código guardado
  let acesso = { token: null, vence: 0 };
  async function tokenDeAcesso() {
    if (!configurado()) throw erroDrive(503, 'O acesso ao Google Drive ainda não foi configurado no servidor.');
    if (acesso.token && Date.now() < acesso.vence - 60_000) return acesso.token;
    const reg = await registro();
    if (!reg?.segredo) throw erroDrive(409, 'O Google Drive ainda não foi conectado. Peça para a Master conectar em Configurações › IA e prompts.');
    let refresh;
    try { refresh = decifrar(reg.segredo); } catch { throw erroDrive(409, 'A conexão com o Drive precisa ser refeita (Configurações › IA e prompts).'); }
    try {
      acesso = await (renovar || renovarNoGoogle)(refresh);
      return acesso.token;
    } catch (e) {
      if (/invalid_grant/i.test(String(e?.message || e?.response?.data?.error || '')))
        throw erroDrive(409, 'O Google cancelou a conexão com o Drive. Peça para a Master conectar de novo (Configurações › IA e prompts).');
      throw erroDrive(502, 'Não consegui falar com o Google agora. Tente de novo em instantes.');
    }
  }

  async function driveGet(caminho, params, comoTexto = false) {
    const token = await tokenDeAcesso();
    const url = `https://www.googleapis.com/drive/v3/${caminho}?${new URLSearchParams(params)}`;
    // a rede do servidor às vezes falha por um instante (ex.: não acha o endereço do Google): tenta até 3 vezes
    let r;
    for (let tentativa = 1; ; tentativa++) {
      try { r = await buscar(url, { headers: { Authorization: `Bearer ${token}` } }); break; }
      catch {
        if (tentativa >= 3) throw erroDrive(502, 'Não consegui falar com o Google agora (falha de rede no servidor). Tente de novo em instantes.');
        await new Promise(ok => setTimeout(ok, 700 * tentativa));
      }
    }
    if (r.status === 401) acesso = { token: null, vence: 0 };
    if (r.status === 404) throw erroDrive(404, 'Não encontrei a pasta ou o documento no Drive (a conta conectada tem acesso a ela?).');
    if (!r.ok) throw erroDrive(502, `O Drive respondeu com erro (${r.status}).`);
    return comoTexto ? r.text() : r.json();
  }

  // Lista da pasta, guardada por 1 minuto para não repetir a leitura a cada clique
  let cacheLista = { em: 0, mapa: null };
  async function promptsDaPasta() {
    if (cacheLista.mapa && Date.now() - cacheLista.em < 60_000) return cacheLista.mapa;
    const arquivos = [];
    let pageToken;
    do {
      const j = await driveGet('files', {
        q: `'${config.drivePastaPrompts}' in parents and trashed = false`,
        fields: 'nextPageToken, files(id, name, mimeType)', pageSize: '200',
        supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', ...(pageToken ? { pageToken } : {}),
      });
      arquivos.push(...(j.files || []));
      pageToken = j.nextPageToken;
    } while (pageToken);
    cacheLista = { em: Date.now(), mapa: maisRecentes(arquivos) };
    return cacheLista.mapa;
  }

  const responderErro = (resp, e) => {
    if (e.publico) return resp.code(e.statusCode).send({ ok: false, erro: e.message });
    throw e;
  };

  // Situação da conexão (para a tela mostrar o botão certo)
  app.get('/api/google/drive/situacao', async req => {
    const reg = configurado() ? await registro() : null;
    return { configurado: configurado(), conectado: !!reg?.segredo, conta: reg?.dados?.conta || null,
      desde: reg?.dados?.desde || null, por: reg?.dados?.por || null, podeConectar: ehMaster(req.ctx) };
  });

  // Master: abre a tela do Google para autorizar a leitura do Drive
  app.get('/api/google/drive/conectar', async (req, resp) => {
    if (!ehMaster(req.ctx)) return resp.code(403).send({ erro: 'Só a Master conecta o Google Drive.' });
    if (!configurado()) return resp.code(503).send({ erro: 'Falta a chave do Google no servidor.' });
    const estado = crypto.randomBytes(24).toString('base64url');
    resp.setCookie(COOKIE_ESTADO, estado, { path: '/api/google/drive', httpOnly: true, sameSite: 'lax', secure: config.ambiente !== 'local', maxAge: 600 });
    const url = cliente(req).generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: [ESCOPO_DRIVE, 'openid', 'email'],
      state: estado, hd: config.dominioPermitido, login_hint: req.ctx.real.email || undefined });
    return resp.redirect(url);
  });

  // Volta do Google: confere o estado, troca o código e guarda o acesso cifrado
  app.get('/api/google/drive/retorno', async (req, resp) => {
    // o Gmail (gmail.js) usa o mesmo endereço de volta já cadastrado no Google: quem tem o cookie dele vai para lá
    if (outroRetorno && await outroRetorno(req, resp)) return resp;
    const voltar = (ok, motivo) => resp.redirect('/?drive=' + (ok ? 'ok' : 'erro' + (motivo ? '&motivo=' + encodeURIComponent(motivo) : '')));
    const estado = req.cookies?.[COOKIE_ESTADO];
    resp.clearCookie(COOKIE_ESTADO, { path: '/api/google/drive' });
    if (!ehMaster(req.ctx)) return voltar(false, 'Só a Master conecta o Google Drive.');
    if (req.query.error) return voltar(false, 'A autorização foi cancelada no Google.');
    if (!estado || typeof req.query.state !== 'string' || req.query.state.length !== estado.length
      || !crypto.timingSafeEqual(Buffer.from(req.query.state), Buffer.from(estado)))
      return voltar(false, 'O pedido expirou. Clique em Conectar Google Drive de novo.');
    try {
      const c = cliente(req);
      const { tokens } = await c.getToken(String(req.query.code || ''));
      if (!String(tokens.scope || '').includes(ESCOPO_DRIVE)) return voltar(false, 'A permissão de ler o Drive não foi marcada.');
      if (!tokens.refresh_token) return voltar(false, 'O Google não devolveu o acesso permanente. Tente de novo.');
      const ticket = await c.verifyIdToken({ idToken: tokens.id_token, audience: config.googleClientId });
      const conta = String(ticket.getPayload()?.email || '').toLowerCase();
      if (!conta.endsWith('@' + config.dominioPermitido)) return voltar(false, `Use uma conta @${config.dominioPermitido}.`);
      const dados = { conta, desde: new Date().toISOString(), por: req.ctx.real.id };
      await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
        on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
        [NOME, dados, cifrar(tokens.refresh_token), req.ctx.real.id]);
      acesso = { token: null, vence: 0 }; cacheLista = { em: 0, mapa: null };
      return voltar(true);
    } catch (e) {
      req.log?.warn?.({ err: String(e?.message || e) }, 'drive: falha ao conectar');
      return voltar(false, 'O Google recusou a conexão. Tente de novo.');
    }
  });

  // Master: desconecta (avisa o Google e apaga o acesso guardado)
  app.post('/api/google/drive/desconectar', async (req, resp) => {
    if (!ehMaster(req.ctx)) return resp.code(403).send({ erro: 'Só a Master desconecta o Google Drive.' });
    const reg = await registro();
    if (reg?.segredo && configurado()) { try { await (revogar || (r => cliente().revokeToken(r)))(decifrar(reg.segredo)); } catch { /* já estava cancelado */ } }
    await banco.query('delete from integracoes where nome = $1', [NOME]);
    acesso = { token: null, vence: 0 }; cacheLista = { em: 0, mapa: null };
    return { ok: true };
  });

  // Prompts da pasta: nome e versão vigente
  app.get('/api/google/drive/prompts', async (req, resp) => {
    try {
      const mapa = await promptsDaPasta();
      return { ok: true, prompts: [...mapa.values()].map(x => ({ nome: x.nome, versao: x.versao })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) };
    } catch (e) { return responderErro(resp, e); }
  });

  // Texto (PARTE A) da versão vigente de um prompt. ?nome=Kickoff
  app.get('/api/google/drive/prompt', async (req, resp) => {
    const nome = String(req.query.nome || '').slice(0, 200);
    if (!nome.trim()) return resp.code(400).send({ ok: false, erro: 'Falta o nome do prompt.' });
    try {
      const p = (await promptsDaPasta()).get(chave(nome));
      if (!p) return resp.code(404).send({ ok: false, erro: 'prompt não encontrado na pasta' });
      const texto = await driveGet(`files/${encodeURIComponent(p.id)}/export`, { mimeType: 'text/plain' }, true);
      return { ok: true, versao: p.versao, docId: p.id, nome: p.titulo, texto: parteA(texto) };
    } catch (e) { return responderErro(resp, e); }
  });
}
