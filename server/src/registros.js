// Leitura e gravação dos registros (vagas, candidatos, indicações, usuários), sempre com versão e histórico.
import { transacao } from './banco.js';

// coleção da API → tabela e colunas copiadas dos dados (para busca e login)
export const COLECOES = {
  vagas: { tabela: 'vagas', extras: {} },
  candidatos: { tabela: 'candidatos', extras: { vaga_id: d => d.vagaId ?? null } },
  indicacoes: { tabela: 'indicacoes', extras: {} },
  monitoramentos: { tabela: 'monitoramentos', extras: {} },
  // só e-mail de verdade vai para a coluna de login ("(a confirmar)" ou vazio ficam de fora)
  usuarios: { tabela: 'usuarios', extras: { email: d => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || '').trim()) ? String(d.email).trim() : null) } },
};

export class Conflito extends Error {
  constructor(atual) { super('conflito de versão'); this.atual = atual; }
}

const ID_VALIDO = /^[A-Za-z0-9_.:-]{1,100}$/;
export const idValido = id => typeof id === 'string' && ID_VALIDO.test(id);

function linha(r) {
  return r ? { id: r.id, versao: r.versao, dados: r.dados, atualizadoEm: r.atualizado_em, atualizadoPor: r.atualizado_por, excluido: !!r.excluido_em } : null;
}

export async function listar(banco, colecao, { vagaId } = {}) {
  const { tabela } = COLECOES[colecao];
  const filtro = vagaId && colecao === 'candidatos' ? 'and vaga_id = $1' : '';
  const r = await banco.query(`select * from ${tabela} where excluido_em is null ${filtro} order by id`, vagaId && filtro ? [vagaId] : []);
  return r.rows.map(linha);
}

export async function ler(banco, colecao, id) {
  const { tabela } = COLECOES[colecao];
  const r = await banco.query(`select * from ${tabela} where id = $1`, [id]);
  return linha(r.rows[0]);
}

// Grava um registro. versaoEsperada: a versão que a tela tinha quando a pessoa começou a mexer
// (0 para registro novo). Se alguém gravou antes, lança Conflito com o que está no banco: nada é sobrescrito.
export async function gravar(banco, colecao, id, dados, versaoEsperada, quem) {
  return transacao(banco, c => gravarEm(c, colecao, id, dados, versaoEsperada, quem));
}
// O mesmo, dentro de uma transação já aberta (c): usado para gravar vários registros juntos, tudo ou nada.
export async function gravarEm(c, colecao, id, dados, versaoEsperada, quem) {
  const { tabela, extras } = COLECOES[colecao];
  const novo = { ...dados, id };
  const nomesExtras = Object.keys(extras), valoresExtras = nomesExtras.map(k => extras[k](novo));
  {
    const atual = (await c.query(`select * from ${tabela} where id = $1 for update`, [id])).rows[0];
    const versaoAtual = atual ? atual.versao : 0;
    if (versaoEsperada !== versaoAtual || (atual && atual.excluido_em)) throw new Conflito(linha(atual));
    let versao;
    if (!atual) {
      versao = 1;
      const cols = ['id', 'dados', 'atualizado_por', ...nomesExtras];
      const vals = [id, novo, quem, ...valoresExtras];
      await c.query(`insert into ${tabela} (${cols.join(',')}) values (${cols.map((_, i) => '$' + (i + 1)).join(',')})`, vals);
    } else {
      versao = atual.versao + 1;
      const sets = ['dados = $2', 'versao = $3', 'atualizado_em = now()', 'atualizado_por = $4', ...nomesExtras.map((k, i) => `${k} = $${i + 5}`)];
      await c.query(`update ${tabela} set ${sets.join(', ')} where id = $1`, [id, novo, versao, quem, ...valoresExtras]);
    }
    await c.query(`insert into historico (colecao, registro_id, operacao, versao, antes, depois, quem) values ($1,$2,$3,$4,$5,$6,$7)`,
      [colecao, id, atual ? 'alterar' : 'criar', versao, atual ? atual.dados : null, novo, quem]);
    return { id, versao, dados: novo };
  }
}

// "Excluir" só marca: o registro e todo o histórico continuam no banco.
export async function excluir(banco, colecao, id, versaoEsperada, quem) {
  return transacao(banco, c => excluirEm(c, colecao, id, versaoEsperada, quem));
}
export async function excluirEm(c, colecao, id, versaoEsperada, quem) {
  const { tabela } = COLECOES[colecao];
  {
    const atual = (await c.query(`select * from ${tabela} where id = $1 for update`, [id])).rows[0];
    if (!atual || atual.excluido_em || atual.versao !== versaoEsperada) throw new Conflito(linha(atual));
    const versao = atual.versao + 1;
    await c.query(`update ${tabela} set excluido_em = now(), versao = $2, atualizado_em = now(), atualizado_por = $3 where id = $1`, [id, versao, quem]);
    await c.query(`insert into historico (colecao, registro_id, operacao, versao, antes, depois, quem) values ($1,$2,'excluir',$3,$4,null,$5)`,
      [colecao, id, versao, atual.dados, quem]);
    return { id, versao };
  }
}

// Configurações: um bloco por chave, com a mesma regra de versão.
export async function lerConfig(banco) {
  const r = await banco.query('select chave, dados, versao from configuracoes order by chave');
  return Object.fromEntries(r.rows.map(x => [x.chave, { dados: x.dados, versao: x.versao }]));
}
export async function gravarConfig(banco, chave, dados, versaoEsperada, quem) {
  return transacao(banco, async c => {
    const atual = (await c.query('select * from configuracoes where chave = $1 for update', [chave])).rows[0];
    if ((atual ? atual.versao : 0) !== versaoEsperada) throw new Conflito(atual ? { id: chave, versao: atual.versao, dados: atual.dados } : null);
    const versao = atual ? atual.versao + 1 : 1;
    // JSON.stringify: listas (ex.: etapas) precisam ir como JSON, não como lista do PostgreSQL
    const json = JSON.stringify(dados), antes = atual ? JSON.stringify(atual.dados) : null;
    if (atual) await c.query('update configuracoes set dados=$2, versao=$3, atualizado_em=now(), atualizado_por=$4 where chave=$1', [chave, json, versao, quem]);
    else await c.query('insert into configuracoes (chave, dados, atualizado_por) values ($1,$2,$3)', [chave, json, quem]);
    await c.query(`insert into historico (colecao, registro_id, operacao, versao, antes, depois, quem) values ('configuracoes',$1,$2,$3,$4,$5,$6)`,
      [chave, atual ? 'alterar' : 'criar', versao, antes, json, quem]);
    return { chave, versao };
  });
}

// O que mudou depois de um ponto (cursor = id do histórico). A tela usa para ver o que as colegas alteraram.
export async function mudancasDesde(banco, cursor, limite = 500) {
  const r = await banco.query(
    'select id, colecao, registro_id, operacao, versao, depois, quem, quando from historico where id > $1 order by id limit $2',
    [cursor, limite]);
  return {
    cursor: r.rows.length ? Number(r.rows.at(-1).id) : cursor,
    mudancas: r.rows.map(x => ({ colecao: x.colecao, id: x.registro_id, operacao: x.operacao, versao: x.versao, dados: x.depois, quem: x.quem, quando: x.quando })),
  };
}

export async function cursorAtual(banco) {
  const r = await banco.query('select coalesce(max(id), 0) as id from historico');
  return Number(r.rows[0].id);
}

export async function historicoDe(banco, colecao, id) {
  const r = await banco.query('select operacao, versao, antes, depois, quem, quando from historico where colecao=$1 and registro_id=$2 order by id', [colecao, id]);
  return r.rows;
}

export async function registrarAuditoria(banco, quem, dados) {
  const r = await banco.query('insert into auditoria (quem, dados) values ($1,$2) returning id, quando', [quem, dados]);
  return { id: Number(r.rows[0].id), quando: r.rows[0].quando };
}
export async function listarAuditoria(banco, limite = 500) {
  const r = await banco.query('select id, quando, quem, dados from auditoria order by id desc limit $1', [limite]);
  return r.rows.map(x => ({ id: Number(x.id), quando: x.quando, quem: x.quem, dados: x.dados }));
}
