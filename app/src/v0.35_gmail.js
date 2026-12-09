// ===================== v0.35: e-mail pelo Gmail de cada pessoa (S6) =====================
// Só na plataforma do servidor. Cada pessoa conecta o próprio Gmail em Minha área (permissão só de ENVIO).
// O feedback de não seleção (Matriz e etapa "não selecionado") e o e-mail da rejeição saem de verdade, da caixa
// de quem envia, e o envio entra no histórico do candidato. Se o envio falhar, o texto continua na tela para tentar de novo.
const G35={sit:null,enviando:false};
async function g35Situacao(){const r=await srvApi('GET','/api/google/gmail/situacao');G35.sit=r.status===200?r.dados:{configurado:false,conectado:false};return G35.sit;}
const g35Pronto=()=>SRV.ativo&&SRV.pronto&&G35.sit&&G35.sit.conectado;

// texto do modelo com os campos automáticos (iguais aos do protótipo)
function g35Preencher(t,c){const v=vagaById(c.vagaId)||{};
  return String(t||'').replace(/{{nome}}/g,String(c.nome||'').split(' ')[0]).replace(/{{vaga}}/g,v.titulo||'').replace(/{{recrutadora}}/g,uNome(v.recrutador));}

async function g35Enviar(c,assunto,corpo){
  const r=await srvApi('POST','/api/email/enviar',{para:c.email,assunto,corpo});
  if(r.status===200){logC(c,`E-mail enviado pelo Gmail para ${c.email}: "${assunto}"`);return {ok:true};}
  if(r.status===409||r.status===503)g35Situacao();
  return {ok:false,erro:(r.dados&&r.dados.erro)||'Não consegui enviar agora. Nada saiu; tente de novo em instantes.'};}

// ---------- janela de envio (feedback de não seleção, e nova tentativa depois de uma falha) ----------
function g35Modal(c,rasc){
  S.em35=rasc||{cid:c.id,modelo:(CONFIG.modelosEmail[0]||{}).id||'',assunto:g35Preencher((CONFIG.modelosEmail[0]||{}).assunto,c),corpo:g35Preencher((CONFIG.modelosEmail[0]||{}).corpo,c)};
  S.modal=()=>{const e=S.em35,cc=cand(e.cid)||c,sit=G35.sit||{};
    const pode=!!cc.email&&sit.conectado;
    return `<div class="ov"><div class="mod"><div class="modh"><h2>Enviar feedback para ${esc(cc.nome)}?</h2><button class="x" onclick="fechar()">×</button></div><div class="modb">
     <div class="fld"><label>Para</label><input class="in" value="${esc(cc.email||'(sem e-mail cadastrado)')}" readonly></div>
     <div class="fld" style="margin-top:8px"><label>Modelo</label><select class="in" onchange="g35Modelo(this.value)">${CONFIG.modelosEmail.map(m=>`<option value="${esc(m.id)}" ${m.id===e.modelo?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></div>
     <div class="fld" style="margin-top:8px"><label>Assunto</label><input class="in" value="${esc(e.assunto)}" oninput="S.em35.assunto=this.value"></div>
     <div class="fld" style="margin-top:8px"><label>Mensagem</label><textarea class="in" rows="9" oninput="S.em35.corpo=this.value">${esc(e.corpo)}</textarea></div>
     <div class="note">${sit.conectado?`Sai do seu Gmail (${esc(sit.conta||'')}) e fica no histórico do candidato.`
       :`Para enviar pela plataforma, conecte o seu Gmail em <b>Minha área</b>. ${sit.configurado===false?'(O envio ainda não foi configurado no servidor.)':''}`}</div></div>
     <div class="modf"><button class="btn" onclick="fechar()">Não enviar agora</button><button class="btn pri" ${pode?'':'disabled'} onclick="g35EnviarModal()">Enviar pelo Gmail</button></div></div></div>`;};
  render();}
function g35Modelo(id){const m=CONFIG.modelosEmail.find(x=>x.id===id),c=cand(S.em35.cid);if(!m||!c)return;
  S.em35.modelo=id;S.em35.assunto=g35Preencher(m.assunto,c);S.em35.corpo=g35Preencher(m.corpo,c);render();}
async function g35EnviarModal(){if(G35.enviando)return;const e=S.em35,c=cand(e.cid);if(!c)return;
  G35.enviando=true;toast('Enviando…');const r=await g35Enviar(c,String(e.assunto||'').trim(),e.corpo);G35.enviando=false;
  if(!r.ok){toast(r.erro);return;}
  S.em35=null;fechar();toast('E-mail enviado');}

(function(){
  if(!SRV.ativo)return;   // aberta como arquivo: continua a simulação do protótipo
  const esperar=setInterval(()=>{if(!SRV.pronto)return;clearInterval(esperar);g35Situacao().then(()=>render());},300);

  // feedback de não seleção (Matriz e etapa "não selecionado")
  const _pf=pedirFeedback;
  pedirFeedback=function(c){if(!SRV.pronto)return _pf(c);g35Modal(c);};

  // rejeição: a caixa "Enviar e-mail de feedback" passa a enviar de verdade
  const _rj=rejeitarCand;
  rejeitarCand=function(id){_rj(id);if(!SRV.pronto||typeof S.modal!=='function')return;
    const _m=S.modal;S.modal=()=>{const sit=G35.sit||{};let h=_m();
      h=h.replace('<div class="mini">No protótipo nenhum e-mail sai; na versão real vai pelo Gmail da PS e fica no histórico.</div>',
        sit.conectado?`<div class="mini">Sai do seu Gmail (${esc(sit.conta||'')}) e fica no histórico do candidato.</div>`:'<div class="mini">Para enviar o e-mail, conecte o seu Gmail em Minha área.</div>');
      if(!sit.conectado)h=h.replace('<input type="checkbox" id="rj_e" ','<input type="checkbox" id="rj_e" disabled ');
      return h;};
    render();};
  const _cr=confirmarRej;
  confirmarRej=async function(id){
    const caixa=document.getElementById('rj_e');
    if(!SRV.pronto||!caixa||!caixa.checked)return _cr(id);
    const c=cand(id),assunto=($('#rj_a').value||'').trim(),corpo=$('#rj_c').value;
    caixa.checked=false;_cr(id);   // registra a rejeição; o e-mail vai a seguir, de verdade
    if(!g35Pronto()){g35Modal(c,{cid:c.id,modelo:'',assunto,corpo});toast('Rejeição registrada. Conecte o seu Gmail para enviar o e-mail.');return;}
    toast('Rejeitada. Enviando o e-mail…');
    const r=await g35Enviar(c,assunto,corpo);
    if(r.ok){toast('Rejeitada e e-mail enviado');render();return;}
    g35Modal(c,{cid:c.id,modelo:'',assunto,corpo});toast('Rejeição registrada, mas o e-mail não saiu: '+r.erro);};

  // Minha área: conectar o Gmail
  const _vm=vMinha;
  vMinha=function(){const s=G35.sit;
    const bloco=!s?'<div class="mini">Conferindo…</div>'
      :!s.configurado?'<div class="mini">O envio pelo Gmail ainda não foi configurado no servidor.</div>'
      :s.conectado?`<div class="mini">Conectado: <b>${esc(s.conta||'')}</b>. Os e-mails que você manda pela plataforma saem da sua caixa e ficam nos seus Enviados.</div>${s.podeConectar?'<button class="btn sm" style="margin-top:6px" onclick="g35Desconectar()">Desconectar</button>':''}`
      :`<div class="mini">Conecte para enviar o feedback de não seleção e os modelos de e-mail direto da plataforma. A plataforma só ganha permissão para <b>enviar</b> o que você mandar por ela: não lê a sua caixa.</div>${s.podeConectar?'<a class="btn pri sm" style="margin-top:6px;display:inline-block;text-decoration:none" href="/api/google/gmail/conectar">Conectar meu Gmail</a>':''}`;
    return _vm().replace('<h3>Calendário</h3><div class="mini">A ligação com a sua Google Agenda e o envio de e-mail pelo Gmail chegam numa próxima versão.</div>',
      `<h3>Gmail</h3>${bloco}<h3>Calendário</h3><div class="mini">A ligação com a sua Google Agenda chega numa próxima versão.</div>`);};

  // volta do Google (?gmail=ok ou ?gmail=erro&motivo=...)
  const q=new URLSearchParams(location.search),volta=q.get('gmail');
  if(volta){history.replaceState(null,'',location.pathname);
    const t=setInterval(()=>{if(!SRV.pronto)return;clearInterval(t);
      if(volta==='ok'){audit(`Gmail conectado por ${nomePessoa(S.user)}`);toast('Gmail conectado. Os e-mails já podem sair pela plataforma.');}
      else toast('Não consegui conectar o Gmail: '+(q.get('motivo')||'tente de novo'));
      S.view='minha';S.vagaId=null;g35Situacao().then(()=>render());},300);}
})();
function g35Desconectar(){confirmar('Desconectar o seu Gmail? Os e-mails deixam de sair pela plataforma até você conectar de novo.',async()=>{
  S.modal=null;const r=await srvApi('POST','/api/google/gmail/desconectar',{});
  if(r.status===200){audit(`Gmail desconectado por ${nomePessoa(S.user)}`);toast('Gmail desconectado');}else toast('Não consegui desconectar agora');
  await g35Situacao();render();});}
