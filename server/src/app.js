// Monta o servidor: tela (arquivos estáticos) + login + API. Separado do index.js para os testes usarem sem abrir porta.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import fastifyCookie from '@fastify/cookie';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import { config } from './config.js';
import { versaoTela } from './versao.js';
import { rotasRegistros } from './rotas.js';
import { rotasLogin, contextoDe } from './auth.js';
import { rotasDrive } from './drive.js';
import { rotasInscricaoPublica, rotasInscricaoInterna } from './inscricao.js';
import { criarReceptor } from './inscricao-externa.js';
import { rotasFeedbacks } from './feedbacks.js';
import { rotasGmail } from './gmail.js';
import { rotasAgendados } from './agendados.js';
import { rotasBusca } from './busca.js';
import { rotasIa } from './ia.js';
import { rotasHunting, rotasHuntingAdmin } from './hunting.js';

const PASTA_PUBLICO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'publico');
const METODOS_QUE_GRAVAM = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// Revisão de segurança (v0.48): o registro do servidor guarda o endereço de cada pedido. Na volta do Google
// (conectar Gmail ou Drive) o endereço traz um código de acesso de uso único; ele e outros valores sensíveis
// saem do registro como "***".
const PARAMS_SENSIVEIS = /^(code|state|credential|token|chave|id_token|access_token|refresh_token)$/i;
export function urlSegura(url) {
  const s = String(url || ''), i = s.indexOf('?');
  if (i < 0) return s;
  const q = s.slice(i + 1).split('&').map(p => {
    const j = p.indexOf('='), nome = j < 0 ? p : p.slice(0, j);
    let n = nome; try { n = decodeURIComponent(nome); } catch { /* fica como veio */ }
    return j >= 0 && PARAMS_SENSIVEIS.test(n) ? `${nome}=***` : p;
  });
  return s.slice(0, i + 1) + q.join('&');
}
export const opcoesLog = () => ({
  serializers: {
    req: req => ({ method: req.method, url: urlSegura(req.url), host: req.host, remoteAddress: req.ip, remotePort: req.socket?.remotePort }),
  },
});

export async function montarApp(opcoes = {}) {
  const app = Fastify({ logger: opcoes.logger === true ? opcoesLog() : (opcoes.logger ?? false), bodyLimit: 5 * 1024 * 1024, trustProxy: config.ambiente !== 'local' });
  const banco = opcoes.banco ?? null;
  let agendados = null;
  const receptor = banco ? criarReceptor({ banco, buscar: opcoes.buscarReceptor, log: opcoes.logger ? undefined : { info() {}, warn() {} } }) : null;
  if (receptor) await receptor.iniciar();

  await app.register(fastifyCookie);
  // Cabeçalhos de segurança. A política de conteúdo (CSP) fica desligada enquanto a tela atual usa scripts dentro do HTML.
  // O botão "Fazer login com o Google" abre uma janela do Google que precisa conversar com esta página:
  // por isso "same-origin-allow-popups" (e não "same-origin") e o endereço de origem enviado ao Google.
  await app.register(fastifyHelmet, {
    contentSecurityPolicy: false, crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  });
  await app.register(fastifyRateLimit, { global: false });

  // Proteção contra pedidos forjados por outro site: tudo que grava precisa do cabeçalho X-Kanban,
  // que um site de fora não consegue mandar.
  app.addHook('onRequest', async (req, resp) => {
    // /api/hunting/: só por token (Authorization), sem cookie de login, então não precisa do X-Kanban (ver hunting.js)
    if (req.url.startsWith('/api/') && !req.url.startsWith('/api/hunting/') && METODOS_QUE_GRAVAM.has(req.method) && req.headers['x-kanban'] !== '1')
      return resp.code(403).send({ erro: 'pedido sem o cabeçalho X-Kanban' });
  });

  // Saúde: usado pelo monitoramento e pela publicação automática para saber se a versão nova subiu bem
  app.get('/api/saude', async () => {
    let bancoOk = null;
    if (banco) {
      try { await banco.query('select 1'); bancoOk = true; } catch { bancoOk = false; }
    }
    // inscricao: endereço público da página de inscrição (vazio enquanto a plataforma não tiver endereço na internet)
    return { ok: bancoOk !== false, ambiente: config.ambiente, tela: versaoTela(config.pastaTela), banco: bancoOk, inscricao: config.publicoUrl || null,
      // v0.44: com o receptor conectado, o link de inscrição das vagas é a página pública (GitHub Pages)
      inscricaoModelo: receptor && receptor.situacao.ligado ? `${config.paginaInscricao}/?v={codigo}` : null };
  });

  if (banco) {
    await app.register(async api => { await rotasLogin(api, { banco }); });
    // Página pública de inscrição da vaga: sem login, com limite de envios por endereço
    await app.register(async api => { await rotasInscricaoPublica(api, { banco }); });
    // v0.60: entrada da sessão de hunting (Claude), só por token gerado pela Master
    await app.register(async api => { await rotasHunting(api, { banco }); });
    // Dados: só com login. O contexto (quem é e o que pode) é montado antes de qualquer leitura ou gravação.
    await app.register(async api => {
      api.addHook('onRequest', async req => { req.ctx = await contextoDe(banco, req); });
      await rotasRegistros(api, { banco });
      const gmail = await rotasGmail(api, { banco, buscar: opcoes.buscar, renovar: opcoes.renovarGmail, revogar: opcoes.revogarGmail });
      await rotasDrive(api, { banco, buscar: opcoes.buscar, renovar: opcoes.renovarDrive, revogar: opcoes.revogarDrive, outroRetorno: gmail.retorno });
      await rotasInscricaoInterna(api, { banco });
      await rotasFeedbacks(api, { banco });
      await rotasBusca(api, { banco });   // v0.49: busca rápida da EligIA
      await rotasIa(api, { banco, buscar: opcoes.buscarGemini });
      await rotasHuntingAdmin(api, { banco });   // v0.60: Master gera e troca o token do hunting   // v0.51: Gemini gratuito, só a pergunta (nunca dado de candidato)
      await receptor.rotas(api);
      agendados = await rotasAgendados(api, { banco, gmail, log: app.log });
      gmail.ganchos.depoisDeEnviar = agendados.registrarEnvio;
    });
  }
  // retorno agendado (F2): o index.js chama a cada minuto; os testes chamam direto
  app.decorate('rodarFila', async () => (agendados ? agendados.rodar() : null));
  // inscrições da página pública: o index.js chama a cada 5 minutos; os testes chamam direto
  app.decorate('rodarReceptor', async () => (receptor ? receptor.rodar() : null));

  // Página de entrada (login)
  const paginaEntrar = fs.readFileSync(path.join(PASTA_PUBLICO, 'entrar.html'), 'utf8');
  app.get('/entrar', async (req, resp) => resp.type('text/html; charset=utf-8').send(paginaEntrar));

  // A tela: por enquanto o protótipo atual, servido do jeito que já é usado
  await app.register(fastifyStatic, { root: config.pastaTela, index: ['ps_vagas_prototipo.html'] });

  return app;
}
