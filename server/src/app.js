// Monta o servidor: tela (arquivos estáticos) + API. Separado do index.js para os testes usarem sem abrir porta.
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { config } from './config.js';
import { versaoTela } from './versao.js';
import { rotasRegistros } from './rotas.js';

// Até o login (fase S2), a API de dados só funciona aqui no computador, sem acesso de fora.
// Em qualquer outro ambiente ela fica fechada: não existe servidor publicado sem login.
function quemSemLogin(req) {
  if (config.ambiente !== 'local') { const e = new Error('login necessário'); e.statusCode = 401; throw e; }
  return 'local';
}

export async function montarApp(opcoes = {}) {
  const app = Fastify({ logger: opcoes.logger ?? false, bodyLimit: 5 * 1024 * 1024 });
  const banco = opcoes.banco ?? null;
  const quemE = opcoes.quemE ?? quemSemLogin;

  // Saúde: usado pelo monitoramento e pela publicação automática para saber se a versão nova subiu bem
  app.get('/api/saude', async () => {
    let bancoOk = null;
    if (banco) {
      try { await banco.query('select 1'); bancoOk = true; } catch { bancoOk = false; }
    }
    return { ok: bancoOk !== false, ambiente: config.ambiente, tela: versaoTela(config.pastaTela), banco: bancoOk };
  });

  if (banco) {
    await app.register(async api => {
      api.addHook('onRequest', async req => { quemE(req); });   // bloqueia antes de ler ou gravar qualquer dado
      await rotasRegistros(api, { banco, quemE });
    });
  }

  // A tela: por enquanto o protótipo atual, servido do jeito que já é usado
  await app.register(fastifyStatic, { root: config.pastaTela, index: ['ps_vagas_prototipo.html'] });

  return app;
}
