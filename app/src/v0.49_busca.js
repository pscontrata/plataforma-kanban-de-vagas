// ===================== v0.49: Fase 7 · busca rápida da EligIA (sem IA, custo zero) (10/12/2026) =====================
// No painel da EligIA, "Buscar pessoas": escreva "advocacia, júnior, Campinas" e o servidor procura cada termo e os sinônimos
// no cargo, título do LinkedIn, carreira, competências, formação, cidade e comentários (só para quem pode ver comentários).
// Quem atende mais termos vem primeiro; a mesma pessoa em várias vagas aparece uma vez, com todas as vagas.
// Na conversa, uma pergunta de busca ("quem já trabalhou com advocacia?") também responde com as primeiras pessoas.
const BUSCA49={q:'',carregando:false,res:null,erro:'',pedido:0};

async function buscar49(q){
  q=String(q||'').trim();BUSCA49.q=q;BUSCA49.erro='';
  if(!q){BUSCA49.res=null;render();return null;}
  if(!SRV.ativo){BUSCA49.erro='A busca funciona na plataforma online (no servidor).';BUSCA49.res=null;render();return null;}
  const n=++BUSCA49.pedido;BUSCA49.carregando=true;render();
  const r=await srvApi('GET','/api/busca?q='+encodeURIComponent(q));
  if(n!==BUSCA49.pedido)return null;   // chegou a resposta de uma busca antiga
  BUSCA49.carregando=false;
  if(r.status===200){BUSCA49.res=r.dados;}
  else{BUSCA49.res=null;BUSCA49.erro=r.status===403?'Seu perfil não tem acesso a candidatos.':r.status===429?'Muitas buscas seguidas. Espere um minuto.':'Não consegui buscar agora. Tente de novo.';}
  render();return BUSCA49.res;
}

function etapaNome49(a){
  try{if(a.etapa&&a.vagaId){const v=vagaById(a.vagaId);const e=v&&modelo(v).etapas.find(x=>x.id===a.etapa);if(e)return e.nome;}}catch(e){}
  return a.etapa?'':(a.status||'Hunting');
}
// destaca o termo achado dentro do trecho (comparando sem acento)
function marca49(trecho,termos){
  const n=semAc(trecho).toLowerCase();if(trecho.length!==n.length)return esc(trecho);
  const on=new Array(trecho.length).fill(false);
  [].concat(termos).forEach(t=>{const k=semAc(t).toLowerCase();if(!k)return;let i=n.indexOf(k);
    while(i>=0){const antes=i===0||!/[a-z0-9]/.test(n[i-1]);let f=i+k.length;
      if(antes){while(f<n.length&&/[a-z0-9]/.test(n[f]))f++;for(let j=i;j<f;j++)on[j]=true;break;}   // "advog" marca a palavra inteira (Advogada)
      i=n.indexOf(k,i+1);}});
  let h='',dentro=false;for(let j=0;j<trecho.length;j++){if(on[j]!==dentro){h+=on[j]?'<b>':'</b>';dentro=on[j];}h+=esc(trecho[j]);}
  return h+(dentro?'</b>':'');
}
function pessoa49(p,nTermos){
  const sub=[p.cargo,p.empresa,p.cidade].filter(Boolean).map(esc).join(' · ');
  // o mesmo trecho achado por dois termos (ex.: "Advogada Júnior") aparece uma vez, com os dois destacados
  const grupos=[];p.motivos.forEach(m=>{const g=grupos.find(x=>x.onde===m.onde&&x.trecho===m.trecho);if(g)g.ach.push(m.achou||m.termo);else grupos.push({onde:m.onde,trecho:m.trecho,ach:[m.achou||m.termo]});});
  const mot=grupos.map(g=>`<div class="mt49"><span>${esc(g.onde)}</span> ${marca49(g.trecho,g.ach)}</div>`).join('');
  const aps=p.aparicoes.map(a=>{
    if(a.indId)return `<button class="ap49" onclick="eliMarca29();S.indEdit='${esc(a.indId)}';go('indicacoes')">Indicação${a.indicadoPor?' de '+esc(nomePessoa(a.indicadoPor)||a.indicadoPor):''}</button>`;
    const ok=CANDS.some(c=>c.id===a.candId);
    const rot=a.vaga?`${a.vaga.codigo?'PS '+esc(a.vaga.codigo)+' · ':''}${esc(a.vaga.titulo)}`:'Banco de talentos';const et=etapaNome49(a);
    return `<button class="ap49" ${ok?`onclick="eliMarca29();abrirCand('${a.candId}')"`:'disabled title="Ficha não carregada nesta tela"'}>${rot}${et?` <i>${esc(et)}</i>`:''}</button>`;}).join('');
  return `<div class="ps49"><div class="row" style="gap:6px;align-items:baseline"><b>${esc(p.nome||'(sem nome)')}</b><span class="sp"></span>
    <span class="badge ${p.atende===nTermos?'b-ok':'b-neu'}" title="Termos da busca que esta pessoa atende">${p.atende} de ${nTermos}</span></div>
    ${sub?`<div class="sb49">${sub}</div>`:''}${mot}<div class="aps49">${aps}</div></div>`;
}
function lista49(res,max){
  if(!res)return '';
  const n=res.termos.length;
  if(!res.total)return `<div class="mini" style="margin:8px 0">Ninguém encontrado com ${res.termos.map(t=>'"'+esc(t)+'"').join(', ')}. Tente menos termos ou outra palavra.</div>`;
  const l=res.pessoas.slice(0,max||res.pessoas.length);
  return `<div class="mini" style="margin:8px 0">${res.total} ${res.total===1?'pessoa':'pessoas'} · termos: ${res.termos.map(esc).join(', ')}${res.total>res.pessoas.length?` · mostrando as ${res.pessoas.length} primeiras`:''}</div>${l.map(p=>pessoa49(p,n)).join('')}`;
}
function cBusca49(){
  return `<div class="bx49"><div class="row" style="gap:6px"><input class="in" id="bq49" placeholder="Ex.: advocacia, júnior, Campinas" value="${esc(BUSCA49.q)}"
      onkeydown="if(event.key==='Enter'){event.preventDefault();buscar49(this.value)}"><button class="btn pri sm" onclick="buscar49(document.getElementById('bq49').value)">Buscar</button></div>
    <div class="mini" style="margin-top:4px">Separe por vírgula. Procura também sinônimos (advocacia acha jurídico, advogado, direito) no cargo, na carreira, nas competências, na cidade${SRV.perms&&SRV.perms.verComentarios===false?'':' e nos comentários'}.</div>
    ${BUSCA49.carregando?'<div class="mini" style="margin:10px 0">Buscando…</div>':BUSCA49.erro?`<div class="mini" style="margin:10px 0;color:#B3261E">${esc(BUSCA49.erro)}</div>`:lista49(BUSCA49.res)}</div>`;
}

(function(){
  // chip "Buscar pessoas" no painel, logo depois de "Conversar"
  const _p=painelEli;painelEli=function(){
    const quer=S.eliChip29==='busca';if(quer)S.eliChip29='chat';
    let h=_p.apply(this,arguments);
    const chip=`<button class="${quer?'on':''}" onclick="eliChip29('busca')">Buscar pessoas</button>`;
    h=h.replace(/(<div class="chips"><button[^>]*>Conversar com a EligIA<\/button>)/,'$1'+chip);
    if(quer){S.eliChip29='busca';
      h=h.replace(/(<div class="chips">[^]*?<\/div>)[^]*?(<\/div>\s*<div class="ef">)/,(m,chips,fim)=>chips.replace('class="on" onclick="eliChip29(\'chat\')"','onclick="eliChip29(\'chat\')"')+cBusca49()+fim);
    }
    return h;};
  // conversa: pergunta de busca responde com as primeiras pessoas
  const ehBusca=t=>{const q=semAc(t).toLowerCase();return /^(busc|procur|quem|encontr|ach|alguem|tem alguem|candidat|pessoas?\b)/.test(q)||q.includes(',');};
  const _env=eliEnviar29;eliEnviar29=function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    if(!t||!SRV.ativo||!ehBusca(t))return _env.apply(this,arguments);
    S.eliChat.push({de:'eu',txt:t});const msg={de:'eli',txt:'Buscando…',busca49:null};S.eliChat.push(msg);
    S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();
    buscar49(t).then(res=>{
      if(!res){msg.txt=BUSCA49.erro||'Não consegui buscar agora.';}
      else if(!res.total){msg.txt=`Não achei ninguém com ${res.termos.map(x=>'"'+x+'"').join(', ')}. Tente menos termos ou outra palavra.`;}
      else{msg.txt=`Achei ${res.total} ${res.total===1?'pessoa':'pessoas'}. As primeiras:`;msg.busca49=res;msg.acoes=[['busca',res.total>5?`Ver todas (${res.total})`:'Abrir na busca']];}
      S.eliChip29='chat';render();});
  };
  const _chat=chat29;chat29=function(ola,nome){
    let h=_chat.apply(this,arguments);
    S.eliChat.forEach(m=>{if(m.busca49&&!m.__html49)m.__html49=lista49(m.busca49,5).replace(/^<div class="mini"[^>]*>[^]*?<\/div>/,'');});
    // coloca a lista logo depois da mensagem "Achei N pessoas"
    // a 1ª mensagem da EligIA é o cumprimento (fora de S.eliChat)
    let k=-1;return h.replace(/<div class="msg29 eli">([^<]*)(<div class="ac29">|<\/div>)/g,(m,txt,depois)=>{
      const msgs=S.eliChat.filter(x=>x.de==='eli');const mm=k<0?null:msgs[k];k++;
      return mm&&mm.__html49?`<div class="msg29 eli">${txt}<div class="res49">${mm.__html49}</div>${depois}`:m;});
  };
})();

// Página Pesquisa (EligIA): na plataforma online usa a busca do servidor, em tela cheia
(function(){const _vp=vPesquisa;vPesquisa=function(){
  if(!SRV.ativo)return _vp.apply(this,arguments);
  if(!P('banco')&&!P('indicacoes'))return '<div class="empty">Sem acesso.</div>';
  const fora=(_vp.apply(this,arguments).match(/<div class="panel" style="margin-top:12px"><h2>Bases que ainda[^]*$/)||[''])[0].replace('Até a Fase 4','Até a Fase 6 (banco único)');
  return `<div class="row"><h1>Pesquisa</h1><span class="chip">Busca rápida · sem IA</span></div>
  <div class="panel pg49" style="margin-top:14px"><div class="row"><input class="in" id="pq49" style="flex:1;font-size:15px;padding:11px 14px" placeholder="Ex.: advocacia, júnior, Campinas" value="${esc(BUSCA49.q)}"
     onkeydown="if(event.key==='Enter'){event.preventDefault();buscar49(this.value)}"><button class="btn pri" onclick="buscar49(document.getElementById('pq49').value)">Pesquisar</button></div>
   <div class="mini" style="margin-top:6px">Separe por vírgula. Procura cada termo e os sinônimos (advocacia acha jurídico, advogado, direito; júnior acha jr) no nome, cargo, título do LinkedIn, carreira, competências, formação, cidade${P('verComentarios')?', comentários das entrevistas':''} e nas indicações. Quem atende mais termos vem primeiro. Vagas restritas a que você não tem acesso nunca aparecem.</div></div>
  <div class="res49p">${BUSCA49.carregando?'<div class="mini" style="margin:10px 0">Buscando…</div>':BUSCA49.erro?`<div class="mini" style="margin:10px 0;color:#B3261E">${esc(BUSCA49.erro)}</div>`:lista49(BUSCA49.res)}</div>${fora}`;};})();
