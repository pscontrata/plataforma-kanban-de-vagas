// v0.86 · Status do SLA2 no cadastro com Cancelado, Perdido e Paralisado (pedido da Gabu, 17/12/2026).
// Antes o campo só aceitava Atingido e Atrasado (ajuste à mão). As três opções novas não ficam guardadas
// como "status fixado": elas levam a vaga para a etapa certa (Cancelada ou Paralisada), pelo mesmo caminho
// do Pipeline, que pede o motivo, registra no histórico e encerra o link de inscrição. Assim cadastro,
// Pipeline e relatórios mostram sempre a mesma coisa. Perdido = Cancelada com situação "Perda".
const ENC86={Cancelado:{tipo:'cancelada',perda:false},Perdido:{tipo:'cancelada',perda:true},Paralisado:{tipo:'paralisada',perda:false}};
const etapaTipo86=tipo=>{const e=(CONFIG.etapasVaga||[]).find(x=>x.tipo===tipo);return e?e.id:tipo;};
function encAtual86(v){if(!v)return '';const t=etapaV(v.etapa).tipo;
  if(t==='cancelada')return v.situacao==='Perda'?'Perdido':'Cancelado';if(t==='paralisada')return 'Paralisado';return '';}

const _abrirFormVaga86=abrirFormVaga;
abrirFormVaga=function(id){_abrirFormVaga86(id);const m=S.modal;if(typeof m!=='function')return;const v=id?vagaById(id):null,atual=encAtual86(v);
  S.modal=()=>{let h=m();
    h=h.replace(/(<select class="in" name="sla2Fixo"[^>]*>)([^]*?)(<\/select>)/,(t,a,ops,b)=>{
      if(atual)ops=ops.replace(/ selected/g,'');
      const novas=Object.keys(ENC86).map(o=>`<option value="${o}" ${atual===o?'selected':''}>${o}</option>`).join('');
      return a+'<optgroup label="Ajuste à mão">'+ops.replace(/<option value="">[^<]*<\/option>/,'')+'</optgroup><optgroup label="Encerramento da vaga">'+novas+'</optgroup>'+b;});
    // a opção "Automático pelas datas" fica no topo, fora dos grupos
    h=h.replace('<optgroup label="Ajuste à mão">','<option value="">Automático pelas datas</option><optgroup label="Ajuste à mão">');
    return h;};
  render();const fv=document.getElementById('fv');if(fv)slaStatusVivo(fv);};

const _slaStatusVivo86=slaStatusVivo;
slaStatusVivo=function(f){_slaStatusVivo86(f);if(!f||!f.sla2Fixo)return;const fx=f.sla2Fixo.value,el=document.getElementById('sla2Auto'),j=document.getElementById('sla2JustBox');
  const id=(f.getAttribute('onsubmit')||'').match(/salvarVaga9\(event,'([^']*)'\)/),v=id&&id[1]?vagaById(id[1]):null,atual=encAtual86(v);
  if(ENC86[fx]){if(j)j.style.display='none';
    if(el)el.innerHTML=fx===atual?`A vaga já está ${fx==='Paralisado'?'paralisada':fx==='Perdido'?'cancelada como perda':'cancelada'}.`
      :`Ao salvar, a vaga vai para a etapa ${ENC86[fx].tipo==='paralisada'?'Paralisada':'Cancelada'}${ENC86[fx].perda?' como perda':''} e o motivo será pedido.`;}
  else if(atual&&el)el.innerHTML+=`<br>Esta vaga está ${atual.toLowerCase()}: para reabrir, mude a etapa no Pipeline.`;};

const _salvarVaga86=salvarVaga9;
salvarVaga9=function(e,id){const f=e.target,sel=f&&f.sla2Fixo,fx=sel?String(sel.value||''):'',alvo=ENC86[fx];
  if(!alvo)return _salvarVaga86(e,id);
  const v0=id?vagaById(id):null;
  // o status fixado à mão continua o que era; a escolha nova vira mudança de etapa
  const guard=(v0&&v0.sla2Fixo)||'';sel.value=guard;if(sel.value!==guard)sel.value='';
  const antes=VAGAS.length,mod=S.modal;
  _salvarVaga86(e,id);
  if(S.modal===mod&&document.getElementById('fv')){sel.value=fx;return;} // não salvou (campo faltando)
  const v=id?vagaById(id):(VAGAS.length>antes?VAGAS[VAGAS.length-1]:null);if(!v)return;
  const t=etapaV(v.etapa).tipo,et=etapaTipo86(alvo.tipo);
  if(t===alvo.tipo){ // já está na etapa: só acerta perda/cancelamento
    if(alvo.tipo==='cancelada'){const era=v.situacao==='Perda';
      if(alvo.perda&&!era){v.situacao='Perda';logV(v,'Status da vaga: Cancelada → Perda (pelo cadastro)');}
      else if(!alvo.perda&&era){v.situacao='Normal';logV(v,'Status da vaga: Perda → Cancelada (pelo cadastro)');}}
    render();return;}
  window.__sit86={id:v.id,et,perda:alvo.perda};S.modal=null;moverVaga(v.id,et,false);};
// a situação (Perda ou não) só muda quando a vaga de fato chega na etapa (o motivo pode ser cancelado no meio)
const _moverVaga86=moverVaga;
moverVaga=function(id,et,forcar,motivo){_moverVaga86(id,et,forcar,motivo);const p=window.__sit86,v=vagaById(id);
  if(!p||p.id!==id||p.et!==et||!v)return;if(motivo==null&&v.etapa!==et)return; // ainda esperando o motivo
  window.__sit86=null;if(v.etapa!==et)return;
  if(p.perda&&v.situacao!=='Perda'){v.situacao='Perda';logV(v,'Situação: Perda (pelo cadastro)');render();}
  else if(!p.perda&&v.situacao==='Perda'){v.situacao='Normal';render();}};
