// API dos registros. Respostas em JSON. Conflito de versão = 409 com o que está no banco, para a tela avisar sem perder nada.
import { COLECOES, Conflito, idValido, listar, ler, gravar, excluir, lerConfig, gravarConfig, mudancasDesde, historicoDe, registrarAuditoria, listarAuditoria } from './registros.js';

const ehObjeto = v => v && typeof v === 'object' && !Array.isArray(v);
const CHAVE_CONFIG = /^[a-zA-Z0-9_]{1,60}$/;

export async function rotasRegistros(app, { banco, quemE }) {
  // quemE(req) devolve quem está fazendo a alteração; sem login válido, responde 401 antes de chegar aqui
  const quem = req => quemE(req);

  const conflito = (resp, e) => resp.code(409).send({ erro: 'conflito', mensagem: 'Outra pessoa alterou este registro antes. Nada foi sobrescrito.', atual: e.atual });

  app.get('/api/mudancas', async req => {
    const desde = Number(req.query.desde || 0);
    return mudancasDesde(banco, Number.isFinite(desde) && desde >= 0 ? desde : 0);
  });

  app.get('/api/configuracoes', async () => lerConfig(banco));
  app.put('/api/configuracoes/:chave', async (req, resp) => {
    const { chave } = req.params, { dados, versao } = req.body || {};
    if (!CHAVE_CONFIG.test(chave) || dados === undefined || !Number.isInteger(versao)) return resp.code(400).send({ erro: 'pedido inválido' });
    try { return await gravarConfig(banco, chave, dados, versao, quem(req)); }
    catch (e) { if (e instanceof Conflito) return conflito(resp, e); throw e; }
  });

  app.get('/api/auditoria', async () => listarAuditoria(banco));
  app.post('/api/auditoria', async (req, resp) => {
    if (!ehObjeto(req.body)) return resp.code(400).send({ erro: 'pedido inválido' });
    return registrarAuditoria(banco, quem(req), req.body);
  });

  for (const colecao of Object.keys(COLECOES)) {
    app.get(`/api/${colecao}`, async req => listar(banco, colecao, { vagaId: req.query.vagaId }));

    app.get(`/api/${colecao}/:id`, async (req, resp) => {
      const r = idValido(req.params.id) ? await ler(banco, colecao, req.params.id) : null;
      return r ? r : resp.code(404).send({ erro: 'não encontrado' });
    });

    app.get(`/api/${colecao}/:id/historico`, async (req, resp) => {
      if (!idValido(req.params.id)) return resp.code(400).send({ erro: 'id inválido' });
      return historicoDe(banco, colecao, req.params.id);
    });

    // corpo: { dados: {...}, versao: N }  (versao 0 = registro novo)
    app.put(`/api/${colecao}/:id`, async (req, resp) => {
      const { id } = req.params, { dados, versao } = req.body || {};
      if (!idValido(id) || !ehObjeto(dados) || !Number.isInteger(versao) || versao < 0) return resp.code(400).send({ erro: 'pedido inválido' });
      try { return await gravar(banco, colecao, id, dados, versao, quem(req)); }
      catch (e) {
        if (e instanceof Conflito) return conflito(resp, e);
        if (e.code === '23505') return resp.code(409).send({ erro: 'duplicado', mensagem: 'Já existe outro registro com este mesmo dado (ex.: e-mail de usuário).' });
        throw e;
      }
    });

    // ?versao=N : a versão que a tela tinha
    app.delete(`/api/${colecao}/:id`, async (req, resp) => {
      const { id } = req.params, versao = Number(req.query.versao);
      if (!idValido(id) || !Number.isInteger(versao)) return resp.code(400).send({ erro: 'pedido inválido' });
      try { return await excluir(banco, colecao, id, versao, quem(req)); }
      catch (e) { if (e instanceof Conflito) return conflito(resp, e); throw e; }
    });
  }
}
