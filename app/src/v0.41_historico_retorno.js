// ===================== v0.41: histórico curto dos retornos nas janelas de e-mail =====================
// Pedido da Gabu (09/12): ao mandar outro retorno, ver o que já foi dado ao candidato: quando, situação,
// qual modelo (ex.: "Feedback: vaga paralisada") e quem mandou. Aparece nas janelas de rejeição e de feedback/agendar.
// O servidor passa a guardar o nome do modelo e também os e-mails mandados na hora (antes, só os agendados).
// Envios na hora feitos antes da v0.41 vêm do histórico do candidato (linha "E-mail enviado pelo Gmail…"), sem modelo.

// nome do modelo escolhido na janela aberta (lido no clique, antes de a janela fechar)
function modeloNome41(id){const m=(CONFIG.modelosEmail||[]).find(x=>x.id===id);return m?m.nome:'';}

// "09/12/2026 20:15" (histórico) -> Date
function dataLog41(t){const m=/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/.exec(String(t||''));
  return m?new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:00-03:00`):null;}
const quandoCurto41=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'})+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});

function itensRetorno41(c){
  const l=(AG39.porCand[c.id]||[]).map(e=>{
    const enviado=e.situacao==='enviado',d=new Date(enviado&&e.enviadoEm?e.enviadoEm:e.enviarEm);
    return {d,sit:e.situacao,modelo:e.modelo||'',assunto:e.assunto,por:quem39(e.usuarioId)};});
  // envios na hora anteriores à v0.41: só no histórico do candidato
  (c.log||[]).forEach(x=>{const m=/^E-mail enviado pelo Gmail para [^:]+: "(.*)"(?: · (.+))?$/.exec(x.txt||'');if(!m)return;
    const d=dataLog41(x.data);if(!d)return;
    if(l.some(e=>e.sit==='enviado'&&e.assunto===m[1]&&Math.abs(e.d-d)<5*60_000))return;
    l.push({d,sit:'enviado',modelo:'',assunto:m[1],por:m[2]||''});});
  return l.sort((a,b)=>b.d-a.d);}
function blocoHist41(c){
  if(!c||!SRV.pronto)return '';
  if(AG39.porCand[c.id]===undefined){AG39.porCand[c.id]=null;carregar39(c.id);}
  const l=itensRetorno41(c);
  const rot={enviado:'Enviado',agendado:'Agendado para',parado:'Parado (era para)',cancelado:'Cancelado (era para)',enviando:'Saindo'};
  const cls={enviado:'b-sim',agendado:'b-duv',parado:'b-nao',cancelado:'b-neu',enviando:'b-duv'};
  const linhas=l.slice(0,6).map(e=>`<div class="h41"><span class="badge ${cls[e.sit]||'b-neu'}">${rot[e.sit]||e.sit}</span> ${esc(quandoCurto41(e.d))}
     · <b>${esc(e.modelo||e.assunto)}</b>${e.por?` · ${esc(e.por)}`:''}</div>`).join('');
  return `<div class="note hist41"><b>Retornos já dados a este candidato</b>${AG39.porCand[c.id]===null&&!l.length?'<div class="mini">Conferindo…</div>':linhas||'<div class="mini">Nenhum retorno dado ainda.</div>'}${l.length>6?`<div class="mini">e mais ${l.length-6} (veja o histórico da ficha)</div>`:''}</div>`;}

(function(){
  if(!SRV.ativo)return;
  // o modelo e o candidato vão junto com o envio (o servidor guarda na lista do candidato)
  const _api=srvApi;
  srvApi=function(metodo,url,corpo){
    if(metodo==='POST'&&corpo&&typeof corpo==='object'&&(url==='/api/email/agendar'||url==='/api/email/enviar')&&S.envio41){
      corpo={...corpo,modelo:S.envio41.modelo||undefined,...(url==='/api/email/enviar'&&S.envio41.cid?{candidatoId:S.envio41.cid,origem:S.envio41.origem}:{})};}
    return _api.call(this,metodo,url,corpo);};
  // a lista chegou com uma dessas janelas aberta (ex.: aberta pela Matriz, sem a ficha): redesenha
  const _car=carregar39;
  carregar39=async function(cid){await _car.apply(this,arguments);if(S.candId!==cid&&document.querySelector('.hist41'))render();};
  const comEnvio=(info,fn)=>async function(){S.envio41=info();try{return await fn.apply(this,arguments);}finally{S.envio41=null;}};

  // janela de feedback / agendar retorno
  const _gm=g35Modal;
  g35Modal=function(c,rasc){_gm(c,rasc);const _m=S.modal;
    S.modal=()=>{const h=_m(),cc=cand((S.em35||{}).cid)||c;return h.replace('<div class="modb">','<div class="modb">'+blocoHist41(cc));};render();};
  const _eo=enviarOuAgendar39;
  enviarOuAgendar39=comEnvio(()=>{const e=S.em35||{},c=cand(e.cid);return {modelo:modeloNome41(e.modelo),cid:e.cid,origem:c&&c.rej?'rejeicao':'feedback'};},_eo);
  const _ge=g35EnviarModal;
  g35EnviarModal=async function(){if(S.envio41)return _ge.apply(this,arguments);   // já veio de enviarOuAgendar39
    return comEnvio(()=>{const e=S.em35||{},c=cand(e.cid);return {modelo:modeloNome41(e.modelo),cid:e.cid,origem:c&&c.rej?'rejeicao':'feedback'};},_ge).apply(this,arguments);};

  // janela de rejeição
  const _rj=rejeitarCand;
  rejeitarCand=function(id){_rj(id);if(typeof S.modal!=='function')return;const c=cand(id),_m=S.modal;
    S.modal=()=>{const h=_m(),i=h.indexOf('</div>',h.indexOf('<div class="note"'));return i<0?h:h.slice(0,i+6)+blocoHist41(c)+h.slice(i+6);};render();};
  const _cr=confirmarRej;
  confirmarRej=async function(id){
    const sel=document.getElementById('rj_mod');
    S.envio41={modelo:sel?modeloNome41(sel.value):'',cid:id,origem:'rejeicao'};
    try{return await _cr.apply(this,arguments);}finally{S.envio41=null;}};
})();
