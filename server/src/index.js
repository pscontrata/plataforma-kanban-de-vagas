// Inicia o servidor. Uso: npm run dev (aqui no computador) ou npm start (na VPS).
import pg from 'pg';
import { montarApp } from './app.js';
import { config } from './config.js';

const banco = config.bancoUrl ? new pg.Pool({ connectionString: config.bancoUrl }) : null;
if (!banco) console.warn('Sem DATABASE_URL: servidor sobe sem banco (só a tela).');

const app = await montarApp({ banco, logger: true });
await app.listen({ port: config.porta, host: config.host });

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, async () => { await app.close(); if (banco) await banco.end(); process.exit(0); });
}
