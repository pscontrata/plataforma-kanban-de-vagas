// A15 · Feedback da plataforma no servidor.
// Fica em configuracoes.feedbacks (a lista que a tela já usa), mas qualquer pessoa do time pode ENVIAR o seu,
// sem precisar de acesso a Configurações. Quem não acessa Configurações só recebe os próprios feedbacks.
import crypto from 'node:crypto';
import { Conflito, lerConfig, gravarConfig } from './registros.js';

export const CHAVE_FB = 'feedbacks';
const MAX_TEXTO = 5000, MAX_PRINTS = 3, MAX_PRINT = 900_000;   // print já chega reduzido (1280 px, JPEG)
const PRINT_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

// Lista de feedbacks como a pessoa pode ver: todos para quem acessa Configurações; senão, só os dela.
export function feedbacksVisiveis(lista, ctx) {
  if (!Array.isArray(lista)) return [];
  return ctx.perms.config ? lista : lista.filter(f => f && f.autor === ctx.usuario.id);
}

export function validarFeedback(corpo) {
  const texto = String(corpo?.texto ?? '').trim();
  const prints = Array.isArray(corpo?.prints) ? corpo.prints : [];
  if (texto.length > MAX_TEXTO) return { erro: `O texto passou de ${MAX_TEXTO} caracteres.` };
  if (prints.length > MAX_PRINTS) return { erro: `Até ${MAX_PRINTS} prints por feedback.` };
  if (prints.some(p => typeof p !== 'string' || p.length > MAX_PRINT || !PRINT_OK.test(p))) return { erro: 'Um dos prints não é uma imagem válida.' };
  if (!texto && !prints.length) return { erro: 'Escreva o que você quer mudar ou cole um print.' };
  return { texto, prints };
}

const dataBR = (d = new Date()) => {
  const z = { timeZone: 'America/Sao_Paulo' };
  return d.toLocaleDateString('pt-BR', z) + ' ' + d.toLocaleTimeString('pt-BR', { ...z, hour: '2-digit', minute: '2-digit' });
};

export async function rotasFeedbacks(app, { banco }) {
  app.post('/api/feedbacks', { bodyLimit: 4 * 1024 * 1024, config: { rateLimit: { max: 20, timeWindow: '10 minutes' } } }, async (req, resp) => {
    const v = validarFeedback(req.body);
    if (v.erro) return resp.code(400).send({ erro: v.erro });
    const item = { id: 'f' + Date.now().toString(36) + crypto.randomBytes(2).toString('hex'), data: dataBR(), autor: req.ctx.usuario.id,
      texto: v.texto, prints: v.prints, status: 'Recebido', resposta: 'Recebido, vamos avaliar.' };
    // entra no começo da lista; se outra pessoa gravou ao mesmo tempo, lê de novo e tenta outra vez
    for (let i = 0; i < 5; i++) {
      const atual = (await lerConfig(banco))[CHAVE_FB];
      const lista = Array.isArray(atual?.dados) ? atual.dados : [];
      try {
        const r = await gravarConfig(banco, CHAVE_FB, [item, ...lista], atual ? atual.versao : 0, req.ctx.quem);
        return { ok: true, item, versao: r.versao, lista: feedbacksVisiveis([item, ...lista], req.ctx) };
      } catch (e) { if (!(e instanceof Conflito)) throw e; }
    }
    return resp.code(409).send({ erro: 'Muitas pessoas gravando ao mesmo tempo. Tente de novo.' });
  });
}
