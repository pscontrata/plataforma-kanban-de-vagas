// ===================== v0.43: subaba "Inscrições da vaga" (pedido da Gabu, 10/12/2026) =====================
// Quem se inscreve pela página da vaga entra numa subaba própria, antes do Kanban. A 1ª lista do Kanban fica só
// com o Hunting. Na subaba: avaliar, mandar para o Kanban (1ª etapa do modelo) ou rejeitar (mesma janela de
// rejeição do Kanban, com motivo e retorno). Quem já foi para o Kanban continua listado aqui, com a etapa.
// Nada muda nos dados: a inscrição continua sendo origem 'matriz', como sempre foi.
const ehInscricao43=c=>c.origem==='matriz';
const naFilaInsc43=c=>ehInscricao43(c)&&!c.etapa;                       // ainda não foi para o Kanban
const sitInsc43=c=>c.etapa?'kanban':(c.rej||c.matriz==='descartado')?'rejeitada':c.matriz==='incompleto'?'incompleta':'avaliar';
const SIT43={avaliar:['A avaliar','b-neu'],incompleta:['Incompleta','b-duv'],kanban:['No Kanban','b-sim'],rejeitada:['Rejeitada','b-nao']};
S.mf43=S.mf43||'avaliar';S.mq43=S.mq43||'';
ENTRADA.nome='Hunting';

function tInscricoes43(v,cs){
  const m=cs.filter(ehInscricao43).sort((a,b)=>(b.ord||0)-(a.ord||0)),vs=P('verSalario'),q=semAc(S.mq43||'');
  const bate=(c,k)=>k==='todos'||sitInsc43(c)===k||(k==='avaliar'&&sitInsc43(c)==='incompleta');   // "A avaliar" inclui as incompletas
  const n=k=>m.filter(c=>bate(c,k)).length;
  const lst=m.filter(c=>bate(c,S.mf43)&&(!q||semAc(c.nome||'').includes(q)));
  const k=(id,l)=>`<div class="kpi f ${S.mf43===id?'on':''}" onclick="S.mf43='${id}';render()"><div class="v">${n(id)}</div><div class="l">${l}</div></div>`;
  let link='';try{link=v.sigilosa?'':linkInscricao(v);}catch(e){}
  const pagina=v.sigilosa?'<span class="mini">Vaga sigilosa: sem página de inscrição</span>'
    :link&&/^https?:/.test(link)?`<button class="btn" onclick="window.open('${esc(link)}','_blank')">Abrir página de inscrição</button>`:'';
  const quando=c=>{const l=(c.log||[]).find(x=>/inscri/i.test(x.txt||''))||(c.log||[])[0];return l?String(l.data||'').slice(0,10):'';};
  const linha=c=>{const s=sitInsc43(c),[sl,sb]=SIT43[s];
    const et=s==='kanban'?` · ${esc(nomeEtapaC(c))}`:'';
    const acoes=(s==='avaliar'||s==='incompleta')?`<button class="btn sm pri" onclick="event.stopPropagation();enviarKanban(['${c.id}'],'${v.id}')">Mandar para o Kanban</button><button class="btn sm red" onclick="event.stopPropagation();rejeitarCand('${c.id}')">Rejeitar</button>`:'';
    return `<div class="panel row insc43" style="padding:10px 14px;margin-bottom:6px">
     <div style="flex:1;min-width:220px;cursor:pointer" onclick="abrirCand('${c.id}')"><b>${esc(c.nome||'(sem nome)')}</b> <i class="mini">${esc(c.cargo||'')}</i> ${c.linkedin?IC.li:''} ${(c.anexos||[]).length||c.curriculoUrl?'<span class="badge b-neu">CV</span>':''}
      <div class="mini">${quando(c)?'Inscrição em '+esc(quando(c))+' · ':''}${esc(c.empresa||'–')} · ${vs?`Último salário: ${moeda(c.salario)||'–'} · Pretensão: ${moeda(c.pretensao)||'–'} · `:''}${esc(c.cidade||'–')}${c.telefone?'':' · <span style="color:#A12A1F">sem telefone</span>'}</div></div>
     <span class="badge ${sb}">${sl}${et}</span>${acoes}</div>`;};
  return `<div class="kpis">${k('avaliar','A avaliar')}${k('incompleta','Destas, incompletas (sem LinkedIn e sem currículo)')}${k('kanban','Mandadas para o Kanban')}${k('rejeitada','Rejeitadas')}${k('todos','Total de inscrições')}</div>
  <div class="row" style="margin-bottom:10px"><input class="in" placeholder="Nome do candidato" value="${esc(S.mq43||'')}" onchange="S.mq43=this.value;render()"><span class="sp"></span>
   <button class="btn" onclick="csvMatriz('${v.id}')">Baixar planilha</button>${pagina}</div>
  ${lst.map(linha).join('')||`<div class="empty">${m.length?'Ninguém nesta visão.':'Nenhuma inscrição ainda. Quem se inscrever pela página da vaga aparece aqui.'}</div>`}`;
}

// Subaba nova, antes do Kanban. A tela da vaga monta as abas por uma lista fixa; aqui a aba "insc" usa o
// lugar da aba de teste para o conteúdo e o botão entra antes do Kanban.
(function(){
  const _vVaga=vVaga;
  vVaga=function(){
    const v=vagaById(S.vagaId),pc=P('candidatos');
    if(!v)return _vVaga();
    if(S.tab==='insc'&&!pc)S.tab='detalhes';
    const em=S.tab==='insc',tt=tTeste;let h;
    if(em){S.tab='teste';tTeste=tInscricoes43;}
    try{h=_vVaga();}finally{if(em){tTeste=tt;S.tab='insc';}}
    if(em)h=h.replace(`<button class="on" onclick="S.tab='teste';render()">`,`<button class="" onclick="S.tab='teste';render()">`);
    const n=CANDS.filter(c=>c.vagaId===v.id&&naFilaInsc43(c)&&sitInsc43(c)!=='rejeitada').length;
    const btn=`<button class="${em?'on':''}" ${pc?`onclick="S.tab='insc';render()"`:'disabled title="Seu perfil não vê candidatos"'}>Inscrições da vaga (${n})</button>`;
    const i=h.indexOf('>Kanban de candidatos'),j=i<0?-1:h.lastIndexOf('<button',i);
    return j<0?h:h.slice(0,j)+btn+h.slice(j);
  };
  // Kanban: a 1ª lista fica só com o Hunting (inscrições que ainda não foram mandadas para o Kanban saem daqui)
  const _tk=tKanban;
  tKanban=function(v,cs){return _tk(v,cs.filter(c=>!naFilaInsc43(c)));};
})();

// Rejeitar quem ainda não tem etapa (inscrição ou hunting): os textos falavam em "etapa –".
(function(){
  const lista=c=>c.origem==='matriz'?'Inscrições da vaga':ENTRADA.nome;
  const _rj=rejeitarCand;
  rejeitarCand=function(id){_rj(id);const c=cand(id);if(!c||c.etapa||typeof S.modal!=='function')return;
    const _m=S.modal,de=`A pessoa continua em <b>–</b>, apagada, para o funil mostrar em que etapa ela parou.`,
      para=`A pessoa continua em <b>${lista(c)}</b>, com a tag Rejeitada.`;
    S.modal=()=>{const h=_m();return h.includes(de)?h.replace(de,para):h;};render();};
  const _toast=toast;
  toast=function(t,...r){if(typeof t==='string'&&t==='Rejeitada. Fica apagada na etapa –')t='Rejeitada. Continua na lista, com a tag Rejeitada.';return _toast(t,...r);};
})();
