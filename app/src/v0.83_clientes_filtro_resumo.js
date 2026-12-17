// ===================== v0.83: resumo de Clientes clicável e observação da saída sempre visível =====================
// Pedidos da Gabu (16/12):
// 1) Em Cadastro de vagas › Clientes, clicar num quadro do resumo (ex.: "Vagas em aberto", "SLA2 em atraso") mostra só
//    os clientes que têm pelo menos uma vaga naquela situação. Clicar de novo (ou em "Clientes com vaga") volta a mostrar todos.
//    As colunas da lista continuam contando todas as vagas do cliente no período.
// 2) Na seção 5 do cadastro, a caixa de observação fica sempre ao lado do "Saiu?", não só quando a pessoa saiu.

// ---------- 1) quadros clicáveis ----------
const KCLI83={
  'Clientes com vaga em aberto':['aberto','com vaga em aberto'],
  'Vagas em aberto':['aberto','com vaga em aberto'],
  'SLA2 em andamento':['sla2and','com SLA2 em andamento'],
  'SLA2 em atraso':['sla2atr','com SLA2 em atraso'],
  'Canceladas e/ou paralisadas':['cancpar','com vaga cancelada e/ou paralisada'],
  'Perdidas':['perda','com vaga perdida'],
  'Reposição':['repos','com vaga de reposição']};
const FCLI83={aberto:KPI72.aberto.f,sla2and:KPI72.sla2and.f,sla2atr:KPI72.sla2atr.f,cancpar:KPI72.cancpar.f,perda:KPI72.perda.f,repos:v=>ehRepos77(v)};
function kpiCli83(id){S.kpiCli83=(!id||S.kpiCli83===id)?null:id;render();}
const rotCli83=id=>{const e=Object.values(KCLI83).find(x=>x[0]===id);return e?e[1]:'';};

(function(){
  const _q=quadros75;
  quadros75=function(base,umCliente){const h=_q.apply(this,arguments);if(umCliente)return h;
    return h.replace(/<div class="kpi\s*(alert)?\s*"><div class="v">([^<]*)<\/div><div class="l">([^<]*)<\/div><\/div>/g,(m,al,v,l)=>{
      const lab=l.replace(/&amp;/g,'&'),e=KCLI83[lab],id=e?e[0]:(lab==='Clientes com vaga'?'':null);if(id===null)return m;
      const on=id?S.kpiCli83===id:!S.kpiCli83;
      return `<div class="kpi f${al?' alert':''}${on?' on':''}" onclick="kpiCli83('${id}')" title="${id?'Mostrar só os clientes '+esc(e[1]):'Mostrar todos os clientes'}"><div class="v">${v}</div><div class="l">${l}</div></div>`;});};

  const _l=listaCli75;
  listaCli75=function(base){const id=S.kpiCli83,fn=id&&FCLI83[id];if(!fn)return _l.apply(this,arguments);
    const cls=new Set(base.filter(fn).map(v=>v.cliente)),b2=base.filter(v=>cls.has(v.cliente));
    const sem=S.cliSem75;S.cliSem75=false;let h;try{h=_l.call(this,b2);}finally{S.cliSem75=sem;}
    h=h.replace(/<tr><td colspan="\d+"><button class="btn sm" onclick="S\.cliSem75=true;render\(\)">[^<]*<\/button><\/td><\/tr>/,'');
    return `<div class="note f83"><b>${cls.size} cliente${cls.size===1?'':'s'} ${esc(rotCli83(id))}</b> nesses filtros. <button class="btn sm" onclick="kpiCli83(null)">Mostrar todos</button></div>`+h;};

  // sair do Cadastro limpa o filtro do resumo
  const _r=render;render=function(){if(S.view!=='cadastro')S.kpiCli83=null;return _r.apply(this,arguments);};
})();

// ---------- 2) observação ao lado do "Saiu?" sempre visível ----------
(function(){const _s=secao79;secao79=function(){return _s.apply(this,arguments)
    .replace(/(<div class="fld" id="f81box" style="grid-column:span 2;)display:none/,'$1')
    .replace('Motivo da saída / observação <span class="mini">(opcional)</span>','Observação <span class="mini">(se a pessoa saiu, o motivo; opcional)</span>');};})();
(function(){const _c=cont79;cont79=function(){const r=_c.apply(this,arguments);const b=document.getElementById('f81box');if(b)b.style.display='';return r;};})();
