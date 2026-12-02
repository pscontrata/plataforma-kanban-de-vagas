// Login: "Entrar com Google" (só @pscontrata e só quem está em Usuários), sessão por cookie, "Ver como" para Master.
import { OAuth2Client } from 'google-auth-library';
import { config } from './config.js';
import { criarSessao, usuarioDaSessao, encerrarSessao, NOME_COOKIE } from './sessoes.js';
import { permissoesDe } from './permissoes.js';

const erro = (status, msg) => Object.assign(new Error(msg), { statusCode: status });

async function perfisGravados(banco) {
  const r = await banco.query("select dados from configuracoes where chave = 'perfis'");
  return r.rows[0]?.dados ?? null;
}

// LOGIN_SOMENTE (lista de e-mails): enquanto o acesso não é liberado para o time, só essas pessoas entram.
// Vazio = todo mundo que está em Usuários e ativo. Não muda nada no cadastro das pessoas.
const liberado = email => !config.loginSomente.length || config.loginSomente.includes(String(email || '').toLowerCase());

async function usuarioPorEmail(banco, email) {
  if (!liberado(email)) return null;
  const r = await banco.query('select id, dados from usuarios where lower(email) = lower($1) and excluido_em is null', [email]);
  const u = r.rows[0];
  return u && u.dados.ativo !== false ? { id: u.id, ...u.dados } : null;
}

const cookieOpcoes = maxAge => ({ path: '/', httpOnly: true, sameSite: 'lax', secure: config.ambiente !== 'local', maxAge });

// Monta o contexto do pedido: quem é, o que pode, e em nome de quem a alteração fica registrada
export async function contextoDe(banco, req) {
  const usuario = await usuarioDaSessao(banco, req.cookies?.[NOME_COOKIE]);
  if (!usuario || !liberado(usuario.email)) throw erro(401, 'login necessário');
  const perfis = await perfisGravados(banco);
  let efetivo = usuario, quem = usuario.id;
  // "Ver como": só Master. Lê e vê com as permissões da outra pessoa; a alteração fica registrada como "gabu (como bela)".
  const alvo = req.headers['x-ver-como'];
  if (alvo && alvo !== usuario.id) {
    if (usuario.perfil !== 'Master') throw erro(403, '"Ver como" é só para Master');
    const r = await banco.query('select id, dados from usuarios where id = $1 and excluido_em is null', [alvo]);
    if (!r.rows[0]) throw erro(404, 'pessoa não encontrada');
    efetivo = { id: r.rows[0].id, ...r.rows[0].dados };
    quem = `${usuario.id} (como ${efetivo.id})`;
  }
  return { usuario: efetivo, real: usuario, perms: permissoesDe(efetivo, perfis), quem };
}

export async function rotasLogin(app, { banco }) {
  const google = config.googleClientId ? new OAuth2Client(config.googleClientId) : null;
  const iniciar = async (req, resp, usuario) => {
    const { codigo, maxIdade } = await criarSessao(banco, usuario.id, { ip: req.ip, navegador: req.headers['user-agent'] });
    resp.setCookie(NOME_COOKIE, codigo, cookieOpcoes(maxIdade));
    return { ok: true, usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil } };
  };

  // O que a tela precisa saber para mostrar o botão certo
  app.get('/api/entrar/opcoes', async () => ({ googleClientId: config.googleClientId || null, loginLocal: config.loginLocal }));

  // Corpo: { credential } (o token que o botão do Google devolve)
  app.post('/api/entrar/google', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, resp) => {
    if (!google) return resp.code(503).send({ erro: 'Login com Google ainda não configurado (falta o ID do cliente).' });
    let dados;
    try {
      const ticket = await google.verifyIdToken({ idToken: String(req.body?.credential || ''), audience: config.googleClientId });
      dados = ticket.getPayload();
    } catch { return resp.code(401).send({ erro: 'Login do Google inválido. Tente de novo.' }); }
    const email = String(dados.email || '').toLowerCase();
    // hd: conta de Google Workspace. A PS é domínio secundário do Workspace da Paola, então o hd pode vir
    // como o domínio da PS ou como o domínio principal da organização (GOOGLE_ORGANIZACAO).
    const hdAceitos = [config.dominioPermitido, ...config.organizacoesGoogle];
    if (!dados.email_verified || !hdAceitos.includes(String(dados.hd || '').toLowerCase()) || !email.endsWith('@' + config.dominioPermitido))
      return resp.code(403).send({ erro: `Use sua conta @${config.dominioPermitido}.` });
    const usuario = await usuarioPorEmail(banco, email);
    if (!usuario) return resp.code(403).send({ erro: 'Seu e-mail ainda não está liberado na plataforma. Fale com a Gabu.' });
    return iniciar(req, resp, usuario);
  });

  // Só neste computador, para testar sem o Google. Corpo: { email }
  app.post('/api/entrar/local', async (req, resp) => {
    if (!config.loginLocal) return resp.code(404).send({ erro: 'não disponível' });
    const usuario = await usuarioPorEmail(banco, String(req.body?.email || ''));
    if (!usuario) return resp.code(403).send({ erro: 'E-mail não está em Usuários (ou está suspenso).' });
    return iniciar(req, resp, usuario);
  });

  app.post('/api/sair', async (req, resp) => {
    await encerrarSessao(banco, req.cookies?.[NOME_COOKIE]);
    resp.clearCookie(NOME_COOKIE, { path: '/' });
    return { ok: true };
  });

  app.get('/api/eu', async req => {
    const ctx = await contextoDe(banco, req);
    const { usuario, real, perms } = ctx;
    return { usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
      verComo: real.id !== usuario.id ? { de: real.id } : null, permissoes: perms };
  });
}
