// Lê a versão da tela (APP_VERSAO) direto do arquivo montado, para a API dizer qual versão está no ar.
import fs from 'node:fs';
import path from 'node:path';

export function versaoTela(pasta) {
  try {
    const html = fs.readFileSync(path.join(pasta, 'ps_vagas_prototipo.html'), 'utf8');
    const m = html.match(/APP_VERSAO\s*=\s*['"]([^'"]+)['"]/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}
