// API dos registros. Cada pedido já chega com req.ctx = { usuario, perms, quem } (ver auth.js).
// Conflito de versão = 409 com o que está no banco, para a tela avisar sem perder nada.
import { COLECOES, Conflito, idValido, listar, ler, gravar, excluir, lerConfig, gravarConfig, mudancasDesde, historicoDe, cursorAtual, registrarAuditoria, listarAuditoria } from './registros.js';
import { REGRAS, podeVerVaga, ocultar, preservar } from './permissoes.js';
import { CHAVE_FB, feedbacksVisiveis } from './feedbacks.js';

const ehObjeto = v => v && typeof v === 'object' && !Array.isArray(v);
const CHAVE_CONFIG = /^[a-zA-Z0-9_]{1,60}$/;
const CONFIG_RESTRITA = new Set(['integr', 'metas89', 'paraEntrar89']);   // integrações (endereços e chaves), metas e vagas para entrar: só quem acessa Configurações
const proibido = resp => resp.code(403).send({ erro: 'Seu perfil não tem acesso a isto.' });
// configurações como a pessoa pode ver: sem as restritas e só com os próprios feedbacks
function cfgParaPerfil(cfg, ctx) {
  if (!ctx.perms.config) for (const k of CONFIG_RESTRITA) delete cfg[k];
  if (cfg[CHAVE_FB]) cfg[CHAVE_FB] = { ...cfg[CHAVE_FB], dados: feedbacksVisiveis(cfg[CHAVE_FB].dados, ctx) };
  return cfg;
}
const naoEncontrado = resp => resp.code(404).send({ erro: 'não encontrado' });

export async function rotasRegistros(app, { banco }) {
  // vagas que a pessoa pode ver (para filtrar vagas e os candidatos delas)
  async function vagasVisiveis(ctx) {
    const r = await banco.query('select id, dados from vagas');
    return new Set(r.rows.filter(x => podeVerVaga(x.dados, ctx.usuario, ctx.perms)).map(x => x.id));
  }
  async function vagaVisivel(ctx, vagaId) {
    if (!vagaId) return true;   // candidato sem vaga (ex.: banco de talentos)
    const r = await banco.query('select dados from vagas where id = $1', [vagaId]);
    return r.rows[0] ? podeVerVaga(r.rows[0].dados, ctx.usuario, ctx.perms) : true;
  }
  // a pessoa pode ver este registro? (dados = como está no banco)
  async function podeVer(ctx, colecao, dados) {
    if (!REGRAS[colecao].ler(ctx.perms)) return false;
    if (colecao === 'vagas') return podeVerVaga(dados, ctx.usuario, ctx.perms);
    if (colecao === 'candidatos') return vagaVisivel(ctx, dados?.vagaId);
    return true;
  }
  const entregar = (ctx, colecao, reg) => reg && ({ ...reg, dados: ocultar(colecao, reg.dados, ctx.perms) });
  const conflito = (ctx, colecao, resp, e) => resp.code(409).send({
    erro: 'conflito', mensagem: 'Outra pessoa alterou este registro antes. Nada foi sobrescrito.', atual: entregar(ctx, colecao, e.atual) });

  // O que mudou desde o último ponto, já filtrado e sem os campos que a pessoa não pode ver
  app.get('/api/mudancas', async req => {
    const ctx = req.ctx, desde = Number(req.query.desde || 0);
    const r = await mudancasDesde(banco, Number.isFinite(desde) && desde >= 0 ? desde : 0);
    const visiveis = await vagasVisiveis(ctx);
    const ok = m => {
      if (m.colecao === 'configuracoes') return !CONFIG_RESTRITA.has(m.id) || ctx.perms.config;
      if (!REGRAS[m.colecao]?.ler(ctx.perms)) return false;
      if (m.colecao === 'vagas') return visiveis.has(m.id);
      if (m.colecao === 'candidatos') return !m.dados?.vagaId || visiveis.has(m.dados.vagaId) || !m.dados;
      return true;
    };
    return { cursor: r.cursor, mudancas: r.mudancas.filter(ok).map(m => (m.colecao in COLECOES ? { ...m, dados: ocultar(m.colecao, m.dados, ctx.perms) }
      : m.colecao === 'configuracoes' && m.id === CHAVE_FB ? { ...m, dados: feedbacksVisiveis(m.dados, ctx) } : m)) };
  });

  // Tudo o que a tela precisa ao abrir, num pedido só, já filtrado pelo perfil.
  // O cursor é lido antes dos dados: o que mudar enquanto carrega aparece depois em /api/mudancas (no máximo repetido, nunca perdido).
  app.get('/api/carregar', async req => {
    const ctx = req.ctx;
    const cursor = await cursorAtual(banco);
    const visiveis = await vagasVisiveis(ctx);
    const out = { cursor, colecoes: {} };
    for (const colecao of Object.keys(COLECOES)) {
      if (!REGRAS[colecao].ler(ctx.perms)) { out.colecoes[colecao] = []; continue; }
      let lista = await listar(banco, colecao);
      if (colecao === 'vagas') lista = lista.filter(x => visiveis.has(x.id));
      if (colecao === 'candidatos') lista = lista.filter(x => !x.dados.vagaId || visiveis.has(x.dados.vagaId));
      out.colecoes[colecao] = lista.map(x => ({ id: x.id, versao: x.versao, dados: ocultar(colecao, x.dados, ctx.perms) }));
    }
    out.configuracoes = cfgParaPerfil(await lerConfig(banco), ctx);
    out.auditoria = ctx.perms.config ? await listarAuditoria(banco) : [];
    return out;
  });

  app.get('/api/configuracoes', async req => {
    return cfgParaPerfil(await lerConfig(banco), req.ctx);
  });
  app.put('/api/configuracoes/:chave', async (req, resp) => {
    const { chave } = req.params, { dados, versao } = req.body || {};
    if (!CHAVE_CONFIG.test(chave) || dados === undefined || !Number.isInteger(versao)) return resp.code(400).send({ erro: 'pedido inválido' });
    if (!req.ctx.perms.config) return proibido(resp);
    try { return await gravarConfig(banco, chave, dados, versao, req.ctx.quem); }
    catch (e) { if (e instanceof Conflito) return resp.code(409).send({ erro: 'conflito', atual: e.atual }); throw e; }
  });

  app.get('/api/auditoria', async (req, resp) => (req.ctx.perms.config ? listarAuditoria(banco) : proibido(resp)));
  app.post('/api/auditoria', async (req, resp) => {
    if (!ehObjeto(req.body)) return resp.code(400).send({ erro: 'pedido inválido' });
    return registrarAuditoria(banco, req.ctx.quem, req.body);
  });

  for (const colecao of Object.keys(COLECOES)) {
    const regra = REGRAS[colecao];

    app.get(`/api/${colecao}`, async (req, resp) => {
      const ctx = req.ctx;
      if (!regra.ler(ctx.perms)) return proibido(resp);
      let lista = await listar(banco, colecao, { vagaId: req.query.vagaId });
      if (colecao === 'vagas') lista = lista.filter(x => podeVerVaga(x.dados, ctx.usuario, ctx.perms));
      if (colecao === 'candidatos') { const vis = await vagasVisiveis(ctx); lista = lista.filter(x => !x.dados.vagaId || vis.has(x.dados.vagaId)); }
      return lista.map(x => entregar(ctx, colecao, x));
    });

    app.get(`/api/${colecao}/:id`, async (req, resp) => {
      const r = idValido(req.params.id) ? await ler(banco, colecao, req.params.id) : null;
      if (!r || !(await podeVer(req.ctx, colecao, r.dados))) return naoEncontrado(resp);
      return entregar(req.ctx, colecao, r);
    });

    app.get(`/api/${colecao}/:id/historico`, async (req, resp) => {
      if (!idValido(req.params.id)) return resp.code(400).send({ erro: 'id inválido' });
      const r = await ler(banco, colecao, req.params.id);
      if (!r || !(await podeVer(req.ctx, colecao, r.dados))) return naoEncontrado(resp);
      const h = await historicoDe(banco, colecao, req.params.id);
      return h.map(x => ({ ...x, antes: ocultar(colecao, x.antes, req.ctx.perms), depois: ocultar(colecao, x.depois, req.ctx.perms) }));
    });

    // corpo: { dados: {...}, versao: N }  (versao 0 = registro novo)
    app.put(`/api/${colecao}/:id`, async (req, resp) => {
      const ctx = req.ctx, { id } = req.params, { dados, versao } = req.body || {};
      if (!idValido(id) || !ehObjeto(dados) || !Number.isInteger(versao) || versao < 0) return resp.code(400).send({ erro: 'pedido inválido' });
      const atual = await ler(banco, colecao, id);
      const proprioCadastro = colecao === 'usuarios' && atual && id === ctx.usuario.id;   // Meu cadastro: toda pessoa ajusta o seu
      if (!regra.gravar(ctx.perms) && !proprioCadastro) return proibido(resp);
      if (atual && !(await podeVer(ctx, colecao, atual.dados))) return proibido(resp);
      if (colecao === 'candidatos' && !(await vagaVisivel(ctx, dados.vagaId))) return proibido(resp);   // não pode pôr candidato em vaga que não vê
      if (colecao === 'usuarios' && !atual && !ctx.perms.config) return proibido(resp);              // só Configurações cria pessoa
      const final = preservar(colecao, dados, atual?.dados, ctx.perms);
      try { return entregar(ctx, colecao, await gravar(banco, colecao, id, final, versao, ctx.quem)); }
      catch (e) {
        if (e instanceof Conflito) return conflito(ctx, colecao, resp, e);
        if (e.code === '23505') return resp.code(409).send({ erro: 'duplicado', mensagem: 'Já existe outro registro com este mesmo dado (ex.: e-mail de usuário).' });
        throw e;
      }
    });

    // ?versao=N : a versão que a tela tinha
    app.delete(`/api/${colecao}/:id`, async (req, resp) => {
      const ctx = req.ctx, { id } = req.params, versao = Number(req.query.versao);
      if (!idValido(id) || !Number.isInteger(versao)) return resp.code(400).send({ erro: 'pedido inválido' });
      if (!regra.gravar(ctx.perms) || (colecao === 'usuarios' && !ctx.perms.config)) return proibido(resp);
      const atual = await ler(banco, colecao, id);
      if (!atual || !(await podeVer(ctx, colecao, atual.dados))) return naoEncontrado(resp);
      try { return await excluir(banco, colecao, id, versao, ctx.quem); }
      catch (e) { if (e instanceof Conflito) return conflito(ctx, colecao, resp, e); throw e; }
    });
  }
}
