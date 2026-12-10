// Página pública de inscrição da vaga (S6: substitui a página do Apps Script).
// GET  /inscricao/:codigo                 página da vaga com o formulário (qualquer pessoa, sem login)
// POST /api/publico/inscricao/:codigo     recebe a candidatura: guarda em "inscricoes" e a pessoa entra na vaga
// GET  /api/inscricoes/:id/curriculo      currículo enviado (só com login e acesso aos candidatos da vaga)
// Regras que vinham do Apps Script: o nome do cliente nunca aparece; vaga encerrada, paralisada, cancelada,
// sigilosa ou com inscrições fechadas não recebe; armadilha anti-robô; LinkedIn ou currículo obrigatório; LGPD.
import crypto from 'node:crypto';
import { gravar, Conflito } from './registros.js';
import { podeVerVaga } from './permissoes.js';

export const MAX_CV = 5 * 1024 * 1024;
const QUEM = 'Página de inscrição';
// etapas que não são "ativa" quando a configuração não estiver gravada (as mesmas da tela)
const ETAPAS_FECHADAS_PADRAO = { finalizada: 'finalizada', paralisada: 'paralisada', cancelada: 'cancelada' };
const MIME = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = (x, n = 500) => String(x ?? '').trim().slice(0, n);
export const normLi = u => { const m = String(u || '').match(/linkedin\.com\/in\/([^/?#\s]+)/i); return m ? 'https://www.linkedin.com/in/' + m[1] + '/' : ''; };
const chaveLi = u => String(u || '').toLowerCase().replace(/https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
export const quandoBR = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(d).map(x => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
};
// tipo do arquivo pelo conteúdo (não pelo nome nem pelo que o navegador diz)
export function tipoArquivo(buf, nome = '') {
  if (buf.length >= 4 && buf.subarray(0, 4).toString('latin1') === '%PDF') return 'pdf';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from('D0CF11E0A1B11AE1', 'hex')) && /\.doc$/i.test(nome)) return 'doc';
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4B && buf[2] === 3 && buf[3] === 4 && /\.docx$/i.test(nome)) return 'docx';
  return null;
}

export async function vagaPorCodigo(banco, codigo) {
  const n = String(codigo || '').replace(/\D/g, '').replace(/^0+/, '');
  if (!n || n.length > 12) return null;
  const r = await banco.query(
    `select id, dados from vagas where excluido_em is null and ltrim(regexp_replace(coalesce(dados->>'codigo',''), '\\D', '', 'g'), '0') = $1 order by criado_em limit 1`, [n]);
  return r.rows[0] || null;
}
export async function aberta(banco, vaga) {
  const r = await banco.query(`select dados from configuracoes where chave = 'etapasVaga'`);
  const etapas = Array.isArray(r.rows[0]?.dados) ? r.rows[0].dados : null;
  const e = etapas ? etapas.find(x => x.id === vaga.etapa) : null;
  const tipo = e ? e.tipo : (ETAPAS_FECHADAS_PADRAO[vaga.etapa] || 'ativa');
  return tipo === 'ativa' && !vaga.sigilosa && !vaga.inscricoesFechadas;
}

function pagina(vaga, situacao) {
  const v = vaga || {}, pub = v.pub || {};
  const tags = [pub.local && v.local ? `Local: ${v.local}` : '', pub.modelo && v.modeloTrabalho ? `Modelo: ${v.modeloTrabalho}` : '',
    pub.contratacao && v.tipoContratacao ? `Contratação: ${v.tipoContratacao}` : ''].filter(Boolean);
  const corpo = situacao === 'inexistente' ? '<p class="msg er">Vaga não encontrada. Confira o link com a PS Contrata.</p>'
    : situacao === 'fechada' ? '<p class="msg er">As inscrições para esta vaga foram encerradas. Obrigada pelo interesse!</p>'
    : `<form id="f" novalidate>
  <h2>Quero me candidatar</h2>
  <div class="g">
   <div><label for="nome">Nome completo <span class="req">*</span></label><input id="nome" name="nome" autocomplete="name" required></div>
   <div><label for="email">E-mail <span class="req">*</span></label><input id="email" name="email" type="email" autocomplete="email" required></div>
   <div><label for="telefone">Telefone (WhatsApp) <span class="req">*</span></label><input id="telefone" name="telefone" type="tel" autocomplete="tel" required></div>
   <div><label for="cidade">Cidade</label><input id="cidade" name="cidade" autocomplete="address-level2"></div>
   <div><label for="linkedin">Link do LinkedIn</label><input id="linkedin" name="linkedin" placeholder="https://www.linkedin.com/in/..."></div>
   <div><label for="cv">Currículo (PDF ou Word, até 5 MB)</label><input id="cv" name="cv" type="file" accept=".pdf,.doc,.docx"></div>
   <div><label for="salario">Último salário</label><input id="salario" name="salario"></div>
   <div><label for="pretensao">Pretensão salarial</label><input id="pretensao" name="pretensao"></div>
  </div>
  <input class="hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="mini">Informe o LinkedIn, o currículo ou os dois.</p>
  <label class="lgpd"><input type="checkbox" name="lgpd" required> Autorizo a PS Contrata a usar meus dados para este e outros processos seletivos, conforme a LGPD.</label>
  <p><button id="b" type="submit">Enviar candidatura</button></p><div id="m" role="status"></div>
 </form>`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>PS Contrata · ${esc(v.titulo || 'Vaga')}</title>
<style>
 body{margin:0;background:#F9F8F4;font-family:Arial,Helvetica,sans-serif;color:#24272B;font-size:15px}
 .w{max-width:720px;margin:24px auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #E3E1DA}
 .hd{background:#0C3664;color:#fff;padding:24px 26px}.hd small{letter-spacing:.6px;font-size:11px;opacity:.85}.hd h1{margin:6px 0 2px;font-size:22px;line-height:1.25}
 .bd{padding:20px 26px}.tags span{display:inline-block;background:#EEF3F9;color:#0C3664;border-radius:10px;padding:4px 10px;margin:0 6px 6px 0;font-size:12.5px}
 .desc{white-space:pre-wrap;line-height:1.5}h2{color:#0C3664;font-size:17px;margin:18px 0 12px}
 .g{display:grid;grid-template-columns:1fr 1fr;gap:12px}label{display:block;font-size:12.5px;font-weight:700;color:#5A5F66;margin-bottom:4px}
 input{width:100%;box-sizing:border-box;border:1px solid #D9D6CE;border-radius:8px;padding:10px;font-size:15px;font-family:inherit;background:#fff}
 input:focus{outline:2px solid #006DC7;outline-offset:0;border-color:#006DC7}
 .lgpd{font-weight:400;color:#24272B;display:flex;gap:8px;align-items:flex-start;font-size:13.5px}.lgpd input{width:auto;margin-top:2px}
 button{background:#006DC7;color:#fff;border:0;border-radius:8px;padding:12px 20px;font-weight:700;font-size:15px;cursor:pointer}button:disabled{opacity:.55;cursor:default}
 .req{color:#B3261E}.mini{font-size:12.5px;color:#5A5F66}.msg{padding:11px 13px;border-radius:8px;margin-top:12px}
 .ok{background:#E3F2E8;color:#1D6B37}.er{background:#FBE7E5;color:#9B231B}.hp{position:absolute;left:-9999px;width:1px;height:1px}
 @media(max-width:600px){.g{grid-template-columns:1fr}.w{margin:0;border-radius:0;border:0}}
</style></head><body>
<main class="w"><div class="hd"><small>PS CONTRATA · OPORTUNIDADE</small><h1>${esc(v.titulo || 'Vaga')}</h1></div>
<div class="bd">
 ${tags.length ? `<div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
 ${situacao !== 'inexistente' && v.descricao ? `<p class="desc">${esc(v.descricao)}</p>` : ''}
 ${corpo}
</div></main>
${situacao === 'aberta' ? `<script>
const f=document.getElementById('f'),b=document.getElementById('b'),m=document.getElementById('m');
const msg=(t,ok)=>{m.className='msg '+(ok?'ok':'er');m.textContent=t;};
const pronto=()=>{b.disabled=false;b.textContent='Enviar candidatura';};
f.addEventListener('submit',async e=>{e.preventDefault();
 const d={nome:f.nome.value,email:f.email.value,telefone:f.telefone.value,cidade:f.cidade.value,linkedin:f.linkedin.value,salario:f.salario.value,pretensao:f.pretensao.value,site:f.site.value,lgpd:f.lgpd.checked};
 if(!d.nome.trim()||!d.email.trim()||!d.telefone.trim())return msg('Preencha nome, e-mail e telefone.');
 if(!d.linkedin.trim()&&!f.cv.files.length)return msg('Envie o link do LinkedIn, o currículo ou os dois.');
 if(!d.lgpd)return msg('É preciso aceitar o uso dos dados para o processo seletivo.');
 const arq=f.cv.files[0];if(arq&&arq.size>${MAX_CV})return msg('Currículo acima de 5 MB.');
 b.disabled=true;b.textContent='Enviando…';m.textContent='';m.className='';
 try{if(arq)d.cv={nome:arq.name,base64:await new Promise((ok,er)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=er;r.readAsDataURL(arq);})};
  const r=await fetch(location.pathname.replace('/inscricao/','/api/publico/inscricao/'),{method:'POST',headers:{'Content-Type':'application/json','X-Kanban':'1'},body:JSON.stringify(d)});
  const j=await r.json().catch(()=>({}));
  if(r.ok&&j.ok){f.reset();msg('Candidatura enviada. Obrigada! A equipe da PS vai analisar seu perfil.',true);}
  else msg(j.erro||(r.status===429?'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.':'Não foi possível enviar. Tente de novo.'));}
 catch(err){msg('Não foi possível enviar. Confira a internet e tente de novo.');}
 pronto();});
</script>` : ''}
</body></html>`;
}

class ErroPublico extends Error { constructor(m, status = 400) { super(m); this.status = status; } }

export function validar(d) {
  if (!d || typeof d !== 'object') throw new ErroPublico('Pedido inválido.');
  const nome = txt(d.nome, 200), email = txt(d.email, 200).toLowerCase();
  const tel = txt(d.telefone, 40).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const li = normLi(txt(d.linkedin));
  if (!nome || !email || !tel) throw new ErroPublico('Preencha nome, e-mail e telefone.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new ErroPublico('E-mail inválido.');
  if (tel.length < 10) throw new ErroPublico('Telefone com DDD, por favor.');
  if (txt(d.linkedin) && !li) throw new ErroPublico('O link precisa ser de um perfil do LinkedIn (linkedin.com/in/...).');
  let cv = null;
  if (d.cv && d.cv.base64) {
    const nomeArq = txt(d.cv.nome, 150).replace(/[\\/:*?"<>|\r\n]/g, '_') || 'curriculo';
    const buf = Buffer.from(String(d.cv.base64), 'base64');
    if (buf.length > MAX_CV) throw new ErroPublico('Currículo acima de 5 MB.');
    const tipo = tipoArquivo(buf, nomeArq);
    if (!tipo) throw new ErroPublico('Currículo em PDF ou Word, por favor.');
    cv = { buf, tipo: MIME[tipo], nome: nomeArq };
  }
  if (!li && !cv) throw new ErroPublico('Envie o link do LinkedIn, o currículo ou os dois.');
  if (d.lgpd !== true) throw new ErroPublico('É preciso aceitar o uso dos dados para o processo seletivo.');
  return { nome, email, telefone: tel, cidade: txt(d.cidade, 120), linkedin: li, salario: txt(d.salario, 120), pretensao: txt(d.pretensao, 120), cv };
}

// A pessoa entra na vaga: card novo na lista de inscrições, ou junta ao card que já existe (mesmo e-mail ou LinkedIn).
export async function entrarNaVaga(banco, vagaId, insc, inscId) {
  const urlCv = insc.cv ? `/api/inscricoes/${inscId}/curriculo` : '';
  const quando = quandoBR();
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    const r = await banco.query('select id, versao, dados from candidatos where vaga_id = $1 and excluido_em is null', [vagaId]);
    const ja = r.rows.find(x => (insc.email && String(x.dados.email || '').trim().toLowerCase() === insc.email)
      || (insc.linkedin && x.dados.linkedin && chaveLi(x.dados.linkedin) === chaveLi(insc.linkedin)));
    try {
      if (ja) {
        const d = structuredClone(ja.dados);
        d.inscIds = [...(Array.isArray(d.inscIds) ? d.inscIds : []), inscId];
        d.log = [{ data: quando, txt: 'Inscreveu-se de novo pela página da vaga (não duplicado) · ' + insc.nome }, ...(Array.isArray(d.log) ? d.log : [])];
        for (const k of ['telefone', 'cidade', 'linkedin', 'salario', 'pretensao']) if (insc[k] && !d[k]) d[k] = insc[k];
        if (urlCv && !d.curriculoUrl) { d.curriculoUrl = urlCv; d.anexos = [...(Array.isArray(d.anexos) ? d.anexos : []), 'Currículo enviado na inscrição']; }
        await gravar(banco, 'candidatos', ja.id, d, ja.versao, QUEM);
        return ja.id;
      }
      const ord = r.rows.reduce((m, x) => Math.max(m, Number(x.dados.ord) || 0), 1e6) + 1;
      const id = 'c' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
      const d = {
        id, vagaId, nome: insc.nome, linkedin: insc.linkedin, email: insc.email, telefone: insc.telefone, empresa: '', cargo: '', cidade: insc.cidade,
        salario: insc.salario, pretensao: insc.pretensao, obs: '', origem: 'matriz', status: '', matriz: insc.linkedin || insc.cv ? 'candidato' : 'incompleto',
        etapa: null, perfil: '', anexos: urlCv ? ['Currículo enviado na inscrição'] : [], log: [{ data: quando, txt: 'Inscrição pela página da vaga · ' + insc.nome }],
        anot: [], inscId, curriculoUrl: urlCv, ord, fonte: 'inscricao',
      };
      await gravar(banco, 'candidatos', id, d, 0, QUEM);
      return id;
    } catch (e) { if (!(e instanceof Conflito)) throw e; }   // alguém gravou a pessoa ao mesmo tempo: lê de novo e junta
  }
  return null;   // a inscrição continua guardada em "inscricoes"
}

export async function rotasInscricaoPublica(app, { banco }) {
  const enviarPagina = (resp, vaga, situacao) => resp.code(situacao === 'inexistente' ? 404 : 200)
    .header('cache-control', 'no-store').header('x-robots-tag', 'noindex').type('text/html; charset=utf-8').send(pagina(vaga, situacao));

  app.get('/inscricao/:codigo', async (req, resp) => {
    const v = await vagaPorCodigo(banco, req.params.codigo);
    if (!v) return enviarPagina(resp, null, 'inexistente');
    return enviarPagina(resp, v.dados, (await aberta(banco, v.dados)) ? 'aberta' : 'fechada');
  });

  app.post('/api/publico/inscricao/:codigo', {
    bodyLimit: Math.ceil(MAX_CV * 4 / 3) + 64 * 1024,
    config: { rateLimit: { max: 5, timeWindow: '10 minutes', errorResponseBuilder: () => ({ statusCode: 429, ok: false, erro: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.' }) } },
  }, async (req, resp) => {
    try {
      if (req.body && req.body.site) return { ok: true };   // armadilha anti-robô: finge que deu certo
      const v = await vagaPorCodigo(banco, req.params.codigo);
      if (!v) throw new ErroPublico('Vaga não encontrada.', 404);
      if (!(await aberta(banco, v.dados))) throw new ErroPublico('As inscrições para esta vaga foram encerradas.', 409);
      const insc = validar(req.body);
      const id = crypto.randomUUID();
      const { cv, ...dados } = insc;
      await banco.query('insert into inscricoes (id, vaga_id, dados, curriculo, curriculo_tipo, curriculo_nome) values ($1,$2,$3,$4,$5,$6)',
        [id, v.id, { ...dados, codigoVaga: v.dados.codigo, tituloVaga: v.dados.titulo, lgpd: true }, cv?.buf ?? null, cv?.tipo ?? null, cv?.nome ?? null]);
      const candId = await entrarNaVaga(banco, v.id, insc, id);
      if (candId) await banco.query('update inscricoes set candidato_id = $2 where id = $1', [id, candId]);
      req.log.info({ inscricao: id, vaga: v.id }, 'inscrição recebida');
      return { ok: true };
    } catch (e) {
      if (e instanceof ErroPublico) return resp.code(e.status).send({ ok: false, erro: e.message });
      req.log.error(e);
      return resp.code(500).send({ ok: false, erro: 'Não foi possível enviar agora. Tente de novo em instantes.' });
    }
  });
}

// Dentro da área com login (req.ctx): baixar o currículo
export async function rotasInscricaoInterna(app, { banco }) {
  app.get('/api/inscricoes/:id/curriculo', async (req, resp) => {
    if (!/^[0-9a-f-]{36}$/.test(req.params.id)) return resp.code(404).send({ erro: 'não encontrado' });
    const r = await banco.query('select i.curriculo, i.curriculo_tipo, i.curriculo_nome, v.dados as vaga from inscricoes i left join vagas v on v.id = i.vaga_id where i.id = $1', [req.params.id]);
    const x = r.rows[0];
    if (!x || !x.curriculo) return resp.code(404).send({ erro: 'não encontrado' });
    if (!req.ctx.perms.candidatos || (x.vaga && !podeVerVaga(x.vaga, req.ctx.usuario, req.ctx.perms))) return resp.code(403).send({ erro: 'Seu perfil não tem acesso a isto.' });
    return resp.header('cache-control', 'private, no-store').header('x-content-type-options', 'nosniff')
      .header('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(x.curriculo_nome || 'curriculo')}`)
      .type(x.curriculo_tipo || 'application/octet-stream').send(x.curriculo);
  });
}
