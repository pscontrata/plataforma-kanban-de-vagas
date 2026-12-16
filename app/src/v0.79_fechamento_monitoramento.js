// ===================== v0.79: Fechamento da vaga e controle de monitoramento =====================
// Pedido da Gabu (16/12): quando o card vai de Proposta para Contratado, a plataforma pergunta "Essa vaga foi fechada?".
// Sim: registra data de fechamento (vira o SLA2 real do cadastro), candidato, telefone, data de admissão, garantia,
// headhunter, remuneração e benefícios e "Saiu?" (começa em Não). Tudo fica na seção nova do Cadastro da vaga:
// "5. Controle e monitoramento de vagas", com as datas de contato calculadas a partir da admissão (D0).
// Contatos: D0, D+15, D+45, D+60, D+90, D+120, D+150, D+180; só entram os que cabem no prazo de garantia
// (45 dias = 3 contatos; 60 = 4; 90 ou 100 = 5; 180 = 8). Se "Saiu?" = Sim, o monitoramento para.
// Dados em v.fechamento = {candId, nome, telefone, admissao, remuneracao, saiu, registradoEm, por}. Toda mudança vai para o log da vaga.

const PONTOS79=[0,15,45,60,90,120,150,180];
function somaDias79(iso,n){if(!iso)return '';const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
function contatos79(admissao,garantia){const g=+garantia||45;
  return PONTOS79.filter(o=>o<=g).map((o,i)=>({n:i+1,off:o,data:admissao?somaDias79(admissao,o):''}));}
function listaContatos79(admissao,garantia,saiu){
  if(!admissao)return '<div class="mini">Informe a data de admissão para calcular as datas de contato.</div>';
  const hoje=hojeISO(),cs=contatos79(admissao,garantia);let prox=false;
  return `${saiu==='Sim'?'<div class="note">A pessoa saiu: monitoramento encerrado. As datas ficam só como registro.</div>':''}
   <table class="t ct79"><tr><th>Contato</th><th>Quando</th><th>Data</th><th></th></tr>${cs.map(c=>{
    let st='';if(saiu!=='Sim'){if(c.data<hoje)st='<span class="badge b-neu">passou</span>';else if(c.data===hoje)st='<span class="badge b-duv">hoje</span>';else if(!prox){prox=true;st='<span class="badge b-sim">próximo</span>';}}
    return `<tr><td><b>${c.n}º contato</b></td><td>${c.off?'D+'+c.off:'D0 (admissão)'}</td><td>${fmtD(c.data)}</td><td>${st}</td></tr>`;}).join('')}</table>
   <div class="mini">${cs.length} contato${cs.length>1?'s':''} dentro da garantia de ${+garantia||45} dias. A ligação com a aba Monitoramento vem depois.</div>`;}

// ---------- popup ao mover para Contratado ----------
pedirFechamento=function(v,c){const volta=S.candId?mCand:null;
  window.__fechNao=()=>{S.modal=volta;render();};
  window.__fech79Sim=()=>{S.modal=()=>form79(v,c);render();};
  window.__fech79Prev=()=>{const g=document.getElementById('f79p_gar'),a=document.getElementById('f79p_adm'),o=document.getElementById('f79p_cont');
    if(o)o.innerHTML=listaContatos79(a.value,g.value,'Não');};
  window.__fech79Ok=()=>{const q=i=>(document.getElementById(i)||{}).value||'';
    const d=q('f79p_data'),nome=q('f79p_nome').trim(),gar=+q('f79p_gar')||0;
    if(!d){toast('Informe a data de fechamento');return;}
    if(!nome){toast('Informe o nome do candidato');return;}
    if(!gar){toast('Informe o prazo de garantia em dias');return;}
    v.sla2Real=d;
    if(gar!==+v.garantiaDias){logV(v,`Garantia alterada no fechamento: ${v.garantiaDias||'–'} → ${gar} dias`);v.garantiaDias=gar;}
    v.fechamento={candId:c?c.id:'',nome,telefone:q('f79p_tel').trim(),admissao:q('f79p_adm'),remuneracao:q('f79p_rem').trim(),saiu:'Não',registradoEm:agora(),por:U().nome};
    logV(v,`Vaga fechada: data de fechamento (SLA2 real) ${fmtD(d)} · candidato ${nome}${v.fechamento.admissao?' · admissão '+fmtD(v.fechamento.admissao):''} · garantia ${gar} dias`);
    if(typeof audit==='function')audit(`Fechamento registrado na vaga ${cod(v)}`);
    if(typeof aplicaTriAuto==='function')aplicaTriAuto(v);
    S.modal=volta;toast('Fechamento registrado. Veja na seção 5 do cadastro da vaga.');render();};
  S.modal=()=>`<div class="ov"><div class="mod sm"><div class="modh"><h2>Fechamento da vaga</h2><button class="x" onclick="__fechNao()">×</button></div><div class="modb">
    <div class="mini" style="margin-bottom:10px"><b>${esc(cod(v))} · ${esc(v.titulo)}</b> · ${esc(v.cliente)}${c?`<br>${esc(primeiroNome(c.nome))} foi para Contratado.`:''}</div>
    <div style="font-size:17px;font-weight:600;margin:6px 0 4px">Essa vaga foi fechada?</div>
    <div class="mini">Sim: você informa os dados do fechamento e a plataforma calcula as datas de monitoramento. Não: nada muda.</div>
  </div><div class="modf"><button class="btn" onclick="__fechNao()">Não</button><button class="btn pri" onclick="__fech79Sim()">Sim</button></div></div></div>`;
  render();};

function form79(v,c){const gar=+v.garantiaDias||45;
  return `<div class="ov"><div class="mod f79"><div class="modh"><h2>Fechamento da vaga ${esc(cod(v))}</h2><button class="x" onclick="__fechNao()">×</button></div><div class="modb">
   <div class="mini" style="margin-bottom:10px"><b>${esc(v.titulo)}</b> · ${esc(v.cliente)}</div>
   <div class="grid3">
    <div class="fld"><label>Data de fechamento <span class="req">*</span></label><input class="in" type="date" id="f79p_data" value="${hojeISO()}"><div class="mini">Vira o SLA2 real do cadastro.</div></div>
    <div class="fld"><label>Nome do candidato <span class="req">*</span></label><input class="in" id="f79p_nome" value="${esc(c?c.nome:'')}"></div>
    <div class="fld"><label>Telefone do candidato</label><input class="in" id="f79p_tel" value="${esc(c?c.telefone||'':'')}"></div>
    <div class="fld"><label>Data de admissão</label><input class="in" type="date" id="f79p_adm" oninput="__fech79Prev()"><div class="mini">Se ainda não souber, preencha depois no cadastro.</div></div>
    <div class="fld"><label>Prazo de garantia (dias) <span class="req">*</span></label><input class="in" type="number" min="1" id="f79p_gar" value="${gar}" oninput="__fech79Prev()"><div class="mini">Vem do cadastro da vaga.</div></div>
    <div class="fld"><label>Headhunter responsável</label><div class="v">${esc(recrutadorasTxt(v)||'–')}</div></div>
    <div class="fld" style="grid-column:1/-1"><label>Remuneração e benefícios</label><textarea class="in" id="f79p_rem" rows="3" placeholder="Ex.: R$ 0.000,00 CLT, plano de saúde, VR, bônus anual..."></textarea></div>
    <div class="fld"><label>Saiu?</label><div class="v">Não <span class="mini">(muda no cadastro se a pessoa sair na garantia)</span></div></div></div>
   <h3 style="margin-top:12px">Datas de contato do monitoramento</h3><div id="f79p_cont">${listaContatos79('',gar,'Não')}</div>
  </div><div class="modf"><button class="btn" onclick="__fechNao()">Agora não</button><button class="btn pri" onclick="__fech79Ok()">Salvar fechamento</button></div></div></div>`;}

// a regra antiga só abria a janela se o SLA2 real estivesse vazio; agora abre também quando o fechamento ainda não foi registrado
(function(){const _m=moverCand;moverCand=function(id,et){const c=cand(id),antes=c&&c.etapa,v0=c&&vagaById(c.vagaId),tinhaSla=!!(v0&&v0.sla2Real);
  const r=_m.apply(this,arguments);
  try{const v=c&&vagaById(c.vagaId),d=v&&modelo(v).etapas.find(e=>e.id===c.etapa);
    if(v&&tinhaSla&&c.etapa!==antes&&d&&d.tipo==='contratado'&&!v.fechamento)pedirFechamento(v,c);}catch(e){}
  return r;};})();

// ---------- seção 5 no Cadastro da vaga ----------
function secao79(v){const f=v.fechamento||{},saiu=f.saiu||'Não';
  const F=(l,c,full)=>`<div class="fld" ${full?'style="grid-column:1/-1"':''}><label>${l}</label>${c}</div>`;
  return `<h3>5. Controle e monitoramento de vagas</h3><div class="grid3 sec79">
   ${F('Data de fechamento <span class="mini">(= SLA2 real)</span>',`<input class="in" type="date" id="f79data" value="${esc(v.sla2Real||'')}" oninput="sync79(this)">`)}
   ${F('Nome do candidato',`<input class="in" name="f79nome" value="${esc(f.nome||'')}">`)}
   ${F('Telefone do candidato',`<input class="in" name="f79tel" value="${esc(f.telefone||'')}">`)}
   ${F('Data de admissão',`<input class="in" type="date" name="f79adm" value="${esc(f.admissao||'')}" oninput="cont79()">`)}
   ${F('Prazo de garantia',`<div class="v" id="f79gar">${+v.garantiaDias||45} dias <span class="mini">(muda em Prazos)</span></div>`)}
   ${F('Headhunter responsável',`<div class="v">${esc(recrutadorasTxt(v)||'–')}</div>`)}
   ${F('Remuneração e benefícios',`<textarea class="in" name="f79rem" rows="2" placeholder="Valor, PJ ou CLT, benefícios">${esc(f.remuneracao||'')}</textarea>`,1)}
   ${F('Saiu?',`<select class="in" name="f79saiu" onchange="cont79()"><option ${saiu==='Não'?'selected':''}>Não</option><option ${saiu==='Sim'?'selected':''}>Sim</option></select><div class="mini">Sim = a pessoa entrou e saiu dentro da garantia; o monitoramento para.</div>`)}
   <div class="fld" style="grid-column:1/-1"><label>Datas de contato</label><div id="f79cont">${listaContatos79(f.admissao,v.garantiaDias,saiu)}</div></div>
   ${f.registradoEm?`<div class="mini" style="grid-column:1/-1">Fechamento registrado por ${esc(primeiroNome(f.por||''))} em ${esc(f.registradoEm)}.</div>`:''}</div>`;}
function sync79(el){const fv=document.getElementById('fv'),s=fv&&fv.querySelector('[name=sla2Real]');if(s){s.value=el.value;s.dispatchEvent(new Event('change',{bubbles:true}));}}
function cont79(){const fv=document.getElementById('fv');if(!fv)return;const q=n=>(fv.querySelector(`[name=${n}]`)||{}).value||'';
  const gar=+q('garantiaDias')||45,o=fv.querySelector('#f79cont'),g=fv.querySelector('#f79gar');
  if(g)g.innerHTML=`${gar} dias <span class="mini">(muda em Prazos)</span>`;
  if(o)o.innerHTML=listaContatos79(q('f79adm'),gar,q('f79saiu')||'Não');}

(function(){const _a=abrirFormVaga;abrirFormVaga=function(id){_a.apply(this,arguments);const m=S.modal,v=id&&vagaById(id);if(typeof m!=='function'||!v)return;
  S.modal=()=>{let h=m();const sec=secao79(v);
    if(/<h3>5\. Faturamento e comiss/.test(h))h=h.replace(/<h3>5\. Faturamento e comiss/,sec+'<h3>6. Faturamento e comiss');
    else h=h.replace(/<h3>\d\. Quem v/,s=>sec+s);
    return h;};
  render();};})();

// os dois campos de data ficam iguais; garantia alterada em Prazos recalcula os contatos
function liga79(){const fv=document.getElementById('fv');if(!fv||fv.dataset.l79||!fv.querySelector('#f79data'))return;fv.dataset.l79='1';
  const s=fv.querySelector('[name=sla2Real]'),d=fv.querySelector('#f79data');
  if(s)s.addEventListener('input',()=>{d.value=s.value;});
  const g=fv.querySelector('[name=garantiaDias]');if(g)g.addEventListener('input',cont79);}
(function(){const _r=render;render=function(){const r=_r.apply(this,arguments);try{liga79();}catch(e){}return r;};})();

(function(){const _s=salvarVaga9;salvarVaga9=function(e,id){const fd=new FormData(e.target),tem=fd.has('f79saiu');
  const g=k=>String(fd.get(k)||'').trim(),novo={nome:g('f79nome'),telefone:g('f79tel'),admissao:g('f79adm'),remuneracao:g('f79rem'),saiu:g('f79saiu')||'Não'};
  const r=_s.apply(this,arguments);
  try{const v=id&&vagaById(id);if(v&&tem&&!S.modal){const f=v.fechamento||{},nomes={nome:'candidato',telefone:'telefone',admissao:'admissão',remuneracao:'remuneração e benefícios',saiu:'saiu?'};
    const mud=Object.keys(novo).filter(k=>(f[k]||(k==='saiu'?'Não':''))!==novo[k]);
    if(mud.length){v.fechamento=Object.assign({},f,novo);if(!f.registradoEm){v.fechamento.registradoEm=agora();v.fechamento.por=U().nome;}
      logV(v,'Controle e monitoramento: '+mud.map(k=>`${nomes[k]} ${k==='admissao'?fmtD(novo[k]):k==='remuneracao'?'atualizada':(novo[k]||'(vazio)')}`).join(' · '));
      if(mud.includes('saiu')&&novo.saiu==='Sim'&&typeof audit==='function')audit(`Vaga ${cod(v)}: pessoa saiu na garantia, monitoramento encerrado`);}}}catch(err){}
  return r;};})();
