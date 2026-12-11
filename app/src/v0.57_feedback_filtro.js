// ===================== v0.57: feedbacks com cor e filtro (pedido da Gabu, 11/12/2026) =====================
// Em Minha área › Feedback da plataforma, cada feedback ganha uma bolinha com a cor do status e a lista ganha filtro
// por status (com a contagem) e por texto. Status novo: "Fica para outro momento" (vai ser feito, mas não agora).
// Cores: Recebido amarelo · Em avaliação laranja · Fica para outro momento azul · Feito verde · Não vamos fazer vermelho.
// O filtro começa mostrando só o que está em aberto e fica guardado neste navegador. Os status já gravados não mudam.
const PARA_DEPOIS57='Fica para outro momento';
if(!ST_FB29.includes(PARA_DEPOIS57))ST_FB29.splice(2,0,PARA_DEPOIS57);
const COR_FB57={'Recebido':'#D4A72C','Em avaliação':'#E07B24',[PARA_DEPOIS57]:'#5B8DC9','Feito':'#2F7A4E','Não vamos fazer':'#C0392B'};
const ABERTOS57=['Recebido','Em avaliação',PARA_DEPOIS57];
const stFb57=f=>ST_FB29.includes(f.status)?f.status:'Recebido';
function filtroFb57(){if(!S.fbF57){let s=null;try{s=JSON.parse(lsG('kv_fb_filtro57','null'));}catch(e){}
  S.fbF57=Array.isArray(s)?s.filter(x=>ST_FB29.includes(x)):ABERTOS57.slice();}return S.fbF57;}
function fbFiltra57(st){const f=filtroFb57();S.fbF57=f.includes(st)?f.filter(x=>x!==st):f.concat(st);lsS('kv_fb_filtro57',JSON.stringify(S.fbF57));render();}
function fbFiltraTodos57(lista){S.fbF57=lista;lsS('kv_fb_filtro57',JSON.stringify(S.fbF57));render();}
const bolinha57=st=>`<span class="bol57" style="background:${COR_FB57[st]||'#999'}" title="${esc(st)}"></span>`;

fbBloco29=function(){
  const master=U().perfil==='Master',todos=CONFIG.feedbacks.filter(f=>master||f.autor===S.user);
  const sel=filtroFb57(),q=semAc(S.fbQ57||'').toLowerCase();
  const l=todos.filter(f=>sel.includes(stFb57(f))&&(!q||semAc((f.texto||'')+' '+nomePessoa(f.autor)+' '+(f.resposta||'')).toLowerCase().includes(q)));
  const n=st=>todos.filter(f=>stFb57(f)===st).length;
  const chips=ST_FB29.map(st=>`<button class="chip57 ${sel.includes(st)?'on':''}" onclick="fbFiltra57('${st}')">${bolinha57(st)}${esc(st)} <b>${n(st)}</b></button>`).join('');
  const atalhos=`<button class="btn sm" onclick='fbFiltraTodos57(${JSON.stringify(ABERTOS57)})'>Só os em aberto</button><button class="btn sm" onclick='fbFiltraTodos57(${JSON.stringify(ST_FB29)})'>Todos</button>`;
  const item=f=>{const i=CONFIG.feedbacks.indexOf(f),st=stFb57(f);
    return `<div class="ann fb57" style="border-left:3px solid ${COR_FB57[st]}"><div class="h">${bolinha57(st)}<b>${esc(nomePessoa(f.autor))}</b> · ${esc(f.data)}<span class="sp"></span>
     ${master?`<select class="in" style="max-width:200px;border-color:${COR_FB57[st]}" onchange="CONFIG.feedbacks[${i}].status=this.value;render()">${ST_FB29.map(s=>`<option ${s===st?'selected':''}>${s}</option>`).join('')}</select>`:`<span class="badge b-neu">${bolinha57(st)}${esc(st)}</span>`}</div>
     ${f.texto?`<pre>${esc(f.texto)}</pre>`:''}${(f.prints||[]).length?`<div class="row" style="flex-wrap:wrap">${f.prints.map(p=>`<a href="${p}" target="_blank" rel="noopener" class="pr29"><img src="${p}" alt="print"></a>`).join('')}</div>`:''}
     <div class="mini">Resposta: ${esc(f.resposta||'Recebido, vamos avaliar.')}</div></div>`;};
  return `<div class="panel fb29"><h2>Feedback da plataforma</h2><div class="mini" style="margin-bottom:8px">Conte o que você quer mudar ou o que não funcionou. Pode colar um print (Ctrl+V) aqui ou anexar.</div>
   <textarea class="in" rows="5" id="fbTxt" placeholder="Ex.: na ficha do candidato, eu queria ver o telefone ao lado do nome" oninput="S.fb29.texto=this.value">${esc(S.fb29.texto)}</textarea>
   ${S.fb29.prints.length?`<div class="row" style="margin-top:6px;flex-wrap:wrap">${S.fb29.prints.map((p,i)=>`<span class="pr29"><img src="${p}" alt="print ${i+1}"><button class="x" title="Tirar" onclick="S.fb29.prints.splice(${i},1);render()">×</button></span>`).join('')}</div>`:''}
   <div class="row" style="margin-top:8px"><label class="btn sm">Anexar print<input type="file" accept="image/*" hidden onchange="fbPrint29(this.files[0])"></label><span class="sp"></span><button class="btn pri" onclick="fbEnviar29()">Enviar feedback</button></div>
   <h3>${master?'Feedbacks do time':'Meus feedbacks'} (${l.length} de ${todos.length})</h3>
   <div class="fbfil57"><div class="chips57">${chips}</div>
    <div class="row" style="gap:6px;margin-top:6px"><input class="in" style="flex:1;min-width:180px" placeholder="Procurar no texto ou pelo nome" value="${esc(S.fbQ57||'')}" onchange="S.fbQ57=this.value;render()">${atalhos}</div></div>
   ${l.map(item).join('')||`<div class="mini" style="margin-top:8px">${todos.length?'Nenhum feedback com esse filtro.':'Nenhum feedback ainda.'}</div>`}</div>`;
};
