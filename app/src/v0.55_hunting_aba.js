// ===================== v0.55: subaba "Hunting" de volta (pedido da Gabu, 11/12/2026) =====================
// - A lista de hunting volta como subaba da vaga, antes de "Inscrições da vaga": uma pessoa por linha, com status,
//   LinkedIn, nome, e-mail, empresa, cargo, telefone e observações editáveis direto na linha, sem abrir o card
//   (é a mesma tabela que abria pelo botão "Tabela" do Kanban).
// - Em cima, um mini dash como o das inscrições: total, passados para o Kanban, sem resposta ou sem status,
//   declinaram/desistiram/reprovados ainda no hunting e com outro status. Clicar num número filtra a lista.
// - O Kanban continua com a lista Hunting: são as mesmas pessoas e os mesmos dados (nada é copiado). O card dessa
//   lista ficou achatado: nome, origem, cargo e empresa numa linha e o status embaixo.
// Nada muda nos dados: hunting continua sendo origem 'rascunho', como sempre foi.
const ehHunt55=c=>c.origem==='rascunho';
const semResp55=c=>!c.status||/sem resposta|n[aã]o respond/i.test(c.status);
const declinou55=c=>!!c.rej||stCor(c.status)==='vermelho';
// em que quadradinho do mini dash a pessoa conta (cada uma conta em um só, para a soma bater com o total)
const grupoHunt55=c=>c.etapa?'kanban':declinou55(c)?'fora':semResp55(c)?'semresp':'outro';
S.hf55=S.hf55||'todos';

function tHunting55(v,cs){
  const h=cs.filter(ehHunt55),n=k=>k==='todos'?h.length:h.filter(c=>grupoHunt55(c)===k).length;
  const k=(id,l,t)=>`<div class="kpi f ${S.hf55===id?'on':''}" title="${t}" onclick="S.hf55='${id}';render()"><div class="v">${n(id)}</div><div class="l">${l}</div></div>`;
  const lst=S.hf55==='todos'?h:h.filter(c=>grupoHunt55(c)===S.hf55);
  return `<div class="kpis hunt55">${k('todos','Total de hunting','Todas as pessoas do hunting desta vaga, inclusive as que já foram para o Kanban')}
    ${k('kanban','Passados para o Kanban','Já estão numa etapa do Kanban')}
    ${k('semresp','Sem resposta ou sem status','Ainda no hunting, com status "Sem resposta do candidato" ou sem status')}
    ${k('fora','Declinaram, desistiram ou reprovados','Ainda no hunting, com status vermelho (não segue) ou rejeitadas')}
    ${k('outro','Com outro status','Ainda no hunting, com outro status (ex.: em avaliação)')}</div>
  ${S.hf55!=='todos'?`<div class="mini" style="margin:-4px 0 8px">Mostrando só um grupo. <a href="#" onclick="S.hf55='todos';render();return false">Ver todos</a></div>`:''}
  ${lista55(v,lst)}`;
}

// Lista: as colunas que mais se mexem primeiro, cabendo na tela (salário e pretensão ficam no card da pessoa). Cada campo grava ao sair dele (como a tabela antiga).
function lista55(v,todos){
  const q=semAc(S.rf.q||'');
  const lst=todos.filter(c=>(!q||semAc(c.nome||'').includes(q))&&(!S.rf.st||c.status===S.rf.st||(S.rf.st==='__sem'&&!c.status))).sort((a,b)=>(b.ord||0)-(a.ord||0));
  const marcaveis=lst.filter(c=>!c.etapa).map(c=>c.id),todosMarc=marcaveis.length&&marcaveis.every(id=>S.sel.has(id));
  const stOpts=c=>`<option value="">Sem status</option>`+CONFIG.statusRascunho.map(s=>`<option ${s.nome===c.status?'selected':''}>${esc(s.nome)}</option>`).join('')+(c.status&&!CONFIG.statusRascunho.some(s=>s.nome===c.status)?`<option selected>${esc(c.status)}</option>`:'');
  const inp=(c,k,ph)=>`<input class="in" value="${esc(c[k]||'')}" placeholder="${ph}" title="${esc(c[k]||'')}" onchange="editC('${c.id}','${k}',this.value)">`;
  const li=c=>c.linkedin?`<div class="li55"><a href="${esc(c.linkedin)}" target="_blank" rel="noopener" title="${esc(c.linkedin)}">${IC.li} perfil</a><button class="btn sm" title="Trocar o link" onclick="S.liEd55='${c.id}';render()">✎</button></div>`:'';
  const linha=c=>{const cor=stCor(c.status);
    return `<tr class="st-${cor}">
    <td>${c.etapa?'':`<input type="checkbox" ${S.sel.has(c.id)?'checked':''} onchange="selTog('${c.id}',this.checked)">`}</td>
    <td>${inp(c,'nome','nome')}</td><td>${inp(c,'cargo','cargo')}</td><td>${inp(c,'empresa','empresa')}</td>
    <td>${inp(c,'telefone','+ telefone')}${!temTel(c)&&!c.etapa&&CONFIG.exigirTelefone?'<div class="mini" style="color:#A12A1F">falta telefone</div>':''}</td>
    <td>${inp(c,'email','+ e-mail')}</td>
    <td>${c.linkedin&&S.liEd55!==c.id?li(c):inp(c,'linkedin','+ link')}</td>
    <td>${inp(c,'obs','+ observação')}</td>
    <td><select class="in" style="${cor?'border-color:'+COR_HST[cor]:''}" onchange="editC('${c.id}','status',this.value)">${stOpts(c)}</select>
     ${c.etapa?`<div class="mini">No Kanban: <b>${esc(nomeEtapaC(c))}</b></div>`:''}</td>
    <td class="ac55"><button class="btn sm" onclick="abrirCand('${c.id}')">Abrir</button><button class="btn sm red" title="Excluir linha" onclick="excluirCand('${c.id}')">×</button></td></tr>`;};
  return `<div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:6px"><input class="in" placeholder="Filtrar por nome" value="${esc(S.rf.q||'')}" onchange="S.rf.q=this.value;render()">
   <select class="in" onchange="S.rf.st=this.value;render()"><option value="">Todos os status</option><option value="__sem" ${S.rf.st==='__sem'?'selected':''}>Sem status</option>${CONFIG.statusRascunho.map(s=>`<option ${s.nome===S.rf.st?'selected':''}>${esc(s.nome)}</option>`).join('')}</select>
   <span class="mini">${lst.length} pessoa(s) · mais recentes em cima</span><span class="sp"></span>
   <button class="btn" onclick="csvRasc('${v.id}')">Baixar planilha</button>
   <button class="btn" onclick="addLinha('${v.id}')">+ Adicionar linha</button>
   <button class="btn dk" onclick="abrirExtensao('${v.id}')">${IC.li} Adicionar pelo LinkedIn</button>
   <button class="btn pri" onclick="moverSelecionados('${v.id}')">Mover marcados para o Kanban <span id="nsel">${S.sel.size?'('+S.sel.size+')':''}</span></button></div>
  <div class="tablewrap h55"><table class="t"><colgroup><col style="width:30px"><col style="width:12%"><col style="width:12%"><col style="width:8%"><col style="width:12%"><col style="width:13%"><col style="width:8%"><col><col style="width:14%"><col style="width:84px"></colgroup>
   <thead><tr><th><input type="checkbox" title="Marcar todos" ${todosMarc?'checked':''} onchange="selTodos(this.checked,'${marcaveis.join(',')}')"></th><th>Nome</th><th>Cargo</th><th>Empresa</th><th>Telefone</th><th>E-mail</th><th>LinkedIn</th><th>Observações</th><th>Status</th><th></th></tr></thead>
   <tbody>${lst.map(linha).join('')||`<tr><td colspan="12" class="empty">${todos.length?'Ninguém com esse filtro.':'Ninguém no hunting ainda. Use "Adicionar pelo LinkedIn" ou "+ Adicionar linha".'}</td></tr>`}</tbody></table></div>
  <div class="note">Clique no campo para escrever; grava quando você sai dele. Escolher o status <b>${esc(ST_MOVE)}</b> já manda a pessoa para o Kanban. ${CONFIG.exigirTelefone?'Sem telefone, o sistema pergunta antes (dá para abrir exceção).':'Telefone não é exigido (regra desligada).'} Cores: verde = seguiu · amarelo = pendente · vermelho = não segue.</div>`;
}

(function(){
  // Subaba nova, antes de "Inscrições da vaga". Mesmo jeito da v0.43: usa o lugar da aba de teste para o conteúdo.
  const _vVaga=vVaga;
  vVaga=function(){
    const v=vagaById(S.vagaId),pc=P('candidatos');
    if(!v)return _vVaga();
    if(S.tab==='hunt55'&&!pc)S.tab='detalhes';
    const em=S.tab==='hunt55',tt=tTeste;let h;
    if(em){S.tab='teste';tTeste=tHunting55;}
    try{h=_vVaga();}finally{if(em){tTeste=tt;S.tab='hunt55';}}
    if(em)h=h.replace(`<button class="on" onclick="S.tab='teste';render()">`,`<button class="" onclick="S.tab='teste';render()">`);
    const n=CANDS.filter(c=>c.vagaId===v.id&&ehHunt55(c)&&!c.etapa&&!declinou55(c)).length;
    const btn=`<button class="${em?'on':''}" ${pc?`onclick="S.tab='hunt55';render()"`:'disabled title="Seu perfil não vê candidatos"'} title="Pessoas no hunting que ainda não foram para o Kanban nem saíram">Hunting (${n})</button>`;
    let i=h.indexOf('>Inscrições da vaga');if(i<0)i=h.indexOf('>Kanban de candidatos');
    const j=i<0?-1:h.lastIndexOf('<button',i);
    return j<0?h:h.slice(0,j)+btn+h.slice(j);
  };

  // Kanban: o botão "Tabela" da lista Hunting leva para a subaba
  const _tk=tKanban;
  tKanban=function(v,cs){return _tk(v,cs).replace(`onclick="abrirTabelaEntrada('${v.id}')">Tabela</button>`,`onclick="S.tab='hunt55';render()" title="Abre a subaba Hunting, com a lista para editar">Ver em lista</button>`);};

  // Card achatado da lista Hunting no Kanban (só nessa lista; as etapas seguintes continuam iguais)
  cardEntrada=function(c){
    const cor=stCor(c.status),fora=entradaFora(c);
    const ops=`<option value="">Status</option>`+CONFIG.statusRascunho.map(s=>`<option ${s.nome===c.status?'selected':''}>${esc(s.nome)}</option>`).join('')+(c.status&&!CONFIG.statusRascunho.some(s=>s.nome===c.status)?`<option selected>${esc(c.status)}</option>`:'');
    const sub=[c.cargo,c.empresa].filter(Boolean).map(esc).join(' · ');
    const tag=typeof tagCard40==='function'?tagCard40(c):'';
    const semTel=!temTel(c)&&CONFIG.exigirTelefone;
    return `<div class="ccard hc55 ${fora?'fora ':''}${c.rej?'rej':''}" style="border-left:4px solid ${cor?COR_HST[cor]:'#D5D2C8'}" ${c.rej?'':'draggable="true"'} data-cand="${c.id}" onclick="abrirCand('${c.id}')">
     ${tag?`<div class="tags40">${tag}</div>`:''}
     <div class="nm55"><b>${esc(c.nome||'(sem nome)')}</b>${c.linkedin?IC.li:''}<span class="sp"></span>${badgeFonte(c)}</div>
     ${sub?`<div class="sub55" title="${sub}">${sub}</div>`:''}
     <div class="st55" onclick="event.stopPropagation()" onmousedown="event.stopPropagation()">
      <select class="in" style="${cor?'border-color:'+COR_HST[cor]+';':''}" onchange="stEntrada('${c.id}',this.value)">${ops}</select>
      ${semTel?'<span class="semtel55" title="Falta telefone">sem tel.</span>':''}</div></div>`;
  };
})();
