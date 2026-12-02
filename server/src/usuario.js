// Cadastra ou atualiza uma pessoa direto no banco. Serve para a primeira Master (antes dela, ninguém entra).
// Uso: npm run usuario -- --email nome@pscontrata.com.br --nome "Nome" --perfil Master [--id gabu]
import { parseArgs } from 'node:util';
import { criarBanco } from './banco.js';
import { migrar } from './migrar.js';
import { gravar, ler } from './registros.js';

const { values: a } = parseArgs({ options: { email: { type: 'string' }, nome: { type: 'string' }, perfil: { type: 'string', default: 'Recrutador' }, id: { type: 'string' } } });
if (!a.email || !a.nome) { console.error('Uso: npm run usuario -- --email nome@pscontrata.com.br --nome "Nome" --perfil Master [--id gabu]'); process.exit(1); }

const banco = criarBanco(process.env.DATABASE_URL);
await migrar(banco);
const email = a.email.trim().toLowerCase();
const existente = (await banco.query('select id from usuarios where lower(email) = $1', [email])).rows[0];
const id = a.id || existente?.id || email.split('@')[0].replace(/[^A-Za-z0-9_-]/g, '');
const atual = await ler(banco, 'usuarios', id);
const dados = { ...(atual?.dados || {}), id, nome: a.nome, email, perfil: a.perfil, ativo: true };
const r = await gravar(banco, 'usuarios', id, dados, atual?.versao ?? 0, 'linha de comando');
console.log(`${atual ? 'Atualizada' : 'Cadastrada'}: ${a.nome} <${email}> · ${a.perfil} · id ${id} · versão ${r.versao}`);
await banco.end();
