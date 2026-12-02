// Monta o servidor: tela (arquivos estáticos) + API. Separado do index.js para os testes usarem sem abrir porta.
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { config } from './config.js';
import { versaoTela } from './versao.js';

export async function montarApp(opcoes = {}) {
  const app = Fastify({ logger: opcoes.logger ?? false });
  const banco = opcoes.banco ?? null;

  // Saúde: usado pelo monitoramento e pela publicação automática para saber se a versão nova subiu bem
  app.get('/api/saude', async () => {
    let bancoOk = null;
    if (banco) {
      try { await banco.query('select 1'); bancoOk = true; } catch { bancoOk = false; }
    }
    return { ok: bancoOk !== false, ambiente: config.ambiente, tela: versaoTela(config.pastaTela), banco: bancoOk };
  });

  // A tela: por enquanto o protótipo atual, servido do jeito que já é usado
  await app.register(fastifyStatic, { root: config.pastaTela, index: ['ps_vagas_prototipo.html'] });

  return app;
}
