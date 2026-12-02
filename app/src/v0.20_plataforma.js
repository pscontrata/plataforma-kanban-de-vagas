// ===================== v0.20: Plataforma Kanban de Vagas · visual claro, menu recolhível e painel da EligIA (01/12) =====================
// Nome oficial (01/12/2026): Plataforma Kanban de Vagas. Visual pelo manual de marca PS (fundo off-white, menu claro,
// azul #006DC7 como destaque, marinho só no logo e títulos, cantos arredondados, sombra suave, translucidez só no topo e no painel).
// EligIA etapa 1 (sem IA, custo zero): painel fixo à direita com "Seu dia" calculado por consulta e atalhos por página.
// Vagas importadas da YAPP ou da planilha ficam fora das filas (histórico).
const NOME_PLATAFORMA='Plataforma Kanban de Vagas';
CONFIG.nomeSistema=NOME_PLATAFORMA;
(function(){const _c=carregar;carregar=function(){const r=_c();CONFIG.nomeSistema=NOME_PLATAFORMA;return r;};})();
document.title=NOME_PLATAFORMA;
const lsG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}};
const lsS=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
S.menuMini=lsG('kv_menu_mini','0')==='1';
S.eliOn=lsG('kv_eli_on','1')==='1';
S.eliVisao=S.eliVisao||'';S.eliChip=S.eliChip||'dia';
const IC_ELI='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
const IC_MENU='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h10M4 18h16"/></svg>';

// ---------- Casca: marca, menu recolhível, botão da EligIA, painel ----------
const _render22=render;
render=function(){_render22();cascaKV();};
function cascaKV(){const app=document.querySelector('.app');if(!app)return;
  app.classList.toggle('recolhido',!!S.menuMini);
  const br=document.querySelector('.brand');if(br&&!br.querySelector('.lg'))br.innerHTML=`<div class="lg">PS</div><div class="tx"><b>Kanban de Vagas</b><small>Plataforma · PS Contrata</small></div>`;
  document.querySelectorAll('.nav button').forEach(b=>{const t=(b.querySelector('span')||{}).textContent;if(t&&!b.title)b.title=t;});
  const nav=document.querySelector('.nav');
  if(nav&&!document.getElementById('btnRecolher')){const b=document.createElement('button');b.id='btnRecolher';b.className='recolher';b.title=S.menuMini?'Abrir o menu':'Recolher o menu';
    b.innerHTML=`${IC_MENU}<span>${S.menuMini?'Abrir menu':'Recolher menu'}</span>`;b.onclick=()=>{S.menuMini=!S.menuMini;lsS('kv_menu_mini',S.menuMini?'1':'0');render();};nav.parentNode.insertBefore(b,nav);}
  const top=document.querySelector('.top');
  if(top&&!document.getElementById('eliBtn')){const b=document.createElement('button');b.id='eliBtn';b.className='eliBtn'+(S.eliOn?' on':'');b.title='Abrir ou fechar a EligIA';
    b.innerHTML=IC_ELI+'EligIA';b.onclick=()=>{S.eliOn=!S.eliOn;lsS('kv_eli_on',S.eliOn?'1':'0');render();};const va=top.querySelector('.viewas');top.insertBefore(b,va||null);}
  if(S.eliOn&&!document.querySelector('.eli')&&S.view!=='publica'){const a=document.createElement('aside');a.className='eli';a.innerHTML=painelEli();app.appendChild(a);}
}
// rodapé com o nome novo
marcaSalvo=function(){const f=document.querySelector('.side .foot');if(f)f.innerHTML=`<b>${NOME_PLATAFORMA} ${APP_VERSAO}</b><br>${SALVO_EM?'Salvo neste navegador às '+new Date(SALVO_EM).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'Ainda não salvo'}`;};

// ---------- EligIA etapa 1: "Seu dia" por consulta (sem IA) ----------
const historicaVaga=v=>['YAPP','Planilha'].includes(v.origem);
const vagaAtivaFila=v=>podeVerVaga(v)&&etapaV(v.etapa).tipo==='ativa'&&!historicaVaga(v);
const ehMinha=(v,u)=>[v.recrutador,...(v.apoio||[])].includes(u);
const diasDesde=dataBR=>{const m=String(dataBR||'').match(/^(\d{2})\/(\d{2})\/(\d{4})/);if(!m)return null;return dias(`${m[3]}-${m[2]}-${m[1]}`);};
const ultimaAtiv=c=>{const l=c.log||[];for(const x of l){const d=diasDesde(x.data);if(d!=null)return d;}return null;};
function addUteis(iso,n){let d=iso,k=0;while(k<n){d=addDias(d,1);if(ehDiaUtil(d))k++;}return d;}
function filasDia(visao){const u=S.user,hoje=hojeISO(),lim=addUteis(hoje,3);
  const vagas=VAGAS.filter(v=>vagaAtivaFila(v)&&(visao==='time'||ehMinha(v,u)));
  const minhaTarefa=t=>visao==='time'?true:(humanos(t).includes(u)||((t.quem||[]).includes(ELIGIA)&&(t.ordemDe===u||t.ordemDe==='decidir')));
  const hojeT=[],atras=[],sla=[],parados=[],novos=[],pareceres=[],atencao=[];
  vagas.forEach(v=>{
    (v.crono||[]).forEach(t=>{if(!t.data||ehMarco(t)||!minhaTarefa(t))return;
      if(t.data===hoje)hojeT.push({v,t});
      else if(t.data<hoje&&t.data>=addDias(hoje,-7)&&TIPO_LINHA(t)){const r=realLinha(v,t),p=totalLinha(t);if(p&&r!=null&&r<p)atras.push({v,t,r,p});}});
    const s2=statusSLA2(v),m1=metaSLA1(v),m2=metaSLA2(v);
    if(s2==='Atrasado')sla.push({v,txt:`SLA2 venceu em ${fmtD(m2)}`,alto:true});
    else if(!concluida(v)&&m2&&m2>=hoje&&m2<=lim)sla.push({v,txt:`SLA2 em ${fmtD(m2)}`});
    else if(!v.sla1Real&&m1&&m1>=hoje&&m1<=lim)sla.push({v,txt:`SLA1 (shortlist) em ${fmtD(m1)}`});
    const cs=CANDS.filter(c=>c.vagaId===v.id),m=modelo(v);
    const par=cs.filter(c=>{if(c.rej)return false;const e=m.etapas.find(x=>x.id===c.etapa);if(e&&e.tipo!=='normal')return false;
      if(!c.etapa&&(c.origem==='matriz'?c.matriz==='descartado':stCor(c.status)==='vermelho'))return false;const d=ultimaAtiv(c);return d!=null&&d>=5;});
    if(par.length)parados.push({v,n:par.length});
    const nv=cs.filter(c=>c.origem==='matriz'&&!c.etapa&&c.matriz!=='descartado'&&!c.status);if(nv.length)novos.push({v,n:nv.length});
    const pp=cs.filter(c=>{if(c.rej||!c.etapa)return false;const e=m.etapas.find(x=>x.id===c.etapa);return e&&e.chk&&faltasChecklist(c,e.chk).length;});if(pp.length)pareceres.push({v,n:pp.length});
    if((v.crono||[]).length&&(visao==='time'||ehMinha(v,u))){const r=pontosAtencao(v);const meus=r.pontos.filter(x=>x.nivel==='alto'&&(visao==='time'||!x.quem||x.quem===u));if(meus.length)atencao.push({v,n:meus.length});}});
  return {vagas,hojeT,atras,sla,parados,novos,pareceres,atencao};}
const abrirEli=(vid,tab)=>`abrirVaga('${vid}');S.tab='${tab}';render()`;
function cardFila(titulo,itens,vazio,alto){return `<div class="card"><h4>${titulo}<span class="n ${alto&&itens.length?'alto':''}">${itens.length}</span></h4>${itens.length?itens.join(''):`<div class="vazio">${vazio}</div>`}</div>`;}
function seuDia(visao){const f=filasDia(visao),c=[];
  c.push(cardFila('Tarefas de hoje',f.hojeT.map(({v,t})=>`<button class="it" onclick="${abrirEli(v.id,'plan')}">${esc(t.tarefa)}${t.qtd?` · ${totalLinha(t)||t.qtd}`:''}<small>${esc(v.titulo)} · ${esc(humanos(t).map(apelido).join(', ')||'EligIA')}</small></button>`),'Nada no cronograma para hoje.'));
  c.push(cardFila('Prazos de SLA (próximos 3 dias úteis)',f.sla.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'detalhes')}">${x.alto?'<b style="color:#A12A1F">':''}${esc(x.txt)}${x.alto?'</b>':''}<small>${esc(x.v.titulo)} · ${esc(x.v.cliente)}</small></button>`),'Nenhum SLA vencendo.',f.sla.some(x=>x.alto)));
  c.push(cardFila('Abaixo do previsto (últimos 7 dias)',f.atras.slice(0,8).map(({v,t,r,p})=>`<button class="it" onclick="${abrirEli(v.id,'plan')}">${esc(rotuloCurto(t))} em ${fmtD(t.data).slice(0,5)}: ${r} de ${p}<small>${esc(v.titulo)}</small></button>`),'Tudo em dia com o cronograma.'));
  c.push(cardFila('Pontos de atenção do planejamento',f.atencao.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'plan')}">${x.n} ponto(s) importante(s)<small>${esc(x.v.titulo)}</small></button>`),'Agendas sem conflito.',true));
  c.push(cardFila('Pareceres pendentes',f.pareceres.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} pessoa(s) sem o checklist da entrevista<small>${esc(x.v.titulo)}</small></button>`),'Nenhum parecer pendente.'));
  c.push(cardFila('Inscrições para avaliar',f.novos.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} inscrição(ões) sem status<small>${esc(x.v.titulo)}</small></button>`),'Nenhuma inscrição nova.'));
  c.push(cardFila('Candidatos parados (5 dias ou mais)',f.parados.map(x=>`<button class="it" onclick="${abrirEli(x.v.id,'kanban')}">${x.n} pessoa(s) sem movimento<small>${esc(x.v.titulo)}</small></button>`),'Ninguém parado.'));
  return `<div class="ctx">${f.vagas.length} vaga(s) aberta(s) ${visao==='time'?'do time':'suas'} · vagas importadas da YAPP ficam fora das filas</div>`+c.join('');}
function resumoVaga(v){const cs=CANDS.filter(c=>c.vagaId===v.id),m=modelo(v),hoje=hojeISO();
  const ent=cs.filter(c=>naEntrada(c)&&!entradaFora(c)).length;
  const porEt=m.etapas.map(e=>[e.nome,cs.filter(c=>c.etapa===e.id&&!c.rej).length]).filter(x=>x[1]);
  const prox=(v.crono||[]).filter(t=>t.data&&t.data>=hoje&&!ehMarco(t)).sort((a,b)=>a.data.localeCompare(b.data)).slice(0,4);
  return `<div class="card"><h4>${esc(v.titulo)}</h4><div class="mini">${esc(v.cliente)} · ${esc(etapaV(v.etapa).nome)} · ${esc(recrutadorasTxt(v))}</div>
    <div class="mini" style="margin-top:6px">SLA1 ${fmtD(metaSLA1(v))} · SLA2 ${fmtD(metaSLA2(v))} ${stBadge(statusSLA2(v))}</div></div>
   <div class="card"><h4>Funil agora</h4><div class="mini">Hunting / Inscrições ativas: <b>${ent}</b></div>${porEt.map(([n,q])=>`<div class="mini">${esc(n)}: <b>${q}</b></div>`).join('')||'<div class="vazio">Ninguém no Kanban ainda.</div>'}</div>
   <div class="card"><h4>Próximas tarefas</h4>${prox.map(t=>`<button class="it" onclick="S.tab='plan';render()">${fmtD(t.data).slice(0,5)} · ${esc(t.tarefa)}<small>${esc(humanos(t).map(apelido).join(', '))}</small></button>`).join('')||'<div class="vazio">Sem tarefas futuras no cronograma.</div>'}</div>`;}
function paradosVaga(v){const cs=CANDS.filter(c=>c.vagaId===v.id&&!c.rej),l=cs.map(c=>[c,ultimaAtiv(c)]).filter(([,d])=>d!=null&&d>=5).sort((a,b)=>b[1]-a[1]).slice(0,10);
  return cardFila('Sem movimento há 5 dias ou mais',l.map(([c,d])=>`<button class="it" onclick="abrirCand('${c.id}')">${esc(c.nome)}<small>${c.etapa?esc(nomeEtapaC(c)):'Hunting / Inscrições ativas'} · ${d} dia(s)</small></button>`),'Ninguém parado nesta vaga.');}
function atencaoVaga(v){if(!(v.crono||[]).length)return '<div class="card"><div class="vazio">Gere o cronograma para conferir a agenda.</div></div>';const r=pontosAtencao(v);
  return cardFila('Pontos de atenção',r.pontos.slice(0,10).map(x=>`<button class="it" onclick="S.tab='plan';render();setTimeout(()=>{const e=document.getElementById('atencao');e&&e.scrollIntoView({behavior:'smooth'})},60)">${x.dia?fmtD(x.dia).slice(0,5)+' · ':''}${x.txt.replace(/<[^>]+>/g,'').split('. ')[0]}</button>`),'Tudo cabe na agenda.',r.pontos.some(x=>x.nivel==='alto'));}
function painelEli(){const u=U(),hora=new Date().getHours(),ola=hora<12?'Bom dia':hora<18?'Boa tarde':'Boa noite';
  const nome=apelido(S.user)||String(u.nome||'').split(' ')[0];const master=['Master'].includes(u.perfil);
  const visao=S.eliVisao||(master?'time':'meu');
  const v=S.view==='vaga'&&S.vagaId?vagaById(S.vagaId):null;
  let ctx,chips,corpo;
  if(v){ctx=`Na vaga ${esc(v.titulo)}. O que você quer ver?`;
    chips=[['resumo','Resumo desta vaga'],['parados','Quem está parado'],['atencao','Pontos de atenção'],['dia',visao==='time'?'Dia do time':'Meu dia']];
    if(S.__eliVaga!==v.id){S.__eliVaga=v.id;S.eliChipVaga='resumo';}const ch=chips.some(x=>x[0]===S.eliChipVaga)?S.eliChipVaga:'resumo';
    corpo=ch==='resumo'?resumoVaga(v):ch==='parados'?paradosVaga(v):ch==='atencao'?atencaoVaga(v):seuDia(visao);S.__eliCh=ch;}
  else{ctx={pipeline:'Quais vagas precisam de você hoje?',cadastro:'Cadastrando ou conferindo vagas?',dashboard:'Que número você quer ver?',banco:'Quem vamos procurar?',pesquisa:'Quem vamos procurar?'}[S.view]||'Aqui está o seu dia.';
    chips=[['dia',visao==='time'?'Dia do time':'Meu dia']];corpo=seuDia(visao);S.__eliCh='dia';S.__eliVaga=null;}
  return `<div class="eh">${IC_ELI}<b>EligIA</b><span class="sp"></span>
     <div class="seg" style="font-size:11px"><button class="${visao==='meu'?'on':''}" style="padding:4px 9px" onclick="S.eliVisao='meu';render()">Meu</button><button class="${visao==='time'?'on':''}" style="padding:4px 9px" onclick="S.eliVisao='time';render()">Time</button></div>
     <button class="x" title="Fechar" onclick="S.eliOn=false;lsS('kv_eli_on','0');render()">×</button></div>
   <div class="eb"><div class="ola">${ola}, ${esc(nome)}.</div><div class="ctx">${ctx}</div>
     <div class="chips">${chips.map(([k,l])=>`<button class="${S.__eliCh===k||(!v&&k==='dia')?'on':''}" onclick="S.eliChipVaga='${k}';render()">${esc(l)}</button>`).join('')}</div>${corpo}</div>
   <div class="ef"><input class="in" disabled placeholder="Perguntas livres chegam na etapa 2 (com o Vertex)"><div class="lema">A EligIA orienta a decisão. A decisão é sua.</div></div>`;}

// ---------- v0.20.1: nomes curtos (primeiro nome; inicial do sobrenome só quando há duas pessoas com o mesmo primeiro nome) ----------
const semParen=n=>String(n||'').replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim();
const primeiroNome=n=>semParen(n).split(' ')[0]||'';
function nomePessoa(id){const u=USERS.find(x=>x.id===id);if(!u)return id||'';const n=semParen(u.nome),p=primeiroNome(n);if(!p)return u.apelido||id;
  const igual=USERS.some(x=>x.id!==id&&semAc(primeiroNome(x.nome)).toLowerCase()===semAc(p).toLowerCase());
  if(!igual)return p;const ult=n.split(' ').slice(1).filter(w=>w.length>2).pop();return ult?`${p} ${ult.charAt(0).toUpperCase()}`:p;}
