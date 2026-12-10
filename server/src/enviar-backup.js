// Manda um backup do banco para fora da VPS (v0.46): o arquivo vai ao receptor do Apps Script, que guarda numa
// pasta do Drive da conta da PS que o publicou. Chamado pelo deploy/backup.sh depois do backup diário:
//   docker compose exec -T app node src/enviar-backup.js kanban_2026-12-10.dump < arquivo
// Lê o arquivo pela entrada padrão (o container não enxerga a pasta de backups). Sai com 1 se não deu certo;
// o resultado também aparece em Configurações › Integrações (Master).
import { config } from './config.js';
import { criarBanco } from './banco.js';
import { criarReceptor } from './inscricao-externa.js';

const nome = process.argv[2] || '';
if (!/^kanban_\d{4}-\d{2}-\d{2}\.dump$/.test(nome)) { console.error('uso: node src/enviar-backup.js kanban_AAAA-MM-DD.dump < arquivo'); process.exit(2); }
const partes = [];
for await (const p of process.stdin) partes.push(p);
const buf = Buffer.concat(partes);
if (!buf.length) { console.error('nenhum arquivo recebido na entrada'); process.exit(2); }

const banco = criarBanco(config.bancoUrl);
try {
  const r = await criarReceptor({ banco, log: { info() {}, warn() {} } }).enviarBackup(nome, buf);
  if (r.ok) console.log(`cópia fora da VPS ok: ${nome} (${Math.round(buf.length / 1024)} KB; ${r.guardados ?? '?'} no Drive)`);
  else { console.error('cópia fora da VPS falhou: ' + r.erro); process.exitCode = 1; }
} finally { await banco.end(); }
