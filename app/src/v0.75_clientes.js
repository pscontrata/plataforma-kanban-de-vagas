// ===================== v0.75: subaba Clientes no Cadastro de vagas =====================
// Pedido da Gabu (16/12): um lugar com todos os clientes, sem precisar cadastrar antes.
// - A lista nasce das vagas: todo nome escrito em "Cliente" numa vaga aparece aqui.
// - Cada cliente pode ganhar dados (só a Master edita): nome usado (apelido), nome real, unidades e endereços,
//   contato principal e observação. Fica em CONFIG.clientes, com o histórico de quem mudou o quê.
// - Trocar o nome usado troca o cliente em todas as vagas dele (cada vaga registra a troca no histórico).
//   Se o novo nome já existe, os dois viram um só (junta "PS" e "PS Contrata", por exemplo), depois de confirmar.
// - Resumo com os mesmos filtros do Cadastro (ano vigente já marcado). Ao abrir um cliente: quadros só dele e as
//   vagas separadas em Todas, Em aberto, Concluídas, Canceladas/paralisadas, Perdidas e Reposição.
// - Nomes escritos de jeitos diferentes (maiúscula, acento, espaço) aparecem marcados como "parecido com".

S.cadTab=S.cadTab||'vagas';S.cli75=S.cli75||null;S.cliTab75=S.cliTab75||'todas';S.cliEd75=false;S.cliSem75=false;
const cfgCli75=()=>{if(!CONFIG.clientes||typeof CONFIG.clientes!=='object'||Array.isArray(CONFIG.clientes))CONFIG.clientes={};return CONFIG.clientes;};
const nCli75=s=>semAc(String(s||'')).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const podeCli75=()=>podeCodigo63();
const GRUPO75=[
  ['todas','Todas',()=>true],
  ['aberto','Em aberto',v=>ABERTO72.includes(statusFinal(v))],
  ['concluida','Concluídas',v=>statusFinal(v)==='Concluído'],
  ['cancpar','Canceladas/paralisadas',v=>['Cancelada','Paralisada'].includes(statusFinal(v))],
  ['perda','Perdidas',v=>statusFinal(v)==='Perda'],
  ['repos','Reposição',v=>v.tipoVaga==='Reposição']
];
const grupo75=id=>(GRUPO75.find(g=>g[0]===id)||GRUPO75[0])[2];
function nomesCli75(){const s=new Set(VAGAS.filter(podeVerVaga).map(v=>String(v.cliente||'').trim()).filter(Boolean));
  if(podeCli75())Object.keys(lerCli75()).forEach(k=>s.add(k));
  return [...s].sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));}
const lerCli75=()=>(CONFIG.clientes&&typeof CONFIG.clientes==='object'&&!Array.isArray(CONFIG.clientes))?CONFIG.clientes:{};
function dadosCli75(nome){return lerCli75()[nome]||{};}
function abrirCli75(nome){S.cli75=nome;S.cliTab75='todas';S.cliEd75=false;render();window.scrollTo&&window.scrollTo(0,0);}

// ---------- gravar dados do cliente / trocar o nome ----------
function salvarCli75(e){e.preventDefault();if(!podeCli75())return;
  const fd=new FormData(e.target),antigo=S.cli75,novo=String(fd.get('apelido')||'').trim().replace(/\s+/g,' ');
  if(!novo){toast('O nome usado não pode ficar vazio');return;}
  const campos={nomeReal:String(fd.get('nomeReal')||'').trim(),unidades:String(fd.get('unidades')||'').trim(),contato:String(fd.get('contato')||'').trim(),obs:String(fd.get('obs')||'').trim()};
  const fazer=()=>{S.modal=null;const C=cfgCli75(),at=C[antigo]||{},mud=[];
    Object.entries(campos).forEach(([k,v])=>{if((at[k]||'')!==v)mud.push(k);});
    let reg=Object.assign({},at,campos,{editadoEm:agora(),editadoPor:U().nome});
    if(novo!==antigo){
      const dest=C[novo];
      if(dest){reg=Object.assign({},dest,Object.fromEntries(Object.entries(reg).filter(([k,v])=>v&&k!=='log')),{log:[...(dest.log||[]),...(at.log||[])]});}
      const vs=VAGAS.filter(v=>v.cliente===antigo);
      vs.forEach(v=>{v.cliente=novo;logV(v,`Cliente trocado de "${antigo}" para "${novo}" (Clientes)`);});
      delete C[antigo];mud.unshift(`nome usado: "${antigo}" → "${novo}"${vs.length?` (${vs.length} vaga${vs.length>1?'s':''})`:''}${dest?' (juntou com o cliente que já existia)':''}`);
      audit(`Cliente "${antigo}" passou a ser "${novo}"${vs.length?` em ${vs.length} vaga(s)`:''}`);
    }
    if(!mud.length){S.cliEd75=false;render();toast('Nada mudou');return;}
    const nomesCampo={nomeReal:'nome real',unidades:'unidades',contato:'contato',obs:'observação'};
    reg.log=[{data:agora(),quem:U().nome,txt:'Alterou '+mud.map(m=>nomesCampo[m]||m).join(', ')},...(reg.log||[])].slice(0,200);
    C[novo]=reg;S.cli75=novo;S.cliEd75=false;toast('Cliente salvo');render();};
  if(novo!==antigo){const n=VAGAS.filter(v=>v.cliente===antigo).length,existe=VAGAS.some(v=>v.cliente===novo)||!!cfgCli75()[novo];
    confirmar(`Trocar o cliente <b>${esc(antigo)}</b> por <b>${esc(novo)}</b>${n?` em <b>${n}</b> vaga(s)`:''}?${existe?`<br><br>Já existe um cliente <b>${esc(novo)}</b>: os dois viram um só.`:''}<br><br>Cada vaga registra a troca no histórico dela.`,fazer);}
  else fazer();}

// ---------- telas ----------
function quadros75(base,umCliente){
  const k=(v,l,alert)=>`<div class="kpi ${alert?'alert':''}"><div class="v">${v}</div><div class="l">${esc(l)}</div></div>`;
  const f=fn=>base.filter(fn).length,ab=v=>ABERTO72.includes(statusFinal(v));
  const cl=new Set(base.map(v=>v.cliente)),cla=new Set(base.filter(ab).map(v=>v.cliente));
  return `<div class="kpis k7">${umCliente?k(base.length,'Total de vagas'):k(cl.size,'Clientes com vaga')+k(cla.size,'Clientes com vaga em aberto')}
   ${k(f(ab),'Vagas em aberto')}${umCliente?k(f(v=>statusFinal(v)==='Concluído'),'Concluídas'):''}
   ${k(f(v=>statusSLA2(v)==='Em andamento'),'SLA2 em andamento')}${k(f(v=>statusSLA2(v)==='Atrasado'),'SLA2 em atraso',true)}
   ${k(f(v=>['Cancelada','Paralisada'].includes(statusFinal(v))),'Canceladas e/ou paralisadas')}${k(f(v=>statusFinal(v)==='Perda'),'Perdidas')}</div>`;}

function listaCli75(base){
  const nomes=nomesCli75(),por={};base.forEach(v=>{(por[v.cliente]=por[v.cliente]||[]).push(v);});
  const normas={};nomes.forEach(n=>{(normas[nCli75(n)]=normas[nCli75(n)]||[]).push(n);});
  const fCli=fLista(S.f.cli);
  const com=nomes.filter(n=>por[n]&&por[n].length),sem=nomes.filter(n=>!(por[n]&&por[n].length)&&(!fCli.length||fCli.includes(n)));
  const anos=n=>[...new Set(VAGAS.filter(v=>v.cliente===n&&podeVerVaga(v)).map(v=>refData(v).slice(0,4)).filter(Boolean))].sort().join(', ');
  const linha=n=>{const vs=por[n]||[],d=dadosCli75(n),c=fn=>vs.filter(fn).length,par=(normas[nCli75(n)]||[]).filter(x=>x!==n);
    return `<tr class="click" onclick="abrirCli75(decodeURIComponent('${encodeURIComponent(n)}'))"><td><b>${esc(n)}</b>${par.length?` <span class="badge b-duv" title="Escrito de outro jeito em outras vagas">parecido com ${esc(par.join(', '))}</span>`:''}</td>
     <td>${esc(d.nomeReal||'')}</td><td>${vs.length}</td><td>${c(grupo75('aberto'))}</td><td>${c(grupo75('concluida'))}</td><td>${c(grupo75('cancpar'))}</td><td>${c(grupo75('perda'))}</td>
     <td>${esc(anos(n))}</td><td>${esc(String(d.unidades||'').split('\n').map(s=>s.trim()).filter(Boolean).join(' · '))}</td></tr>`;};
  return `<div class="tablewrap"><table class="t cli75"><thead><tr><th>Cliente (nome usado)</th><th>Nome real</th><th>Vagas no período</th><th>Em aberto</th><th>Concluídas</th><th>Canc./paral.</th><th>Perdidas</th><th>Anos com vaga</th><th>Unidades</th></tr></thead><tbody>
   ${com.map(linha).join('')||'<tr><td colspan="9" class="empty">Nenhum cliente com vaga nesses filtros.</td></tr>'}
   ${sem.length?(S.cliSem75?sem.map(linha).join(''):`<tr><td colspan="9"><button class="btn sm" onclick="S.cliSem75=true;render()">Mostrar ${sem.length} cliente(s) sem vaga no período</button></td></tr>`):''}
  </tbody></table></div>
  <div class="note">Clique num cliente para ver as vagas dele e completar os dados. Novos clientes entram sozinhos quando uma vaga é cadastrada com o nome deles.${podeCli75()?' Para juntar nomes escritos de jeitos diferentes, abra um deles e troque o nome usado pelo outro.':''}</div>`;}

function fichaCli75(base){
  const n=S.cli75,d=dadosCli75(n),vsP=base.filter(v=>v.cliente===n),ed=S.cliEd75&&podeCli75();
  const g=GRUPO75.map(([id,l,fn])=>[id,l,vsP.filter(fn)]);const atual=g.find(x=>x[0]===S.cliTab75)||g[0];
  const camp=(nm,l,val,area)=>`<div class="fld"${area?' style="grid-column:1/-1"':''}><label>${l}</label>${ed?(area?`<textarea class="in" name="${nm}" rows="3">${esc(val||'')}</textarea>`:`<input class="in" name="${nm}" value="${esc(val||'')}">`):`<div class="v">${val?esc(val).replace(/\n/g,'<br>'):'<span class="mini">–</span>'}</div>`}</div>`;
  const dados=`<form class="panel cli75f" onsubmit="salvarCli75(event)"><div class="row"><h2 style="margin:0">Dados do cliente</h2><span class="sp"></span>
     ${podeCli75()?(ed?`<button type="button" class="btn" onclick="S.cliEd75=false;render()">Cancelar</button><button class="btn pri">Salvar</button>`:`<button type="button" class="btn" onclick="S.cliEd75=true;render()">Editar</button>`):''}</div>
    <div class="grid3">${camp('apelido','Nome usado (como aparece nas vagas)',n)}${camp('nomeReal','Nome real (razão social)',d.nomeReal)}${camp('contato','Contato principal',d.contato)}
     ${camp('unidades','Unidades e endereços (uma por linha)',d.unidades,1)}${camp('obs','Observação',d.obs,1)}</div>
    ${ed?'<div class="mini">Trocar o nome usado troca o cliente em todas as vagas dele. Se o novo nome já existir, os dois viram um só.</div>':''}
    ${(d.log||[]).length?`<details class="mini" style="margin-top:6px"><summary>Histórico do cliente (${d.log.length})</summary>${d.log.map(x=>`<div>${esc(x.data)} · ${esc(primeiroNome(x.quem||''))}: ${esc(x.txt)}</div>`).join('')}</details>`:''}</form>`;
  const tabela=atual[2].length?`<div class="tablewrap"><table class="t"><thead><tr><th>Código</th><th>Vaga</th><th>Ano</th><th>Status final</th><th>Status SLA2</th><th>Etapa no pipeline</th><th>Recrutadoras</th></tr></thead><tbody>
    ${atual[2].map(v=>`<tr class="click" onclick="abrirFormVaga('${v.id}')"><td>${cod(v)}</td><td><b>${esc(v.titulo)}</b>${v.tipoVaga==='Reposição'?' <span class="badge b-duv">Reposição</span>':''}</td><td>${esc(refData(v).slice(0,4))}</td>
     <td>${stBadge(statusFinal(v))}</td><td>${stBadge(statusSLA2(v))}</td><td>${esc(etapaV(v.etapa).nome)}</td><td>${esc(recrutadorasTxt(v))}</td></tr>`).join('')}</tbody></table></div>`
    :'<div class="mini" style="padding:10px">Nenhuma vaga aqui nesses filtros.</div>';
  return `<div class="row" style="margin:4px 0 8px"><button class="btn sm" onclick="S.cli75=null;S.cliEd75=false;render()">← Todos os clientes</button>
    <h2 style="margin:0 0 0 8px">${esc(n)}</h2>${d.nomeReal?`<span class="mini">${esc(d.nomeReal)}</span>`:''}</div>
   <div class="res72"><div class="row"><b>Resumo · ${esc(rotAno72())}</b><span class="mini">só deste cliente, pelos filtros acima</span></div>${quadros75(vsP,true)}</div>
   ${dados}
   <div class="tabs">${g.map(([id,l,vs])=>`<button class="${atual[0]===id?'on':''}" onclick="S.cliTab75='${id}';render()">${l} (${vs.length})</button>`).join('')}</div>
   ${tabela}`;}

function vClientes75(){
  const base=VAGAS.filter(v=>passaFiltro(v,true));
  if(S.cli75&&!nomesCli75().includes(S.cli75))S.cli75=null;
  return S.cli75?fichaCli75(base):`<div class="res72"><div class="row"><b>Resumo · ${esc(rotAno72())}</b><span class="mini">pelos filtros acima (menos Situação)</span></div>${quadros75(base,false)}</div>${listaCli75(base)}`;}

(function(){
  const abas=()=>`<div class="tabs cad75"><button class="${S.cadTab!=='clientes'?'on':''}" onclick="S.cadTab='vagas';render()">Vagas</button><button class="${S.cadTab==='clientes'?'on':''}" onclick="S.cadTab='clientes';render()">Clientes</button></div>`;
  const _vc=vCadastro;
  vCadastro=function(){
    let h=_vc.apply(this,arguments);
    const i=h.indexOf('</div>');
    if(S.cadTab!=='clientes')return i<0?h:h.slice(0,i+6)+abas()+h.slice(i+6);
    // Clientes: mesmo cabeçalho e filtros do Cadastro; o resto é a tela de clientes
    const topo=h.slice(0,i+6),m=h.match(/<div class="filters">[^]*?Headhunter mostra só[^<]*<\/div>/);
    return topo.replace(/<button class="btn" onclick="csvCadastro\(\)">Baixar planilha<\/button>/,'')+abas()+(m?m[0]:'')+vClientes75();
  };
  // vaga nova ou editada: a lista de sugestões do campo Cliente também traz os clientes cadastrados
  const _r=render;
  render=function(){const r=_r.apply(this,arguments);try{const dl=document.getElementById('dlcli');
    if(dl&&!dl.dataset.c75){dl.dataset.c75='1';const tem=new Set([...dl.options].map(o=>o.value));
      Object.keys(lerCli75()).forEach(n=>{if(!tem.has(n)){const o=document.createElement('option');o.value=n;dl.appendChild(o);}});}}catch(e){}return r;};
})();
