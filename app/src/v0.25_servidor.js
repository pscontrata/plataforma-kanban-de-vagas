// ===================== v0.25: a tela grava no servidor (fase S3) =====================
// Só vale quando a tela é aberta pelo servidor (http/https). Aberta como arquivo (file://), tudo continua como antes,
// gravando neste navegador. No servidor:
//  - ao abrir, carrega tudo de /api/carregar (já filtrado pelo perfil de quem entrou) e roda os mesmos ajustes de versão;
//  - a cada alteração, envia só os registros que mudaram, com o número de versão que a tela tinha;
//  - se outra pessoa gravou antes, junta as duas versões campo a campo (nada se perde: a anterior fica no histórico);
//  - a cada 8 s busca o que as colegas mudaram; se você está digitando, espera para redesenhar;
//  - sem conexão ou com a sessão vencida, o que não foi enviado fica guardado neste navegador e vai depois.
const SRV={ativo:location.protocol==='http:'||location.protocol==='https:',pronto:false,eu:null,perms:{},cursor:0,
  snap:{},ver:{},cfgSnap:new Map(),cfgVer:new Map(),audVistos:new WeakSet(),bloqueados:new Map(),
  salvando:false,deNovo:false,offline:false,semSessao:false,ultimoOk:null,renderPendente:false,erroCarga:null};
const SRV_COLS={vagas:()=>VAGAS,candidatos:()=>CANDS,usuarios:()=>USERS,indicacoes:()=>INDIC};
const SRV_PEND='psvagas_pendentes_v1',SRV_CONFLITOS='psvagas_conflitos_v1';
Object.keys(SRV_COLS).forEach(c=>{SRV.snap[c]=new Map();SRV.ver[c]=new Map();});

// JSON com as chaves em ordem: a mesma coisa sempre vira o mesmo texto (para saber o que mudou)
function srvCanon(v){return JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,kk)=>(o[kk]=x[kk],o),{}):x);}
async function srvApi(metodo,url,corpo){
  let r;try{r=await fetch(url,{method:metodo,credentials:'same-origin',headers:corpo!==undefined?{'Content-Type':'application/json','X-Kanban':'1'}:{'X-Kanban':'1'},body:corpo!==undefined?JSON.stringify(corpo):undefined});}
  catch(e){return {status:0,dados:null};}
  let dados=null;try{dados=await r.json();}catch(e){}
  return {status:r.status,dados};}
const srvNome=(col,o)=>o?(o.titulo||o.nome||o.id):'';

if(SRV.ativo){
  // Enquanto carrega: nada de base de exemplo, nada de limpeza antiga, nada gravado
  const _semear=semear;semear=function(){if(!SRV.ativo)return _semear();};
  const _limpeza=limpezaNov26;limpezaNov26=function(){if(!SRV.ativo)return _limpeza();};
  const _lsGet=lsGet;lsGet=function(){return SRV.ativo?(SRV.__dados||null):_lsGet();};
  const _lsSet=lsSet;lsSet=function(v){return SRV.ativo?true:_lsSet(v);};
  const _salvarJa=salvarJa;salvarJa=function(){if(!SRV.ativo)return _salvarJa();srvSincronizar();};
  // códigos de candidato únicos entre várias pessoas gravando ao mesmo tempo
  const _novoCandS=novoCand;novoCand=function(o){const c=_novoCandS(o);if(SRV.ativo&&!(o&&o.id))c.id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);return c;};
  setTimeout(srvIniciar,0);
}

function srvTelaCarregando(msg){let el=document.getElementById('srvCarga');
  if(msg===null){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='srvCarga';document.body.appendChild(el);}
  el.innerHTML=`<div class="srvCx"><b>Plataforma Kanban de Vagas</b><div>${msg}</div></div>`;}

async function srvIniciar(){
  srvTelaCarregando('Carregando…');
  const saude=await srvApi('GET','/api/saude');
  if(!saude.dados||!saude.dados.banco){   // página aberta num endereço sem servidor da plataforma: volta ao modo navegador
    SRV.ativo=false;
    if(!carregar())semear();if(typeof limpezaNov26==='function')limpezaNov26();srvTelaCarregando(null);render();return;}
  const eu=await srvApi('GET','/api/eu');
  if(eu.status===401){location.href='/entrar';return;}
  if(eu.status!==200){srvTelaCarregando('Não consegui falar com o servidor. Recarregue a página em instantes.');return;}
  SRV.eu=eu.dados.usuario;SRV.perms=eu.dados.permissoes||{};
  const c=await srvApi('GET','/api/carregar');
  if(c.status!==200){srvTelaCarregando('Não consegui carregar os dados. Recarregue a página em instantes.');return;}
  const d=c.dados;SRV.cursor=d.cursor||0;
  const lista=col=>(d.colecoes[col]||[]).map(x=>x.dados);
  const cfg={};Object.entries(d.configuracoes||{}).forEach(([k,x])=>{cfg[k]=x.dados;SRV.cfgVer.set(k,x.versao);SRV.cfgSnap.set(k,srvCanon(x.dados));});
  const ord=Math.max(1e6,...lista('candidatos').map(x=>+x.ord||0));
  SRV.__dados=JSON.stringify({app:'psvagas',versao:APP_VERSAO,salvoEm:new Date().toISOString(),VAGAS:lista('vagas'),CANDS:lista('candidatos'),USERS:lista('usuarios'),
    INDIC:lista('indicacoes'),AUDIT:(d.auditoria||[]).map(a=>a.dados),CONFIG:cfg,SEQ:Date.now()*100+Math.floor(Math.random()*100),ORD:ord});
  // como estava no servidor: base para saber o que mudou (os ajustes de versão abaixo são gravados de volta)
  Object.keys(SRV_COLS).forEach(col=>(d.colecoes[col]||[]).forEach(x=>{SRV.snap[col].set(String(x.id),srvCanon(x.dados));SRV.ver[col].set(String(x.id),x.versao);}));
  carregar();SRV.__dados=null;
  AUDIT.forEach(a=>SRV.audVistos.add(a));
  srvReaplicarPendentes();
  S.user=SRV.eu.id;if(!USERS.some(u=>u.id===S.user))USERS.push({id:SRV.eu.id,nome:SRV.eu.nome,email:SRV.eu.email,perfil:SRV.eu.perfil,ativo:true});
  SRV.pronto=true;SRV.ultimoOk=new Date();
  srvTelaCarregando(null);render();
  setInterval(srvBuscarMudancas,8000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){srvBuscarMudancas();srvSincronizar();}});
  window.addEventListener('online',()=>{SRV.offline=false;srvSincronizar();});
  document.addEventListener('focusout',()=>setTimeout(srvRenderSePossivel,50));
}

// ---------- Enviar o que mudou ----------
function srvPendencias(){const out=[];
  Object.entries(SRV_COLS).forEach(([col,fonte])=>{const arr=fonte()||[];const vistos=new Set();
    arr.forEach(o=>{if(!o||o.id==null)return;const id=String(o.id);vistos.add(id);const j=srvCanon(o);
      if(j!==SRV.snap[col].get(id)&&SRV.bloqueados.get(col+':'+id)!==j)out.push({tipo:'put',col,id,o,j});});
    SRV.snap[col].forEach((_,id)=>{if(!vistos.has(id))out.push({tipo:'del',col,id});});});
  if(SRV.perms.config)Object.keys(CONFIG).forEach(k=>{if(k==='prompts'||!/^[a-zA-Z0-9_]{1,60}$/.test(k))return;const j=srvCanon(CONFIG[k]);
    if(j!==SRV.cfgSnap.get(k)&&SRV.bloqueados.get('cfg:'+k)!==j)out.push({tipo:'cfg',k,j});});
  [...AUDIT].reverse().forEach(a=>{if(a&&typeof a==='object'&&!SRV.audVistos.has(a))out.push({tipo:'aud',a});});
  return out;}
async function srvSincronizar(){
  if(!SRV.ativo||!SRV.pronto)return;
  if(SRV.salvando){SRV.deNovo=true;return;}
  SRV.salvando=true;srvMarca();
  try{let voltas=0;do{SRV.deNovo=false;const ps=srvPendencias();for(const p of ps){const ok=await srvEnviar(p);if(ok==='parar')break;}voltas++;}while(SRV.deNovo&&voltas<5&&!SRV.offline&&!SRV.semSessao);}
  finally{SRV.salvando=false;srvGuardarPendentes();if(!SRV.offline&&!SRV.semSessao&&!SRV.nPendentes)SRV.ultimoOk=new Date();srvMarca();}
}
function srvSubstituir(alvo,novo){Object.keys(alvo).forEach(k=>delete alvo[k]);Object.assign(alvo,novo);}
function srvGuardarConflito(oque){try{const l=JSON.parse(localStorage.getItem(SRV_CONFLITOS)||'[]');l.unshift(Object.assign({quando:new Date().toISOString()},oque));localStorage.setItem(SRV_CONFLITOS,JSON.stringify(l.slice(0,50)));}catch(e){}}
// Junta três versões: a base (como estava quando você abriu), a sua e a que está no servidor.
// Campo que só um lado mudou: fica a mudança. Os dois mudaram: fica a sua (a outra fica no histórico do servidor),
// menos em listas que só crescem (histórico, anotações, testes), em que entram os itens dos dois lados.
const SRV_LISTAS_JUNTAR=['log','anot','testes'];
function srvJuntar(base,minha,deles){const out={},campos=[],chaves=new Set([...Object.keys(base||{}),...Object.keys(minha||{}),...Object.keys(deles||{})]);
  chaves.forEach(k=>{const b=srvCanon(base?.[k]),m=srvCanon(minha?.[k]),d=srvCanon(deles?.[k]);
    let v;if(m===b)v=deles?.[k];else if(d===b||d===m)v=minha?.[k];
    else if(SRV_LISTAS_JUNTAR.includes(k)&&Array.isArray(minha?.[k])&&Array.isArray(deles?.[k])){const ja=new Set(deles[k].map(srvCanon));v=[...deles[k]];minha[k].forEach(x=>{if(!ja.has(srvCanon(x)))v.push(x);});}
    else{v=minha?.[k];campos.push(k);}
    if(v!==undefined)out[k]=v;});
  return {dados:out,campos};}
async function srvEnviar(p){
  if(p.tipo==='aud'){const r=await srvApi('POST','/api/auditoria',p.a);if(r.status===200){SRV.audVistos.add(p.a);return true;}return srvFalha(r);}
  if(p.tipo==='cfg'){let versao=SRV.cfgVer.get(p.k)||0;
    for(let i=0;i<3;i++){const r=await srvApi('PUT','/api/configuracoes/'+p.k,{dados:CONFIG[p.k],versao});
      if(r.status===200){SRV.cfgVer.set(p.k,r.dados.versao);SRV.cfgSnap.set(p.k,p.j);return true;}
      if(r.status===409&&r.dados&&r.dados.atual){versao=r.dados.atual.versao;continue;}   // configurações: fica a sua; a anterior fica no histórico
      if(r.status===403){SRV.bloqueados.set('cfg:'+p.k,p.j);return true;}
      return srvFalha(r);}
    return true;}
  if(p.tipo==='del'){const versao=SRV.ver[p.col].get(p.id)||0;
    const r=await srvApi('DELETE',`/api/${p.col}/${encodeURIComponent(p.id)}?versao=${versao}`);
    if(r.status===200||r.status===404){SRV.snap[p.col].delete(p.id);SRV.ver[p.col].delete(p.id);return true;}
    if(r.status===409&&r.dados&&r.dados.atual&&!r.dados.atual.excluido){   // alguém mexeu depois: o registro volta
      const a=r.dados.atual;SRV_COLS[p.col]().push(a.dados);SRV.snap[p.col].set(p.id,srvCanon(a.dados));SRV.ver[p.col].set(p.id,a.versao);
      toast(`"${srvNome(p.col,a.dados)}" foi alterado por ${a.atualizadoPor||'outra pessoa'} enquanto você excluía, e voltou para a lista.`);srvRenderSePossivel(true);return true;}
    if(r.status===409){SRV.snap[p.col].delete(p.id);SRV.ver[p.col].delete(p.id);return true;}
    if(r.status===403){SRV.bloqueados.set(p.col+':'+p.id,'del');return true;}
    return srvFalha(r);}
  // gravar um registro
  let versao=SRV.ver[p.col].get(p.id)||0,dados=p.o,j=p.j;
  for(let i=0;i<4;i++){
    const r=await srvApi('PUT',`/api/${p.col}/${encodeURIComponent(p.id)}`,{dados,versao});
    if(r.status===200){SRV.ver[p.col].set(p.id,r.dados.versao);SRV.snap[p.col].set(p.id,j);SRV.bloqueados.delete(p.col+':'+p.id);return true;}
    if(r.status===409&&r.dados&&r.dados.erro==='conflito'){const a=r.dados.atual;
      if(!a||a.excluido){   // foi excluído por outra pessoa
        srvGuardarConflito({colecao:p.col,id:p.id,minhaVersao:p.o,motivo:'excluído por outra pessoa'});
        const arr=SRV_COLS[p.col](),ix=arr.indexOf(p.o);if(ix>=0)arr.splice(ix,1);SRV.snap[p.col].delete(p.id);SRV.ver[p.col].delete(p.id);
        toast(`"${srvNome(p.col,p.o)}" foi excluído por outra pessoa. O que você tinha mudado ficou guardado em Configurações › Dados e backup.`);srvRenderSePossivel(true);return true;}
      const base=SRV.snap[p.col].has(p.id)?JSON.parse(SRV.snap[p.col].get(p.id)):{};
      const jun=srvJuntar(base,p.o,a.dados);
      srvSubstituir(p.o,jun.dados);dados=p.o;j=srvCanon(p.o);versao=a.versao;
      SRV.snap[p.col].set(p.id,srvCanon(a.dados));SRV.ver[p.col].set(p.id,a.versao);
      if(jun.campos.length){srvGuardarConflito({colecao:p.col,id:p.id,campos:jun.campos,daOutraPessoa:a.dados,quem:a.atualizadoPor});
        toast(`${a.atualizadoPor||'Outra pessoa'} também alterou "${srvNome(p.col,p.o)}". Juntei as duas versões; onde as duas mudaram o mesmo campo, ficou a sua.`);}
      srvRenderSePossivel(true);continue;}
    if(r.status===409){SRV.bloqueados.set(p.col+':'+p.id,j);toast((r.dados&&r.dados.mensagem)||'Não foi possível gravar: dado repetido.');return true;}
    if(r.status===403||r.status===400){SRV.bloqueados.set(p.col+':'+p.id,j);srvGuardarConflito({colecao:p.col,id:p.id,minhaVersao:p.o,motivo:r.status===403?'sem permissão':'recusado pelo servidor'});
      toast(r.status===403?'Seu perfil não pode alterar isto. Nada foi gravado.':'O servidor recusou esta alteração.');return true;}
    return srvFalha(r);}
  return true;}
function srvFalha(r){
  if(r.status===401){SRV.semSessao=true;srvMarca();return 'parar';}
  SRV.offline=true;srvMarca();setTimeout(()=>{SRV.offline=false;srvSincronizar();},10000);return 'parar';}

// O que ainda não foi para o servidor fica guardado aqui, para não se perder se a página fechar
function srvGuardarPendentes(){if(!SRV.pronto)return;const pend={};let n=0;
  srvPendencias().forEach(p=>{if(p.tipo!=='put')return;(pend[p.col]=pend[p.col]||{})[p.id]={dados:p.o,base:SRV.snap[p.col].get(p.id)||null,versao:SRV.ver[p.col].get(p.id)||0};n++;});
  try{if(n)localStorage.setItem(SRV_PEND,JSON.stringify({usuario:SRV.eu&&SRV.eu.id,pend}));else localStorage.removeItem(SRV_PEND);}catch(e){}
  SRV.nPendentes=n;}
function srvReaplicarPendentes(){let g;try{g=JSON.parse(localStorage.getItem(SRV_PEND)||'null');}catch(e){}
  if(!g||!g.pend||(SRV.eu&&g.usuario!==SRV.eu.id))return;let n=0;
  Object.entries(g.pend).forEach(([col,itens])=>{const arr=SRV_COLS[col]&&SRV_COLS[col]();if(!arr)return;
    Object.entries(itens).forEach(([id,x])=>{const o=arr.find(y=>String(y.id)===id);
      if(o)srvSubstituir(o,x.dados);else arr.push(x.dados);
      if(x.base)SRV.snap[col].set(id,x.base);else SRV.snap[col].delete(id);SRV.ver[col].set(id,x.versao);n++;});});
  if(n)setTimeout(()=>toast(`${n} alteração(ões) que não tinham chegado ao servidor foram recuperadas e estão sendo enviadas.`),800);}
window.addEventListener('beforeunload',e=>{if(!SRV.ativo||!SRV.pronto)return;srvGuardarPendentes();if(SRV.nPendentes){e.preventDefault();e.returnValue='';}});

// ---------- Receber o que as colegas mudaram ----------
async function srvBuscarMudancas(){
  if(!SRV.pronto||SRV.semSessao||document.hidden)return;
  const r=await srvApi('GET','/api/mudancas?desde='+SRV.cursor);
  if(r.status===401){SRV.semSessao=true;srvMarca();return;}
  if(r.status!==200)return;
  let mudou=false;
  r.dados.mudancas.forEach(m=>{
    if(m.colecao==='configuracoes'){const k=m.id;if((SRV.cfgVer.get(k)||0)>=m.versao)return;
      if(CONFIG[k]!==undefined&&srvCanon(CONFIG[k])!==SRV.cfgSnap.get(k))return;   // você está mexendo: junta ao gravar
      CONFIG[k]=m.dados;SRV.cfgSnap.set(k,srvCanon(m.dados));SRV.cfgVer.set(k,m.versao);mudou=true;return;}
    const fonte=SRV_COLS[m.colecao];if(!fonte)return;const id=String(m.id);
    if((SRV.ver[m.colecao].get(id)||0)>=m.versao)return;   // já tenho esta versão (ex.: fui eu que gravei)
    const arr=fonte(),o=arr.find(x=>String(x.id)===id);
    if(o&&SRV.snap[m.colecao].has(id)&&srvCanon(o)!==SRV.snap[m.colecao].get(id))return;   // você mexeu: junta ao gravar
    if(m.operacao==='excluir'||!m.dados){if(o)arr.splice(arr.indexOf(o),1);SRV.snap[m.colecao].delete(id);SRV.ver[m.colecao].delete(id);mudou=true;return;}
    if(o)srvSubstituir(o,m.dados);else arr.push(m.dados);
    SRV.snap[m.colecao].set(id,srvCanon(m.dados));SRV.ver[m.colecao].set(id,m.versao);mudou=true;});
  SRV.cursor=r.dados.cursor;
  if(mudou)srvRenderSePossivel(true);}
// Redesenha só quando ninguém está digitando nem com janela aberta (o que está sendo escrito nunca é apagado)
function srvRenderSePossivel(marcar){if(marcar)SRV.renderPendente=true;if(!SRV.renderPendente||!SRV.pronto)return;
  const a=document.activeElement,digitando=a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable);
  if(digitando||S.modal||document.getElementById('fv'))return;
  SRV.renderPendente=false;render();}

// ---------- Situação no rodapé ----------
function srvMarca(){if(!SRV.ativo)return;const f=document.querySelector('.side .foot');if(!f)return;
  const h=SRV.ultimoOk?new Date(SRV.ultimoOk).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
  let st;
  if(!SRV.pronto)st='Carregando do servidor…';else
  if(SRV.semSessao)st='<span class="srvAlerta">Sua sessão terminou. <a href="/entrar" target="_blank">Entrar de novo</a>; nada do que você fez se perde.</span>';
  else if(SRV.offline)st=`<span class="srvAlerta">Sem conexão com o servidor. ${SRV.nPendentes||''} alteração(ões) esperando; tento de novo sozinha.</span>`;
  else if(SRV.salvando)st='Salvando no servidor…';
  else st=SRV.nPendentes?`${SRV.nPendentes} alteração(ões) esperando envio`:`Salvo no servidor às ${h}`;
  f.innerHTML=`<b>Plataforma Kanban de Vagas ${APP_VERSAO}</b><br>${st}${SRV.eu?`<br><span class="mini">${esc(SRV.eu.nome)} · <a href="#" onclick="srvSair();return false">sair</a></span>`:''}`;}
async function srvSair(){srvGuardarPendentes();if(SRV.nPendentes&&!confirm('Ainda há alterações sendo enviadas. Sair mesmo assim? Elas ficam guardadas neste navegador.'))return;
  await srvApi('POST','/api/sair',{});location.href='/entrar';}
(function(){const _m=marcaSalvo;marcaSalvo=function(){if(SRV.ativo)return srvMarca();return _m();};})();

// Quando a sessão volta (entrou de novo em outra aba), retoma sozinha
setInterval(async()=>{if(!SRV.ativo||!SRV.semSessao)return;const r=await srvApi('GET','/api/eu');if(r.status===200){SRV.semSessao=false;srvSincronizar();srvMarca();}},15000);

// ---------- Ajustes da tela no modo servidor ----------
(function(){
  const _render25=render;
  render=function(){_render25();if(!SRV.ativo||!SRV.pronto)return;
    // "Ver como": só Master (os outros perfis já recebem só o que podem ver)
    if(SRV.eu&&SRV.eu.perfil!=='Master')document.querySelectorAll('.viewas').forEach(x=>x.style.display='none');};
  const _cDados=cDados;
  cDados=function(){if(!SRV.ativo)return _cDados();
    let conf=[];try{conf=JSON.parse(localStorage.getItem(SRV_CONFLITOS)||'[]');}catch(e){}
    return `<div class="panel"><h2>Onde os dados estão gravados</h2>
     <div>Tudo fica gravado <b>no servidor da plataforma</b>, a cada alteração, com histórico de quem mudou o quê. Todo o time vê as mesmas informações (cada pessoa conforme o seu perfil).</div>
     <div class="row" style="margin-top:10px"><button class="btn pri" onclick="baixarBackup()">Baixar cópia (.json)</button>
      <span class="mini">Para restaurar uma cópia no servidor, fale com a Gabu: é feito pelo servidor, sem apagar o histórico.</span></div></div>
     ${conf.length?`<div class="panel"><h2>Alterações que não entraram (${conf.length})</h2><div class="mini">Quando outra pessoa excluiu um registro que você estava mudando, ou o servidor recusou, o que você fez fica aqui.</div>
      <div class="tablewrap"><table class="t"><tr><th>Quando</th><th>O quê</th><th>Motivo</th></tr>${conf.map(c=>`<tr><td>${esc(new Date(c.quando).toLocaleString('pt-BR'))}</td><td>${esc(c.colecao)} · ${esc(srvNome(c.colecao,c.minhaVersao||c.daOutraPessoa)||c.id)}</td><td>${esc(c.motivo||('campos alterados pelas duas: '+(c.campos||[]).join(', ')))}</td></tr>`).join('')}</table></div>
      <button class="btn sm" style="margin-top:8px" onclick="localStorage.removeItem('${SRV_CONFLITOS}');render()">Limpar esta lista</button></div>`:''}`;};
})();
