// ===================== v0.80: retorno manual (WhatsApp, telefone) =====================
// Pedido da Gabu (16/12): às vezes o retorno ao candidato é dado pelo WhatsApp, fora da plataforma. A pessoa ficava
// "Rejeitada · sem retorno" mesmo com o retorno dado. Agora:
// - na janela de Rejeitar há a opção "Retorno dado manualmente", com canal e data (substitui o e-mail);
// - na ficha há o botão "Retorno manual", para registrar depois (inclusive em quem já foi rejeitado);
// - o card mostra "Rejeitada · retorno via WhatsApp 16/12" (ou a tag amarela, se não foi rejeitada).
// Fica em c.retorno = {situacao:'manual', em, canal, por, obs}; tudo vai para o histórico do candidato.

const CANAIS80=['WhatsApp','Telefone','Pessoalmente','Outro'];
(function(){const _t=textoRetorno40;textoRetorno40=function(r){
  if(r&&r.situacao==='manual')return `retorno via ${r.canal||'WhatsApp'} ${dataCurta40(r.em)}`;return _t.apply(this,arguments);};})();

function marcarManual80(c,canal,data,obs){if(!c)return;
  const em=(data||hojeISO())+'T12:00:00-03:00';
  c.retorno={situacao:'manual',em,envioId:null,canal:canal||'WhatsApp',por:U().nome,obs:obs||''};
  logC(c,`Retorno dado manualmente via ${c.retorno.canal} em ${fmtD(data||hojeISO())}${obs?': '+obs:''}`);
  const v=vagaById(c.vagaId);if(v&&typeof syncVaga==='function')syncVaga(v);}

const campos80=(p)=>`<div class="grid3 man80">
   <div class="fld"><label>Canal</label><select class="in" id="${p}_can">${CANAIS80.map(x=>`<option>${x}</option>`).join('')}</select></div>
   <div class="fld"><label>Data do retorno</label><input class="in" type="date" id="${p}_dat" value="${hojeISO()}" max="${hojeISO()}"></div>
   <div class="fld"><label>O que foi dito (opcional)</label><input class="in" id="${p}_obs" placeholder="Ex.: avisei que seguimos com outro perfil"></div></div>`;

// ---- janela de rejeição: opção de retorno manual ----
function trocaMan80(cx){const b=document.getElementById('rjw_box');if(b)b.style.display=cx.checked?'':'none';
  if(cx.checked){const e=document.getElementById('rj_e');if(e&&e.checked){e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}));}
    const w=document.querySelector('.semEm40');if(w)w.remove();}}
(function(){
  const _rj=rejeitarCand;
  rejeitarCand=function(id){_rj(id);if(typeof S.modal!=='function')return;const c=cand(id);if(!c||!c.etapa)return;const _m=S.modal;
    S.modal=()=>{const h=_m(),i=h.indexOf('id="rj_e"'),f=i<0?-1:h.indexOf('</label>',i);if(f<0)return h;
      const bloco=`<label class="row" style="margin:8px 0 6px;gap:6px"><input type="checkbox" id="rj_w" onchange="trocaMan80(this)"> Retorno dado manualmente <span class="mini">(WhatsApp, telefone: não envia e-mail)</span></label>
        <div id="rjw_box" style="display:none">${campos80('rjw')}</div>`;
      return h.slice(0,f+8)+bloco+h.slice(f+8);};
    render();};
  const _cr=confirmarRej;
  confirmarRej=async function(id){const w=document.getElementById('rj_w');
    if(!w||!w.checked)return _cr.apply(this,arguments);
    const q=k=>(document.getElementById('rjw_'+k)||{}).value||'',canal=q('can'),data=q('dat'),obs=q('obs').trim();
    const e=document.getElementById('rj_e');if(e)e.checked=false;
    S.semEmail40=true;   // não mostra o aviso "você não marcou o e-mail": o retorno foi dado por outro canal
    const r=await _cr.apply(this,arguments);
    const c=cand(id);if(c&&c.rej){marcarManual80(c,canal,data,obs);toast(`Rejeitada · retorno via ${canal} registrado`);render();}
    return r;};
})();

// ---- ficha: botão "Retorno manual" ----
function retornoManual80(id){const c=cand(id);if(!c)return;const volta=S.candId?mCand:null;
  window.__man80Ok=()=>{const q=k=>(document.getElementById('rm80_'+k)||{}).value||'';
    if(!q('dat')){toast('Informe a data do retorno');return;}
    marcarManual80(c,q('can'),q('dat'),q('obs').trim());S.modal=volta;toast('Retorno manual registrado');render();};
  window.__man80Nao=()=>{S.modal=volta;render();};
  const r=c.retorno,atual=r&&r.situacao&&r.situacao!=='retirado'?textoRetorno40(r):'';
  S.modal=()=>`<div class="ov"><div class="mod"><div class="modh"><h2>Retorno manual para ${esc(primeiroNome(c.nome))}</h2><button class="x" onclick="__man80Nao()">×</button></div><div class="modb">
    <div class="mini" style="margin-bottom:8px">Use quando o retorno foi dado fora da plataforma (WhatsApp, telefone). Nenhum e-mail é enviado; fica registrado no histórico e na tag do card.${atual?`<br>Situação atual: <b>${esc(atual)}</b>.`:''}</div>
    ${campos80('rm80')}</div>
   <div class="modf"><button class="btn" onclick="__man80Nao()">Cancelar</button><button class="btn pri" onclick="__man80Ok()">Registrar retorno</button></div></div></div>`;
  render();}
(function(){const _mc=mCand;mCand=function(){const h=_mc();const c=cand(S.candId);if(!c||!c.etapa)return h;
  const alvo=`onclick="agendarRetorno40('${c.id}')">Agendar retorno</button>`;
  const bt=`<button class="btn" onclick="retornoManual80('${c.id}')" title="Retorno dado por WhatsApp ou telefone">Retorno manual</button>`;
  if(h.includes(alvo))return h.replace(alvo,alvo+bt);
  const rj=`<button class="btn red" onclick="rejeitarCand('${c.id}')">`;if(h.includes(rj))return h.replace(rj,bt+rj);
  return h.replace(/(onclick="desfazerRej\('[^']*'\)">[^<]*<\/button>)/,'$1'+bt);};})();
