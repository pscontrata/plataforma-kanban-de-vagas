// ===================== v0.40: rejeitar x agendar retorno, com tags no card =====================
// Pedido da Gabu (09/12), aprovado com "pode seguir":
// - Ninguém some do Kanban: rejeitado continua na coluna, com tag VERMELHA ("Rejeitada" + situação do retorno).
// - Novo botão "Agendar retorno" na ficha: para quem fica em espera (vaga paralisada, não passou de uma etapa para a
//   outra) sem ser rejeitado. O card ganha tag AMARELA ("Retorno agendado 16/12", depois "Retorno enviado 16/12").
// - A tag amarela sai quando o card muda de coluna (o histórico guarda tudo); se o e-mail ainda não tinha saído,
//   o servidor não envia e marca como parado.
// - Rejeitar sem marcar o e-mail de feedback: aviso com "Voltar e marcar" ou "Rejeitar sem e-mail".
// - Modelo de e-mail escolhido na própria janela; 3 modelos prontos (Configurações › Modelos de e-mail).
// - Motivos de rejeição editáveis em Configurações › Modelos de e-mail; acrescentado "Não foi bem no teste".
// A situação do retorno fica no candidato (c.retorno = {situacao, em, envioId}); o servidor atualiza quando sai ou para.

const ASSINATURA40='\n\nUm abraço,\n{{recrutadora}}\nPS Contrata';
const MODELOS40=[
  {id:'rej_muitos',nome:'Feedback: muitos candidatos (currículo no banco)',assunto:'Processo seletivo {{vaga}}: retorno da PS Contrata',
   corpo:'Olá, {{nome}}.\n\nObrigada pelo seu tempo e pelo interesse na vaga de {{vaga}}. Recebemos muitos candidatos para esta posição e, junto com o cliente, refinamos o perfil buscado. Desta vez você não seguiu no processo.\n\nSeu currículo continua no nosso banco de talentos e, assim que surgir uma oportunidade aderente ao seu perfil, entramos em contato. Muito obrigada!'+ASSINATURA40},
  {id:'vaga_paralisada',nome:'Feedback: vaga paralisada',assunto:'Processo seletivo {{vaga}}: retorno da PS Contrata',
   corpo:'Olá, {{nome}}.\n\nObrigada pelo seu tempo e pelo interesse na vaga de {{vaga}}. O cliente optou por paralisar este processo seletivo por enquanto. Se a vaga for retomada, entramos em contato com você.\n\nSeu currículo continua no nosso banco de talentos.'+ASSINATURA40}];
const MOTIVO_NOVO40='Não foi bem no teste';

// ---- situação do retorno no candidato ----
const dataCurta40=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'});};
function marcarRetorno40(c,situacao,envio){if(!c)return;
  c.retorno={situacao,em:envio&&envio.enviarEm?envio.enviarEm:new Date().toISOString(),envioId:envio?envio.id:null};}
function textoRetorno40(r){if(!r)return '';
  return r.situacao==='agendado'?`retorno agendado ${dataCurta40(r.em)}`:r.situacao==='enviado'?`retorno enviado ${dataCurta40(r.em)}`:r.situacao==='parado'?'retorno parado':'';}
function tagCard40(c){
  const t=textoRetorno40(c.retorno);
  if(c.rej)return `<span class="tag40 tag40v" title="${esc(c.rej.motivo||'')}">Rejeitada · ${t||'sem retorno'}</span>`;
  if(t)return `<span class="tag40 tag40a">${t.charAt(0).toUpperCase()+t.slice(1)}</span>`;
  return '';}

// ---- padrões novos (uma vez, por quem pode mudar configurações; só acrescenta) ----
function padroes40(){
  if(!SRV.ativo||!SRV.pronto||!(SRV.perms&&SRV.perms.config)||CONFIG.padroes40)return;
  MODELOS40.forEach(m=>{if(!CONFIG.modelosEmail.some(x=>x.id===m.id))CONFIG.modelosEmail.push({...m});});
  if(!CONFIG.motivosRejeicao.includes(MOTIVO_NOVO40))CONFIG.motivosRejeicao.splice(1,0,MOTIVO_NOVO40);
  CONFIG.padroes40=true;audit('Modelos de e-mail de retorno e motivo "Não foi bem no teste" acrescentados');render();}

// ---- janela da rejeição: modelo de e-mail e aviso de e-mail não marcado ----
function modeloRej40(cid,mid){const c=cand(cid),m=CONFIG.modelosEmail.find(x=>x.id===mid);if(!c||!m)return;
  const a=$('#rj_a'),b=$('#rj_c');if(a)a.value=g35Preencher(m.assunto,c);if(b)b.value=g35Preencher(m.corpo,c);}
function avisoSemEmail40(id){
  const mb=document.querySelector('.ov .modb');if(!mb||mb.querySelector('.semEm40'))return;
  const d=document.createElement('div');d.className='note semEm40';
  d.innerHTML=`<b>Você não marcou para enviar o e-mail de feedback.</b> O retorno ao candidato é obrigatório.
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn pri sm" type="button" onclick="voltarMarcar40()">Voltar e marcar</button>
    <button class="btn sm" type="button" onclick="S.semEmail40=true;confirmarRej('${id}')">Rejeitar sem e-mail</button></div>`;
  mb.appendChild(d);d.scrollIntoView({block:'nearest'});}
function voltarMarcar40(){const cx=$('#rj_e');if(cx){cx.checked=true;cx.dispatchEvent(new Event('change',{bubbles:true}));cx.scrollIntoView({block:'center'});}
  const w=document.querySelector('.semEm40');if(w)w.remove();}

// ---- Agendar retorno (sem rejeitar) ----
function agendarRetorno40(id){const c=cand(id);if(!c)return;
  if(!c.email){toast('Cadastre o e-mail do candidato na ficha para agendar o retorno.');return;}
  S.retorno40=true;g35Modal(c);}

// ---- Configurações: motivos de rejeição ----
function motivosPainel40(){const l=CONFIG.motivosRejeicao;
  return `<div class="panel"><h2>Motivos de rejeição</h2><div class="mini" style="margin-bottom:8px">Aparecem na janela de rejeição e no funil da vaga. Mudar ou tirar um motivo não muda as rejeições já registradas.</div>
   ${l.map((m,i)=>`<div class="row" style="gap:8px;margin-bottom:6px"><input class="in" value="${esc(m)}" onchange="motivoMudar40(${i},this.value)"><button class="btn sm red" onclick="motivoTirar40(${i})">Tirar</button></div>`).join('')}
   <button class="btn" onclick="motivoNovo40()">+ Novo motivo</button></div>`;}
function motivoMudar40(i,v){v=String(v||'').trim();const l=CONFIG.motivosRejeicao;if(!v||i<0||i>=l.length)return render();
  if(l.some((x,j)=>j!==i&&x===v)){toast('Esse motivo já existe');return render();}
  audit(`Motivo de rejeição alterado: ${l[i]} → ${v}`);l[i]=v;render();}
function motivoTirar40(i){const m=CONFIG.motivosRejeicao[i];if(m==null)return;
  if(CONFIG.motivosRejeicao.length<=1){toast('Precisa ficar pelo menos um motivo');return;}
  confirmar(`Tirar o motivo <b>${esc(m)}</b> da lista? As rejeições já registradas com ele continuam como estão.`,()=>{
    const j=CONFIG.motivosRejeicao.indexOf(m);if(j>=0)CONFIG.motivosRejeicao.splice(j,1);audit(`Motivo de rejeição retirado: ${m}`);S.modal=null;render();});}
function motivoNovo40(){let n='Novo motivo',k=2;while(CONFIG.motivosRejeicao.includes(n))n='Novo motivo '+(k++);CONFIG.motivosRejeicao.push(n);render();}

(function(){
  // card: tag vermelha (rejeitada) ou amarela (retorno), e rejeitado visível na coluna
  const _cc=cardCand;
  cardCand=function(c){const h=_cc.apply(this,arguments),t=tagCard40(c);if(!t)return h;
    return h.replace('<div class="nm">',`<div class="tags40">${t}</div><div class="nm">`);};
  const _tk=tKanban;
  tKanban=function(v,cs){const g=S.showRej;S.showRej=!S.ocultarRej40;let h;try{h=_tk(v,cs);}finally{S.showRej=g;}
    return h.replace('onchange="S.showRej=this.checked;render()"> Mostrar rejeitados','onchange="S.ocultarRej40=!this.checked;render()"> Mostrar rejeitados');};

  // mudar de coluna tira a tag do retorno (e, se o e-mail ainda não saiu, o servidor não envia)
  const _mv=moverCand;
  moverCand=function(id,et){const c=cand(id),r=c&&c.retorno,antes=c&&c.etapa;
    const x=_mv.apply(this,arguments);
    if(c&&r&&c.etapa!==antes&&['agendado','enviado','parado'].includes(r.situacao)){
      const pend=r.situacao==='agendado';c.retorno={...r,situacao:'retirado'};
      logC(c,pend?'Tag de retorno retirada ao mover o card: o retorno agendado não vai sair':'Tag de retorno retirada ao mover o card');
      if(pend)toast('O card mudou de etapa: o retorno agendado não vai sair. Se quiser enviar, veja na ficha.');
      if(typeof AG39!=='undefined')AG39.porCand[id]=undefined;render();}
    return x;};

  if(!SRV.ativo)return;   // o resto depende do servidor (Gmail e agendamento)
  const esperar=setInterval(()=>{if(!SRV.pronto)return;clearInterval(esperar);padroes40();},500);

  // a situação do retorno acompanha o que acontece com o envio
  const _ag=agendar39;
  agendar39=async function(c,assunto,corpo,q,origem){const r=await _ag.apply(this,arguments);
    if(r.ok){marcarRetorno40(c,'agendado',r.envio);render();}return r;};
  const _en=g35Enviar;
  g35Enviar=async function(c){const r=await _en.apply(this,arguments);if(r.ok){marcarRetorno40(c,'enviado',null);render();}return r;};
  const _car=carregar39;
  carregar39=async function(cid){await _car.apply(this,arguments);
    const c=cand(cid),l=AG39.porCand[cid];if(!c||!c.retorno||!c.retorno.envioId||!Array.isArray(l))return;
    const e=l.find(x=>x.id===c.retorno.envioId);if(!e||c.retorno.situacao==='retirado')return;
    const sit=e.situacao==='cancelado'?'cancelado':e.situacao==='enviando'?'agendado':e.situacao;
    const em=e.situacao==='enviado'&&e.enviadoEm?e.enviadoEm:e.enviarEm;
    if(sit!==c.retorno.situacao||em!==c.retorno.em){c.retorno={...c.retorno,situacao:sit,em};render();}};

  // ficha: botão "Agendar retorno" ao lado de Rejeitar (e de Desfazer rejeição)
  const _mc=mCand;
  mCand=function(){let h=_mc();const c=cand(S.candId);if(!c||!c.etapa)return h;
    const b=`<button class="btn" onclick="agendarRetorno40('${c.id}')">Agendar retorno</button>`;
    if(h.includes(`onclick="rejeitarCand('${c.id}')">Rejeitar</button>`))
      return h.replace(`<button class="btn red" onclick="rejeitarCand('${c.id}')">Rejeitar</button>`,b+`<button class="btn red" onclick="rejeitarCand('${c.id}')">Rejeitar</button>`);
    return h.replace(`onclick="desfazerRej('${c.id}')">Desfazer rejeição</button>`,`onclick="desfazerRej('${c.id}')">Desfazer rejeição</button>${b}`);};

  // janela de feedback aberta por "Agendar retorno": título próprio
  const _gm=g35Modal;
  g35Modal=function(c,rasc){const ret=!!S.retorno40;S.retorno40=false;_gm(c,rasc);if(!ret)return;
    const _m=S.modal;S.modal=()=>_m().replace(/<h2>Enviar feedback para ([\s\S]*?)\?<\/h2>/,'<h2>Agendar retorno para $1</h2>');render();};

  // rejeição: escolher o modelo de e-mail
  const _rj=rejeitarCand;
  rejeitarCand=function(id){S.semEmail40=false;_rj(id);if(typeof S.modal!=='function')return;
    const c=cand(id),_m=S.modal;
    S.modal=()=>{const h=_m().replace('apagada, para o funil mostrar em que etapa ela parou','com a tag vermelha "Rejeitada", para o funil mostrar em que etapa ela parou');if(!CONFIG.modelosEmail.length)return h;
      const sel=`<div class="fld"><label>Modelo de e-mail</label><select class="in" id="rj_mod" onchange="modeloRej40('${c.id}',this.value)">${CONFIG.modelosEmail.map(m=>`<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join('')}</select></div>`;
      return h.replace('<div class="fld"><label>Assunto</label>',sel+'<div class="fld" style="margin-top:6px"><label>Assunto</label>');};
    render();};

  // rejeitar sem marcar o e-mail: avisa antes
  const _cr=confirmarRej;
  confirmarRej=function(id){
    const cx=document.getElementById('rj_e');
    if(cx&&!cx.disabled&&!cx.checked&&!S.semEmail40){avisoSemEmail40(id);return;}
    S.semEmail40=false;return _cr.apply(this,arguments);};

  // Configurações › Modelos de e-mail: motivos de rejeição no fim
  const _ce=cEmail;
  cEmail=function(){return _ce()+(P('config')?motivosPainel40():'');};
})();

// mudar39 (v0.39) refeita para manter a tag do card em dia ao cancelar, editar ou mandar sair agora
mudar39=async function(id,metodo,url,corpo,ok){
  if(AG39.ocupado)return;AG39.ocupado=true;const e=acharEnvio39(id);
  const r=await srvApi(metodo,url,corpo);AG39.ocupado=false;
  const c=e&&cand(e.candidatoId);
  if(r.status!==200){toast((r.dados&&r.dados.erro)||'Não consegui agora. Tente de novo.');}
  else{const x=r.dados.envio;if(c&&ok)logC(c,ok(x));
    if(c&&c.retorno&&c.retorno.envioId===x.id&&c.retorno.situacao!=='retirado')c.retorno={...c.retorno,situacao:x.situacao==='cancelado'?'cancelado':'agendado',em:x.enviarEm};
    toast('Feito');}
  if(e){AG39.porCand[e.candidatoId]=null;carregar39(e.candidatoId);}avisos39();
  if(r.status===200&&corpo&&corpo.agora)setTimeout(()=>{if(e)carregar39(e.candidatoId);avisos39();},4000);
  return r.status===200;};
