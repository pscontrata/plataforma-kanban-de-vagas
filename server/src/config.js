// Configuração lida do ambiente (.env no computador ou na VPS). Nenhum valor secreto fica no código.
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const config = {
  porta: Number(process.env.PORTA || 3000),
  host: process.env.HOST || '127.0.0.1',
  // endereço do banco: postgres://usuario:senha@servidor:5432/banco (vem do .env)
  bancoUrl: process.env.DATABASE_URL || '',
  // pasta da tela (o protótipo montado pelo app/build.py)
  pastaTela: process.env.PASTA_TELA || path.join(raiz, 'app', 'dist'),
  ambiente: process.env.AMBIENTE || 'local',
  // Login com Google: ID do cliente OAuth (não é segredo) e o domínio aceito
  get googleClientId() { return process.env.GOOGLE_CLIENT_ID || ''; },
  dominioPermitido: (process.env.DOMINIO_PERMITIDO || 'pscontrata.com.br').toLowerCase(),
  // domínio principal do Google Workspace em que a PS está (o hd do Google pode vir com ele)
  organizacoesGoogle: (process.env.GOOGLE_ORGANIZACAO || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean),
  // Só estes e-mails entram (separados por vírgula); vazio = todos os cadastrados e ativos
  get loginSomente() { return (process.env.LOGIN_SOMENTE || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean); },
  // Leitura do Google Drive (prompts): chave secreta do cliente OAuth (só no .env), endereço de volta e pasta PROMPTS PS
  get googleClientSecret() { return process.env.GOOGLE_CLIENT_SECRET || ''; },
  get driveRetorno() { return process.env.GOOGLE_DRIVE_RETORNO || `http://localhost:${process.env.PORTA || 3000}/api/google/drive/retorno`; },
  // Pode ter mais de um endereço de volta, separados por vírgula (ex.: o endereço https e o localhost do túnel, na transição).
  // Usa o do mesmo endereço em que a pessoa está; se nenhum bater, o primeiro.
  retornoPara(host) {
    const lista = this.driveRetorno.split(',').map(s => s.trim()).filter(Boolean);
    const h = String(host || '').toLowerCase();
    return lista.find(u => { try { return new URL(u).host.toLowerCase() === h; } catch { return false; } }) || lista[0];
  },
  drivePastaPrompts: process.env.GOOGLE_DRIVE_PASTA || '1KlDvOlKOA0A1XpvE2CwmAUdNdaWMS-TZ',
  // Endereço público da plataforma na internet (ex.: https://vagas.pscontrata.com.br). Com ele, o link de inscrição
  // das vagas passa a ser a página do servidor (/inscricao/<código>); sem ele, continua o do Apps Script.
  // Página pública de inscrição (GitHub Pages, pasta pagina-inscricao/), usada quando o receptor está conectado
  get paginaInscricao() { return (process.env.PAGINA_INSCRICAO || 'https://trabalhe.pscontrata.com.br').replace(/\/+$/, ''); },
  get publicoUrl() { return (process.env.PUBLICO_URL || '').replace(/\/+$/, ''); },
  // Entrar só com o e-mail, sem Google: para testar neste computador. Nunca vale fora do ambiente local.
  get loginLocal() { return this.ambiente === 'local' && process.env.LOGIN_LOCAL === '1'; },
};
