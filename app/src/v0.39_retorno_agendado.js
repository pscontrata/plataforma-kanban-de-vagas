// ===================== v0.39: retorno agendado ao candidato (F2) =====================
// Pedido da Gabu e sugestão da Mari (09/12): o retorno ao candidato é obrigatório por lei. Ao rejeitar ou mandar o
// feedback, a pessoa escolhe quando o e-mail sai: agora, daqui a 2, 5, 7 (padrão) ou 15 dias, ou numa data.
// Sai às 9h (Brasília) de dia útil (sábado e domingo vão para a segunda), do Gmail de quem agendou. Quem manda é o
// servidor (server/src/agendados.js), mesmo com a plataforma fechada.
// Se não der para enviar, o envio fica PARADO e aparece um aviso no topo para quem agendou e para a Master.
// Parado nunca sai sozinho: alguém escolhe "Enviar agora", uma data nova ou cancela.
// Só na plataforma do servidor; aberta como arquivo, nada muda.
const AG39={porCand:{},avisos:null,ocupado:false};
const PRAZOS39=[['agora','Enviar agora'],['2','Daqui a 2 dias'],['5','Daqui a 5 dias'],['7','Daqui a 7 dias'],['15','Daqui a 15 dias'],['data','Escolher a data']];

// ---- datas (a mesma regra do servidor) ----
const hoje39=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const somaDias39=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const diaUtil39=d=>{const s=new Date(d+'T12:00:00Z').getUTCDay();return s===6?somaDias39(d,2):s===0?somaDias39(d,1):d;};
const fmtDia39=d=>{const x=new Date(d+'T12:00:00Z');return x.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'UTC'}).replace('.','');};
const fmtQuando39=iso=>{const d=new Date(iso);return d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'}).replace('.','')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});};
// { op, data } -> dia de envio ('AAAA-MM-DD'), null se for agora/manter, '' se a data escolhida não serve
function dia39(q){
  if(!q||q.op==='agora'||q.op==='manter')return null;
  if(q.op==='data'){const h=hoje39();if(!/^\d{4}-\d{2}-\d{2}$/.test(q.data||'')||q.data<=h||q.data>somaDias39(h,120))return '';return diaUtil39(q.data);}
  return diaUtil39(somaDias39(hoje39(),Number(q.op)));}
const corpoQuando39=q=>q.op==='agora'?{agora:true}:q.op==='data'?{data:q.data}:{dias:Number(q.op)};

// ---- campo "Quando enviar" (rejeição, feedback e edição) ----
function campoQuando39(q,{manter}={}){
  const ops=(manter?[['manter','Manter a data ('+manter+')']]:[]).concat(PRAZOS39);
  const d=dia39(q),amanha=somaDias39(hoje39(),1);
  const info=q.op==='agora'?'Sai assim que você confirmar.':q.op==='manter'?'Continua na data marcada.'
    :d===''?'<span style="color:#A12A1F">Escolha uma data a partir de amanhã (até 120 dias).</span>'
    :`Sai em <b>${fmtDia39(d)} às 9h</b>, do seu Gmail.${q.op==='data'&&d!==q.data?' A data caiu no fim de semana: vai na segunda.':' Fim de semana passa para a segunda.'}`;
  return `<div class="q39"><div class="fld"><label>Quando enviar o e-mail</label>
    <div class="row" style="gap:8px"><select class="in" id="q39_op" style="max-width:220px" onchange="S.q39.op=this.value;render()">${ops.map(([v,l])=>`<option value="${v}" ${q.op===v?'selected':''}>${l}</option>`).join('')}</select>
    ${q.op==='data'?`<input class="in" type="date" id="q39_data" style="max-width:170px" min="${amanha}" value="${esc(q.data||'')}" onchange="S.q39.data=this.value;render()">`:''}</div></div>
    <div class="mini">${info}</div></div>`;}

async function agendar39(c,assunto,corpo,q,origem){
  const r=await srvApi('POST','/api/email/agendar',{candidatoId:c.id,para:c.email,assunto,corpo,origem,...corpoQuando39(q)});
  if(r.status===200){const e=r.dados.envio;
    logC(c,`Retorno agendado para ${fmtQuando39(e.enviarEm)}, pelo Gmail, para ${c.email}: "${assunto}"`);
    AG39.porCand[c.id]=null;carregar39(c.id);return {ok:true,envio:e};}
  if(r.status===409)g35Situacao();
  return {ok:false,erro:(r.dados&&r.dados.erro)||'Não consegui agendar agora. Tente de novo em instantes.'};}

// ---- envios do candidato (ficha) e avisos (topo) ----
async function carregar39(cid){
  const r=await srvApi('GET','/api/email/agendados?candidatoId='+encodeURIComponent(cid));
  AG39.porCand[cid]=r.status===200?r.dados.envios:[];if(S.candId===cid)render();}
async function avisos39(){
  const r=await srvApi('GET','/api/email/agendados/avisos');
  if(r.status===200){AG39.avisos=r.dados;render();}}
const quem39=id=>{try{return nomePessoa(id);}catch(e){return id;}};
function linhaEnvio39(e,{comCand}={}){
  const c=cand(e.candidatoId),meu=e.usuarioId===S.user,
    sit=e.situacao==='parado'?`<span class="badge b-nao">Parado</span>`:`<span class="badge b-neu">Agendado</span>`;
  return `<div class="env39">${sit} ${comCand?`<b>${esc(c?c.nome:'(candidato)')}</b> · `:''}<b>${esc(e.assunto)}</b>
    <div class="mini">${e.situacao==='parado'?'Era para':'Sai'} ${esc(fmtQuando39(e.enviarEm))} · para ${esc(e.para)} · Gmail de ${esc(meu?'você':quem39(e.usuarioId))}</div>
    ${e.erro?`<div class="mini" style="color:#A12A1F">${esc(e.erro)}</div>`:''}
    <div class="row" style="gap:6px;margin-top:4px">${comCand&&c?`<button class="btn sm" onclick="S.modal=null;abrirCand('${c.id}')">Abrir ficha</button>`:''}
     <button class="btn sm" onclick="editar39('${e.id}')">Editar ou mudar a data</button>
     <button class="btn sm pri" onclick="agora39('${e.id}')">Enviar agora${meu?'':' (pelo Gmail de '+esc(quem39(e.usuarioId))+')'}</button>
     <button class="btn sm red" onclick="cancelar39('${e.id}')">Cancelar envio</button></div></div>`;}
const acharEnvio39=id=>Object.values(AG39.porCand).flat().filter(Boolean).concat(AG39.avisos?[...AG39.avisos.meus,...AG39.avisos.equipe]:[]).find(e=>e&&e.id===id);
async function mudar39(id,metodo,url,corpo,ok){
  if(AG39.ocupado)return;AG39.ocupado=true;const e=acharEnvio39(id);
  const r=await srvApi(metodo,url,corpo);AG39.ocupado=false;
  if(r.status!==200){toast((r.dados&&r.dados.erro)||'Não consegui agora. Tente de novo.');}
  else{const c=e&&cand(e.candidatoId);if(c&&ok)logC(c,ok(r.dados.envio));toast('Feito');}
  if(e){AG39.porCand[e.candidatoId]=null;carregar39(e.candidatoId);}avisos39();
  if(r.status===200&&corpo&&corpo.agora)setTimeout(()=>{if(e)carregar39(e.candidatoId);avisos39();},4000);
  return r.status===200;}
function agora39(id){const e=acharEnvio39(id);if(!e)return;
  confirmar(`Enviar agora o e-mail <b>${esc(e.assunto)}</b> para ${esc(e.para)}${e.usuarioId!==S.user?`, pelo Gmail de ${esc(quem39(e.usuarioId))}`:''}?`,
    ()=>{S.modal=S.candId?mCand:null;mudar39(id,'PATCH','/api/email/agendados/'+id,{agora:true},x=>`Retorno agendado mandado sair agora: "${x.assunto}"`);});}
function cancelar39(id){const e=acharEnvio39(id);if(!e)return;
  confirmar(`Cancelar o envio de <b>${esc(e.assunto)}</b> para ${esc(e.para)}? O e-mail não sai, e o registro do agendamento continua guardado.`,
    ()=>{S.modal=S.candId?mCand:null;mudar39(id,'POST','/api/email/agendados/'+id+'/cancelar',undefined,x=>`Retorno agendado cancelado: "${x.assunto}"`);});}
function editar39(id){const e=acharEnvio39(id);if(!e)return;
  const volta=S.modal;S.ed39={id,assunto:e.assunto,corpo:e.corpo};S.q39={op:e.situacao==='parado'?'7':'manter',data:''};
  S.modal=()=>{const x=acharEnvio39(id)||e;return `<div class="ov"><div class="mod"><div class="modh"><h2>Retorno agendado</h2><button class="x" onclick="S.modal=null;render()">×</button></div><div class="modb">
    <div class="fld"><label>Para</label><input class="in" value="${esc(x.para)}" readonly></div>
    <div class="fld" style="margin-top:8px"><label>Assunto</label><input class="in" id="ed39_a" value="${esc(S.ed39.assunto)}" oninput="S.ed39.assunto=this.value"></div>
    <div class="fld" style="margin-top:8px"><label>Mensagem</label><textarea class="in" id="ed39_c" rows="9" oninput="S.ed39.corpo=this.value">${esc(S.ed39.corpo)}</textarea></div>
    ${campoQuando39(S.q39,{manter:x.situacao==='parado'?null:fmtQuando39(x.enviarEm)})}
    ${x.usuarioId!==S.user?`<div class="note">Este e-mail sai do Gmail de ${esc(quem39(x.usuarioId))}, que agendou.</div>`:''}</div>
    <div class="modf"><button class="btn" onclick="S.modal=null;render()">Fechar sem mudar</button><button class="btn pri" onclick="salvarEd39()">Salvar</button></div></div></div>`;};
  render();}
async function salvarEd39(){const s=S.ed39,q=S.q39;if(!s)return;
  if(dia39(q)===''){toast('Escolha uma data válida');return;}
  const corpo={assunto:s.assunto,corpo:s.corpo,...(q.op==='manter'?{}:corpoQuando39(q))};
  const ok=await mudar39(s.id,'PATCH','/api/email/agendados/'+s.id,corpo,x=>q.op==='agora'?`Retorno agendado mandado sair agora: "${x.assunto}"`:`Retorno agendado alterado: sai ${fmtQuando39(x.enviarEm)}, "${x.assunto}"`);
  if(ok){S.ed39=null;S.modal=S.candId?mCand:null;render();}}
function verParados39(){
  S.modal=()=>{const a=AG39.avisos||{meus:[],equipe:[]};
    return `<div class="ov"><div class="mod"><div class="modh"><h2>Retornos agendados parados</h2><button class="x" onclick="fechar()">×</button></div><div class="modb">
    <div class="mini" style="margin-bottom:8px">Estes e-mails não saíram e não vão sair sozinhos. Para cada um, escolha: enviar agora, mudar a data ou cancelar.</div>
    ${a.meus.length?`<h3>Seus</h3>${a.meus.map(e=>linhaEnvio39(e,{comCand:true})).join('')}`:''}
    ${a.equipe.length?`<h3>Do time</h3>${a.equipe.map(e=>linhaEnvio39(e,{comCand:true})).join('')}`:''}
    ${!a.meus.length&&!a.equipe.length?'<div class="empty">Nenhum retorno parado.</div>':''}</div>
    <div class="modf"><button class="btn" onclick="fechar()">Fechar</button></div></div></div>`;};
  render();}

(function(){
  if(!SRV.ativo)return;
  const esperar=setInterval(()=>{if(!SRV.pronto)return;clearInterval(esperar);avisos39();},300);
  setInterval(()=>{if(SRV.pronto&&!document.hidden)avisos39();},5*60_000);

  // rejeição: escolher quando o e-mail sai (padrão: 7 dias)
  const _rj=rejeitarCand;
  rejeitarCand=function(id){S.q39={op:'7',data:''};_rj(id);if(!SRV.pronto||typeof S.modal!=='function')return;
    const _m=S.modal;S.modal=()=>{let h=_m();const sit=G35.sit||{};if(!sit.conectado)return h;
      const i=h.indexOf('id="rj_e"'),f=i<0?-1:h.indexOf('</label>',i);if(f<0)return h;
      return h.slice(0,f+8)+campoQuando39(S.q39)+h.slice(f+8);};
    render();};
  const _cr=confirmarRej;
  confirmarRej=async function(id){
    const caixa=document.getElementById('rj_e'),q=S.q39||{op:'agora'};
    if(!SRV.pronto||!caixa||!caixa.checked||q.op==='agora'||!g35Pronto())return _cr(id);
    if(dia39(q)===''){toast('Escolha uma data a partir de amanhã para o retorno');return;}
    const c=cand(id),assunto=($('#rj_a').value||'').trim(),corpo=$('#rj_c').value;
    caixa.checked=false;await _cr(id);   // registra a rejeição sem enviar
    const r=await agendar39(c,assunto,corpo,q,'rejeicao');
    if(r.ok){toast(`Rejeitada. Retorno agendado para ${fmtQuando39(r.envio.enviarEm)}`);render();return;}
    g35Modal(c,{cid:c.id,modelo:'',assunto,corpo});toast('Rejeição registrada, mas o retorno não foi agendado: '+r.erro);};

  // janela de feedback (Matriz, etapa "não selecionado" e nova tentativa): escolher quando sai
  const _gm=g35Modal;
  g35Modal=function(c,rasc){if(!rasc||!S.q39)S.q39={op:'7',data:''};_gm(c,rasc);
    const _m=S.modal;S.modal=()=>{let h=_m();const sit=G35.sit||{};if(!sit.conectado)return h;
      h=h.replace('<div class="note">',campoQuando39(S.q39)+'<div class="note">');
      return h.replace('onclick="g35EnviarModal()">Enviar pelo Gmail</button>',`onclick="enviarOuAgendar39()">${S.q39.op==='agora'?'Enviar pelo Gmail':'Agendar retorno'}</button>`);};
    render();};

  // ficha: retornos em aberto do candidato, no topo
  const _mc=mCand;
  mCand=function(){let h=_mc();const c=cand(S.candId);if(!c||!SRV.pronto)return h;
    if(AG39.porCand[c.id]===undefined){AG39.porCand[c.id]=null;carregar39(c.id);}
    const abertos=(AG39.porCand[c.id]||[]).filter(e=>e.situacao==='agendado'||e.situacao==='parado');
    if(!abertos.length)return h;
    const bloco=`<div class="note ag39"><b>Retorno agendado</b>${abertos.map(e=>linhaEnvio39(e)).join('')}</div>`;
    const i=h.indexOf('<div class="modb">');return i<0?h:h.slice(0,i+18)+bloco+h.slice(i+18);};
  const _ab=abrirCand;
  abrirCand=function(id){AG39.porCand[id]=undefined;return _ab.apply(this,arguments);};

  // aviso no topo: retornos parados (seus; e do time, para a Master) e Gmail desconectado com retornos na fila
  const _r=render;
  render=function(){const r=_r.apply(this,arguments);const a=AG39.avisos,ct=document.getElementById('ct');
    if(!a||!ct||ct.querySelector('.av39'))return r;
    const partes=[];
    if(a.meus.length)partes.push(`${a.meus.length===1?'1 retorno agendado seu está parado':a.meus.length+' retornos agendados seus estão parados'}`);
    if(a.equipe.length)partes.push(`${a.equipe.length===1?'1 retorno agendado do time está parado':a.equipe.length+' retornos agendados do time estão parados'}`);
    const n=a.meus.length+a.equipe.length;
    let h=partes.length?`<b>Atenção:</b> ${partes.join(' e ')}. ${n===1?'Ele não sai sozinho.':'Eles não saem sozinhos.'} <button class="btn sm" onclick="verParados39()">Ver e resolver</button>`:'';
    if(a.agendadosSemGmail)h+=`${h?'<br>':''}<b>Seu Gmail está desconectado</b> e você tem ${a.agendadosSemGmail===1?'1 retorno agendado':a.agendadosSemGmail+' retornos agendados'}. Conecte em Minha área, senão eles vão parar. <button class="btn sm" onclick="S.view='minha';S.vagaId=null;render()">Ir para Minha área</button>`;
    if(h){const d=document.createElement('div');d.className='note av39';d.innerHTML=h;ct.prepend(d);}
    return r;};
})();
async function enviarOuAgendar39(){
  const q=S.q39||{op:'agora'};if(q.op==='agora')return g35EnviarModal();
  if(AG39.ocupado)return;const e=S.em35,c=e&&cand(e.cid);if(!c)return;
  if(dia39(q)===''){toast('Escolha uma data a partir de amanhã');return;}
  AG39.ocupado=true;toast('Agendando…');
  const r=await agendar39(c,String(e.assunto||'').trim(),e.corpo,q,c.rej?'rejeicao':'feedback');AG39.ocupado=false;
  if(!r.ok){toast(r.erro);return;}
  S.em35=null;fechar();toast(`Retorno agendado para ${fmtQuando39(r.envio.enviarEm)}`);}
