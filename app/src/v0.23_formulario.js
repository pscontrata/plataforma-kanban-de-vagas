// ===================== v0.23: trimestre de entrega automático (A8.6) =====================
// Sai da data do SLA2 (meta, de fechamento). Quando o SLA2 real é preenchido, passa a sair da data real.
// Não se escolhe mais à mão. Se a vaga tinha um trimestre escolhido à mão antes da v0.23, ele fica guardado em
// "triEntregaAntigo" (nada se perde) e continua na planilha do cadastro numa coluna própria.
const triAuto=v=>{const ref=v.sla2Real||(v.abertura?metaSLA2(v):'');return ref?trimestre(ref):'';};
const triOrigem=v=>v.sla2Real?'pelo SLA2 real (fechamento)':'pela data do SLA2 (meta)';
function aplicaTriAuto(v){if(!v)return;const a=triAuto(v);if(!a)return;
  if(!v.__triV23){if(v.triEntrega&&v.triEntrega!==a&&v.triEntregaAntigo==null)v.triEntregaAntigo=v.triEntrega;v.__triV23=1;}
  v.triEntrega=a;}
(function(){const _n=normalizaVaga;normalizaVaga=function(v){const r=_n.apply(this,arguments);aplicaTriAuto(v);return r;};})();
(function(){const _c=carregar;carregar=function(){const r=_c.apply(this,arguments);try{VAGAS.forEach(aplicaTriAuto);}catch(e){}return r;};})();
// depois de salvar o cadastro, confere de novo (o salvar grava as datas e o trimestre sai delas)
(function(){const _s=salvarVaga9;salvarVaga9=function(e,id){const r=_s.apply(this,arguments);try{if(id)aplicaTriAuto(vagaById(id));else VAGAS.forEach(v=>{if(!v.__triV23)aplicaTriAuto(v);});}catch(x){}return r;};})();
// planilha do cadastro: o trimestre manual antigo (quando havia) aparece numa coluna ao lado
(function(){const _b=baixarCSV;baixarCSV=function(nome,linhas){
  if(nome==='cadastro_de_vagas.csv'&&linhas.length&&VAGAS.some(v=>v.triEntregaAntigo)){const i=linhas[0].indexOf('Trimestre entrega planejado');
    if(i>=0){linhas=linhas.map((l,k)=>{const c=l.slice();c[i]=k?c[i]:'Trimestre de entrega (automático)';
      const vv=k?VAGAS.find(v=>cod(v)===l[0]):null;c.splice(i+1,0,k?(vv&&vv.triEntregaAntigo)||'':'Trimestre escolhido à mão (antes da v0.23)');return c;});}}
  return _b(nome,linhas);};})();

// ---------- no formulário: campo automático, atualiza enquanto as datas mudam ----------
function triNoForm(){const fv=document.getElementById('fv');if(!fv||fv.dataset.v23)return;const sel=fv.querySelector('select[name="triEntrega"]');if(!sel)return;fv.dataset.v23='1';
  const f=sel.closest('.fld');const lab=f.querySelector('label');if(lab)lab.textContent='Trimestre de entrega (automático)';
  sel.style.display='none';
  const vis=document.createElement('div');vis.className='triAuto';f.appendChild(vis);
  const calc=()=>{const real=fv.sla2Real&&fv.sla2Real.value,meta=(fv.sla2Meta&&fv.sla2Meta.value)||(typeof calcSLA==='function'?calcSLA(fv,'2'):'');
    const ref=real||meta,t=ref?trimestre(ref):'';
    if(t&&![...sel.options].some(o=>o.value===t)){const o=document.createElement('option');o.value=t;o.textContent=t;sel.appendChild(o);}
    if(sel.value!==t){sel.value=t;sel.dataset.sujo='1';}
    vis.innerHTML=t?`<b>${esc(t)}</b><span class="mini">${real?'pelo SLA2 real (fechamento)':'pela data do SLA2 (meta)'}</span>`:'<span class="mini">sai da data do SLA2</span>';};
  const depois=()=>setTimeout(calc,0);   // espera o cálculo da data do SLA2 terminar
  fv.addEventListener('input',e=>{if(/^(abertura|sla2Dias|sla2Meta|sla2Real)$/.test(e.target.name||''))depois();});
  fv.addEventListener('change',e=>{if(/^(abertura|sla2Dias|sla2Meta|sla2Real)$/.test(e.target.name||''))depois();});
  calc();}
// ===================== A3: clicar fora da janela fecha =====================
// Faz o mesmo que o × (ou o "Cancelar"): no cadastro da vaga, se algo foi mexido, pergunta antes e guarda o rascunho
// (regra que já existia no ×). Nas outras janelas, se algum campo foi mudado, pergunta "Fechar sem salvar?".
// Só fecha quando o clique começa e termina no fundo escuro (selecionar texto e soltar fora não fecha).
function janelaMexida(ov){return [...ov.querySelectorAll('input,textarea,select')].some(el=>{if(el.dataset.sujo==='1')return true;
  if(el.type==='checkbox'||el.type==='radio')return el.checked!==el.defaultChecked;
  if(el.tagName==='SELECT')return [...el.options].some(o=>o.selected!==o.defaultSelected)&&el.options.length>0&&[...el.options].some(o=>o.defaultSelected);
  if(el.type==='hidden'||el.type==='file')return false;return el.value!==el.defaultValue;});}
(function(){let inicio=null;
  document.addEventListener('mousedown',e=>{inicio=e.target;},true);
  document.addEventListener('click',e=>{const ov=e.target;if(!(ov&&ov.classList&&ov.classList.contains('ov'))||inicio!==ov)return;
    const fecha=ov.querySelector('.modh .x, .x')||[...ov.querySelectorAll('.modf .btn')].find(b=>/^\s*(Cancelar|Fechar)\s*$/.test(b.textContent));
    if(ov.querySelector('#fv')){if(fecha)fecha.click();else if(!formSujo()||confirm('Fechar o cadastro sem salvar?')){S.modal=null;render();}return;}
    if(janelaMexida(ov)&&!confirm('Você mexeu nesta janela e não salvou.\n\nFechar sem salvar?'))return;
    if(fecha)fecha.click();else fechar();});})();

// ===================== A8.2: senioridade Júnior / Pleno / Sênior e "Outro (escrever)" =====================
// "Analista júnior/pleno/sênior" vira "Júnior", "Pleno", "Sênior" (serve para advogado, engenheiro etc.), na lista de
// Configurações e nas vagas e indicações que já usavam o nome antigo. Senioridade e tipo de contratação ganham
// "Outro (escrever)"; o que for escrito entra na lista de Configurações, como já acontecia com o segmento.
const SENIOR_NOVO={'Analista júnior':'Júnior','Analista pleno':'Pleno','Analista sênior':'Sênior'};
function migraSenioridade(){
  if(Array.isArray(CONFIG.senioridades)){CONFIG.senioridades=CONFIG.senioridades.map(s=>SENIOR_NOVO[s]||s).filter((x,i,a)=>a.indexOf(x)===i);}
  [...(typeof VAGAS!=='undefined'?VAGAS:[]),...(typeof INDIC!=='undefined'?INDIC:[])].forEach(o=>{if(o&&SENIOR_NOVO[o.senioridade])o.senioridade=SENIOR_NOVO[o.senioridade];});}
migraSenioridade();
(function(){const _c=carregar;carregar=function(){const r=_c.apply(this,arguments);try{migraSenioridade();}catch(e){}return r;};})();
const LISTAS_OUTRO=[['senioridade','senioridades','Qual senioridade?'],['tipoContratacao','tiposContratacao','Qual tipo de contratação?']];
(function(){const _a=abrirFormVaga;abrirFormVaga=function(id){_a(id);const m=S.modal;if(typeof m!=='function')return;
  S.modal=()=>{let h=m();LISTAS_OUTRO.forEach(([n,,ph])=>{
      h=h.replace(new RegExp(`(<select class="in" name="${n}">[^]*?)(<\\/select>)`),(t,a,b)=>a+'<option value="__outro">Outro (escrever)</option>'+b+
        `<input class="in" name="${n}Outro" placeholder="${ph}" style="display:none;margin-top:6px">`)
       .replace(`<select class="in" name="${n}">`,`<select class="in" name="${n}" onchange="this.form.${n}Outro.style.display=this.value==='__outro'?'block':'none';if(this.value==='__outro')this.form.${n}Outro.focus()">`);});
    return h;};
  render();};})();
(function(){const _s=salvarVaga9;salvarVaga9=function(e,id){const fd=new FormData(e.target),escritos={};
  for(const [n,,ph] of LISTAS_OUTRO){if(fd.get(n)==='__outro'){const t=String(fd.get(n+'Outro')||'').trim();if(!t){e.preventDefault();toast(`Escreva em "Outro": ${ph.toLowerCase()}`);return;}escritos[n]=t;}}
  const antes=VAGAS.length;const r=_s.apply(this,arguments);
  const v=id?vagaById(id):(VAGAS.length>antes?VAGAS[VAGAS.length-1]:null);
  if(v&&Object.keys(escritos).length){LISTAS_OUTRO.forEach(([n,lista])=>{const t=escritos[n];if(!t)return;v[n]=t;
      if(!CONFIG[lista].some(s=>semAc(s)===semAc(t)))CONFIG[lista].push(t);});render();}
  return r;};})();

// ===================== A8.7: comissão perto do Status do SLA2 =====================
// Só para quem vê o financeiro (Master). "Pagar comissão?", o valor e "atraso foi do cliente" vão para a seção do Status
// do SLA2, com o fluxo escrito: Automático segue a regra; quando dá "Verificar", a Gabu valida e escolhe Sim ou Não.
function comissaoPertoSLA2(fv){const pag=fv.querySelector('select[name="comissaoPagar"]');if(!pag)return;
  const hSt=[...fv.querySelectorAll(':scope > h3')].find(h=>/^Status do SLA2/.test(h.textContent.trim()));if(!hSt)return;
  const gSt=hSt.nextElementSibling;if(!gSt||!gSt.classList.contains('grid3'))return;
  hSt.textContent='Status do SLA2 e comissão';
  const gC=document.createElement('div');gC.className='grid3 comissaoV23';
  const fPag=pag.closest('.fld'),fVal=[...fv.querySelectorAll('.fld')].find(f=>{const l=f.querySelector('label');return l&&l.textContent.trim()==='Comissão';});
  const atraso=fv.querySelector('input[name="atrasoCliente"]'),lAtraso=atraso&&atraso.closest('label');
  [fPag,fVal].forEach(f=>f&&gC.appendChild(f));
  const fluxo=document.createElement('div');fluxo.className='fld fluxoCom';
  fluxo.innerHTML=`<label>Como funciona</label><div class="mini"><b>Automático</b> segue a regra: reposição = não; vaga não fechou = verificar; SLA2 vencido = não (se o atraso foi do cliente = sim).<br><b>Verificar</b> → a Gabu valida → escolhe <b>Sim</b> ou <b>Não</b>.</div>`;
  gC.appendChild(fluxo);if(lAtraso)gC.appendChild(lAtraso);
  const metas=gSt.nextElementSibling&&gSt.nextElementSibling.classList.contains('mini')?gSt.nextElementSibling:gSt;metas.after(gC);}

// ===================== A8.8: fechamento da vaga =====================
// Quando alguém vai para "Contratado", a vaga já vai para Finalizada (regra que existia). Agora abre uma janela
// propondo o SLA2 real com a data de hoje (dá para mudar) e pedindo a observação de fechamento. "Agora não" deixa como está.
(function(){const _m=moverCand;moverCand=function(id,et,forcar){const c=cand(id),antes=c&&c.etapa;const r=_m.apply(this,arguments);
  try{const v=c&&vagaById(c.vagaId),d=v&&modelo(v).etapas.find(e=>e.id===c.etapa);
    if(v&&c.etapa!==antes&&d&&d.tipo==='contratado'&&!v.sla2Real)pedirFechamento(v,c);}catch(e){}
  return r;};})();
function pedirFechamento(v,c){const volta=S.candId?mCand:null;
  window.__fechOk=()=>{const d=document.getElementById('fech_d').value,o=document.getElementById('fech_o').value.trim();
    if(!d){toast('Informe a data do SLA2 real');return;}
    v.sla2Real=d;if(o)v.obsFechamento=o;logV(v,`Fechamento: SLA2 real ${fmtD(d)}${c?' · contratada: '+c.nome:''}${o?' · '+o:''}`);
    if(typeof aplicaTriAuto==='function')aplicaTriAuto(v);S.modal=volta;toast('Fechamento registrado');render();};
  window.__fechNao=()=>{S.modal=volta;render();};
  S.modal=()=>`<div class="ov"><div class="mod sm"><div class="modh"><h2>Fechamento da vaga</h2><button class="x" onclick="__fechNao()">×</button></div><div class="modb">
    <div class="mini" style="margin-bottom:10px"><b>${esc(v.titulo)}</b> · ${esc(v.cliente)}${c?`<br>${esc(c.nome)} foi para Contratado e a vaga foi para Finalizada.`:''}</div>
    <div class="fld"><label>SLA2 real (fechamento)</label><input class="in" type="date" id="fech_d" value="${hojeISO()}" style="max-width:200px"><div class="mini">Proposta: a data de hoje. Pode mudar.</div></div>
    <div class="fld" style="margin-top:10px"><label>Observação de fechamento</label><textarea class="in" id="fech_o" rows="3" placeholder="Como foi o fechamento, condições, ponto de atenção para a garantia..."></textarea></div>
  </div><div class="modf"><button class="btn" onclick="__fechNao()">Agora não</button><button class="btn pri" onclick="__fechOk()">Salvar fechamento</button></div></div></div>`;
  render();}
// observação de fechamento visível e editável no cadastro da vaga
(function(){const _a=abrirFormVaga;abrirFormVaga=function(id){_a(id);const m=S.modal,v=id&&vagaById(id);if(typeof m!=='function'||!v)return;
  S.modal=()=>m().replace(/(<textarea class="in" name="obsGestao"[^>]*>[^]*?<\/textarea><\/div>)/,(t)=>t+
    `<div class="fld" style="grid-column:1/-1"><label>Observação de fechamento</label><textarea class="in" name="obsFechamento" rows="2">${esc(v.obsFechamento||'')}</textarea></div>`);
  render();};})();
(function(){const _s=salvarVaga9;salvarVaga9=function(e,id){const fd=new FormData(e.target),tem=fd.has('obsFechamento'),o=String(fd.get('obsFechamento')||'').trim();
  const r=_s.apply(this,arguments);if(id&&tem){const v=vagaById(id);if(v&&(v.obsFechamento||'')!==o)v.obsFechamento=o;}return r;};})();

// ===================== A7: sem o botão "Importar planilha de planejamento" na lista do cadastro =====================
function semBotaoImportar(){document.querySelectorAll('label.btn').forEach(b=>{if(/^\s*Importar planilha de planejamento/.test(b.textContent))b.style.display='none';});}

const _renderV23=render;
render=function(){_renderV23();triNoForm();const fv=document.getElementById('fv');if(fv&&!fv.dataset.com23){fv.dataset.com23='1';comissaoPertoSLA2(fv);}if(S.view==='cadastro')semBotaoImportar();};
