// ===================== v0.22: cadastro de vagas (A7 colunas ajustáveis, A8.1, A8.3, A8.4, A8.5) =====================
// ---------- A7: largura das colunas da lista do cadastro, arrastando a borda do título ----------
// Sem ajuste, a tabela fica como está. A largura escolhida fica guardada neste navegador; duplo clique na borda volta ao padrão.
const CHAVE_COLS='kv_cad_colunas';
const colsLer=()=>{try{return JSON.parse(lsG(CHAVE_COLS,'{}'))||{};}catch(e){return {};}};
function colunasAjustaveis(){const t=document.querySelector('.tablewrap.rasc table.t');if(!t||t.dataset.rz)return;t.dataset.rz='1';
  const ths=[...t.querySelectorAll('thead th, tr:first-child th')].filter((x,i,a)=>a.indexOf(x)===i);if(!ths.length)return;
  const nome=th=>th.textContent.trim();
  const aplicar=larg=>{t.style.tableLayout='fixed';let tot=0;ths.forEach(th=>{const w=larg[nome(th)]||Math.round(th.getBoundingClientRect().width);th.style.width=w+'px';tot+=w;});t.style.width=tot+'px';t.classList.add('colsFixas');};
  const salvo=colsLer();if(Object.keys(salvo).length)aplicar(salvo);
  ths.forEach(th=>{const h=document.createElement('span');h.className='rz';h.title='Arraste para mudar a largura · duplo clique volta ao padrão';th.appendChild(h);
    h.addEventListener('click',e=>e.stopPropagation());
    h.addEventListener('dblclick',e=>{e.stopPropagation();lsS(CHAVE_COLS,'{}');render();});
    h.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();
      const larg={};ths.forEach(x=>larg[nome(x)]=Math.round(x.getBoundingClientRect().width));aplicar(larg);
      const x0=e.clientX,w0=larg[nome(th)];document.body.classList.add('arrastandoCol');
      const mov=ev=>{larg[nome(th)]=Math.max(48,w0+ev.clientX-x0);aplicar(larg);};
      const fim=()=>{document.removeEventListener('mousemove',mov);document.removeEventListener('mouseup',fim);document.body.classList.remove('arrastandoCol');lsS(CHAVE_COLS,JSON.stringify(larg));};
      document.addEventListener('mousemove',mov);document.addEventListener('mouseup',fim);});});}

// ---------- Formulário da vaga mais compacto ----------
// Só muda a posição e o tamanho dos campos: os nomes dos campos não mudam, então salvar, rascunho e
// "não perder o que está sendo digitado" continuam funcionando como antes.
function arrumaFormVaga(){const fv=document.getElementById('fv');if(!fv||fv.dataset.v22)return;fv.dataset.v22='1';
  const fld=n=>{const el=fv.querySelector(`[name="${n}"]`);return el&&el.closest('.fld');};
  const h3=re=>[...fv.querySelectorAll(':scope > h3')].find(h=>re.test(h.textContent.trim()));
  const grade=(cls='')=>{const d=document.createElement('div');d.className='grid3 g4 '+cls;return d;};
  const por=(g,nomes)=>nomes.forEach(n=>{const f=fld(n);if(f)g.appendChild(f);});
  // A8.1 Identificação: título, cliente e segmento como estão; o resto em 4 colunas, com quem vê e publicação junto
  const hId=h3(/^1\.\s*Identifica/),gId=hId&&hId.nextElementSibling;
  if(gId){const g=grade('ident');gId.after(g);
    por(g,['senioridade','tipoContratacao','modeloTrabalho','local','gestor','visibilidade','sigilosa','pubLocal','pubModelo','pubContr']);
    ['sigilosa','pubLocal','pubModelo','pubContr'].forEach(n=>{const el=fv.querySelector(`[name="${n}"]`);if(el)el.classList.add('curto');});
    const un=fld('unidade');if(un)un.style.display='none';   // "Unidade" sai da tela (o valor continua gravado)
    const desc=fld('descricao');if(desc){const gd=document.createElement('div');gd.className='grid3';gd.appendChild(desc);g.after(gd);}
    // a seção antiga "Quem vê e publicação" ficou vazia: o aviso vem para cá e a seção sai
    const hPub=h3(/Quem v[eê] e publica/);if(hPub){const gp=hPub.nextElementSibling,nota=gp&&gp.nextElementSibling;
      if(nota&&nota.classList.contains('mini')){(desc?desc.parentNode:g).after(nota);}
      if(gp&&!gp.querySelector('input,select,textarea'))gp.remove();else if(gp){g.append(...gp.children);gp.remove();}
      hPub.remove();}}
  // A8.3 Equipe: um campo só, "Recrutadora(s) responsável(is)", com até 3 pessoas marcadas
  equipeUnica(fv,h3(/^2\.\s*Equipe/));
  // A8.4 Prazos: 2 linhas × 4 colunas, caixas do tamanho do conteúdo
  const hPr=h3(/^3\.\s*Prazos/),gPr=hPr&&hPr.nextElementSibling;
  if(gPr){const g=grade('prazos');gPr.before(g);
    por(g,['abertura','sla1Dias','sla1Meta','sla1Real','garantiaDias','sla2Dias','sla2Meta','sla2Real']);
    const resto=[...gPr.children];const dica=resto.map(c=>c.textContent.trim()).find(t=>/^Dias corridos/.test(t));
    if(dica){const m=document.createElement('div');m.className='mini';m.style.margin='2px 0 4px';m.textContent=dica;g.after(m);}
    resto.forEach(c=>{if(!c.querySelector('input,select,textarea'))c.remove();});
    if(!gPr.children.length)gPr.remove();else g.append(...gPr.children),gPr.remove();}
  // A8.5 Classificação: 4 colunas, textos longos continuam na largura toda
  const hCl=h3(/^4\.\s*Classifica/),gCl=hCl&&hCl.nextElementSibling;if(gCl)gCl.classList.add('g4');}

// A8.3: as caixas antigas (responsável + apoio) continuam no formulário, escondidas, e são elas que vão para o salvar.
// A principal é a que já era responsável pela vaga, se continuar marcada; senão, a primeira em ordem alfabética.
function equipeUnica(fv,hEq){const gEq=hEq&&hEq.nextElementSibling;const sel=fv.querySelector('select[name="recrutador"]');if(!gEq||!sel)return;
  const origPrinc=([...sel.options].find(o=>o.defaultSelected&&o.value)||{}).value||'';
  const apoios=()=>[...fv.querySelectorAll('input[name="apoio"]')];
  const pessoas=[...sel.options].filter(o=>o.value).map(o=>o.value).sort((a,b)=>nomePessoa(a).localeCompare(nomePessoa(b),'pt',{sensitivity:'base'}));
  const marcadas=new Set([sel.value,...apoios().filter(c=>c.checked).map(c=>c.value)].filter(Boolean));
  [...gEq.children].forEach(c=>c.style.display='none');
  const box=document.createElement('div');box.className='fld equipeV22';
  box.innerHTML=`<label>Recrutadora(s) responsável(is) <span class="req">*</span> <span class="mini">até 3</span></label><div class="tagl">${pessoas.map(id=>
    `<label class="tag${marcadas.has(id)?' on':''}"><input type="checkbox" data-rec="${esc(id)}" ${marcadas.has(id)?'checked':''}> ${esc(nomePessoa(id))}</label>`).join('')}</div>`;
  gEq.prepend(box);gEq.classList.add('equipe');
  box.addEventListener('change',e=>{const cb=e.target;if(!cb.dataset||!cb.dataset.rec)return;e.stopPropagation();
    const escolhidas=[...box.querySelectorAll('input[data-rec]')].filter(c=>c.checked).map(c=>c.dataset.rec);
    if(escolhidas.length>3){cb.checked=false;toast('No máximo 3 recrutadoras por vaga');return;}
    cb.closest('.tag').classList.toggle('on',cb.checked);
    const princ=escolhidas.includes(origPrinc)?origPrinc:(escolhidas.includes(sel.value)?sel.value:(escolhidas[0]||''));
    sel.value=princ;sel.dataset.sujo='1';
    const lista=apoios();escolhidas.filter(id=>id!==princ).forEach(id=>{if(!lista.some(c=>c.value===id)){const c=document.createElement('input');c.type='checkbox';c.name='apoio';c.value=id;c.hidden=true;gEq.appendChild(c);}});
    apoios().forEach(c=>{const q=escolhidas.includes(c.value)&&c.value!==princ;if(c.checked!==q){c.checked=q;c.dataset.sujo='1';}});
    sel.dispatchEvent(new Event('change',{bubbles:true}));});}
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

// depois de cada tela
const _renderV22=render;
render=function(){_renderV22();if(S.view==='cadastro')colunasAjustaveis();arrumaFormVaga();};
