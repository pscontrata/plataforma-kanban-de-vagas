// ===================== v0.27: A9 ficha do candidato =====================
// A9.1 três colunas: (1) dados da pessoa; (2) Perfil resumido | Carreira (LinkedIn) ou Currículo; (3) Histórico · Entrevistas · Testes.
// A9.2 Entrevistas: "+ Anotação" no topo, checklist logo abaixo (já preenchido), anotações em lista, a mais nova em cima;
//      cada uma abre e recolhe ao clicar, tem altura ajustável pelo canto e vira edição em "Editar". Dá para ler as anteriores enquanto escreve.
// A9.3 Checklist em Configurações: só "Aparece" e "Obrigatório".
// A9.4 Testes: tipo com "Outro (escrever)"; o teste aparece na ficha e na Análise de teste da vaga.
// O que está sendo digitado numa anotação ou teste fica guardado (S.r27) até salvar ou descartar, mesmo se a tela redesenhar ou a ficha fechar.

S.r27=S.r27||{};S.annAb27=S.annAb27||{};S.edit27=null;S.annNova=false;S.tstNovo=false;S.edTst27=null;S.colA27=S.colA27||'perfil';
const TIPOS_ANOT27=['Triagem','Entrevista 1','Entrevista 2','Case','Retorno do cliente','Outra'];
const TIPOS_TESTE27=['DISC / perfil comportamental','Teste psicológico (PDF)','Case','Dinâmica','Redação'];
const OUTRO27='Outro (escrever)';
const novoId27=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const chave27=a=>a.id||((a.data||'')+'|'+(a.autor||''));
const anotTipo27=a=>a.tipo||(a.chkKey==='e1'?'Entrevista 1':a.chkKey==='e2'?'Entrevista 2':'Geral');
const chkKey27=t=>t==='Entrevista 1'?'e1':t==='Entrevista 2'?'e2':'';
const itensChk27=()=>CONFIG.checklist.filter(i=>(i.exibir||[]).length&&(i.tipo!=='moeda'||P('verSalario')));
const autor27=n=>{const u=USERS.find(x=>x.nome===n);return u?nomePessoa(u.id):primeiroNome(semParen(String(n||'')))||n||'';};
const badgeP27=p=>p?`<span class="badge ${p==='Sim'?'b-sim':p==='Não'?'b-nao':'b-duv'}">${esc(p)}</span>`:'';
function chkAtual27(c){const b={};[...c.anot].reverse().forEach(a=>Object.entries(a.chk||{}).forEach(([k,v])=>{if(String(v).trim())b[k]=v;}));return b;}
function valChk27(i,v){return i&&i.tipo==='moeda'?(P('verSalario')?moeda(v):'oculto'):v;}
function tipoPadrao27(c){const m=modelo(vagaById(c.vagaId)),e=m.etapas.find(x=>x.id===c.etapa)||{};
  return e.chk==='e2'?'Entrevista 2':e.chk==='e1'?'Entrevista 1':c.anot.length?'Outra':'Triagem';}
function temRasc27(c,tipo,k){const r=S.r27[c.id+'|'+tipo+'|'+k];return !!r&&Object.entries(r).some(([x,v])=>x!=='tipo'&&String(v).trim());}

// guarda o que está sendo digitado (o arquivo anexado não entra: o navegador não deixa guardar)
function rasc27(f,cid,tipo,k){const d={};new FormData(f).forEach((v,x)=>{if(typeof v==='string')d[x]=v;});S.r27[cid+'|'+tipo+'|'+k]=d;
  if(tipo==='tst'){const o=f.querySelector('[name=tipoOutro]');if(o)o.style.display=d.tipo===OUTRO27?'':'none';}}
function descartar27(cid,tipo,k,depois){const fim=()=>{delete S.r27[cid+'|'+tipo+'|'+k];depois();S.modal=S.candId?mCand:null;render();};
  if(temRasc27({id:cid},tipo,k))confirmar('Descartar o que você escreveu?',fim);else fim();}

// ---------- Entrevistas ----------
function formAnot27(c,a){const k=a?a.id:'nova',r=S.r27[c.id+'|ann|'+k];
  const base=a?(a.chk||{}):chkAtual27(c),tipo=r?r.tipo:(a?anotTipo27(a):tipoPadrao27(c)),texto=r?r.texto:(a?a.texto:'');
  const val=id=>r&&r['chk_'+id]!==undefined?r['chk_'+id]:base[id];
  const tipos=TIPOS_ANOT27.includes(tipo)?TIPOS_ANOT27:[tipo,...TIPOS_ANOT27],itens=itensChk27();
  const ev=`rasc27(this,'${c.id}','ann','${k}')`;
  return `<form class="annF" onsubmit="anotSalvar27(event,'${c.id}','${k}')" oninput="${ev}" onchange="${ev}">
   <div class="row"><b>${a?'Editando anotação':'Nova anotação'}</b>${r?'<span class="mini">rascunho guardado</span>':''}<span class="sp"></span>
    <select class="in" name="tipo" style="max-width:190px">${tipos.map(t=>`<option ${t===tipo?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
   <textarea class="in" name="texto" rows="7" style="margin-top:6px" placeholder="Comentário da entrevista: trajetória, motivação, pontos fortes, pontos de atenção...">${esc(texto)}</textarea>
   ${itens.length?`<h3>Checklist <span class="mini">(${a?'respostas desta anotação':'já vem com o que foi respondido antes'}; * obrigatório para avançar o card)</span></h3>
    <div class="grid2">${itens.map(i=>`<div class="fld"><label>${esc(i.pergunta)} ${(i.obrig||[]).length?'<span class="req">*</span>':''}</label>${campoChk(i,val(i.id),'chk_'+i.id)}</div>`).join('')}</div>`:''}
   <div class="row" style="margin-top:8px"><span class="sp"></span><button type="button" class="btn" onclick="anotCancelar27('${c.id}','${k}')">${a?'Cancelar edição':'Cancelar'}</button>
    <button class="btn pri">${a?'Salvar alterações':'Salvar anotação'}</button></div></form>`;}
function anotNova27(){S.annNova=true;S.modal=mCand;render();setTimeout(()=>{const t=document.querySelector('.ent27 form.annF textarea');if(t)t.focus();},50);}
function anotCancelar27(cid,k){descartar27(cid,'ann',k,()=>{if(k==='nova')S.annNova=false;else S.edit27=null;});}
function anotEditar27(cid,ix){const c=cand(cid),a=c&&c.anot[ix];if(!a)return;if(!a.id)a.id=novoId27('a');
  S.edit27=a.id;S.annAb27[cid+'|'+a.id]=true;render();}
function anotAbrir27(cid,ix,aberto){const c=cand(cid),a=c&&c.anot[ix];if(a)S.annAb27[cid+'|'+chave27(a)]=aberto;}
function anotSalvar27(e,cid,k){e.preventDefault();const c=cand(cid);if(!c)return;
  const fd={};new FormData(e.target).forEach((v,x)=>{fd[x]=v;});const tipo=fd.tipo||'Outra',texto=String(fd.texto||'');
  const chk={};Object.entries(fd).forEach(([x,v])=>{if(x.startsWith('chk_')&&String(v).trim())chk[x.slice(4)]=v;});
  if(!texto.trim()&&!Object.keys(chk).length){toast('Escreva algo ou preencha o checklist');return;}
  if(k!=='nova'){const a=c.anot.find(x=>x.id===k);if(!a){toast('Esta anotação não existe mais');return;}
    Object.entries(a.chk||{}).forEach(([x,v])=>{if(!(('chk_'+x) in fd))chk[x]=v;});   // respostas que você não vê (ex.: salário) continuam
    Object.assign(a,{texto,chk,tipo,chkKey:chkKey27(tipo),editado:agora()+' por '+U().nome});logC(c,`Anotação editada (${tipo})`);S.edit27=null;}
  else{const a={id:novoId27('a'),data:agora(),autor:U().nome,tipo,chkKey:chkKey27(tipo),texto,chk};c.anot.unshift(a);S.annAb27[cid+'|'+a.id]=true;
    logC(c,`Anotação registrada (${tipo})`);S.annNova=false;}
  CONFIG.checklist.forEach(i=>{if(i.campo&&chk[i.id])c[i.campo]=chk[i.id];});
  delete S.r27[cid+'|ann|'+k];toast('Anotação salva');S.modal=mCand;render();}
function blocoEntrevistas27(c){
  const itens=itensChk27(),at=chkAtual27(c);
  const resumo=itens.length?`<div class="chk27"><div class="row"><b>Checklist</b><span class="mini">o que já foi respondido; para mudar, use "+ Anotação" (vem preenchido)</span></div>
    <div class="chk">${itens.map(i=>`<span><b>${esc(i.pergunta)}:</b> ${at[i.id]?(i.tipo==='parecer'?badgeP27(at[i.id]):esc(valChk27(i,at[i.id]))):'<span class="mini">sem resposta</span>'}</span>`).join('')}</div></div>`:'';
  const lista=c.anot.map((a,ix)=>{const k=chave27(a),ed=S.edit27&&a.id===S.edit27,ab=ed||S.annAb27[c.id+'|'+k];
    const chs=Object.entries(a.chk||{}).filter(([x])=>x!=='parecer').map(([x,v])=>{const i=CONFIG.checklist.find(y=>y.id===x);if(i&&i.tipo==='moeda'&&!P('verSalario'))return '';
      return `<span><b>${esc(i?i.pergunta:x)}:</b> ${esc(valChk27(i,v))}</span>`;}).join('');
    return `<details class="annD" ${ab?'open':''} ontoggle="anotAbrir27('${c.id}',${ix},this.open)"><summary><span class="badge b-neu">${esc(anotTipo27(a))}</span>
      <b>${esc(autor27(a.autor))}</b><span class="mini">${esc(a.data)}${a.editado?' · editado':''}</span>${badgeP27(a.chk&&a.chk.parecer)}
      <span class="prev">${esc(String(a.texto||'').replace(/\s+/g,' ').slice(0,160))}</span></summary>
     <div class="annCorpo">${ed?formAnot27(c,a):`<pre>${esc(a.texto)}</pre>${chs?`<div class="chk">${chs}</div>`:''}
      ${a.editado?`<div class="mini">Editado em ${esc(String(a.editado).replace(/ por (.+)$/,(x,n)=>' por '+autor27(n)))}</div>`:''}
      <div class="row" style="margin-top:6px"><span class="sp"></span><button class="btn sm" onclick="anotEditar27('${c.id}',${ix})">Editar</button><button class="btn sm red" onclick="excluirAnot('${c.id}',${ix})">Excluir</button></div>`}</div></details>`;}).join('');
  const nova=S.annNova||temRasc27(c,'ann','nova');
  return `<div class="ent27">${nova?formAnot27(c,null):`<button class="btn pri" onclick="anotNova27()">+ Anotação</button>`}
   ${resumo}<h3>Anotações (${c.anot.length}) <span class="mini">a mais nova em cima; clique para abrir ou recolher, arraste o canto para aumentar</span></h3>
   ${lista||'<div class="mini">Nenhuma anotação ainda.</div>'}</div>`;}

// checklist obrigatório: vale o que foi respondido em qualquer anotação
faltasChecklist=function(c,chkKey){if(!chkKey)return [];const r=chkAtual27(c);
  return CONFIG.checklist.filter(i=>(i.obrig||[]).length&&(i.exibir||[]).length&&!r[i.id]).map(i=>i.pergunta);};

// ---------- Testes ----------
function formTeste27(c,t,ix){const k=ix==null?'novo':t.id,r=S.r27[c.id+'|tst|'+k];
  const tipoT=t?t.tipo:TIPOS_TESTE27[0],outro=t&&!TIPOS_TESTE27.includes(tipoT);
  const sel=r?r.tipo:(outro?OUTRO27:tipoT),txtOutro=r?r.tipoOutro||'':(outro?tipoT:'');
  const ev=`rasc27(this,'${c.id}','tst','${k}')`;
  return `<form class="tstF" onsubmit="testeSalvar27(event,'${c.id}','${k}')" oninput="${ev}" onchange="${ev}"><div class="row"><b>${t?'Editando teste':'Novo teste'}</b>${r?'<span class="mini">rascunho guardado</span>':''}</div>
   <div class="grid2" style="margin-top:6px"><div class="fld"><label>Tipo</label><select class="in" name="tipo">${[...TIPOS_TESTE27,OUTRO27].map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('')}</select>
     <input class="in" name="tipoOutro" placeholder="Escreva o tipo do teste" value="${esc(txtOutro)}" style="margin-top:6px;${sel===OUTRO27?'':'display:none'}"></div>
    <div class="fld"><label>Título (ex.: Case de priorização)</label><input class="in" name="titulo" value="${esc(r?r.titulo:(t?t.titulo:''))}"></div></div>
   <div class="fld" style="margin-top:8px"><label>Enunciado, resposta e/ou avaliação</label><textarea class="in" name="texto" rows="6" placeholder="Qual foi o teste, o que a pessoa respondeu e como foi">${esc(r?r.texto:(t?t.texto:''))}</textarea></div>
   <div class="row" style="margin-top:8px"><label class="btn sm">Anexar arquivo<input type="file" name="arq" hidden onchange="this.closest('form').querySelector('.fn').textContent=this.files[0]?this.files[0].name:''"></label><span class="mini fn">${esc(t&&t.arquivo||'')}</span>
    <span class="sp"></span><button type="button" class="btn" onclick="testeCancelar27('${c.id}','${k}')">Cancelar</button><button class="btn pri">Salvar teste</button></div></form>`;}
function testeNovo27(){S.tstNovo=true;S.modal=mCand;render();}
function testeCancelar27(cid,k){descartar27(cid,'tst',k,()=>{if(k==='novo')S.tstNovo=false;else S.edTst27=null;});}
function testeEditar27(cid,ix){const c=cand(cid),t=c&&c.testes[ix];if(!t)return;if(!t.id)t.id=novoId27('t');S.edTst27=t.id;render();}
function testeSalvar27(e,cid,k){e.preventDefault();const f=e.target,c=cand(cid);if(!c)return;c.testes=c.testes||[];const arq=f.arq.files[0];
  let tipo=f.tipo.value;if(tipo===OUTRO27){tipo=f.tipoOutro.value.trim();if(!tipo){toast('Escreva o tipo do teste');f.tipoOutro.focus();return;}}
  const d={tipo,titulo:f.titulo.value.trim(),texto:f.texto.value.trim()};
  if(k!=='novo'){const t=c.testes.find(x=>x.id===k);if(!t){toast('Este teste não existe mais');return;}Object.assign(t,d);if(arq)t.arquivo=arq.name;logC(c,`Teste editado: ${tipo}`);S.edTst27=null;}
  else{if(!d.titulo&&!d.texto&&!arq){toast('Escreva algo ou anexe um arquivo');return;}
    c.testes.unshift(Object.assign(d,{id:novoId27('t'),arquivo:arq?arq.name:'',autor:U().nome,data:agora()}));logC(c,`Teste registrado: ${tipo}`);S.tstNovo=false;}
  delete S.r27[cid+'|tst|'+k];toast('Teste salvo');S.modal=mCand;render();}
function blocoTestes27(c){c.testes=c.testes||[];
  const novo=S.tstNovo||temRasc27(c,'tst','novo');
  return `<div class="tst27">${novo?formTeste27(c,null,null):`<button class="btn pri" onclick="testeNovo27()">+ Teste</button>`}
   <h3>Testes (${c.testes.length})</h3>${c.testes.map((x,ix)=>S.edTst27&&x.id===S.edTst27?`<div class="ann">${formTeste27(c,x,ix)}</div>`:
    `<div class="ann"><div class="h"><span class="badge b-neu">${esc(x.tipo)}</span> <b>${esc(x.titulo||'')}</b> · ${esc(autor27(x.autor))} · ${esc(x.data)}<span class="sp"></span>
     <button class="btn sm" onclick="testeEditar27('${c.id}',${ix})">Editar</button><button class="btn sm red" onclick="excluirTeste('${c.id}',${ix})">Excluir</button></div>
     ${x.texto?`<pre>${esc(x.texto)}</pre>`:''}${x.arquivo?`<div class="mini">Arquivo: ${esc(x.arquivo)}</div>`:''}</div>`).join('')||'<div class="mini">Nenhum teste registrado.</div>'}
   <div class="note">Os testes também aparecem na aba "Análise de teste" da vaga. Por enquanto o arquivo guarda só o nome; na versão com Drive ele vai para a pasta da vaga, com acesso restrito.</div></div>`;}

// ---------- Ficha em três colunas ----------
(function(){
  const _mCand27=mCand;
  mCand=function(){
    const c=cand(S.candId);if(!c)return _mCand27();
    const guard=S.candTab;S.candTab='hist';let h=_mCand27();S.candTab=guard;
    const iB=h.indexOf('<div class="modb">');if(iB<0)return h;
    const cab=h.slice(0,iB).replace('<div class="mod wide">','<div class="mod wide ficha27">');
    const iN=h.indexOf('<div class="note" style="border-left-color:var(--blue)'),iG=h.indexOf('<div class="grid2"><div class="panel"><h2>Perfil resumido</h2>');
    const jaPS=iN>iB&&iG>iN?h.slice(iN,iG):'';
    const v=vagaById(c.vagaId),vs=P('verSalario'),vc=P('verComentarios');c.testes=c.testes||[];
    if(!['hist','ent','tst'].includes(S.candTab))S.candTab=S.candTab==='li'?(S.colA27='carreira','hist'):'hist';
    const ed=(k,l,ph)=>`<div class="fld"><label>${l}</label><input class="in" value="${esc(c[k])}" placeholder="${ph||''}" onchange="cand('${c.id}').${k}=this.value;logC(cand('${c.id}'),'${l} editado')"></div>`;
    const tabA=(id,l)=>`<button class="${S.colA27===id?'on':''}" onclick="S.colA27='${id}';render()">${l}</button>`;
    const tabC=(id,l,ok=true)=>`<button class="${S.candTab===id?'on':''}" ${ok?`onclick="S.candTab='${id}';render()"`:'disabled'}>${l}</button>`;
    const nLi=c.li?c.li.experiencias.length:0;
    const anexos=`<div class="row" style="margin:8px 0"><b>Currículo e anexos:</b> ${c.anexos.map(a=>`<span class="badge b-neu">${esc(a)}</span>`).join(' ')||'<span class="mini">nenhum</span>'}
      <label class="btn sm">+ Anexar currículo<input type="file" accept=".pdf,.doc,.docx" hidden onchange="if(this.files[0]){cand('${c.id}').anexos.push(this.files[0].name);logC(cand('${c.id}'),'Anexo: '+this.files[0].name);render()}"></label></div>`;
    const colA=S.colA27==='carreira'?`${anexos}${c.li||!c.anexos.length?blocoCarreira(c):'<div class="mini">Sem carreira do LinkedIn; veja o currículo anexado.</div>'}`
      :`<div class="mini" style="margin-bottom:6px">Últimas experiências e escolaridade, lidas do LinkedIn ou do currículo.</div><textarea class="in perfil27" rows="18" onchange="cand('${c.id}').perfil=this.value">${esc(c.perfil)}</textarea>`;
    const colB=!vc&&S.candTab!=='hist'?'<div class="hidden-data">Oculto para o seu perfil</div>':S.candTab==='ent'?blocoEntrevistas27(c):S.candTab==='tst'?blocoTestes27(c):
      `<div class="log"><div>Abertura da vaga<small>${fmtD(v.abertura)}</small></div>${[...c.log].reverse().map(l=>`<div>${esc(l.txt)}<small>${esc(l.data)}</small></div>`).join('')}</div>`;
    return `${cab}<div class="modb">${jaPS}<div class="f27">
      <div class="panel c27 d27" data-sc="${c.id}|dados"><h2>Dados</h2>${ed('nome','Nome')}${ed('cargo','Cargo atual')}${ed('empresa','Empresa atual')}${ed('linkedin','LinkedIn','https://www.linkedin.com/in/...')}${ed('telefone','Telefone')}${ed('email','E-mail')}${ed('cidade','Localização')}
       ${vs?ed('salario','Salário atual')+ed('pretensao','Pretensão'):'<div class="fld"><label>Salário e pretensão</label><div class="hidden-data">Oculto para o seu perfil</div></div>'}</div>
      <div class="panel c27" data-sc="${c.id}|a|${S.colA27}"><div class="tabs" style="margin-top:0">${tabA('perfil','Perfil resumido')}${tabA('carreira',c.li?`Carreira (LinkedIn)${nLi?' · '+nLi:''}`:'Currículo')}</div>${colA}</div>
      <div class="panel c27" data-sc="${c.id}|b|${S.candTab}"><div class="tabs" style="margin-top:0">${tabC('hist','Histórico')}${tabC('ent',`Entrevistas (${vc?c.anot.length:'–'})`,vc)}${tabC('tst',`Testes (${vc?c.testes.length:'–'})`,vc)}</div>${colB}</div>
     </div></div></div></div>`;
  };
  const _abrir27=abrirCand;
  abrirCand=function(id){_abrir27(id);S.edit27=null;S.edTst27=null;S.annNova=false;S.tstNovo=false;};
})();

// ---------- A9.3: checklist em Configurações só com "Aparece" e "Obrigatório" ----------
cCheck=function(){
  const ck=(i,arr)=>`<input type="checkbox" ${(CONFIG.checklist[i][arr]||[]).length?'checked':''} onchange="CONFIG.checklist[${i}].${arr}=this.checked?['e1','e2']:[]">`;
  return `<div class="panel"><h2>Checklist da entrevista</h2><div class="mini" style="margin-bottom:8px">Aparece no fim de cada anotação de entrevista, já preenchido com o que foi respondido antes. "Obrigatório" é cobrado ao avançar o card de uma coluna marcada com checklist no Kanban.</div>
  <div class="tablewrap"><table class="t"><tr><th>Pergunta</th><th>Tipo de resposta</th><th>Aparece</th><th>Obrigatório</th><th></th></tr>
  ${CONFIG.checklist.map((c,i)=>`<tr><td><input class="in" value="${esc(c.pergunta)}" onchange="CONFIG.checklist[${i}].pergunta=this.value"></td>
   <td><select class="in" onchange="CONFIG.checklist[${i}].tipo=this.value">${[['texto','texto'],['moeda','valor R$'],['parecer','Sim/Não/Dúvida'],['senioridade','lista de senioridade']].map(([a,b])=>`<option value="${a}" ${a===c.tipo?'selected':''}>${b}</option>`).join('')}</select></td>
   <td style="text-align:center">${ck(i,'exibir')}</td><td style="text-align:center">${ck(i,'obrig')}</td>
   <td><button class="btn sm red" onclick="checkRemover27(${i})">Remover</button></td></tr>`).join('')}</table></div>
  <button class="btn" style="margin-top:8px" onclick="CONFIG.checklist.push({id:'q'+Date.now(),pergunta:'Nova pergunta',tipo:'texto',exibir:['e1','e2'],obrig:[],campo:''});render()">+ Nova pergunta</button></div>`;
};
function checkRemover27(i){const q=CONFIG.checklist[i];if(!q)return;
  confirmar(`Remover a pergunta <b>${esc(q.pergunta)}</b> do checklist? As respostas já dadas continuam nas anotações.`,()=>{
    const j=CONFIG.checklist.indexOf(q);if(j>=0)CONFIG.checklist.splice(j,1);audit(`Pergunta do checklist removida: ${q.pergunta}`);S.modal=null;render();});}

// ---------- A9.4: Análise de teste da vaga ----------
tTeste=function(v,cs){
  if(!P('verComentarios'))return '<div class="panel hidden-data">Oculto para o seu perfil</div>';
  const todos=cs.flatMap(c=>(c.testes||[]).map(t=>({c,t}))),tipos=uniq(todos.map(x=>x.t.tipo)).sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const fl=S.tstFiltro27&&tipos.includes(S.tstFiltro27)?S.tstFiltro27:'',l=todos.filter(x=>!fl||x.t.tipo===fl);
  return `<div class="panel"><div class="row"><h2 style="margin:0">Análise de teste</h2><span class="sp"></span>
    ${tipos.length>1?`<select class="in" style="max-width:260px" onchange="S.tstFiltro27=this.value;render()"><option value="">Todos os tipos (${todos.length})</option>${tipos.map(t=>`<option ${t===fl?'selected':''} value="${esc(t)}">${esc(t)} (${todos.filter(x=>x.t.tipo===t).length})</option>`).join('')}</select>`:''}</div>
   <div class="mini" style="margin:4px 0 10px">Testes registrados na ficha de cada candidato desta vaga (aba Testes). Clique no nome para abrir a ficha.</div>
   ${l.length?`<div class="tablewrap"><table class="t"><tr><th>Candidato</th><th>Etapa</th><th>Tipo</th><th>Título</th><th>Registrado por</th><th>Data</th><th>Avaliação</th></tr>
    ${l.map(({c,t})=>`<tr><td><a href="#" onclick="event.preventDefault();S.candTab='tst';abrirCand('${c.id}')"><b>${esc(c.nome||'(sem nome)')}</b></a></td><td>${c.etapa?esc(nomeEtapaC(c)):'–'}</td>
     <td><span class="badge b-neu">${esc(t.tipo)}</span></td><td>${esc(t.titulo||'')}</td><td>${esc(autor27(t.autor))}</td><td>${esc(t.data||'')}</td>
     <td>${t.texto?`<details><summary class="mini">ler</summary><pre style="white-space:pre-wrap;font-family:inherit;margin:4px 0 0">${esc(t.texto)}</pre></details>`:''}${t.arquivo?`<div class="mini">Arquivo: ${esc(t.arquivo)}</div>`:''}</td></tr>`).join('')}</table></div>`
    :'<div class="empty">Nenhum teste registrado nesta vaga ainda. Registre na ficha do candidato, aba Testes.</div>'}</div>`;
};

// ---------- Rolagem independente de cada coluna da ficha (pedido da Gabu, 03/12) ----------
// Cada coluna rola sozinha dentro da janela; a posição de cada uma (por aba) fica guardada quando a tela redesenha.
S.sc27=S.sc27||{};
(function(){const _render27=render;
  render=function(){document.querySelectorAll('[data-sc]').forEach(el=>{S.sc27[el.dataset.sc]=el.scrollTop;});
    _render27();
    document.querySelectorAll('[data-sc]').forEach(el=>{const t=S.sc27[el.dataset.sc];if(t)el.scrollTop=t;});};})();
