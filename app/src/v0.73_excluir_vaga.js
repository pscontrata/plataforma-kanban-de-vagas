// ===================== v0.73: Master exclui vaga =====================
// Pedido da Gabu (15/12): não havia como excluir uma vaga (ex.: vaga de teste). Agora o Cadastro da vaga tem
// "Excluir vaga" (só a Master). Para confirmar, a pessoa digita o código da vaga; a tela diz quantas pessoas saem junto.
// No servidor a exclusão só marca a vaga e os candidatos como excluídos: tudo continua no histórico e dá para recuperar.

function excluirVaga73(id){
  const v=vagaById(id);if(!v||!podeCodigo63())return;
  const cs=CANDS.filter(c=>c.vagaId===id),kb=cs.filter(c=>c.etapa).length,an=cs.reduce((n,c)=>n+((c.anot||[]).length),0);
  const num=String(v.codigo);
  S.ex73={id,txt:''};
  S.modal=()=>`<div class="ov"><div class="mod sm"><div class="modh"><h2>Excluir vaga</h2><button class="x" onclick="S.ex73=null;abrirFormVaga('${id}')">×</button></div>
   <div class="modb"><p>Excluir <b>${esc(cod(v))} · ${esc(v.titulo)}</b>${v.cliente?' ('+esc(v.cliente)+')':''}?</p>
    <p>${cs.length?`Saem junto <b>${cs.length}</b> pessoa(s) desta vaga${kb?` (${kb} no Kanban)`:''}${an?`, com ${an} anotação(ões)`:''}.`:'A vaga não tem nenhuma pessoa.'}</p>
    <div class="note" style="margin:8px 0">Nada se perde de verdade: a vaga e as pessoas ficam guardadas no histórico do servidor e podem ser recuperadas se for preciso.</div>
    <div class="fld"><label>Para confirmar, digite o código da vaga (${esc(num)})</label>
     <input class="in" id="ex73" inputmode="decimal" autocomplete="off" value="${esc(S.ex73?S.ex73.txt:'')}" oninput="S.ex73.txt=this.value;document.getElementById('ex73b').disabled=this.value.trim().replace(',','.')!=='${esc(num)}'"></div></div>
   <div class="modf"><button class="btn" onclick="S.ex73=null;abrirFormVaga('${id}')">Cancelar</button>
    <button class="btn pri red73" id="ex73b" disabled onclick="excluirVaga73ok('${id}')">Excluir vaga</button></div></div></div>`;
  render();setTimeout(()=>{const i=document.getElementById('ex73');if(i)i.focus();},50);
}
function excluirVaga73ok(id){
  const v=vagaById(id);if(!v||!podeCodigo63())return;
  const t=String(S.ex73&&S.ex73.txt||'').trim().replace(',','.');if(t!==String(v.codigo)){toast('Digite o código da vaga para confirmar');return;}
  const cs=CANDS.filter(c=>c.vagaId===id);
  cs.forEach(c=>CANDS.splice(CANDS.indexOf(c),1));
  VAGAS.splice(VAGAS.indexOf(v),1);
  audit(`Excluiu a vaga ${cod(v)} · ${v.titulo}${cs.length?` (com ${cs.length} pessoa(s))`:''}`);
  S.ex73=null;S.modal=null;if(S.view==='vaga'&&S.vagaId===id){S.vagaId=null;S.view='cadastro';}
  if(typeof salvar==='function')try{salvar();}catch(e){}
  toast('Vaga excluída');render();
}

(function(){
  const _a=abrirFormVaga;
  abrirFormVaga=function(id){
    _a.apply(this,arguments);const m=S.modal;
    if(!id||typeof m!=='function'||!podeCodigo63()||!vagaById(id))return;
    S.modal=()=>m().replace(/<div class="modf">(?![^]*<div class="modf">)/,`<div class="modf"><button class="btn red73" style="margin-right:auto" onclick="excluirVaga73('${id}')">Excluir vaga</button>`);
    render();
  };
})();
