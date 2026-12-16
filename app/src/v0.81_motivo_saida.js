// ===================== v0.81: motivo da saída no Controle e monitoramento =====================
// Pedido da Gabu (16/12): quando "Saiu?" = Sim, ter ao lado um campo para o motivo da saída. Não é obrigatório.
// Fica em v.fechamento.saiuObs e vai para o histórico da vaga quando muda.

(function(){const _s=secao79;secao79=function(v){const h=_s.apply(this,arguments),f=v.fechamento||{},sim=(f.saiu||'Não')==='Sim';
  const marca='o monitoramento para.</div></div>';if(!h.includes(marca))return h;
  return h.replace(marca,marca+`<div class="fld" id="f81box" style="grid-column:span 2;${sim?'':'display:none'}"><label>Motivo da saída / observação <span class="mini">(opcional)</span></label>
    <textarea class="in" name="f81obs" rows="2" placeholder="Ex.: pediu desligamento por proposta de outra empresa; não se adaptou à cultura">${esc(f.saiuObs||'')}</textarea></div>`);};})();

(function(){const _c=cont79;cont79=function(){const r=_c.apply(this,arguments);
  const fv=document.getElementById('fv'),s=fv&&fv.querySelector('[name=f79saiu]'),b=fv&&fv.querySelector('#f81box');
  if(s&&b)b.style.display=s.value==='Sim'?'':'none';return r;};})();

(function(){const _s=salvarVaga9;salvarVaga9=function(e,id){const fd=new FormData(e.target),tem=fd.has('f81obs'),o=String(fd.get('f81obs')||'').trim();
  const r=_s.apply(this,arguments);
  try{const v=id&&vagaById(id);if(v&&tem&&!S.modal){const f=v.fechamento||{};
    if((f.saiuObs||'')!==o){v.fechamento=Object.assign(f,{saiuObs:o});logV(v,o?`Controle e monitoramento: motivo da saída "${o}"`:'Controle e monitoramento: motivo da saída apagado');}}}catch(err){}
  return r;};})();
