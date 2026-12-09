// ===================== v0.34: Primeiro acesso / Meu cadastro (S6) =====================
// Na plataforma do servidor a entrada é pelo login Google da PS: a "Trocar senha" e o selo "Protótipo" saem.
// Minha área ganha "Meu cadastro": nome e e-mail vêm do login; a pessoa completa como quer ser chamada e o telefone
// (com o link do WhatsApp). No primeiro acesso, um convite para completar; "Depois" não pergunta mais.
// O que a pessoa digita fica no rascunho do formulário até ela salvar: o redesenho não apaga nada.
const fone34=v=>String(v||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');
const foneFmt34=v=>{const d=fone34(v);if(d.length===11)return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;if(d.length===10)return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;return String(v||'');};
const zap34=u=>{const d=fone34(u&&u.telefone);return u&&u.whatsapp!==false&&(d.length===10||d.length===11)?'https://wa.me/55'+d:'';};
S.cad34=null;   // rascunho: {apelido, telefone, whatsapp}

function cad34Rasc(){const u=U();if(!S.cad34||S.cad34.id!==u.id)S.cad34={id:u.id,apelido:u.apelido||'',telefone:foneFmt34(u.telefone),whatsapp:u.whatsapp!==false};return S.cad34;}
function cad34Campos(pref){const r=cad34Rasc();
  return `<div class="fld"><label>Apelido (como o time te chama)</label><input class="in" id="${pref}Ap" maxlength="40" value="${esc(r.apelido)}" placeholder="Ex.: Bela" oninput="S.cad34.apelido=this.value"></div>
   <div class="fld" style="margin-top:8px"><label>Telefone com DDD</label><input class="in" id="${pref}Tel" inputmode="tel" maxlength="20" value="${esc(r.telefone)}" placeholder="(31) 99999-0000" oninput="S.cad34.telefone=this.value"></div>
   <label class="mini" style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" ${r.whatsapp?'checked':''} onchange="S.cad34.whatsapp=this.checked"> Este número é WhatsApp</label>`;}
function cad34Salvar(depois){const r=cad34Rasc(),u=USERS.find(x=>x.id===S.user);if(!u)return false;
  const d=fone34(r.telefone);
  if(d&&!(d.length===10||d.length===11)){toast('Confira o telefone: DDD e número, ex.: (31) 99999-0000');return false;}
  u.apelido=String(r.apelido||'').trim();u.telefone=d;u.whatsapp=!!r.whatsapp;u.primeiroAcesso=u.primeiroAcesso||new Date().toISOString();
  S.cad34=null;if(depois)depois();toast('Cadastro salvo');render();return true;}

// ---------- Minha área ----------
(function(){
  if(!SRV.ativo)return;   // aberta como arquivo: Minha área continua como no protótipo
  document.head.insertAdjacentHTML('beforeend','<style>.proto{display:none}</style>');
  const _vm=vMinha;
  vMinha=function(){
    const h=_vm(),u=U(),i=h.indexOf('<div class="panel"><h2>Trocar senha</h2>');
    if(i<0)return h;
    const fim=h.indexOf('</div></div></div>',i);   // fim do painel de senha e da grade
    const meu=`<div class="panel cad34"><h2>Meu cadastro</h2>
      <div class="mini" style="margin-bottom:8px">Nome e e-mail vêm do seu login Google da PS. Para mudar o perfil de acesso, fale com a Master.</div>
      ${cad34Campos('mc')}
      ${zap34(u)?`<div class="mini" style="margin-top:6px">Seu link do WhatsApp: <a href="${esc(zap34(u))}" target="_blank" rel="noopener">${esc(zap34(u).replace('https://',''))}</a></div>`:''}
      <div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn pri" onclick="cad34Salvar()">Salvar</button></div>
      <h3 style="margin-top:14px">Entrada e segurança</h3>
      <div class="mini">Você entra com a sua conta Google @pscontrata. A senha e a verificação em duas etapas são as do Google: para trocar, use a sua conta Google.</div></div>`;
    return h.slice(0,i)+meu+h.slice(fim+'</div></div>'.length);};
  // Agenda: ainda não conecta; não promete o que não faz
  const _vm2=vMinha;
  vMinha=function(){const u=U();let h=_vm2();if(!String(u.area||'').trim())h=h.replace(`${esc(u.email)} · ${esc(u.area||'')}</div>`,`${esc(u.email)}</div>`);return h.replace(/<button class="btn" onclick="toast\('Conexão com Google Agenda fica para a Fase 3'\)">Conectar Google Agenda<\/button>/,
    '<div class="mini">A ligação com a sua Google Agenda e o envio de e-mail pelo Gmail chegam numa próxima versão.</div>');};
})();

// ---------- Primeiro acesso ----------
function mPrimeiro34(){const u=U(),nome=apelidoSaud291?apelidoSaud291(u.id)||primeiroNome(u.nome):primeiroNome(u.nome);
  return `<div class="ov"><div class="mod sm"><div class="modh"><h2>Boas-vindas, ${esc(nome)}!</h2><button class="x" onclick="prim34Depois()">×</button></div>
   <div style="padding:14px 20px 18px">
    <div class="mini" style="margin-bottom:10px">Complete seu cadastro: assim o time e os candidatos falam com você pelo número certo. Leva um minuto.</div>
    <div class="mini" style="margin-bottom:10px"><b>${esc(u.nome)}</b> · ${esc(u.email||'')}</div>
    ${cad34Campos('pa')}
    <div class="row" style="margin-top:14px"><button class="btn" onclick="prim34Depois()">Depois</button><span class="sp"></span><button class="btn pri" onclick="cad34Salvar(()=>{S.modal=null;})">Salvar</button></div>
   </div></div></div>`;}
function prim34Depois(){const u=USERS.find(x=>x.id===S.user);if(u&&!u.primeiroAcesso)u.primeiroAcesso=new Date().toISOString();
  S.cad34=null;S.modal=null;render();toast('Você completa depois em Minha área');}
(function(){
  if(!SRV.ativo)return;
  const t=setInterval(()=>{if(!SRV.pronto)return;clearInterval(t);
    const u=USERS.find(x=>x.id===S.user);
    if(u&&!u.primeiroAcesso&&!u.telefone&&!S.modal&&SRV.eu&&u.id===SRV.eu.id){S.modal=mPrimeiro34;render();}},500);
})();
