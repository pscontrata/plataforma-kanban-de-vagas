// Sessões de login: código aleatório no cookie do navegador, só o hash no banco.
import crypto from 'node:crypto';

export const NOME_COOKIE = 'kv_sessao';
const DIAS = 14;                 // a sessão vale 14 dias sem uso...
const RENOVAR_ANTES = 7;         // ...e é renovada quando faltam menos de 7

const hashDe = codigo => crypto.createHash('sha256').update(codigo).digest('hex');

export async function criarSessao(banco, usuarioId, { ip, navegador } = {}) {
  const codigo = crypto.randomBytes(32).toString('base64url');
  await banco.query(
    `insert into sessoes (hash, usuario_id, expira_em, ip, navegador) values ($1, $2, now() + interval '${DIAS} days', $3, $4)`,
    [hashDe(codigo), usuarioId, ip || null, (navegador || '').slice(0, 300) || null]);
  return { codigo, maxIdade: DIAS * 86400 };
}

// Devolve o usuário da sessão, ou null se não existir, tiver vencido ou a pessoa estiver suspensa
export async function usuarioDaSessao(banco, codigo) {
  if (!codigo || codigo.length > 100) return null;
  const h = hashDe(codigo);
  const r = await banco.query(
    `select s.expira_em, u.id, u.dados from sessoes s join usuarios u on u.id = s.usuario_id
     where s.hash = $1 and s.expira_em > now() and u.excluido_em is null`, [h]);
  const x = r.rows[0];
  if (!x || x.dados.ativo === false) return null;
  const faltaDias = (new Date(x.expira_em) - Date.now()) / 86400000;
  if (faltaDias < RENOVAR_ANTES) await banco.query(`update sessoes set expira_em = now() + interval '${DIAS} days', ultimo_uso = now() where hash = $1`, [h]);
  else await banco.query('update sessoes set ultimo_uso = now() where hash = $1', [h]);
  return { id: x.id, ...x.dados };
}

export async function encerrarSessao(banco, codigo) {
  if (codigo) await banco.query('delete from sessoes where hash = $1', [hashDe(codigo)]);
}
