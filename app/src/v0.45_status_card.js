// ===================== v0.45: status do hunting no card em todas as etapas (F3, Gabu 10/12/2026) =====================
// O status que a pessoa tinha no hunting continua no card depois que ela vai para o Kanban, e pode ser trocado
// em qualquer etapa. Decisão da Gabu: cada status vermelho diz quem decidiu.
//  - "Candidato desistiu" (ex.: salário, não aceita PJ): a pessoa fica com a tag vermelha "Desistiu · <status>",
//    sem retorno (foi ela quem saiu).
//  - "PS reprova" (ex.: senioridade abaixo ou acima): abre a rejeição de sempre, com motivo e retorno ao candidato.
// Configurações › Status do hunting ganha a coluna "Quem decidiu". Os nomes dos status não mudam (só acrescenta).
const QUEM45={candidato:'Candidato desistiu',ps:'PS reprova'};
// padrão pelos nomes que já existem; quem mexer em Configurações manda
const QUEM_PADRAO45={'Sem interesse do candidato':'candidato','Não avalia localidade':'candidato','Não avalia modelo de contratação':'candidato',
  'Não avalia movimentação':'candidato','Desistiu por salário':'candidato','Desistiu por outro motivo':'candidato',
  'Abaixo da faixa':'ps','Acima da faixa':'ps','Reprovação técnica':'ps','Senioridade abaixo':'ps','Senioridade acima':'ps'};
const NOVOS45=[{nome:'Desistiu por salário',cor:'vermelho',quem:'candidato'},{nome:'Desistiu por outro motivo',cor:'vermelho',quem:'candidato'}];
const statusDe45=nome=>CONFIG.statusRascunho.find(s=>s.nome===nome);
function quem45(nome){const s=statusDe45(nome);if(s&&s.quem!==undefined)return s.quem;return stCor(nome)==='vermelho'?(QUEM_PADRAO45[nome]||''):'';}
const nomeStatus45=st=>st===ST_MOVE?'Ok':st;

// status novos: uma vez, por quem pode mudar configurações (só acrescenta, nunca apaga)
function padroes45(){
  if(CONFIG.padroes45)return;
  if(SRV.ativo&&(!SRV.pronto||!(SRV.perms&&SRV.perms.config)))return;
  NOVOS45.forEach(n=>{if(!statusDe45(n.nome))CONFIG.statusRascunho.push({...n});});
  CONFIG.padroes45=true;try{audit('Status "Desistiu por salário" e "Desistiu por outro motivo" acrescentados ao hunting');}catch(e){}}

// Trocar o status de quem já está no Kanban
function stKanban45(id,val){const c=cand(id);if(!c)return;const v=vagaById(c.vagaId),antes=c.status;
  if(val===antes)return;
  const q=val&&stCor(val)==='vermelho'?quem45(val):'';
  c.status=val;logC(c,`Status: ${nomeStatus45(val)||'(vazio)'}`);
  if(q==='candidato'){
    c.rej={por:U().nome,data:agora(),etapa:c.etapa,motivo:'Declinou / desistiu',obs:val,desistiu:true};
    logC(c,`Desistiu na etapa ${nomeEt(v,c.etapa)} (${val}). Sem retorno: foi a pessoa que saiu`);
    syncVaga(v);render();toast('Marcada como desistência: tag vermelha, sem retorno');return;}
  if(c.rej&&c.rej.desistiu&&q!=='candidato'){delete c.rej;logC(c,'Desistência desfeita');syncVaga(v);}
  if(q==='ps'&&!c.rej){render();rejeitarCand(id);
    setTimeout(()=>{const o=document.getElementById('rj_o');if(o&&!o.value)o.value=val;},0);return;}
  render();}

// Card do Kanban: o status aparece e pode ser trocado ali mesmo
(function(){
  const _cc=cardCand;
  cardCand=function(c){let h=_cc.apply(this,arguments);if(!c||!c.etapa)return h;
    const st=c.status||'',cor=stCor(st),vis=nomeStatus45(st);
    const ops=`<option value="">Status</option>`+CONFIG.statusRascunho.map(s=>`<option value="${esc(s.nome)}" ${s.nome===st?'selected':''}>${esc(nomeStatus45(s.nome))}${s.cor==='vermelho'&&quem45(s.nome)?' ('+(quem45(s.nome)==='candidato'?'desistiu':'PS reprova')+')':''}</option>`).join('')
      +(st&&!statusDe45(st)?`<option value="${esc(st)}" selected>${esc(vis)}</option>`:'');
    const bloco=`<div class="st45" onclick="event.stopPropagation()" onmousedown="event.stopPropagation()" draggable="false">
      <select class="in" title="Status da pessoa (o mesmo do hunting)" style="${cor?'border-color:'+COR_HST[cor]+';':''}" onchange="stKanban45('${c.id}',this.value)">${ops}</select></div>`;
    if(c.rej&&c.rej.desistiu)h=h.replace(`Rejeitada por ${esc(c.rej.por)} · ${esc(c.rej.motivo)}`,`Desistência registrada por ${esc(c.rej.por)} · sem retorno`);
    const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+bloco+h.slice(i);};
  // tag: desistência tem texto próprio e nunca fala em retorno
  const _tg=tagCard40;
  tagCard40=function(c){if(c&&c.rej&&c.rej.desistiu)return `<span class="tag40 tag40v" title="Foi a pessoa que desistiu: sem retorno">${(st=>/^desist/i.test(st)?esc(st):'Desistiu · '+esc(st))(nomeStatus45(c.status||c.rej.obs||''))}</span>`;return _tg(c);};
  // Configurações › Status do hunting: coluna "Quem decidiu" para os vermelhos
  const _cs=cStatus;
  cStatus=function(){let h=_cs();
    CONFIG.statusRascunho.forEach((s,i)=>{const alvo=`<button class="btn sm red" onclick="CONFIG.statusRascunho.splice(${i},1);render()">Remover</button>`;
      const q=quem45(s.nome);
      const sel=s.cor==='vermelho'?`<select class="in" title="Quem decidiu" onchange="CONFIG.statusRascunho[${i}].quem=this.value;render()">${[['candidato',QUEM45.candidato+' (tag vermelha, sem retorno)'],['ps',QUEM45.ps+' (rejeita e manda retorno)'],['','Só registra']].map(([a,b])=>`<option value="${a}" ${a===q?'selected':''}>${b}</option>`).join('')}</select>`:'<span style="flex:0 0 auto;min-width:10px"></span>';
      h=h.replace(alvo,sel+alvo);});
    return h.replace('<h2>Status do hunting (lista Hunting / Inscrições ativas)</h2>','<h2>Status do hunting</h2><div class="mini" style="margin:-4px 0 8px">O status acompanha a pessoa em todas as etapas do Kanban. Nos vermelhos, "Quem decidiu" define o que acontece no Kanban: desistência fica com a tag vermelha sem retorno; reprovação da PS abre a rejeição com retorno.</div>');};
  // dados prontos: acrescenta os status novos
  const _r=render;render=function(){try{padroes45();}catch(e){}return _r.apply(this,arguments);};
})();
