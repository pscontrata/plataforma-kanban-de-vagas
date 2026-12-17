// ===================== v0.84: Monitoramento pós-admissão (planilha na plataforma) =====================
// Pedido da Gabu (16/12): a aba Monitoramento vira a planilha de acompanhamento de quem foi contratado.
// - Uma linha por pessoa: atualização do financeiro, empresa, vaga, candidato, contato, fechamento, admissão, garantia,
//   dupla de headhunter, remuneração e benefícios, saiu?, os contatos 1º a 8º (D0, D+15, D+45, D+60, D+90, D+120,
//   D+150, D+180; só os que cabem na garantia) e o motivo da saída.
// - Base: a planilha de monitoramento (desde 2020) foi importada para a coleção "monitoramentos" do servidor.
//   Quem fecha vaga pela plataforma (v0.79) entra sozinho aqui, com os dados do fechamento da vaga.
// - Filtros: ano da admissão, empresa, vaga, atualização do financeiro, candidato, saiu?, headhunter e situação dos contatos.
// - Clique na linha abre a ficha: dados, cada contato (feito?, data, quem fez, comentário do candidato e do cliente) e histórico.
// - A coluna "Atualização" é só do financeiro (e da Master). A lista de status fica em Monitoramento › Controle financeiro.
// Nada se apaga sem perguntar; toda mudança vai para o histórico da linha.

const MONIT=[];
const ID_CFG84='mon_config_status';
const STATUS_FIN_PADRAO84=['A cobrar','Cancelada e cobrada','Cobrada','Lançada','Permuta','Reposição','Reposição a cobrar','Reposição e cobrada'];
const SAIU84=['Não','Sim','Cancelada','Pendente confirmação'];
const ROT_CONT84=['D0 (admissão)','D+15','D+45','D+60','D+90','D+120','D+150','D+180'];

// ---------- gravação: servidor (coleção própria) e navegador ----------
SRV_COLS.monitoramentos=()=>MONIT;SRV.snap.monitoramentos=new Map();SRV.ver.monitoramentos=new Map();
(function(){
  const _api=srvApi;srvApi=async function(m,url){const r=await _api.apply(this,arguments);
    if(m==='GET'&&url==='/api/carregar'&&r&&r.status===200&&r.dados&&r.dados.colecoes)window.__mon84=(r.dados.colecoes.monitoramentos||[]).map(x=>x.dados);return r;};
  const _est=estado;estado=function(){const e=_est.apply(this,arguments);e.MONIT=MONIT;return e;};
  const _apl=aplicar;aplicar=function(d){const r=_apl.apply(this,arguments);const l=window.__mon84||d.MONIT;
    if(Array.isArray(l))MONIT.splice(0,MONIT.length,...l);window.__mon84=null;return r;};
})();

// ---------- permissões ----------
const podeVerMon84=()=>P('candidatos')||P('financeiro');
const ehFin84=()=>U().perfil==='Financeiro'||U().perfil==='Master';
const podeEditarMon84=()=>P('candidatos');
function statusFin84(){const c=MONIT.find(m=>m.id===ID_CFG84);return c&&Array.isArray(c.lista)&&c.lista.length?c.lista:STATUS_FIN_PADRAO84;}

// ---------- linhas (planilha importada + vagas fechadas na plataforma) ----------
function linhasMon84(){
  const a=MONIT.filter(m=>m.id!==ID_CFG84).map(m=>({fonte:'m',id:m.id,obj:m,fin:m.atualizacaoFin||'',emp:m.empresa||'',vaga:m.vaga||'',cand:m.candidato||'',tel:m.contato||'',
    fech:m.dataFechamento||'',adm:m.admissao||'',gar:m.garantiaDias===''||m.garantiaDias==null?null:+m.garantiaDias,dupla:m.dupla||'',rem:m.remuneracao||'',saiu:m.saiu||'',
    motivo:m.motivoSaida||'',macro:m.motivoMacro||'',obs:m.obs||'',quemFez:m.quemFez||'',contatos:m.contatos||[],log:m.log||[]}));
  const b=VAGAS.filter(v=>v.fechamento&&v.fechamento.nome&&podeVerVaga(v)).map(v=>{const f=v.fechamento;return {fonte:'v',id:'vaga:'+v.id,obj:v,fin:f.atualizacaoFin||'',emp:v.cliente||'',vaga:v.titulo||'',
    cand:f.nome||'',tel:f.telefone||'',fech:v.sla2Real||'',adm:f.admissao||'',gar:+v.garantiaDias||45,dupla:recrutadorasTxt(v)||'',rem:f.remuneracao||'',saiu:f.saiu||'Não',
    motivo:f.saiuObs||'',macro:f.motivoMacro||'',obs:f.obsMon||'',quemFez:'',contatos:f.contatos||[],log:[],cod:cod(v)};});
  return a.concat(b).sort((x,y)=>(y.adm||'').localeCompare(x.adm||'')||x.cand.localeCompare(y.cand));}

// situação de cada contato
function stCont84(r,i){const off=PONTOS79[i],c=r.contatos[i]||{},tem=!!(c.feito||c.data||c.comCand||c.comCli);
  if(r.gar!=null&&off>r.gar&&!tem)return null;
  if(r.gar==null&&!tem)return null;
  const prev=r.adm?somaDias79(r.adm,off):'',hoje=hojeISO(),fimGar=r.adm&&r.gar!=null?somaDias79(r.adm,r.gar):'';
  if(c.feito==='Sim')return {k:'feito',l:'Feito',prev};
  if(['Sim','Cancelada'].includes(r.saiu))return {k:'enc',l:'Encerrado',prev};
  if(c.feito==='Não')return {k:'nao',l:'Não feito',prev};
  if(!prev)return {k:'fut',l:'Sem admissão',prev};
  if(prev<hoje)return fimGar&&fimGar<hoje?{k:'nao',l:'Não feito',prev}:{k:'atr',l:'Atrasado',prev};
  if(prev<=somaDias79(hoje,7))return {k:'prox',l:'Próximos 7 dias',prev};
  return {k:'fut',l:'Futuro',prev};}
const emGarantia84=r=>!!(r.adm&&r.gar!=null&&!['Sim','Cancelada'].includes(r.saiu)&&r.adm<=hojeISO()&&somaDias79(r.adm,r.gar)>=hojeISO());
const temSt84=(r,k)=>PONTOS79.some((_,i)=>{const s=stCont84(r,i);return s&&s.k===k;});

// ---------- filtros ----------
S.m84=S.m84||{ano:[],emp:'',vaga:'',fin:'',cand:'',saiu:'',hh:'',cont:''};S.m84lim=100;
const semAc84=s=>semAc(String(s||''));
function passaMon84(r,ign){const f=S.m84;
  if(ign!=='ano'&&f.ano.length&&!f.ano.includes((r.adm||'').slice(0,4)))return false;
  if(f.emp&&r.emp!==f.emp)return false;
  if(f.vaga&&!semAc84(r.vaga).includes(semAc84(f.vaga)))return false;
  if(f.fin&&(f.fin==='(vazio)'?r.fin:r.fin!==f.fin))return false;
  if(f.cand&&!semAc84(r.cand).includes(semAc84(f.cand)))return false;
  if(f.saiu&&(f.saiu==='(vazio)'?r.saiu:r.saiu!==f.saiu))return false;
  if(f.hh&&!semAc84(r.dupla).includes(semAc84(f.hh)))return false;
  if(ign!=='cont'&&f.cont){if(f.cont==='atr'&&!temSt84(r,'atr'))return false;if(f.cont==='prox'&&!temSt84(r,'prox'))return false;
    if(f.cont==='gar'&&!emGarantia84(r))return false;if(f.cont==='saiu'&&r.saiu!=='Sim')return false;}
  return true;}
function fMon84(k,v){S.m84[k]=v;S.m84lim=100;render();}
function anoMon84(a){const l=S.m84.ano;S.m84.ano=l.includes(a)?l.filter(x=>x!==a):l.concat(a);S.m84lim=100;render();}
function limparMon84(){S.m84={ano:[],emp:'',vaga:'',fin:'',cand:'',saiu:'',hh:'',cont:''};S.m84lim=100;render();}
function kpiMon84(k){S.m84.cont=S.m84.cont===k?'':k;S.m84lim=100;render();}

// ---------- tela ----------
function vMonit(){
  if(!podeVerMon84())return `<div class="row"><h1>Monitoramento</h1></div><div class="empty">Seu perfil não tem acesso ao monitoramento.</div>`;
  const t=S.mtab||'acomp';
  const tabs=`<div class="tabs">${[['acomp','Acompanhamento pós-admissão'],['fin','Controle financeiro']].map(([k,l])=>`<button class="${t===k?'on':''}" onclick="S.mtab='${k}';render()">${l}</button>`).join('')}</div>`;
  return `<div class="row"><h1>Monitoramento</h1><span class="sp"></span>${podeEditarMon84()&&t==='acomp'?`<button class="btn pri" onclick="fichaMon84('')">+ Nova pessoa</button>`:''}</div>${tabs}${t==='acomp'?acompMon84():finMon84()}`;}

function acompMon84(){
  const todas=linhasMon84(),f=S.m84;
  const anos=[...new Set(todas.map(r=>(r.adm||'').slice(0,4)).filter(Boolean))].sort().reverse();
  const base=todas.filter(r=>passaMon84(r,'cont')),lst=base.filter(r=>passaMon84(r));
  const emps=[...new Set(todas.map(r=>r.emp).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));
  const sel=(k,ops,ph)=>`<select class="in" onchange="fMon84('${k}',this.value)"><option value="">${ph}</option>${ops.map(o=>`<option ${f[k]===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
  const txt=(k,ph)=>`<input class="in" placeholder="${ph}" value="${esc(f[k])}" onchange="fMon84('${k}',this.value)">`;
  const filtros=`<div class="panel f84"><div class="row" style="gap:6px;flex-wrap:wrap"><b class="mini">Ano da admissão</b>${anos.map(a=>`<button class="chip84 ${f.ano.includes(a)?'on':''}" onclick="anoMon84('${a}')">${a}</button>`).join('')}</div>
    <div class="g84">${sel('emp',emps,'Empresa: todas')}${txt('vaga','Vaga')}${sel('fin',statusFin84().concat('(vazio)'),'Atualização: todas')}${txt('cand','Candidato')}
     ${sel('saiu',SAIU84.concat('(vazio)'),'Saiu?: todos')}${txt('hh','Headhunter')}
     <select class="in" onchange="fMon84('cont',this.value)"><option value="">Contatos: todos</option>${[['atr','Com contato atrasado'],['prox','Contato nos próximos 7 dias'],['gar','Em garantia agora'],['saiu','Saíram']].map(([k,l])=>`<option value="${k}" ${f.cont===k?'selected':''}>${l}</option>`).join('')}</select>
     <button class="btn sm" onclick="limparMon84()">Limpar filtros</button></div></div>`;
  const q=(k,n,l,al)=>`<div class="kpi f${al?' alert':''}${(f.cont===k)||(!k&&!f.cont)?' on':''}" onclick="kpiMon84('${k}')"><div class="v">${n}</div><div class="l">${l}</div></div>`;
  const sai=base.filter(r=>r.saiu==='Sim').length,resp=base.filter(r=>['Sim','Não'].includes(r.saiu)).length;
  const kpis=`<div class="kpis k84">${q('',base.length,'Pessoas no filtro')}${q('gar',base.filter(emGarantia84).length,'Em garantia agora')}${q('atr',base.filter(r=>temSt84(r,'atr')).length,'Com contato atrasado',1)}
    ${q('prox',base.filter(r=>temSt84(r,'prox')).length,'Contato nos próximos 7 dias')}${q('saiu',sai,`Saíram${resp?` (${Math.round(sai/resp*100)}% das respondidas)`:''}`)}</div>`;
  const cel=(r,i)=>{const s=stCont84(r,i);if(!s)return '<td class="c84 na">–</td>';const c=r.contatos[i]||{};
    const tip=[`${i+1}º contato · ${ROT_CONT84[i]}`,s.prev?'Previsto: '+fmtD(s.prev):'',c.data?'Feito em: '+fmtD(c.data):'',s.l,c.comCand?'Candidato: '+c.comCand:'',c.comCli?'Cliente: '+c.comCli:''].filter(Boolean).join('\n');
    return `<td class="c84 ${s.k}" title="${esc(tip)}">${s.prev?fmtD(s.prev).slice(0,5):'?'}${c.comCand||c.comCli?' 💬':''}</td>`;};
  const linha=r=>`<tr class="click" onclick="fichaMon84('${esc(r.id)}')"><td>${r.fin?`<span class="badge b-neu">${esc(r.fin)}</span>`:''}</td><td><b>${esc(r.emp)}</b></td><td>${esc(r.vaga)}${r.cod?` <span class="mini">${esc(r.cod)}</span>`:''}</td>
    <td>${esc(r.cand)}</td><td class="mini">${esc(r.tel)}</td><td>${fmtD(r.fech)}</td><td>${fmtD(r.adm)}</td><td>${r.gar!=null?r.gar:''}</td><td class="mini">${esc(r.dupla)}</td>
    <td class="mini rem84" title="${esc(r.rem)}">${esc(r.rem)}</td><td>${r.saiu?`<span class="badge ${r.saiu==='Sim'?'b-nao':r.saiu==='Não'?'b-sim':'b-duv'}">${esc(r.saiu)}</span>`:''}</td>
    ${PONTOS79.map((_,i)=>cel(r,i)).join('')}<td class="mini rem84" title="${esc(r.motivo)}">${esc(r.motivo)}</td></tr>`;
  const tab=`<div class="tablewrap t84w"><table class="t t84"><thead><tr><th>Atualização</th><th>Empresa</th><th>Vaga</th><th>Candidato</th><th>Contato</th><th>Fechamento</th><th>Admissão</th><th>Garantia</th><th>Headhunter</th><th>Remuneração e benefícios</th><th>Saiu?</th>
    ${ROT_CONT84.map((l,i)=>`<th class="c84h">${i+1}º<br><span class="mini">${l.replace(' (admissão)','')}</span></th>`).join('')}<th>Motivo da saída</th></tr></thead>
    <tbody>${lst.slice(0,S.m84lim).map(linha).join('')||'<tr><td colspan="20" class="empty">Ninguém nesses filtros.</td></tr>'}</tbody></table></div>
    ${lst.length>S.m84lim?`<div class="row" style="margin-top:8px"><span class="mini">Mostrando ${S.m84lim} de ${lst.length}</span><button class="btn sm" onclick="S.m84lim+=200;render()">Mostrar mais</button></div>`:''}
    <div class="mini leg84">Contatos: <span class="c84 feito">feito</span> <span class="c84 atr">atrasado</span> <span class="c84 prox">próximos 7 dias</span> <span class="c84 fut">futuro</span> <span class="c84 nao">não feito</span> <span class="c84 enc">encerrado (saiu)</span> · a data é a prevista (admissão + dias) · 💬 tem comentário · passe o mouse para ver.</div>`;
  return filtros+kpis+tab;}

// ---------- ficha ----------
function fichaMon84(id){const r=id?linhasMon84().find(x=>x.id===id):null;if(id&&!r)return;
  S.mon84={id,fonte:r?r.fonte:'m'};const ed=podeEditarMon84(),fin=ehFin84(),vg=r&&r.fonte==='v';
  const x=r||{fin:'',emp:'',vaga:'',cand:'',tel:'',fech:'',adm:'',gar:null,dupla:'',rem:'',saiu:'',motivo:'',macro:'',obs:'',quemFez:'',contatos:[],log:[]};
  const ro=(l,v)=>`<div class="fld"><label>${l}</label><div class="v">${v||'<span class="mini">–</span>'}</div></div>`;
  const inp=(n,l,v,tp,dis)=>`<div class="fld"><label>${l}</label><input class="in" name="${n}" ${tp?`type="${tp}"`:''} value="${esc(v==null?'':v)}" ${dis||!ed?'disabled':''}></div>`;
  const area=(n,l,v,full)=>`<div class="fld"${full?' style="grid-column:1/-1"':''}><label>${l}</label><textarea class="in" name="${n}" rows="2" ${ed?'':'disabled'}>${esc(v||'')}</textarea></div>`;
  const macros=[...new Set(linhasMon84().map(y=>y.macro).filter(Boolean))].sort();
  const pessoas=USERS.filter(u=>u.ativo&&['Master','Recrutador'].includes(u.perfil)).map(u=>primeiroNome(u.nome)).sort();
  const dados=`<h3>Dados</h3><div class="grid3">
    <div class="fld"><label>Atualização <span class="mini">(só o financeiro)</span></label><select class="in" name="fin" ${fin?'':'disabled'}><option value="">–</option>${statusFin84().concat(x.fin&&!statusFin84().includes(x.fin)?[x.fin]:[]).map(o=>`<option ${x.fin===o?'selected':''}>${esc(o)}</option>`).join('')}</select></div>
    ${vg?ro('Empresa contratante',esc(x.emp))+ro('Vaga',esc(x.vaga)+' <span class="mini">'+esc(x.cod||'')+'</span>'):inp('emp','Empresa contratante',x.emp)+inp('vaga','Vaga',x.vaga)}
    ${inp('cand','Candidato',x.cand)}${inp('tel','Contato do candidato',x.tel)}
    ${vg?ro('Data de fechamento',fmtD(x.fech)):inp('fech','Data de fechamento da vaga',x.fech,'date')}
    ${inp('adm','Data de admissão',x.adm,'date')}
    ${vg?ro('Prazo de garantia',x.gar+' dias <span class="mini">(muda no cadastro da vaga)</span>'):`<div class="fld"><label>Prazo de garantia (dias)</label><input class="in" name="gar" list="dlgar84" value="${x.gar==null?'':x.gar}" ${ed?'':'disabled'}><datalist id="dlgar84">${GARANTIAS.map(g=>`<option value="${g}">`).join('')}</datalist></div>`}
    ${vg?ro('Dupla de headhunter',esc(x.dupla)):inp('dupla','Dupla de headhunter',x.dupla)}
    <div class="fld"><label>Saiu?</label><select class="in" name="saiu" ${ed?'':'disabled'}><option value="">–</option>${SAIU84.map(o=>`<option ${x.saiu===o?'selected':''}>${o}</option>`).join('')}</select></div>
    ${area('rem','Remuneração e benefícios',x.rem,1)}${area('motivo','Motivo da saída',x.motivo)}
    <div class="fld"><label>Motivo macro da saída</label><input class="in" name="macro" list="dlmac84" value="${esc(x.macro)}" ${ed?'':'disabled'}><datalist id="dlmac84">${macros.map(m=>`<option value="${esc(m)}">`).join('')}</datalist></div>
    ${area('obs','Observação',x.obs,1)}</div>`;
  const nCont=vg||x.gar!=null?PONTOS79.filter(o=>o<=(x.gar==null?180:x.gar)).length:8;
  const conts=`<h3>Contatos <span class="mini">(o comentário vem sempre do candidato e do cliente)</span></h3>${x.adm?'':'<div class="note">Sem data de admissão: as datas previstas aparecem quando ela for preenchida.</div>'}
   <div class="tablewrap"><table class="t ct84"><thead><tr><th>Contato</th><th>Previsto</th><th>Feito?</th><th>Data do contato</th><th>Quem fez</th><th>Comentário do candidato</th><th>Comentário do cliente</th></tr></thead><tbody>
   ${PONTOS79.slice(0,Math.max(nCont,x.contatos.length)).map((o,i)=>{const c=x.contatos[i]||{},s=stCont84(x.adm?x:{...x,adm:''},i)||{};
     return `<tr><td><b>${i+1}º</b> <span class="mini">${ROT_CONT84[i]}</span>${s.k?`<br><span class="c84 ${s.k}">${s.l}</span>`:''}</td><td>${x.adm?fmtD(somaDias79(x.adm,o)):'–'}</td>
      <td><select class="in" name="c${i}_feito" ${ed?'':'disabled'}><option value="">–</option>${['Sim','Não'].map(v=>`<option ${c.feito===v?'selected':''}>${v}</option>`).join('')}</select></td>
      <td><input class="in" type="date" name="c${i}_data" value="${esc(c.data||'')}" ${ed?'':'disabled'}></td>
      <td><input class="in" name="c${i}_quem" list="dlq84" value="${esc(c.quem||'')}" ${ed?'':'disabled'} style="max-width:120px"></td>
      <td><textarea class="in" name="c${i}_cand" rows="2" ${ed?'':'disabled'}>${esc(c.comCand||'')}</textarea></td><td><textarea class="in" name="c${i}_cli" rows="2" ${ed?'':'disabled'}>${esc(c.comCli||'')}</textarea></td></tr>`;}).join('')}
   </tbody></table></div><datalist id="dlq84">${pessoas.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>${x.quemFez?`<div class="mini">Na planilha, quem fez: ${esc(x.quemFez)}</div>`:''}`;
  const hist=vg?`<div class="mini" style="margin-top:8px">O histórico desta pessoa fica no histórico da vaga ${esc(x.cod||'')}.</div>`
    :(x.log.length?`<details class="mini" style="margin-top:8px"><summary>Histórico (${x.log.length})</summary>${x.log.map(l=>`<div>${esc(l.data)} · ${esc(l.quem||'')}: ${esc(l.txt)}</div>`).join('')}</details>`:'');
  S.modal=()=>`<div class="ov"><div class="mod wide"><div class="modh"><h2>${id?'Monitoramento · '+esc(x.cand):'Nova pessoa no monitoramento'}</h2><button class="x" onclick="S.modal=null;render()">×</button></div>
   <form class="modb" id="fm84" onsubmit="event.preventDefault();salvarMon84()">${dados}${conts}${hist}</form>
   <div class="modf">${id&&!vg&&U().perfil==='Master'?`<button class="btn red" onclick="excluirMon84('${esc(id)}')">Excluir</button>`:''}<span class="sp"></span><button class="btn" onclick="S.modal=null;render()">${ed||fin?'Cancelar':'Fechar'}</button>${ed||fin?`<button class="btn pri" onclick="document.getElementById('fm84').requestSubmit()">Salvar</button>`:''}</div></div></div>`;
  render();}

function salvarMon84(){const fm=document.getElementById('fm84');if(!fm)return;const fd=new FormData(fm),g=k=>fd.has(k)?String(fd.get(k)||'').trim():null;
  const st=S.mon84||{},ed=podeEditarMon84(),fin=ehFin84();
  let alvo,ehV=false,novo=false;
  if(!st.id){if(!g('cand')||!g('emp')){toast('Preencha empresa e candidato');return;}
    alvo={id:'mon_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),origem:'Plataforma',contatos:[],log:[]};novo=true;}
  else{const r=linhasMon84().find(x=>x.id===st.id);if(!r){toast('Essa linha não existe mais');S.modal=null;render();return;}
    ehV=r.fonte==='v';alvo=ehV?r.obj.fechamento:r.obj;}
  const mud=[],put=(campo,val,rot)=>{if(val===null||val===undefined)return;const antes=alvo[campo]==null?'':String(alvo[campo]);if(antes!==String(val)){mud.push(`${rot}: ${antes||'(vazio)'} → ${val||'(vazio)'}`);alvo[campo]=val;}};
  if(fin)put('atualizacaoFin',g('fin'),'atualização');
  if(ed){
    if(ehV){put('nome',g('cand'),'candidato');put('telefone',g('tel'),'contato');put('admissao',g('adm'),'admissão');put('remuneracao',g('rem'),'remuneração e benefícios');
      put('saiu',g('saiu')||'Não','saiu?');put('saiuObs',g('motivo'),'motivo da saída');put('motivoMacro',g('macro'),'motivo macro');put('obsMon',g('obs'),'observação');}
    else{put('empresa',(g('emp')||'').toUpperCase(),'empresa');put('vaga',g('vaga'),'vaga');put('candidato',g('cand'),'candidato');put('contato',g('tel'),'contato');
      put('dataFechamento',g('fech'),'fechamento');put('admissao',g('adm'),'admissão');put('garantiaDias',g('gar')===''?'':(+g('gar')||''),'garantia');put('dupla',g('dupla'),'dupla');
      put('remuneracao',g('rem'),'remuneração e benefícios');put('saiu',g('saiu'),'saiu?');put('motivoSaida',g('motivo'),'motivo da saída');put('motivoMacro',g('macro'),'motivo macro');put('obs',g('obs'),'observação');}
    const cs=(alvo.contatos||[]).map(c=>({...c}));
    for(let i=0;i<8;i++){if(!fd.has(`c${i}_feito`))continue;const c=cs[i]||{n:i+1},nv={feito:g(`c${i}_feito`),data:g(`c${i}_data`),quem:g(`c${i}_quem`),comCand:g(`c${i}_cand`),comCli:g(`c${i}_cli`)};
      if(nv.feito==='Sim'&&!nv.data&&c.feito!=='Sim')nv.data=hojeISO();   // marcou feito sem data: vale a de hoje
      const dif=Object.keys(nv).filter(k=>(c[k]||'')!==nv[k]);if(!dif.length)continue;
      Object.assign(c,nv,{n:i+1});if(nv.feito&&!c.registradoPor)c.registradoPor=U().nome;cs[i]=c;
      mud.push(`${i+1}º contato: `+dif.map(k=>k==='feito'?'feito '+(nv.feito||'–'):k==='data'?'data '+fmtD(nv.data):k==='quem'?'quem fez '+nv.quem:k==='comCand'?'comentário do candidato':'comentário do cliente').join(', '));}
    for(let i=0;i<cs.length;i++)if(!cs[i])cs[i]={n:i+1};
    if(JSON.stringify(cs)!==JSON.stringify(alvo.contatos||[]))alvo.contatos=cs;}
  if(!mud.length&&!novo){S.modal=null;render();return;}
  if(ehV){const v=linhasMon84().find(x=>x.id===st.id).obj;logV(v,'Monitoramento: '+mud.join('; '));}
  else{alvo.log=[{data:agora(),quem:U().nome,txt:novo?'Pessoa incluída no monitoramento':mud.join('; ')},...(alvo.log||[])];if(novo)MONIT.push(alvo);}
  audit(`Monitoramento ${novo?'incluído':'alterado'}: ${alvo.candidato||alvo.nome||''}`);
  S.modal=null;toast('Monitoramento salvo');render();}

function excluirMon84(id){const m=MONIT.find(x=>x.id===id);if(!m)return;
  confirmar(`Excluir <b>${esc(m.candidato||'')}</b> (${esc(m.empresa||'')}) do monitoramento? O registro continua no histórico do servidor.`,()=>{
    MONIT.splice(MONIT.indexOf(m),1);audit(`Monitoramento excluído: ${m.candidato||''} (${m.empresa||''})`);S.modal=null;toast('Excluído do monitoramento');render();});}

// ---------- controle financeiro: lista de status da coluna Atualização ----------
function finMon84(){const l=statusFin84(),pode=ehFin84();
  const linhas=linhasMon84(),cont=s=>linhas.filter(r=>r.fin===s).length;
  return `<div class="panel"><h2>Status da coluna "Atualização"</h2><div class="mini" style="margin-bottom:8px">Só o financeiro (e a Master) muda esta lista e a coluna Atualização de cada pessoa.</div>
   <table class="t" style="max-width:520px"><thead><tr><th>Status</th><th>Pessoas</th>${pode?'<th></th>':''}</tr></thead><tbody>
   ${l.map((s,i)=>`<tr><td>${pode?`<input class="in" value="${esc(s)}" onchange="stFin84(${i},this.value)">`:esc(s)}</td><td>${cont(s)}</td>${pode?`<td><button class="btn sm" onclick="stFin84(${i},null)">Remover</button></td>`:''}</tr>`).join('')}
   </tbody></table>${pode?`<button class="btn sm" style="margin-top:8px" onclick="stFin84(-1,'Novo status')">+ Status</button>`:''}
   <div class="mini" style="margin-top:8px">Remover um status da lista não apaga o que já está nas pessoas: ele continua aparecendo nelas.</div></div>`;}
function stFin84(i,val){if(!ehFin84())return;let c=MONIT.find(m=>m.id===ID_CFG84);
  if(!c){c={id:ID_CFG84,tipo:'config',lista:STATUS_FIN_PADRAO84.slice(),log:[]};MONIT.push(c);}
  const antes=c.lista.slice();
  if(i<0)c.lista.push(val);else if(val===null)c.lista.splice(i,1);else{val=val.trim();if(!val)return;c.lista[i]=val;}
  c.lista.sort((a,b)=>a.localeCompare(b,'pt'));c.log=[{data:agora(),quem:U().nome,txt:`Status do financeiro: ${antes.join(', ')} → ${c.lista.join(', ')}`},...(c.log||[])];
  audit('Status do financeiro no monitoramento alterados');render();}
