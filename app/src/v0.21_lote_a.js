// ===================== v0.21: Lote A, parte 1 · ajustes rápidos da revisão de 01/12 =====================
// A1  menu recolhido: o nome do item aparece na hora ao passar o mouse (sem esperar a dica do navegador).
// A4  primeiro nome em todo lugar (inicial do sobrenome só quando o primeiro nome se repete). O nome completo continua em Configurações › Usuários.
// A5  a palavra "YAPP" não aparece na tela: vira "plataforma anterior". Só a tela muda; os dados gravados continuam iguais.
// A6  listas de pessoas em ordem alfabética.
// A14.4 "Fases do projeto" sempre como último item do menu de Configurações.

// ---------- A4: nome de exibição ----------
// Decisão da revisão de 01/12: primeiro nome, mesmo para quem tem apelido cadastrado (ex.: "Isabela", ou "Isabela M" se houver outra Isabela).
nomePessoa=function(id){if(id===ELIGIA)return 'EligIA';const u=USERS.find(x=>x.id===id);if(!u)return id||'';
  const n=semParen(u.nome),p=primeiroNome(n);if(!p)return u.apelido||id;
  const igual=USERS.some(x=>x.id!==id&&semAc(primeiroNome(semParen(x.nome)))===semAc(p));
  if(!igual)return p;const ult=n.split(' ').slice(1).filter(w=>w.length>2).pop();return ult?`${p} ${ult.charAt(0).toUpperCase()}`:p;};
const ehPessoa=id=>id&&USERS.some(u=>u.id===id);

// ---------- A6: listas de pessoas em ordem alfabética (só quando todas as opções são pessoas) ----------
(function(){const _opts=opts;opts=function(arr,sel,ph){
  if(Array.isArray(arr)&&arr.length>1&&arr.every(x=>ehPessoa(Array.isArray(x)?x[0]:x))){
    arr=arr.map(x=>{const id=Array.isArray(x)?x[0]:x;return [id,nomePessoa(id)];}).sort((a,b)=>a[1].localeCompare(b[1],'pt',{sensitivity:'base'}));}
  return _opts(arr,sel,ph);};})();
// o mesmo para os filtros de várias escolhas (ex.: "Headhunter" no Dashboard)
(function(){const _m=multi;multi=function(k,rotulo,ops){
  if(Array.isArray(ops)&&ops.length>1&&ops.every(x=>ehPessoa(Array.isArray(x)?x[0]:x))){
    ops=ops.map(x=>{const id=Array.isArray(x)?x[0]:x;return [id,nomePessoa(id),...(Array.isArray(x)?x.slice(2):[])];}).sort((a,b)=>a[1].localeCompare(b[1],'pt',{sensitivity:'base'}));}
  return _m(k,rotulo,ops);};})();

// ---------- A5: "YAPP" vira "plataforma anterior" só na tela ----------
const TROCA_YAPP=/(^|[.!?:]\s+|\n\s*)?\b(YAPP|Yapp|yapp)\b/g;
// maiúscula só em começo de frase; "inicio" diz se o texto começa uma frase (um pedaço de texto depois de um <b>, por exemplo, não começa)
const semYapp=(t,inicio=true)=>t.replace(TROCA_YAPP,(m,ini,p,pos)=>ini==null?'plataforma anterior':(pos===0&&ini===''&&!inicio)?'plataforma anterior':ini+'Plataforma anterior');
const comecaFrase=n=>{let p=n.previousSibling;while(p&&p.nodeType===3&&!p.nodeValue.trim())p=p.previousSibling;return !p;};
const NAO_MEXER=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT']);
function limparYapp(raiz){if(!raiz)return;
  if(raiz.nodeType===3){if(/yapp/i.test(raiz.nodeValue)&&!(raiz.parentNode&&NAO_MEXER.has(raiz.parentNode.nodeName))&&!(raiz.parentNode&&raiz.parentNode.isContentEditable))raiz.nodeValue=semYapp(raiz.nodeValue,comecaFrase(raiz));return;}
  if(raiz.nodeType!==1||NAO_MEXER.has(raiz.nodeName)&&raiz.nodeName!=='INPUT')return;
  const attrs=el=>['title','placeholder','aria-label'].forEach(a=>{const v=el.getAttribute&&el.getAttribute(a);if(v&&/yapp/i.test(v))el.setAttribute(a,semYapp(v));});
  attrs(raiz);if(raiz.nodeName==='INPUT')return;
  raiz.querySelectorAll('[title],[placeholder],[aria-label]').forEach(attrs);
  const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>/yapp/i.test(n.nodeValue)&&!(n.parentNode&&(NAO_MEXER.has(n.parentNode.nodeName)||n.parentNode.isContentEditable))?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(n=>{n.nodeValue=semYapp(n.nodeValue,comecaFrase(n));});}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')limparYapp(m.target);else m.addedNodes.forEach(limparYapp);}})
  .observe(document.documentElement,{childList:true,subtree:true,characterData:true});
(function(){const _t=toast;toast=function(m){return _t(semYapp(String(m)));};})();

// ---------- Depois de cada tela: A1 (dica imediata) e A14.4 (Fases por último) ----------
const _renderLoteA=render;
render=function(){_renderLoteA();ajustesV21();};
function ajustesV21(){
  // A14.4: "Fases do projeto" vai para o fim do menu de Configurações
  const f=[...document.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').includes("S.cfg='fases'"));
  if(f&&f.parentNode&&f.parentNode.lastElementChild!==f)f.parentNode.appendChild(f);
  // A1: guarda o nome do item do menu para a dica imediata (o título do navegador some para não aparecer duas vezes)
  document.querySelectorAll('.nav button').forEach(b=>{const t=b.getAttribute('title')||(b.querySelector('span')||{}).textContent||'';
    if(t){b.dataset.dica=t;b.removeAttribute('title');}});
  const r=document.getElementById('btnRecolher');if(r){r.dataset.dica=r.getAttribute('title')||'';r.removeAttribute('title');}
  limparYapp(document.body);}
// dica que aparece na hora, ao lado do item, só com o menu recolhido (o próprio nome já aparece com o menu aberto)
(function(){let dica=null;
  const esconder=()=>{if(dica)dica.style.display='none';};
  document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('.app.recolhido .nav button, .app.recolhido #btnRecolher');
    if(!b||!b.dataset.dica){esconder();return;}
    if(!dica){dica=document.createElement('div');dica.className='dicaMenu';document.body.appendChild(dica);}
    if(!dica.isConnected)document.body.appendChild(dica);
    const r=b.getBoundingClientRect();dica.textContent=b.dataset.dica;dica.style.display='block';
    dica.style.left=(r.right+8)+'px';dica.style.top=(r.top+r.height/2)+'px';});
  document.addEventListener('scroll',esconder,true);})();
