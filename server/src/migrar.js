// Aplica as mudanças de estrutura do banco (server/migracoes/NNN_*.sql), cada uma uma vez só e em ordem.
// Uso direto: npm run migrar. O servidor também chama ao iniciar.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarBanco, transacao } from './banco.js';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'migracoes');

export async function migrar(banco, { avisar = () => {} } = {}) {
  await banco.query(`create table if not exists migracoes (
    nome text primary key, aplicada_em timestamptz not null default now())`);
  const feitas = new Set((await banco.query('select nome from migracoes')).rows.map(r => r.nome));
  const arquivos = fs.readdirSync(pasta).filter(f => /^\d{3}_.+\.sql$/.test(f)).sort();
  const aplicadas = [];
  for (const arq of arquivos) {
    if (feitas.has(arq)) continue;
    const sql = fs.readFileSync(path.join(pasta, arq), 'utf8');
    await transacao(banco, async c => {
      await c.query(sql);
      await c.query('insert into migracoes (nome) values ($1)', [arq]);
    });
    aplicadas.push(arq);
    avisar(`migração aplicada: ${arq}`);
  }
  return aplicadas;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const banco = criarBanco(process.env.DATABASE_URL);
  const r = await migrar(banco, { avisar: console.log });
  if (!r.length) console.log('banco já está atualizado');
  await banco.end();
}
