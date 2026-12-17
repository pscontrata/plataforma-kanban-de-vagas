// ===================== v0.85: Monitoramento com cara de planilha =====================
// Pedidos da Gabu (16/12), olhando a v0.84:
// - "Atualização" muda direto na tabela (financeiro e Master), sem abrir a ficha.
// - Filtros iguais aos do Cadastro: listas suspensas com várias opções, numa linha só. Ano vigente marcado ao abrir
//   (uma vez por sessão; dá para desmarcar ou marcar outros). Filtro de mês novo (pela admissão).
// - Cabeçalho da tabela e barra de rolagem lateral sempre visíveis: a tabela ocupa a altura da tela e rola por dentro.
// - Colunas mais estreitas; arrastando a borda do título dá para alargar ou estreitar (fica guardado neste navegador).

const COLS84=[['fin','Atualização',118],['emp','Empresa',130],['vaga','Vaga',160],['cand','Candidato',140],['tel','Contato',104],['fech','Fechamento',84],['adm','Admissão',84],
  ['gar','Garantia',62],['dupla','Headhunter',104],['rem','Remuneração e benefícios',170],['saiu','Saiu?',70],
  ...ROT_CONT84.map((l,i)=>['c'+i,`${i+1}º<br><span class="mini">${l.replace(' (admissão)','')}</span>`,56]),['motivo','Motivo da saída',170]];
const CHAVE_COL84='psvagas_colunas_monitoramento';
function largs84(){let s={};try{s=JSON.parse(localStorage.getItem(CHAVE_COL84)||'{}')||{};}catch(e){}return COLS84.map(([k,,w])=>Math.max(40,+s[k]||w));}

// ---------- filtros (listas suspensas, como no Cadastro) ----------
S.m84={ano:[],mes:[],emp:[],vaga:[],fin:[],saiu:[],hh:[],cont:[],cand:''};
const nomeHH84=s=>{s=String(s||'').trim();return s?s.charAt(0).toUpperCase()+s.slice(1).toLowerCase():'';};
const hhDe84=r=>String(r.dupla||'').split(/\s*[\/,;&]\s*|\s+e\s+/i).map(nomeHH84).filter(Boolean);
const CONT84=[['atr','Com contato atrasado'],['prox','Contato nos próximos 7 dias'],['gar','Em garantia agora'],['saiu','Saíram']];
function passaMon84(r,ign){const f=S.m84,tem=(k,val)=>!f[k].length||f[k].includes(val);
  if(ign!=='ano'&&!tem('ano',(r.adm||'').slice(0,4)))return false;
  if(!tem('mes',(r.adm||'').slice(5,7)))return false;
  if(!tem('emp',r.emp)||!tem('vaga',r.vaga))return false;
  if(f.fin.length&&!f.fin.includes(r.fin||'(vazio)'))return false;
  if(f.saiu.length&&!f.saiu.includes(r.saiu||'(vazio)'))return false;
  if(f.hh.length&&!hhDe84(r).some(h=>f.hh.includes(h)))return false;
  if(f.cand&&!semAc84(r.cand).includes(semAc84(f.cand)))return false;
  if(ign!=='cont'&&f.cont.length&&!f.cont.some(k=>k==='atr'?temSt84(r,'atr'):k==='prox'?temSt84(r,'prox'):k==='gar'?emGarantia84(r):r.saiu==='Sim'))return false;
  return true;}
function t84(k,val){const l=S.m84[k],i=l.indexOf(val);if(i>=0)l.splice(i,1);else l.push(val);S.fAberto='m84_'+k;S.m84lim=200;render();}
function l84(k){S.m84[k]=[];S.fAberto=null;render();}
function limparMon84(){S.m84={ano:[],mes:[],emp:[],vaga:[],fin:[],saiu:[],hh:[],cont:[],cand:''};S.m84lim=200;render();}
function kpiMon84(k){S.m84.cont=k&&!(S.m84.cont.length===1&&S.m84.cont[0]===k)?[k]:[];S.m84lim=200;render();}
function ms84(k,rot,ops){const sel=S.m84[k],ab=S.fAberto==='m84_'+k,nome=v=>{const o=ops.find(x=>x[0]===v);return o?o[1]:v;};
  const txt=!sel.length?rot:sel.length===1?`${rot}: ${nome(sel[0])}`:`${rot}: ${sel.length}`;
  return `<div class="msel"><button class="in mselb ${sel.length?'on':''}" onclick="event.stopPropagation();S.fAberto=S.fAberto==='m84_${k}'?null:'m84_${k}';render()">${esc(txt)} <span style="opacity:.6">▾</span></button>
   ${ab?`<div class="mselp" onclick="event.stopPropagation()">${ops.map(([v,l])=>`<label><input type="checkbox" ${sel.includes(v)?'checked':''} onchange="t84('${k}',decodeURIComponent('${encodeURIComponent(v)}'))"> ${esc(l)}</label>`).join('')||'<div class="mini">Nada para escolher</div>'}
    ${sel.length?`<button class="btn sm" style="margin-top:6px" onclick="l84('${k}')">Limpar</button>`:''}</div>`:''}</div>`;}

// ---------- Atualização direto na tabela ----------
function finInline84(id,val){if(!ehFin84())return;const r=linhasMon84().find(x=>x.id===id);if(!r)return;
  if(r.fonte==='v'){const f=r.obj.fechamento,a=f.atualizacaoFin||'';if(a===val)return;f.atualizacaoFin=val;logV(r.obj,`Monitoramento: atualização: ${a||'(vazio)'} → ${val||'(vazio)'}`);}
  else{const m=r.obj,a=m.atualizacaoFin||'';if(a===val)return;m.atualizacaoFin=val;m.log=[{data:agora(),quem:U().nome,txt:`atualização: ${a||'(vazio)'} → ${val||'(vazio)'}`},...(m.log||[])];}
  audit(`Monitoramento: atualização de ${r.cand} → ${val||'(vazio)'}`);toast('Atualização salva');render();}

// ---------- tabela ----------
function acompMon84(){
  if(!S.anoDef84){S.anoDef84=true;if(!S.m84.ano.length)S.m84.ano=[String(new Date().getFullYear())];}
  const todas=linhasMon84(),f=S.m84,u=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>String(x).localeCompare(String(y),'pt'));
  const base=todas.filter(r=>passaMon84(r,'cont')),lst=base.filter(r=>passaMon84(r));
  const ehF=ehFin84(),stl=statusFin84();
  const filtros=`<div class="filters f85">
    ${ms84('ano','Ano',u(todas.map(r=>(r.adm||'').slice(0,4))).reverse().map(a=>[a,a]))}
    ${ms84('mes','Mês',MESES.map((m,i)=>[String(i+1).padStart(2,'0'),m]))}
    ${ms84('emp','Empresa',u(todas.map(r=>r.emp)).map(x=>[x,x]))}
    ${ms84('vaga','Vaga',u(todas.map(r=>r.vaga)).map(x=>[x,x]))}
    ${ms84('fin','Atualização',stl.concat('(vazio)').map(x=>[x,x]))}
    ${ms84('saiu','Saiu?',SAIU84.concat('(vazio)').map(x=>[x,x]))}
    ${ms84('hh','Headhunter',u(todas.flatMap(hhDe84)).map(x=>[x,x]))}
    ${ms84('cont','Contatos',CONT84)}
    <input class="in cand85" placeholder="Candidato" value="${esc(f.cand)}" onchange="S.m84.cand=this.value;render()">
    ${Object.entries(f).some(([k,x])=>Array.isArray(x)?x.length:x)?`<button class="btn sm" onclick="limparMon84()">Limpar filtros</button>`:''}</div>`;
  const q=(k,n,l,al)=>`<div class="kpi f${al?' alert':''}${(k&&f.cont.length===1&&f.cont[0]===k)||(!k&&!f.cont.length)?' on':''}" onclick="kpiMon84('${k}')"><div class="v">${n}</div><div class="l">${l}</div></div>`;
  const sai=base.filter(r=>r.saiu==='Sim').length,resp=base.filter(r=>['Sim','Não'].includes(r.saiu)).length;
  const kpis=`<div class="kpis k84">${q('',base.length,'Pessoas no filtro')}${q('gar',base.filter(emGarantia84).length,'Em garantia agora')}${q('atr',base.filter(r=>temSt84(r,'atr')).length,'Com contato atrasado',1)}
    ${q('prox',base.filter(r=>temSt84(r,'prox')).length,'Contato nos próximos 7 dias')}${q('saiu',sai,`Saíram${resp?` (${Math.round(sai/resp*100)}% das respondidas)`:''}`)}</div>`;
  const W=largs84(),tot=W.reduce((a,b)=>a+b,0);
  const td=(v,cls,tip)=>`<td class="${cls||''}" title="${esc(tip==null?String(v||''):tip)}">${v==null?'':v}</td>`;
  const cel=(r,i)=>{const s=stCont84(r,i);if(!s)return '<td class="c84 na">–</td>';const c=r.contatos[i]||{};
    const tip=[`${i+1}º contato · ${ROT_CONT84[i]}`,s.prev?'Previsto: '+fmtD(s.prev):'',c.data?'Feito em: '+fmtD(c.data):'',s.l,c.comCand?'Candidato: '+c.comCand:'',c.comCli?'Cliente: '+c.comCli:''].filter(Boolean).join('\n');
    return `<td class="c84 ${s.k}" title="${esc(tip)}">${s.prev?fmtD(s.prev).slice(0,5):'?'}${c.comCand||c.comCli?' 💬':''}</td>`;};
  const finCel=r=>ehF?`<td onclick="event.stopPropagation()"><select class="in fin85" onchange="finInline84(decodeURIComponent('${encodeURIComponent(r.id)}'),this.value)"><option value="">–</option>${stl.concat(r.fin&&!stl.includes(r.fin)?[r.fin]:[]).map(o=>`<option ${r.fin===o?'selected':''}>${esc(o)}</option>`).join('')}</select></td>`
    :td(r.fin?`<span class="badge b-neu">${esc(r.fin)}</span>`:'','',r.fin);
  const linha=r=>`<tr class="click" onclick="fichaMon84(decodeURIComponent('${encodeURIComponent(r.id)}'))">${finCel(r)}${td('<b>'+esc(r.emp)+'</b>','',r.emp)}${td(esc(r.vaga)+(r.cod?` <span class="mini">${esc(r.cod)}</span>`:''),'',r.vaga)}
    ${td(esc(r.cand),'',r.cand)}${td(esc(r.tel),'mini',r.tel)}${td(fmtD(r.fech))}${td(fmtD(r.adm))}${td(r.gar!=null?r.gar:'')}${td(esc(r.dupla),'mini',r.dupla)}${td(esc(r.rem),'mini',r.rem)}
    ${td(r.saiu?`<span class="badge ${r.saiu==='Sim'?'b-nao':r.saiu==='Não'?'b-sim':'b-duv'}">${esc(r.saiu)}</span>`:'','',r.saiu)}${PONTOS79.map((_,i)=>cel(r,i)).join('')}${td(esc(r.motivo),'mini',r.motivo)}</tr>`;
  const tab=`<div class="tablewrap t84w" id="t84w"><table class="t t84 t85" style="width:${tot}px"><colgroup>${W.map(w=>`<col style="width:${w}px">`).join('')}</colgroup>
    <thead><tr>${COLS84.map(([k,l],i)=>`<th class="${k[0]==='c'&&k.length===2?'c84h':''}">${l}<span class="rz85" title="Arraste para alargar ou estreitar" onmousedown="rz85(event,${i})" onclick="event.stopPropagation()"></span></th>`).join('')}</tr></thead>
    <tbody>${lst.slice(0,S.m84lim).map(linha).join('')||`<tr><td colspan="${COLS84.length}" class="empty">Ninguém nesses filtros.</td></tr>`}</tbody></table>
    ${lst.length>S.m84lim?`<div class="row" style="padding:8px"><span class="mini">Mostrando ${S.m84lim} de ${lst.length}</span><button class="btn sm" onclick="S.m84lim+=300;render()">Mostrar mais</button></div>`:''}</div>
    <div class="mini leg84">Contatos: <span class="c84 feito">feito</span> <span class="c84 atr">atrasado</span> <span class="c84 prox">próximos 7 dias</span> <span class="c84 fut">futuro</span> <span class="c84 nao">não feito</span> <span class="c84 enc">encerrado (saiu)</span> · data prevista (admissão + dias) · 💬 tem comentário · arraste a borda do título para mudar a largura da coluna.</div>`;
  return filtros+kpis+tab;}
S.m84lim=200;

// ---------- largura das colunas (arrastar) ----------
function rz85(ev,i){ev.preventDefault();ev.stopPropagation();const tb=document.querySelector('table.t85');if(!tb)return;
  const col=tb.querySelectorAll('col')[i],x0=ev.clientX,w0=col.getBoundingClientRect().width||parseFloat(col.style.width),tot0=parseFloat(tb.style.width);
  const mv=e=>{const w=Math.max(40,Math.round(w0+e.clientX-x0));col.style.width=w+'px';tb.style.width=(tot0-w0+w)+'px';};
  const up=()=>{document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);
    let s={};try{s=JSON.parse(localStorage.getItem(CHAVE_COL84)||'{}')||{};}catch(e){}
    s[COLS84[i][0]]=Math.round(parseFloat(col.style.width));try{localStorage.setItem(CHAVE_COL84,JSON.stringify(s));}catch(e){}};
  document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);}

// ---------- a tabela ocupa a tela: cabeçalho e barra lateral sempre à vista; a rolagem não se perde ao redesenhar ----------
function ajusta85(){const w=document.getElementById('t84w');if(!w)return;
  const top=w.getBoundingClientRect().top,leg=36;w.style.height=Math.max(260,window.innerHeight-top-leg)+'px';
  if(S.sc85&&!w.dataset.sc){w.scrollTop=S.sc85.t;w.scrollLeft=S.sc85.l;}
  if(!w.dataset.sc){w.dataset.sc='1';w.addEventListener('scroll',()=>{S.sc85={t:w.scrollTop,l:w.scrollLeft};},{passive:true});}}
(function(){const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(S.view==='monitoramento')ajusta85();else S.sc85=null;}catch(e){}return r;};})();
window.addEventListener('resize',()=>{if(S.view==='monitoramento')ajusta85();});
