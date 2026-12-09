// Inicia o servidor. Uso: npm run dev (aqui no computador) ou npm start (na VPS).
import './rede.js';   // antes de tudo: endereços só em IPv4 (ver rede.js)
import { montarApp } from './app.js';
import { config } from './config.js';
import { criarBanco } from './banco.js';
import { migrar } from './migrar.js';

const banco = config.bancoUrl ? criarBanco(config.bancoUrl) : null;
if (banco) await migrar(banco, { avisar: console.log });
else console.warn('Sem DATABASE_URL: servidor sobe sem banco (só a tela).');

const app = await montarApp({ banco, logger: true });
await app.listen({ port: config.porta, host: config.host });

// Retorno agendado ao candidato (F2): confere a fila a cada minuto
const relogio = banco ? setInterval(() => app.rodarFila(), 60_000) : null;

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, async () => { if (relogio) clearInterval(relogio); await app.close(); if (banco) await banco.end(); process.exit(0); });
}
