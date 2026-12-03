// ===================== v0.28: A11 banco de talentos com filtros, A12 indicações no banco, A13 Dashboard =====================

// ---------- A11 + A12: banco de talentos ----------
// Cada linha é uma pessoa de vaga (que você pode ver) ou uma indicação (tag "Indicação" no lugar da vaga).
// Filtros de várias escolhas guardados em S.bf (separados dos filtros do Pipeline e do Dashboard).
S.bf=S.bf||{};
const ORIGENS28=['Recrutei','Plataforma anterior','SAM','Indicação','Kanban de Vagas'];
const ano28=d=>{const m=String(d||'').match(/(\d{4})/);return m?m[1]:'';};
function origem28(c){if(c.origemBanco)return c.origemBanco;return fonteC(c)==='indicacao'?'Indicação':'Kanban de Vagas';}
function linhasBanco28(){
  const cs=CANDS.filter(c=>{const v=vagaById(c.vagaId);return v&&podeVerVaga(v)&&c.nome;}).map(c=>{const v=vagaById(c.vagaId);
    return {tipo:'cand',id:c.id,nome:c.nome,cargo:c.cargo||'',empresa:c.empresa||'',cidade:c.cidade||'',linkedin:c.linkedin,telefone:c.telefone,email:c.email,
      salario:c.salario,pretensao:c.pretensao,vagaId:v.id,vaga:v.titulo,cliente:v.cliente||'',origem:origem28(c),
      ano:ano28((c.log&&c.log[0]&&c.log[0].data)||refData(v)),onde:c.etapa?nomeEtapaC(c):(c.origem==='matriz'?'Matriz: '+(c.matriz||''):'Rascunho: '+(c.status||'sem status'))};});
  const is=P('indicacoes')?INDIC.map(i=>({tipo:'indic',id:i.id,nome:i.nome,cargo:i.cargo||'',empresa:i.empresa||'',cidade:i.cidade||'',linkedin:i.linkedin,telefone:i.telefone,email:i.email,
    salario:'',pretensao:i.pretensao,vagaId:'',vaga:'',cliente:'',origem:'Indicação',ano:ano28(i.data),onde:'Indicação de '+(i.indicadoPor||'')})):[];
  return cs.concat(is);}
function bToggle28(k,val){const l=fLista(S.bf[k]).slice(),i=l.indexOf(val);if(i>=0)l.splice(i,1);else l.push(val);if(l.length)S.bf[k]=l;else delete S.bf[k];S.fAberto='b_'+k;render();}
function bLimpar28(k){delete S.bf[k];S.fAberto=null;render();}
function multiB28(k,rotulo,ops){const sel=fLista(S.bf[k]),aberto=S.fAberto==='b_'+k;
  const txt=!sel.length?rotulo:sel.length===1?`${rotulo}: ${(ops.find(o=>o[0]===sel[0])||[0,sel[0]])[1]}`:`${rotulo}: ${sel.length}`;
  const js=x=>esc(String(x)).replace(/'/g,"\\'");
  return `<div class="msel"><button class="in mselb ${sel.length?'on':''}" onclick="event.stopPropagation();S.fAberto=S.fAberto==='b_${k}'?null:'b_${k}';render()">${esc(txt)} <span style="opacity:.6">▾</span></button>
   ${aberto?`<div class="mselp" onclick="event.stopPropagation()">${ops.length>8?`<input class="in" placeholder="Procurar" style="margin-bottom:6px" oninput="const q=this.value.toLowerCase();this.parentNode.querySelectorAll('label').forEach(l=>l.style.display=l.textContent.toLowerCase().includes(q)?'':'none')">`:''}
     ${ops.length?ops.map(([val,l])=>`<label><input type="checkbox" ${sel.includes(val)?'checked':''} onchange="bToggle28('${k}','${js(val)}')"> ${esc(l)}</label>`).join(''):'<div class="mini">Nada para escolher</div>'}
     ${sel.length?`<button class="btn sm" style="margin-top:6px" onclick="bLimpar28('${k}')">Limpar</button>`:''}</div>`:''}</div>`;}
function faixa28(k,rotulo){const f=S.bf[k]||{};
  return `<span class="faixa28"><span class="mini">${rotulo}</span><input class="in" inputmode="decimal" placeholder="de" value="${esc(f.de||'')}" onchange="S.bf.${k}=Object.assign({},S.bf.${k},{de:this.value});render()">
   <input class="in" inputmode="decimal" placeholder="até" value="${esc(f.ate||'')}" onchange="S.bf.${k}=Object.assign({},S.bf.${k},{ate:this.value});render()"></span>`;}
const naFaixa28=(val,f)=>{if(!f||(!String(f.de||'').trim()&&!String(f.ate||'').trim()))return true;const n=num(val);if(!n)return true;   // sem valor preenchido continua aparecendo (decisão da Gabu, 03/12)
  
  return (!String(f.de||'').trim()||n>=num(f.de))&&(!String(f.ate||'').trim()||n<=num(f.ate));};
vBanco=function(){
  if(!P('banco'))return '<div class="empty">Sem acesso.</div>';
  const vs=P('verSalario'),f=S.bf,q=semAc(S.bq||''),todas=linhasBanco28();
  const u=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>String(x).localeCompare(String(y),'pt-BR'));
  const lst=todas.filter(r=>(!q||semAc([r.nome,r.cargo,r.empresa,r.cidade,r.vaga,r.cliente].join(' ')).includes(q))
    &&fBate(f.ano,r.ano)&&(!fLista(f.vaga).length||fLista(f.vaga).includes(r.tipo==='indic'?'__indic':r.vagaId))&&fBate(f.cli,r.cliente)&&fBate(f.cargo,r.cargo)&&fBate(f.emp,r.empresa)
    &&fBate(f.cid,r.cidade)&&fBate(f.org,r.origem)&&(!vs||(naFaixa28(r.salario,f.sal)&&naFaixa28(r.pretensao,f.pre))))
    .sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
  const ocultos=CANDS.filter(c=>{const v=vagaById(c.vagaId);return v&&!podeVerVaga(v);}).length;
  const temFiltro=Object.values(f).some(x=>Array.isArray(x)?x.length:x&&typeof x==='object'?String(x.de||'').trim()||String(x.ate||'').trim():x)||S.bq;
  const vagas=VAGAS.filter(podeVerVaga).filter(v=>CANDS.some(c=>c.vagaId===v.id)).map(v=>[v.id,`${v.titulo} (${cod(v)})`]).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
  window.__bl28=lst;
  return `<div class="row"><h1>Banco de talentos</h1><span class="sp"></span><button class="btn" onclick="csvBanco28()">Baixar planilha</button></div>
  <div class="note">Mostra quem entrou pelas vagas da plataforma e as indicações (tag "Indicação"). O Banco PS completo (Recrutei, plataforma anterior, SAM) entra quando for importado; as origens já estão no filtro. ${ocultos?`<b>${ocultos} pessoa(s) de vagas restritas estão ocultas para o seu perfil.</b>`:''}</div>
  <div class="filters"><input class="in" style="max-width:280px" placeholder="Busca livre: nome, cargo, empresa, cidade" value="${esc(S.bq||'')}" onchange="S.bq=this.value;render()">
   ${multiB28('ano','Ano',u(todas.map(r=>r.ano)).reverse().map(a=>[a,a]))}
   ${multiB28('vaga','Vaga',[...vagas,...(P('indicacoes')&&INDIC.length?[['__indic','Indicação (sem vaga)']]:[])])}
   ${multiB28('cli','Cliente',u(todas.map(r=>r.cliente)).map(x=>[x,x]))}
   ${multiB28('cargo','Cargo',u(todas.map(r=>r.cargo)).map(x=>[x,x]))}
   ${multiB28('emp','Empresa atual',u(todas.map(r=>r.empresa)).map(x=>[x,x]))}
   ${multiB28('cid','Cidade',u(todas.map(r=>r.cidade)).map(x=>[x,x]))}
   ${multiB28('org','Origem',ORIGENS28.map(x=>[x,x]))}
   ${vs?faixa28('sal','Salário')+faixa28('pre','Pretensão'):''}
   ${temFiltro?`<button class="btn sm" onclick="S.bf={};S.bq='';S.fAberto=null;render()">Limpar filtros</button>`:''}</div>
  <div class="mini" style="margin:-6px 0 10px">${lst.length} de ${todas.length} pessoas. Dá para marcar várias opções em cada filtro. Ano: quando a pessoa entrou. Nas faixas de salário e pretensão, quem não tem o valor preenchido continua aparecendo.</div>
  <div class="tablewrap"><table class="t"><tr><th>Nome</th><th>Cargo / empresa</th><th>Cidade</th><th>Contato</th>${vs?'<th>Salário</th><th>Pretensão</th>':''}<th>Vaga</th><th>Onde está</th><th>Origem</th></tr>
  ${lst.map(r=>`<tr class="click" onclick="${r.tipo==='indic'?`S.indEdit='${r.id}';S.indForm={};go('indicacoes')`:`abrirCand('${r.id}')`}"><td><b>${esc(r.nome)}</b></td><td>${esc(r.cargo)}<div class="mini">${esc(r.empresa)}</div></td><td>${esc(r.cidade)}</td><td>${r.linkedin?IC.li:''} ${esc(r.telefone||'')}</td>
   ${vs?`<td>${moeda(r.salario)}</td><td>${moeda(r.pretensao)}</td>`:''}<td>${r.tipo==='indic'?'<span class="badge ind28">Indicação</span>':esc(r.vaga)}</td><td>${esc(r.onde)}</td><td class="mini">${esc(r.origem)}</td></tr>`).join('')||`<tr><td colspan=9 class="empty">Nada encontrado.</td></tr>`}</table></div>`;
};
function csvBanco28(){const vs=P('verSalario');
  baixarCSV('banco.csv',[['Nome','Cargo','Empresa','Cidade','LinkedIn','Telefone','E-mail',...(vs?['Salário','Pretensão']:[]),'Vaga','Cliente','Onde está','Origem','Ano']]
    .concat((window.__bl28||[]).map(r=>[r.nome,r.cargo,r.empresa,r.cidade,r.linkedin,r.telefone,r.email,...(vs?[r.salario,r.pretensao]:[]),r.tipo==='indic'?'Indicação':r.vaga,r.cliente,r.onde,r.origem,r.ano])));}

// ---------- A13: Dashboard ----------
// Filtros novos (classificação da vaga, tipo, classificação do cliente), também no Pipeline porque os filtros são os mesmos.
(function(){
  const _bf28=barraFiltros;
  barraFiltros=function(extra){const h=_bf28(extra);
    const novos=multi('cv','Classificação',CLASS_VAGA.map(x=>[x,x]))+multi('tv','Tipo',[['Nova vaga','Nova vaga'],['Reposição','Reposição']])+multi('cc','Classificação do cliente',CLASS_CLI.map(x=>[x,x]));
    return h.replace(/(<div class="filters">[^]*?)(\s*(?:<span class="chip blue"|<button class="btn sm" onclick="S\.f=\{\})|\s*<\/div><div class="mini")/,`$1${novos}$2`);};
  const _pf28=passaFiltro;
  passaFiltro=function(v,semSit){const f=S.f;
    return _pf28(v,semSit)&&fBate(f.cv,v.classVaga)&&fBate(f.tv,v.tipoVaga==='Reposição'?'Reposição':'Nova vaga')&&fBate(f.cc,v.classCliente);};

  // Totais com vagas ativas por padrão: sem situação escolhida, o Dashboard mostra as ativas; "Total de vagas" mostra todas.
  const _vDash28=vDash;
  vDash=function(){
    if((S.dtab||'pipeline')!=='pipeline')return _vDash28();
    const semSit=!fLista(S.f.sit).length;if(!semSit)S.dTodas=false;
    const padrao=semSit&&!S.dTodas;if(padrao)S.f.sit='ativa';
    let h;try{h=_vDash28();}finally{if(padrao)delete S.f.sit;}
    h=h.replace(/(<div class="kpi f [^"]*?)( on)?(" title="Clique para filtrar o dashboard" onclick=")S\.f\.sit='';render\(\)("><div class="v">\d+<\/div><div class="l">Total de vagas)/,
      (m,a,on,b,c)=>`${a}${S.dTodas&&semSit?' on':''}${b}S.f.sit='';S.dTodas=true;render()${c}`);
    const nota=padrao?'<div class="mini" style="margin:-4px 0 8px">Mostrando as vagas <b>ativas</b>. Clique em "Total de vagas" para ver todas.</div>':'';
    h=h.replace('<div class="note">Clique num número',nota+'<div class="note">Clique num número');
    if(padrao)S.f.sit='ativa';
    try{h=h.replace(/<div class="panel"><h2>Vagas por mês de abertura<\/h2>[^]*?<\/div>(?=<\/div>\s*<div class="panel"><h2>Vagas no filtro)/,graficoMes28());}
    finally{if(padrao)delete S.f.sit;}
    return h;};
})();

// Vagas por mês de abertura: colunas dos últimos 12 meses, meses sem vaga aparecem com zero; clique filtra o mês.
function graficoMes28(){
  const vs=VAGAS.filter(v=>passaFiltro(v)),datas=vs.map(v=>refData(v)).filter(Boolean).sort();
  const fim=datas.length?datas[datas.length-1].slice(0,7):hojeISO().slice(0,7),hoje=hojeISO().slice(0,7),ult=fim>hoje?fim:hoje;
  const meses=[];let [a,m]=ult.split('-').map(Number);for(let i=0;i<12;i++){meses.unshift(`${a}-${String(m).padStart(2,'0')}`);m--;if(!m){m=12;a--;}}
  const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const dados=meses.map(k=>({k,n:vs.filter(v=>refData(v).startsWith(k)).length,l:MES[+k.slice(5)-1]+'/'+k.slice(2,4)}));
  const mx=Math.max(1,...dados.map(d=>d.n)),tot=dados.reduce((s,d)=>s+d.n,0),antes=vs.filter(v=>refData(v)&&refData(v)<meses[0]).length;
  const sel=k=>fLista(S.f.ano).includes(k.slice(0,4))&&fLista(S.f.mes).includes(k.slice(5));
  return `<div class="panel"><h2>Vagas por mês de abertura</h2><div class="mini" style="margin-bottom:6px">${tot} vaga(s) abertas nos últimos 12 meses${antes?`, ${antes} antes disso`:''}. Clique numa coluna para filtrar o mês.</div>
   <div class="mes28" role="img" aria-label="Vagas por mês de abertura, últimos 12 meses">${dados.map(d=>`<button class="c28 ${sel(d.k)?'on':''}" title="${d.l}: ${d.n} vaga(s)" onclick="mesFiltro28('${d.k}')">
     <span class="v28">${d.n||''}</span><span class="b28" style="height:${d.n?Math.max(3,d.n/mx*100):0}%"></span><span class="l28">${d.l}</span></button>`).join('')}</div>
   <details style="margin-top:6px"><summary class="mini">Ver em tabela</summary><table class="t"><tr>${dados.map(d=>`<th>${d.l}</th>`).join('')}</tr><tr>${dados.map(d=>`<td>${d.n}</td>`).join('')}</tr></table></details></div>`;}
function mesFiltro28(k){const a=k.slice(0,4),m=k.slice(5);
  if(fLista(S.f.ano).length===1&&S.f.ano[0]===a&&fLista(S.f.mes).length===1&&S.f.mes[0]===m){delete S.f.ano;delete S.f.mes;}else{S.f.ano=[a];S.f.mes=[m];}render();}
