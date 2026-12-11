// ===================== v0.51: filtros na Pesquisa, lista na lateral, pergunta continuada e Gemini gratuito (11/12/2026) =====================
// Pedidos da Gabu (11/12):
// 1. Pesquisa: filtros de várias escolhas, com campo para escrever e achar a opção (cidade, cargo, empresa, vaga, etapa, termos).
// 2. Painel da EligIA: resultado da busca em lista (uma linha por pessoa), como na página.
// 3. "De qual vaga?" → a próxima mensagem ("tagpro", "129.1") completa a pergunta, em vez de virar uma busca nova.
// 4. Gemini gratuito: entende perguntas livres e devolve só a intenção (buscar, contar, atalho). Nunca recebe dado de candidato:
//    só a pergunta, sem e-mail, telefone, link nem CPF; se a pergunta tiver o nome de um candidato, nem vai para o Google.

// ---------- 1. Filtros da Pesquisa ----------
S.pf51=S.pf51||{};S.pq51=S.pq51||{};
const PF51=[['termos','Termos'],['cidade','Cidade'],['cargo','Cargo'],['empresa','Empresa'],['vaga','Vaga'],['etapa','Etapa']];
function valores51(p,k,n){
  if(k==='termos')return [`${p.atende} de ${n}`];
  if(k==='cidade'||k==='cargo'||k==='empresa')return [String(p[k]||'').trim()||'(vazio)'];
  if(k==='vaga')return p.aparicoes.map(a=>a.indId?'Indicação':a.vaga?`${a.vaga.codigo?'PS '+a.vaga.codigo+' · ':''}${a.vaga.titulo}`:'Banco de talentos');
  if(k==='etapa')return p.aparicoes.map(a=>a.indId?'Indicação':etapaNome49(a)||'(sem etapa)');
  return [];
}
function filtrar51(res){
  if(!res)return res;const n=res.termos.length;
  const ativos=PF51.filter(([k])=>fLista(S.pf51[k]).length);
  if(!ativos.length)return res;
  const pessoas=res.pessoas.filter(p=>ativos.every(([k])=>valores51(p,k,n).some(v=>fLista(S.pf51[k]).includes(v))));
  return Object.assign({},res,{pessoas,total:pessoas.length,filtrado51:res.pessoas.length});
}
function pfToggle51(k,val){const l=fLista(S.pf51[k]).slice(),i=l.indexOf(val);if(i>=0)l.splice(i,1);else l.push(val);if(l.length)S.pf51[k]=l;else delete S.pf51[k];S.fAberto='p_'+k;render();
  const q=document.getElementById('pq51_'+k);if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}}
function pfLimpar51(k){if(k)delete S.pf51[k];else S.pf51={};S.fAberto=null;render();}
function pfProcura51(k,el){S.pq51[k]=el.value;const q=semAc(el.value).toLowerCase();el.parentNode.querySelectorAll('label').forEach(l=>l.style.display=semAc(l.textContent).toLowerCase().includes(q)?'':'none');}
function multi51(k,rotulo,ops){const sel=fLista(S.pf51[k]),aberto=S.fAberto==='p_'+k,js=x=>esc(String(x)).replace(/'/g,"\\'");
  const txt=!sel.length?rotulo:sel.length===1?`${rotulo}: ${sel[0]}`:`${rotulo}: ${sel.length}`,q=semAc(S.pq51[k]||'').toLowerCase();
  return `<div class="msel"><button class="in mselb ${sel.length?'on':''}" onclick="event.stopPropagation();S.fAberto=S.fAberto==='p_${k}'?null:'p_${k}';render();setTimeout(()=>{const q=document.getElementById('pq51_${k}');if(q)q.focus();},0)">${esc(txt)} <span style="opacity:.6">▾</span></button>
   ${aberto?`<div class="mselp" onclick="event.stopPropagation()"><input class="in" id="pq51_${k}" placeholder="Escreva para achar" style="margin-bottom:6px" value="${esc(S.pq51[k]||'')}" oninput="pfProcura51('${k}',this)">
     ${ops.length?ops.map(([val,n])=>`<label style="${q&&!semAc(val).toLowerCase().includes(q)?'display:none':''}"><input type="checkbox" ${sel.includes(val)?'checked':''} onchange="pfToggle51('${k}','${js(val)}')"> ${esc(val)} <span class="mini">(${n})</span></label>`).join(''):'<div class="mini">Nada para escolher</div>'}
     ${sel.length?`<button class="btn sm" style="margin-top:6px" onclick="pfLimpar51('${k}')">Limpar</button>`:''}</div>`:''}</div>`;}
function barra51(res){
  if(!res||!res.total)return '';const n=res.termos.length;
  const ops=k=>{const c=new Map();res.pessoas.forEach(p=>new Set(valores51(p,k,n)).forEach(v=>c.set(v,(c.get(v)||0)+1)));
    return [...c.entries()].sort((a,b)=>k==='termos'?b[0].localeCompare(a[0]):a[0].localeCompare(b[0],'pt-BR'));};
  const algum=Object.keys(S.pf51).length;
  return `<div class="filters" style="margin-top:12px">${PF51.map(([k,r])=>multi51(k,r,ops(k))).join('')}
    ${algum?'<button class="btn sm" onclick="pfLimpar51()">Limpar filtros</button>':''}</div>
    <div class="mini" style="margin:-6px 0 4px">Dá para marcar várias opções em cada filtro e escrever para achar a opção.</div>`;
}
(function(){
  // a página pede até 500 pessoas, para os filtros valerem sobre o resultado inteiro
  const _b=buscar49;buscar49=function(q){
    if(S.view==='pesquisa'){const _api=srvApi;srvApi=function(m,u,c){srvApi=_api;return _api(m,u.startsWith('/api/busca?')?u+'&limite=500':u,c);};}
    if(String(q||'').trim()!==BUSCA49.q)S.pf51={};
    return _b.apply(this,arguments);};
  const _vp=vPesquisa;vPesquisa=function(){
    if(!SRV.ativo||BUSCA49.carregando||BUSCA49.erro||!BUSCA49.res)return _vp.apply(this,arguments);
    const original=BUSCA49.res;BUSCA49.res=filtrar51(original);
    try{let h=_vp.apply(this,arguments);
      if(BUSCA49.res.filtrado51!=null)h=h.replace(/<div class="res50"><div class="mini" style="margin:8px 0">/,`<div class="res50"><div class="mini" style="margin:8px 0">${BUSCA49.res.total} de ${BUSCA49.res.filtrado51} com os filtros · `);
      return h.replace('<div class="res50">',barra51(original)+'<div class="res50">');}
    finally{BUSCA49.res=original;}};
})();

// ---------- 2. Lista no painel da EligIA ----------
function linhas51(res,max){
  const n=res.termos.length;
  return `<div class="lst51">${res.pessoas.slice(0,max||res.pessoas.length).map(p=>{
    const a=p.aparicoes[0],ok=a&&a.candId&&CANDS.some(c=>c.id===a.candId);
    const onde=a?(a.indId?'Indicação':a.vaga?`${a.vaga.codigo?'PS '+esc(a.vaga.codigo):esc(a.vaga.titulo)}${etapaNome49(a)?' · '+esc(etapaNome49(a)):''}`:'Banco de talentos'):'';
    const abrir=a&&a.indId?`eliMarca29();S.indEdit='${esc(a.indId)}';go('indicacoes')`:ok?`eliMarca29();abrirCand('${a.candId}')`:'';
    return `<div class="l51 ${abrir?'cl':''}" ${abrir?`onclick="${abrir}"`:''}><div class="row" style="gap:6px"><b>${esc(p.nome||'(sem nome)')}</b><span class="sp"></span><span class="mini">${p.atende}/${n}</span></div>
      <div class="mini">${[p.cargo,p.cidade].filter(Boolean).map(esc).join(' · ')}</div><div class="mini o51">${onde}${p.aparicoes.length>1?` · +${p.aparicoes.length-1}`:''}</div></div>`;}).join('')}</div>`;
}
(function(){
  const _c=cBusca49;cBusca49=function(){
    const h=_c.apply(this,arguments);if(!BUSCA49.res||!BUSCA49.res.total||BUSCA49.carregando)return h;
    return h.replace(/(<div class="mini" style="margin:8px 0">[^]*?<\/div>)[^]*$/,(m,cab)=>cab+linhas51(BUSCA49.res)+'</div>');};
  const _ch=chat29;chat29=function(){
    S.eliChat.forEach(m=>{if(m.busca49&&!m.__l51){m.__html49=linhas51(m.busca49,8);m.__l51=1;}});
    return _ch.apply(this,arguments);};
})();

// ---------- 3 e 4. Conversa: pergunta continuada e Gemini ----------
const IA51={st:null,lendo:false};
async function iaSituacao51(){if(!SRV.ativo||IA51.lendo)return;IA51.lendo=true;const r=await srvApi('GET','/api/ia/situacao');IA51.lendo=false;
  if(r.status===200){IA51.st=r.dados;renderQuieto();}}
// nome de candidato na pergunta: não vai para o Google
function temNomeCand51(t){const q=' '+semAc(t).toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  return CANDS.some(c=>{const n=semAc(c.nome||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
    return n.length>=2&&q.includes(' '+n[0]+' '+n[1]+' ');});}
function eliResp51(txt,extra){return Object.assign({de:'eli',txt},extra||{});}
function eliPush51(eu,resp){if(eu)S.eliChat.push({de:'eu',txt:eu});if(resp)S.eliChat.push(resp);S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();}
async function eliBuscar51(msg,termos,pre){
  const res=await buscar49(termos);
  if(!res){msg.txt=BUSCA49.erro||'Não consegui buscar agora.';}
  else if(!res.total){msg.txt=(pre||'')+`Não achei ninguém com ${res.termos.map(x=>'"'+x+'"').join(', ')}. Tente menos termos ou outra palavra.`;}
  else{msg.txt=(pre||'')+`Achei ${res.total} ${res.total===1?'pessoa':'pessoas'}. As primeiras:`;msg.busca49=res;msg.__l51=0;msg.acoes=[['busca',res.total>8?`Ver todas (${res.total})`:'Abrir na busca']];}
  S.eliChip29='chat';render();
}
(function(){
  const _env=eliEnviar29;   // v0.50: contagem, atalhos e busca
  const ATALHO=/\b(meu dia|dia do time|seu dia|hoje|tarefa|agenda|sla|prazo|atras|parad|moviment|resumo|funil|como esta|atenc|conflit|capacidade)/;
  eliEnviar29=async function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    if(!t)return;
    // 3. a pergunta anterior ficou esperando a vaga: junta as duas
    if(S.eliPend51){const junto=S.eliPend51+' '+t;const c=contar50(junto);
      if(c&&!/^De qual vaga/.test(c.txt)){S.eliPend51=null;eliPush51(t,c);return;}
      if(!/^ ?(quant|qtd|total de)/.test(semAc(t).toLowerCase()))S.eliPend51=null;}
    const conta=contar50(t);
    if(conta){if(/^De qual vaga/.test(conta.txt))S.eliPend51=t;eliPush51(t,conta);return;}
    const ia=IA51.st&&IA51.st.ligado&&SRV.ativo;
    if(!ia||ATALHO.test(semAc(t).toLowerCase())||temNomeCand51(t))return _env.apply(this,arguments);
    // 4. Gemini: só a pergunta (e as 2 anteriores da própria pessoa) vai para o Google
    const anteriores=S.eliChat.filter(m=>m.de==='eu').slice(-2).map(m=>m.txt);
    const msg=eliResp51('Pensando…');eliPush51(t,msg);
    const r=await srvApi('POST','/api/ia/interpretar',{texto:t,anteriores});
    if(r.status!==200){const aviso=(r.dados&&r.dados.erro)||'O Gemini não respondeu.';
      if(r.status===429||r.status===409)iaSituacao51();
      await eliBuscar51(msg,t,aviso+' Busquei do jeito simples. ');return;}
    const d=r.dados;
    if(d.tipo==='contagem'){const c=contar50('quantas '+(d.etapa||'')+' na '+(d.vaga||''));
      if(c){Object.assign(msg,c);if(/^De qual vaga/.test(c.txt))S.eliPend51='quantas '+(d.etapa||'');}
      else msg.txt='Não entendi de qual vaga. Escreva o código, o cliente ou o cargo.';render();return;}
    const ROT={dia:'Ver o seu dia',resumo:'Resumo desta vaga',parados:'Quem está parado',atencao:'Pontos de atenção'};
    if(d.tipo==='atalho'&&ROT[d.atalho]){msg.txt='Posso te levar para:';msg.acoes=[[d.atalho,ROT[d.atalho]]];render();return;}
    if(d.tipo==='ajuda'&&d.resposta){msg.txt=d.resposta;render();return;}
    const termos=(d.termos&&d.termos.length?d.termos:[t]).join(', ');
    await eliBuscar51(msg,termos,d.termos&&d.termos.length?`Entendi: ${d.termos.join(', ')}. `:'');
  };
  // aviso embaixo do campo quando o Gemini está ligado
  const _p=painelEli;painelEli=function(){let h=_p.apply(this,arguments);
    if(SRV.ativo&&!IA51.st)setTimeout(iaSituacao51,0);
    if(IA51.st&&IA51.st.ligado)h=h.replace('<div class="lema">A EligIA orienta a decisão. A decisão é sua.</div>',
      '<div class="lema">Gemini gratuito ligado: o que você escreve aqui vai para o Google. Não escreva dados de candidatos.</div>');
    return h;};
})();

// ---------- 4. Configurações › Integrações: chave do Gemini (só Master) ----------
async function salvarGemini51(apagar){
  const el=document.getElementById('gm51'),chave=apagar?'':String(el?el.value:'').trim();
  if(!apagar&&!chave){toast('Cole a chave do Gemini.');return;}
  if(apagar&&!confirm('Desligar o Gemini da EligIA? A chave guardada é apagada; a busca continua funcionando sem ele.'))return;
  toast(apagar?'Desligando…':'Testando a chave no Google…');
  const r=await srvApi('POST','/api/ia/chave',{chave});
  if(r.status!==200){toast((r.dados&&r.dados.erro)||'Não foi possível salvar.');return;}
  if(el)el.value='';toast(apagar?'Gemini desligado':'Gemini ligado: chave testada e guardada');IA51.st=null;iaSituacao51();render();
}
function painelGemini51(){
  if(!SRV.ativo)return '';
  const s=IA51.st;if(!s){iaSituacao51();return '<div class="panel"><h2>EligIA · Gemini gratuito</h2><div class="mini">Lendo a situação…</div></div>';}
  if(!s.podeConfigurar)return '';
  const dt=x=>x?new Date(x).toLocaleDateString('pt-BR'):'';
  return `<div class="panel" id="gm51p"><h2>EligIA · Gemini gratuito</h2>
   <div class="mini" style="margin-bottom:8px">Com a chave, a EligIA entende perguntas livres ("quem de finanças já liderou equipe em Goiânia?", "quantas pessoas no hunting da vaga X?") e transforma em busca ou contagem, que rodam aqui no servidor. <b>O Gemini gratuito nunca recebe dado de candidato</b>: vai só a pergunta, sem e-mail, telefone, link e CPF; pergunta com nome de candidato nem sai daqui. Parecer e leitura de comentários ficam para a versão paga.</div>
   <div class="row" style="gap:8px;margin-bottom:8px">${s.ligado?`<span class="badge b-sim">Ligado</span> <span class="mini">desde ${dt(s.desde)}${s.por?' por '+esc(nomePessoa(s.por)):''} · ${s.usoHoje} de ${s.limiteDia} perguntas hoje · modelo ${esc(s.modelo)}</span>`:'<span class="badge b-neu">Desligado</span>'}</div>
   <div class="fld"><label>${s.ligado?'Trocar a chave':'Chave do Gemini (Google AI Studio › Get API key)'}</label>
    <div class="row" style="gap:6px"><input class="in" id="gm51" type="password" autocomplete="off" style="flex:1" placeholder="Cole aqui a chave (começa com AIza…)">
    <button class="btn pri" onclick="salvarGemini51(false)">Testar e guardar</button>${s.ligado?'<button class="btn" onclick="salvarGemini51(true)">Desligar</button>':''}</div></div>
   <div class="mini" style="margin-top:6px">Crie a chave com uma conta da PS (não pessoal), num projeto sem faturamento: assim fica no plano gratuito. A chave fica cifrada no servidor e não aparece de novo na tela.</div></div>`;
}
(function(){const _ci=cIntegr;cIntegr=function(){return painelGemini51()+_ci.apply(this,arguments);};})();
