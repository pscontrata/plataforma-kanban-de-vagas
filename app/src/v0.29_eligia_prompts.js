// ===================== v0.29: A10 EligIA, A14.3 biblioteca de prompts, A15 feedback da plataforma =====================

// ---------- A10.1 + A10.2: EligIA com "Conversar" como primeira opção, cards que recolhem e caminho de volta ----------
S.eliChat=S.eliChat||[];S.eliCards29=S.eliCards29||{};
const jsq29=x=>String(x).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
cardFila=function(titulo,itens,vazio,alto){const k=String(titulo).replace(/\s*\(.*$/,''),st=S.eliCards29[k],aberto=st==null?itens.length>0:st;
  return `<details class="card cardE" ${aberto?'open':''} ontoggle="S.eliCards29['${esc(jsq29(k))}']=this.open"><summary><h4>${titulo}<span class="n ${alto&&itens.length?'alto':''}">${itens.length}</span></h4></summary>
    ${itens.length?itens.join(''):`<div class="vazio">${vazio}</div>`}</details>`;};

// A10.3: "Abaixo do previsto". No "Meu", compara o que você fez com a SUA meta (antes comparava com a meta somada de todas as pessoas da tarefa);
// lista em ordem de data, da mais recente, com o dia da semana.
(function(){const _f29=filasDia;
  filasDia=function(visao){const f=_f29(visao),u=S.user,meu=String(uNome(u)||'').trim();
    const ehEu=a=>{a=String(a||'').trim();return a&&(a===meu||semAc(primeiroNome(a)).toLowerCase()===semAc(primeiroNome(meu)).toLowerCase());};
    if(visao!=='time')f.atras=f.atras.map(x=>{const hs=humanos(x.t);if(x.t.conjunta||hs.length<2||!hs.includes(u))return x;
      const k=TIPO_LINHA(x.t),r=eventosVaga(x.v).filter(e=>e.tipo===k&&e.data===x.t.data&&ehEu(e.autor)).length;
      return Object.assign({},x,{r,p:qtdDe(x.t,u)});}).filter(x=>x.p&&x.r<x.p);
    f.atras.sort((a,b)=>String(b.t.data).localeCompare(String(a.t.data)));return f;};})();
const SEM29=['dom','seg','ter','qua','qui','sex','sáb'];
const diaSem29=iso=>{const d=new Date(iso+'T12:00:00');return isNaN(d)?'':SEM29[d.getDay()]+' '+fmtD(iso).slice(0,5);};
seuDia=function(visao){const f=filasDia(visao),c=[];
  c.push(cardFila('Tarefas de hoje',f.hojeT.map(({v,t})=>`<button class="it" onclick="${abrirEli(v.id,'plan')}">${esc(t.tarefa)}${t.qtd?` · ${totalLinha(t)||t.qtd}`:''}<small>${esc(v.titulo)} · ${esc(humanos(t).map(nomePessoa).join(', ')||'EligIA')}</small></button>`),'Nada no cronograma para hoje.'));
  c.push(cardFila('Prazos de SLA (próximos 3 dias úteis)',f.sla.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'detalhes')}">${x.alto?'<b style="color:#A12A1F">':''}${esc(x.txt)}${x.alto?'</b>':''}<small>${esc(x.v.titulo)} · ${esc(x.v.cliente)}</small></button>`),'Nenhum SLA vencendo.',f.sla.some(x=>x.alto)));
  c.push(cardFila('Abaixo do previsto (últimos 7 dias)',f.atras.slice(0,8).map(({v,t,r,p})=>`<button class="it" onclick="${abrirEli(v.id,'plan')}">${esc(diaSem29(t.data))} · ${esc(rotuloCurto(t))}: feito ${r} de ${p} previsto${visao!=='time'&&humanos(t).length>1&&!t.conjunta?'s por você':'s'}<small>${esc(v.titulo)}</small></button>`),'Tudo em dia com o cronograma.'));
  c.push(cardFila('Pontos de atenção do planejamento',f.atencao.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'plan')}">${x.n} ponto(s) importante(s)<small>${esc(x.v.titulo)}</small></button>`),'Agendas sem conflito.',true));
  c.push(cardFila('Pareceres pendentes',f.pareceres.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} pessoa(s) sem o checklist da entrevista<small>${esc(x.v.titulo)}</small></button>`),'Nenhum parecer pendente.'));
  c.push(cardFila('Inscrições para avaliar',f.novos.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} inscrição(ões) sem status<small>${esc(x.v.titulo)}</small></button>`),'Nenhuma inscrição nova.'));
  c.push(cardFila('Candidatos parados (5 dias ou mais)',f.parados.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} pessoa(s) sem movimento<small>${esc(x.v.titulo)}</small></button>`),'Ninguém parado.'));
  return `<div class="ctx">${f.vagas.length} vaga(s) aberta(s) ${visao==='time'?'do time':'suas'} · clique no título de um card para recolher ou abrir</div>`+c.join('');};

const PAG29={pipeline:'Pipeline de vagas',cadastro:'Cadastro de vagas',dashboard:'Dashboard',banco:'Banco de talentos',pesquisa:'Pesquisa',indicacoes:'Banco de indicações',config:'Configurações',minha:'Minha área',monitoramento:'Monitoramento'};
const CHIP29={chat:'Conversar',resumo:'Resumo desta vaga',parados:'Quem está parado',atencao:'Pontos de atenção',dia:'Seu dia'};
function eliMarca29(){const v=S.view==='vaga'&&S.vagaId?vagaById(S.vagaId):null;
  S.eliVolta29={view:S.view,vagaId:S.vagaId,tab:S.tab,cfg:S.cfg,chip:S.eliChip29||'chat',rot:(CHIP29[S.eliChip29]||'EligIA')+' · '+(v?v.titulo:(PAG29[S.view]||''))};}
function eliVoltar29(){const b=S.eliVolta29;if(!b)return;S.eliVolta29=null;S.modal=null;S.candId=null;
  Object.assign(S,{view:b.view,vagaId:b.vagaId,tab:b.tab,cfg:b.cfg});S.__eliPag29=b.view+'|'+(b.view==='vaga'?b.vagaId:'');S.eliChip29=b.chip;render();}
function eliChip29(k){S.eliChip29=k;render();}
function eliEnviar29(){const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();if(!t)return;
  S.eliChat.push({de:'eu',txt:t});S.eliChat.push(eliResposta29(t));S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();}
function eliResposta29(t){const q=semAc(t).toLowerCase(),naVaga=S.view==='vaga'&&S.vagaId,acoes=[];
  if(/\b(dia|hoje|tarefa|agenda|sla|prazo|previsto|atras)/.test(q))acoes.push(['dia','Ver o seu dia']);
  if(naVaga&&/parad|moviment/.test(q))acoes.push(['parados','Quem está parado']);
  if(naVaga&&/resumo|funil|como esta|status/.test(q))acoes.push(['resumo','Resumo desta vaga']);
  if(naVaga&&/atenc|conflit|capacidade/.test(q))acoes.push(['atencao','Pontos de atenção']);
  if(!acoes.length){acoes.push(['dia','Ver o seu dia']);if(naVaga)acoes.push(['resumo','Resumo desta vaga']);}
  return {de:'eli',txt:'Ainda não consigo responder perguntas livres: isso chega na etapa 2, quando a IA for ligada. Por enquanto, posso te levar para:',acoes};}
function chat29(ola,nome){
  const ms=S.eliChat.map(m=>m.de==='eu'?`<div class="msg29 eu">${esc(m.txt)}</div>`:
    `<div class="msg29 eli">${esc(m.txt)}${(m.acoes||[]).length?`<div class="ac29">${m.acoes.map(([k,l])=>`<button onclick="eliChip29('${k}')">${esc(l)}</button>`).join('')}</div>`:''}</div>`).join('');
  return `<div class="chat29"><div class="msg29 eli">${esc(ola)}, ${esc(nome)}. Como posso ajudar?</div>${ms}</div>
   ${S.eliChat.length?`<div class="row" style="justify-content:flex-end"><button class="btn sm" onclick="S.eliChat=[];render()">Limpar conversa</button></div>`:''}`;}
painelEli=function(){const u=U(),hora=new Date().getHours(),ola=hora<12?'Bom dia':hora<18?'Boa tarde':'Boa noite';
  const nome=apelido(S.user)||primeiroNome(u.nome),master=u.perfil==='Master',visao=S.eliVisao||(master?'time':'meu');
  const v=S.view==='vaga'&&S.vagaId?vagaById(S.vagaId):null,pag=S.view+'|'+(v?v.id:'');
  if(S.__eliPag29!==pag){S.__eliPag29=pag;S.eliChip29='chat';}
  const chips=[['chat','Conversar com a EligIA'],...(v?[['resumo','Resumo desta vaga'],['parados','Quem está parado'],['atencao','Pontos de atenção']]:[]),['dia',visao==='time'?'Dia do time':'Meu dia']];
  const ch=chips.some(x=>x[0]===S.eliChip29)?S.eliChip29:'chat';S.eliChip29=ch;S.__eliCh=ch;
  const ctx=v?`Na vaga ${esc(v.titulo)}.`:({pipeline:'Quais vagas precisam de você hoje?',cadastro:'Cadastrando ou conferindo vagas?',dashboard:'Que número você quer ver?',banco:'Quem vamos procurar?',pesquisa:'Quem vamos procurar?'}[S.view]||'');
  let corpo=ch==='chat'?chat29(ola,nome):ch==='resumo'?resumoVaga(v):ch==='parados'?paradosVaga(v):ch==='atencao'?atencaoVaga(v):seuDia(visao);
  corpo=corpo.replace(/onclick="(abrirVaga|abrirCand)\(/g,'onclick="eliMarca29();$1(');
  const b=S.eliVolta29,volta=b&&(b.view+'|'+(b.view==='vaga'?b.vagaId:''))!==pag?`<button class="volta29" onclick="eliVoltar29()">← Voltar para ${esc(b.rot)}</button>`:'';
  return `<div class="eh">${IC_ELI}<b>EligIA</b><span class="sp"></span>
     <div class="seg" style="font-size:11px"><button class="${visao==='meu'?'on':''}" style="padding:4px 9px" onclick="S.eliVisao='meu';render()">Meu</button><button class="${visao==='time'?'on':''}" style="padding:4px 9px" onclick="S.eliVisao='time';render()">Time</button></div>
     <button class="x" title="Fechar" onclick="S.eliOn=false;lsS('kv_eli_on','0');render()">×</button></div>
   <div class="eb" data-sc="eli|${ch}">${volta}${ch==='chat'?'':`<div class="ola">${ola}, ${esc(nome)}.</div>`}${ctx&&ch!=='chat'?`<div class="ctx">${ctx}</div>`:''}
     <div class="chips">${chips.map(([k,l])=>`<button class="${ch===k?'on':''}" onclick="eliChip29('${k}')">${esc(l)}</button>`).join('')}</div>${corpo}</div>
   <div class="ef"><div class="row" style="gap:6px"><input class="in" id="eliIn" placeholder="Escreva para a EligIA" value="${esc(S.eliRasc||'')}" oninput="S.eliRasc=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();eliEnviar29()}">
     <button class="btn pri sm" onclick="eliEnviar29()" title="Enviar">Enviar</button></div><div class="lema">A EligIA orienta a decisão. A decisão é sua.</div></div>`;};
(function(){const _r29=render;render=function(){_r29();
  if(S.eliFoco29){S.eliFoco29=false;const i=document.getElementById('eliIn');if(i){i.focus();}const e=document.querySelector('.eli .eb');if(e)e.scrollTop=e.scrollHeight;}};})();

// ---------- A14.3: IA e prompts vira biblioteca ----------
// Lista com filtro de todos os prompts; "adicionar"; "buscar versão vigente no Drive" (pasta PROMPTS PS, pelo nome "Prompt Mestre de …");
// conferência automática a cada 20 dias quando o endereço e o token do Google estão em Configurações › Integrações.
// O "Briefing de Candidato" continua sendo o prompt do botão "Gerar parecer" (CONFIG.prompts.parecer); os outros ficam em CONFIG.bibPrompts.
const PROMPTS_INICIAIS29=[['emails','E-mails','E-mails'],['hunting','Busca e hunting','Busca e Hunting'],['pipeline','Pipeline','Pipeline'],['dossieCand','Dossiê do candidato','Dossiê do Candidato'],
  ['dossieCli','Dossiê do cliente','Dossiê do Cliente'],['atualizacao','Atualização','Atualização'],['kickoff','Kickoff','Kickoff'],['ibra','Template Ibra','Template Ibra']];
if(!Array.isArray(CONFIG.bibPrompts))CONFIG.bibPrompts=PROMPTS_INICIAIS29.map(([id,nome,drive])=>({id,nome,drive,versao:'',texto:'',docId:'',doDrive:'',conferido:'',erro:''}));
const DIAS_CONF29=20;
function bibLista29(){const pr=CONFIG.prompts.parecer;
  return [{id:'parecer',nome:'Parecer do candidato (Briefing de Candidato)',drive:'Briefing de Candidato',versao:pr.versao,texto:pr.texto,docId:pr.docId,doDrive:pr.doDrive,conferido:pr.conferido29||'',erro:pr.erroDrive||'',fixo:true},
    ...CONFIG.bibPrompts].sort((a,b)=>a.fixo?-1:b.fixo?1:String(a.nome).localeCompare(String(b.nome),'pt-BR'));}
const diasDesde29=iso=>iso?Math.floor((new Date(hojeISO()+'T12:00:00')-new Date(iso+'T12:00:00'))/864e5):null;
async function bibBuscar29(id,avisar){
  if(id==='parecer'){const pr=CONFIG.prompts.parecer;pr.erroDrive='';await atualizarPromptDrive(avisar);CONFIG.prompts.parecer.conferido29=hojeISO();renderQuieto();return;}
  const p=CONFIG.bibPrompts.find(x=>x.id===id);if(!p)return;
  if(!String(p.drive||'').trim()){if(avisar)toast('Preencha o nome no Drive');return;}
  try{const j=await api({acao:'prompt',nome:p.drive});if(!j.ok||!j.texto)throw new Error(j.erro||'resposta vazia');
    const antes=p.versao;Object.assign(p,{versao:j.versao,texto:j.texto,docId:j.docId,doDrive:agora(),erro:''});
    if(avisar||(antes&&antes!==j.versao))toast(`${p.nome}: versão ${j.versao} lida do Drive`);}
  catch(e){p.erro=String(e.message||e);if(avisar)toast(`${p.nome}: não consegui ler no Drive (${p.erro})`);}
  p.conferido=hojeISO();renderQuieto();}
function bibNovo29(){const p={id:'p'+Date.now().toString(36),nome:'Novo prompt',drive:'',versao:'',texto:'',docId:'',doDrive:'',conferido:'',erro:''};CONFIG.bibPrompts.push(p);S.bibSel=p.id;render();
  setTimeout(()=>{const i=document.getElementById('bibNome');if(i){i.focus();i.select();}},50);}
function bibExcluir29(id){const p=CONFIG.bibPrompts.find(x=>x.id===id);if(!p)return;
  confirmar(`Excluir o prompt <b>${esc(p.nome)}</b> da biblioteca? O documento no Drive não muda.`,()=>{const i=CONFIG.bibPrompts.indexOf(p);if(i>=0)CONFIG.bibPrompts.splice(i,1);
    S.bibSel=null;S.modal=null;audit(`Prompt excluído da biblioteca: ${p.nome}`);toast('Prompt excluído');render();});}
function bibFiltrar29(t){const q=semAc(String(t||'')).toLowerCase();S.bibFiltro=t;document.querySelectorAll('.bibL [data-nome]').forEach(el=>{el.style.display=el.dataset.nome.includes(q)?'':'none';});}
function bibSituacao29(p){const d=diasDesde29(p.conferido);
  const temApi=!!(CONFIG.integr.urlInscricao&&CONFIG.integr.tokenPS);
  if(p.erro&&temApi)return `<span class="badge b-nao" title="${esc(p.erro)}">Drive: não li</span>`;
  if(p.doDrive)return `<span class="badge b-sim">Do Drive ${esc(p.versao||'')}</span>`;
  return p.texto?`<span class="badge b-duv">Cópia ${p.fixo?'embutida ':''}${esc(p.versao||'sem versão')}</span>`:'<span class="badge b-neu">Sem texto</span>';}
function cBib29(){const l=bibLista29(),q=semAc(String(S.bibFiltro||'')).toLowerCase(),p=l.find(x=>x.id===S.bibSel)||l[0],temApi=!!(CONFIG.integr.urlInscricao&&CONFIG.integr.tokenPS);
  const ed=(k,lab,extra='')=>p.fixo?'':`<div class="fld"><label>${lab}</label><input class="in" ${extra} value="${esc(p[k]||'')}" onchange="(CONFIG.bibPrompts.find(x=>x.id==='${p.id}')||{}).${k}=this.value;render()"></div>`;
  const d=diasDesde29(p.conferido);
  return `<div class="panel"><div class="row"><h2 style="margin:0">IA e prompts</h2><span class="sp"></span>
    <input class="in" style="max-width:240px" placeholder="Filtrar por nome" value="${esc(S.bibFiltro||'')}" oninput="bibFiltrar29(this.value)">
    <button class="btn pri" onclick="bibNovo29()">+ Adicionar prompt</button></div>
   <div class="mini" style="margin:6px 0 10px">Biblioteca dos prompts-mestre da pasta PROMPTS PS. "Buscar versão vigente no Drive" lê o documento "Prompt Mestre de [nome no Drive]" de número mais alto. ${temApi?`A plataforma confere sozinha a cada ${DIAS_CONF29} dias.`:'Para buscar no Drive e conferir sozinha a cada 20 dias, preencha o endereço e o token em Integrações.'}</div>
   <div class="emG bibG"><div class="emL bibL">${l.map(x=>`<button class="emI ${x.id===p.id?'on':''}" data-nome="${esc(semAc(String(x.nome)).toLowerCase())}" style="${q&&!semAc(String(x.nome)).toLowerCase().includes(q)?'display:none':''}" onclick="S.bibSel='${x.id}';render()">${esc(x.nome)}<span>${bibSituacao29(x)}</span></button>`).join('')}</div>
    <div class="emE">${p.fixo?`<div class="mini" style="margin-bottom:6px">Usado pelo botão <b>✦ Gerar parecer</b> da ficha do candidato.</div>`:''}
     <div class="grid2">${ed('nome','Nome na lista','id="bibNome"')}${ed('drive','Nome no Drive (depois de "Prompt Mestre de")')}</div>
     <div class="row" style="margin:8px 0">${bibSituacao29(p)}<span class="mini">${p.doDrive?'lido em '+esc(p.doDrive):''}${d!=null?` · conferido há ${d} dia(s)`:' · ainda não conferido'}${p.erro&&temApi?` · ${esc(p.erro)}`:''}</span><span class="sp"></span>
      <button class="btn sm" ${temApi?'':'disabled title="Preencha endereço e token em Integrações"'} onclick="bibBuscar29('${p.id}',true)">Buscar versão vigente no Drive</button></div>
     <div class="fld"><label>Versão</label><input class="in" style="max-width:140px" value="${esc(p.versao||'')}" onchange="${p.fixo?`CONFIG.prompts.parecer.versao=this.value`:`(CONFIG.bibPrompts.find(x=>x.id==='${p.id}')||{}).versao=this.value`}"></div>
     <div class="fld" style="margin-top:8px"><label>Texto do prompt</label><textarea class="in" rows="16" placeholder="Busque no Drive ou cole aqui" onchange="${p.fixo?`CONFIG.prompts.parecer.texto=this.value`:`(CONFIG.bibPrompts.find(x=>x.id==='${p.id}')||{}).texto=this.value`}">${esc(p.texto||'')}</textarea></div>
     ${p.fixo?'':`<div class="row" style="margin-top:8px"><span class="sp"></span><button class="btn sm red" onclick="bibExcluir29('${p.id}')">Excluir da biblioteca</button></div>`}</div></div></div>`;}
(function(){const _vc29=vConfig;
  vConfig=function(){const h=_vc29();if(S.cfg!=='ia')return h;
    return h.replace(/<div style="flex:1;min-width:0">[^]*$/,`<div style="flex:1;min-width:0">${cBib29()}</div></div>`);};})();
// conferência automática: alguns segundos depois de abrir, um por vez, só os que passaram de 20 dias
setTimeout(async()=>{try{if(!CONFIG.integr.urlInscricao||!CONFIG.integr.tokenPS)return;
  for(const p of bibLista29()){const d=diasDesde29(p.conferido);if(d==null||d>=DIAS_CONF29)await bibBuscar29(p.id,false);}}catch(e){}},6000);

// ---------- A15: Minha área › Feedback da plataforma ----------
// Campo temporário para o time registrar o que quer mudar (texto e print). Resposta padrão: "Recebido, vamos avaliar."
if(!Array.isArray(CONFIG.feedbacks))CONFIG.feedbacks=[];
const ST_FB29=['Recebido','Em avaliação','Feito','Não vamos fazer'];
S.fb29=S.fb29||{texto:'',prints:[]};
function fbPrint29(file){if(!file||!/^image\//.test(file.type)){toast('Escolha uma imagem (print da tela)');return;}
  const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    if(S.fb29.prints.length>=3){toast('Até 3 prints por feedback');return;}S.fb29.prints.push(c.toDataURL('image/jpeg',.72));render();};img.src=r.result;};r.readAsDataURL(file);}
function fbEnviar29(){const t=String(S.fb29.texto||'').trim();if(!t&&!S.fb29.prints.length){toast('Escreva o que você quer mudar ou cole um print');return;}
  CONFIG.feedbacks.unshift({id:'f'+Date.now().toString(36),data:agora(),autor:S.user,texto:t,prints:S.fb29.prints.slice(),status:'Recebido',resposta:'Recebido, vamos avaliar.'});
  audit(`Feedback da plataforma enviado por ${nomePessoa(S.user)}`);S.fb29={texto:'',prints:[]};toast('Recebido, vamos avaliar. Obrigada!');render();}
function fbBloco29(){const master=U().perfil==='Master',l=CONFIG.feedbacks.filter(f=>master||f.autor===S.user);
  return `<div class="panel fb29"><h2>Feedback da plataforma</h2><div class="mini" style="margin-bottom:8px">Conte o que você quer mudar ou o que não funcionou. Pode colar um print (Ctrl+V) aqui ou anexar.</div>
   <textarea class="in" rows="5" id="fbTxt" placeholder="Ex.: na ficha do candidato, eu queria ver o telefone ao lado do nome" oninput="S.fb29.texto=this.value">${esc(S.fb29.texto)}</textarea>
   ${S.fb29.prints.length?`<div class="row" style="margin-top:6px;flex-wrap:wrap">${S.fb29.prints.map((p,i)=>`<span class="pr29"><img src="${p}" alt="print ${i+1}"><button class="x" title="Tirar" onclick="S.fb29.prints.splice(${i},1);render()">×</button></span>`).join('')}</div>`:''}
   <div class="row" style="margin-top:8px"><label class="btn sm">Anexar print<input type="file" accept="image/*" hidden onchange="fbPrint29(this.files[0])"></label><span class="sp"></span><button class="btn pri" onclick="fbEnviar29()">Enviar feedback</button></div>
   <h3>${master?'Feedbacks do time':'Meus feedbacks'} (${l.length})</h3>
   ${l.map(f=>{const i=CONFIG.feedbacks.indexOf(f);return `<div class="ann"><div class="h"><b>${esc(nomePessoa(f.autor))}</b> · ${esc(f.data)}<span class="sp"></span>
     ${master?`<select class="in" style="max-width:160px" onchange="CONFIG.feedbacks[${i}].status=this.value;render()">${ST_FB29.map(s=>`<option ${s===f.status?'selected':''}>${s}</option>`).join('')}</select>`:`<span class="badge b-neu">${esc(f.status)}</span>`}</div>
     ${f.texto?`<pre>${esc(f.texto)}</pre>`:''}${(f.prints||[]).length?`<div class="row" style="flex-wrap:wrap">${f.prints.map(p=>`<a href="${p}" target="_blank" rel="noopener" class="pr29"><img src="${p}" alt="print"></a>`).join('')}</div>`:''}
     <div class="mini">Resposta: ${esc(f.resposta||'Recebido, vamos avaliar.')}</div></div>`;}).join('')||'<div class="mini">Nenhum feedback ainda.</div>'}</div>`;}
(function(){const _vm29=vMinha;
  vMinha=function(){return _vm29()+fbBloco29();};})();
document.addEventListener('paste',e=>{if(!e.target||e.target.id!=='fbTxt')return;const it=[...(e.clipboardData||{}).items||[]].find(x=>/^image\//.test(x.type));
  if(it){e.preventDefault();fbPrint29(it.getAsFile());}});
