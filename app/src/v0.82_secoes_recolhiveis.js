// ===================== v0.82: seções do Cadastro da vaga abrem e fecham =====================
// Pedido da Gabu (16/12): poder recolher as seções do cadastro (Identificação, Equipe, Prazos, Status do SLA2,
// Classificação, Controle e monitoramento, Cobrança) e ver só os títulos, abrindo só o que quiser.
// Clique no título abre ou fecha; "Abrir tudo" e "Recolher tudo" no topo. A escolha fica guardada neste navegador.
// Nada é apagado: a seção fechada só fica escondida, e o que está nela continua sendo salvo.
// Se faltar um campo obrigatório numa seção fechada, ela abre sozinha ao salvar.

const CHAVE82='psvagas_secoesCadastro';
function lerSec82(){try{return JSON.parse(localStorage.getItem(CHAVE82)||'{}')||{};}catch(e){return {};}}
function gravarSec82(m){try{localStorage.setItem(CHAVE82,JSON.stringify(m));}catch(e){}}
const nomeSec82=h=>h.textContent.replace(/^\s*\d+\.\s*/,'').replace(/\(.*$/,'').trim();
function blocos82(fv){return [...fv.querySelectorAll(':scope > h3')].map(h=>{const els=[];let n=h.nextElementSibling;
  while(n&&n.tagName!=='H3'){if(!n.classList.contains('bar82'))els.push(n);n=n.nextElementSibling;}return {h,els,k:nomeSec82(h)};});}
function aplicaSec82(fv){const m=lerSec82();blocos82(fv).forEach(({h,els,k})=>{const fechada=!!m[k];
  h.classList.toggle('fech82',fechada);els.forEach(e=>e.classList.toggle('esc82',fechada));});}
function secao82(k,fechar){const fv=document.getElementById('fv');if(!fv)return;const m=lerSec82();
  if(fechar===undefined)fechar=!m[k];if(fechar)m[k]=1;else delete m[k];gravarSec82(m);aplicaSec82(fv);}
function todas82(fechar){const fv=document.getElementById('fv');if(!fv)return;const m={};
  if(fechar)blocos82(fv).forEach(b=>m[b.k]=1);gravarSec82(m);aplicaSec82(fv);}

function liga82(){const fv=document.getElementById('fv');if(!fv)return;
  if(!fv.dataset.s82){fv.dataset.s82='1';
    const bar=document.createElement('div');bar.className='bar82';
    bar.innerHTML=`<span class="mini">Clique no título da seção para abrir ou fechar.</span><button type="button" class="btn sm" onclick="todas82(false)">Abrir tudo</button><button type="button" class="btn sm" onclick="todas82(true)">Recolher tudo</button>`;
    fv.prepend(bar);
    fv.addEventListener('click',ev=>{const h=ev.target.closest('h3');if(!h||h.parentNode!==fv)return;secao82(nomeSec82(h));});
    // campo obrigatório numa seção fechada: abre a seção para o navegador mostrar onde falta
    fv.addEventListener('invalid',ev=>{const b=blocos82(fv).find(x=>x.els.some(e=>e.contains(ev.target)));
      if(b&&b.h.classList.contains('fech82')){secao82(b.k,false);toast('Falta preencher um campo em '+b.k);}},true);}
  aplicaSec82(fv);}
(function(){const _r=render;render=function(){const r=_r.apply(this,arguments);try{liga82();}catch(e){}return r;};})();
