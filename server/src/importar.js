// Importa um backup da tela (.json de Configurações › Dados e backup) para o banco.
// Uso: npm run importar -- "caminho/PS Vagas backup 2026-12-02 10h30.json" [--simular]
// Regras: o que já existe no banco não é sobrescrito (vagas, candidatos, indicações e configurações ficam como estão);
// pessoas que já existem recebem os dados do backup, mas mantêm e-mail, perfil e situação do banco.
// Tudo entra com histórico ("importação"). --simular mostra o que faria, sem gravar.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { criarBanco, transacao } from './banco.js';
import { migrar } from './migrar.js';
import { COLECOES, idValido } from './registros.js';

// configDoBackup: as configurações do backup substituem as que já estão no banco (a anterior fica no histórico).
// Útil quando a tela abriu o servidor vazio e gravou as configurações padrão antes da importação.
export async function importarBackup(banco, backup, { simular = false, quem = 'importação', configDoBackup = false } = {}) {
  if (!backup || backup.app !== 'psvagas') throw new Error('o arquivo não é um backup da plataforma');
  const fontes = { vagas: backup.VAGAS, candidatos: backup.CANDS, usuarios: backup.USERS, indicacoes: backup.INDIC };
  const rel = { novos: {}, jaExistiam: {}, atualizados: {}, invalidos: [] };
  await transacao(banco, async c => {
    for (const [colecao, lista] of Object.entries(fontes)) {
      const { tabela, extras } = COLECOES[colecao];
      rel.novos[colecao] = 0; rel.jaExistiam[colecao] = 0; rel.atualizados[colecao] = 0;
      for (const d of lista || []) {
        if (!d || !idValido(String(d.id))) { rel.invalidos.push(`${colecao}: ${JSON.stringify(d?.id)}`); continue; }
        const id = String(d.id), dados = { ...d, id };
        const atual = (await c.query(`select dados, versao from ${tabela} where id = $1`, [id])).rows[0];
        if (atual && colecao !== 'usuarios') { rel.jaExistiam[colecao]++; continue; }
        let final = dados, versao = 1, op = 'criar';
        if (atual) {   // pessoa que já existe: dados do backup, mas e-mail, perfil e situação continuam os do banco
          final = { ...dados, email: atual.dados.email, perfil: atual.dados.perfil, ativo: atual.dados.ativo };
          versao = atual.versao + 1; op = 'alterar';
        }
        const nomes = Object.keys(extras), valores = nomes.map(k => extras[k](final));
        if (!atual) {
          const cols = ['id', 'dados', 'atualizado_por', ...nomes];
          await c.query(`insert into ${tabela} (${cols.join(',')}) values (${cols.map((_, i) => '$' + (i + 1)).join(',')})`, [id, final, quem, ...valores]);
          rel.novos[colecao]++;
        } else {
          await c.query(`update ${tabela} set dados=$2, versao=$3, atualizado_em=now(), atualizado_por=$4 ${nomes.map((k, i) => `, ${k}=$${i + 5}`).join('')} where id=$1`, [id, final, versao, quem, ...valores]);
          rel.atualizados[colecao]++;
        }
        await c.query('insert into historico (colecao, registro_id, operacao, versao, antes, depois, quem) values ($1,$2,$3,$4,$5,$6,$7)',
          [colecao, id, op, versao, atual ? atual.dados : null, final, quem]);
      }
    }
    // Configurações: um bloco por chave do CONFIG da tela; só entra o que o banco ainda não tem
    rel.configNovas = []; rel.configSubstituidas = [];
    for (const [chave, dados] of Object.entries(backup.CONFIG || {})) {
      if (!/^[a-zA-Z0-9_]{1,60}$/.test(chave) || chave === 'prompts') continue;
      const existe = (await c.query('select dados, versao from configuracoes where chave = $1', [chave])).rows[0];
      if (existe && configDoBackup) {
        if (JSON.stringify(existe.dados) === JSON.stringify(dados)) continue;
        const versao = existe.versao + 1;
        await c.query('update configuracoes set dados=$2, versao=$3, atualizado_em=now(), atualizado_por=$4 where chave=$1', [chave, JSON.stringify(dados), versao, quem]);
        await c.query("insert into historico (colecao, registro_id, operacao, versao, antes, depois, quem) values ('configuracoes',$1,'alterar',$2,$3,$4,$5)",
          [chave, versao, JSON.stringify(existe.dados), JSON.stringify(dados), quem]);
        rel.configSubstituidas.push(chave);
        continue;
      }
      if (existe) continue;
      await c.query('insert into configuracoes (chave, dados, atualizado_por) values ($1,$2,$3)', [chave, JSON.stringify(dados), quem]);
      await c.query("insert into historico (colecao, registro_id, operacao, versao, depois, quem) values ('configuracoes',$1,'criar',1,$2,$3)", [chave, JSON.stringify(dados), quem]);
      rel.configNovas.push(chave);
    }
    // Auditoria: só se o banco ainda não tiver nenhuma (para não duplicar numa segunda importação)
    rel.auditoria = 0;
    const temAud = (await c.query('select 1 from auditoria limit 1')).rows[0];
    if (!temAud) for (const a of [...(backup.AUDIT || [])].reverse()) {
      await c.query('insert into auditoria (quem, dados) values ($1,$2)', [a?.quem || quem, a]); rel.auditoria++;
    }
    if (simular) throw Object.assign(new Error('simulação'), { simulacao: true });
  }).catch(e => { if (!e.simulacao) throw e; });
  return rel;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values: a, positionals: p } = parseArgs({ allowPositionals: true, options: { simular: { type: 'boolean', default: false }, 'config-do-backup': { type: 'boolean', default: false } } });
  if (!p[0]) { console.error('Uso: npm run importar -- "arquivo.json" [--simular] [--config-do-backup]'); process.exit(1); }
  const backup = JSON.parse(fs.readFileSync(p[0], 'utf8'));
  const banco = criarBanco(process.env.DATABASE_URL);
  await migrar(banco);
  const r = await importarBackup(banco, backup, { simular: a.simular, configDoBackup: a['config-do-backup'] });
  console.log(a.simular ? 'SIMULAÇÃO (nada foi gravado):' : 'Importado:');
  console.log(JSON.stringify(r, null, 2));
  await banco.end();
}
