// Conexão com o PostgreSQL e transações.
import pg from 'pg';

export function criarBanco(url) {
  return new pg.Pool({ connectionString: url, max: 10 });
}

// Roda fn dentro de uma transação: se der erro, nada do que foi feito fica gravado.
export async function transacao(banco, fn) {
  const c = await banco.connect();
  try {
    await c.query('begin');
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}
