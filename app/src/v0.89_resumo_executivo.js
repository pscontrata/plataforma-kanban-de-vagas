// ===================== v0.89: Dashboard › Resumo executivo, metas anuais e vagas para entrar =====================
// Pedido da Gabu (18/12/2026): trazer para a plataforma o BI de fechamento de resultados (Data Studio), que hoje sai
// da planilha de planejamento (aba Cadastro de vagas, aba Meta e aba Vagas para entrar). A partir de 2027 o
// acompanhamento é só aqui. Pode ser apresentado direto da plataforma (botão Apresentar), sem PPT.
// Seções: resumo executivo (com reposição separada e ticket médio), indicador de faturamento (meta x real e desvio
// acumulado), indicador de atingimento do SLA2 (acumulado), fechamento do mês, fechamentos de cada mês, vagas abertas
// (em andamento e em atraso), vagas para entrar, carga por headhunter e resultado por headhunter (potencial x real,
// status das vagas e comissão).
// Regras (as mesmas do BI):
// - Faturamento entra no mês do SLA2 real (fechamento). Vaga cancelada ou paralisada só entra se "Se cancelada:
//   cobrar?" = Sim, no mês da data de encerramento.
// - Atingimento do SLA2 = atingidas ÷ (concluídas + abertas com SLA2 vencido), sem reposição e sem as marcadas como
//   "não vale para atingimento". O status ajustado à mão no cadastro (Atingido/Atrasado) vale também para vaga
//   cancelada ou paralisada: é assim que uma vaga em que o problema foi do cliente conta como atingida.
//   Ano do indicador: o do fechamento (ou do encerramento); se a vaga ainda está aberta, o da data meta do SLA2.
// - Potencial do mês = faturamento das vagas (sem reposição) cuja data meta do SLA2 cai naquele mês.
// - Vagas de teste e vagas internas da PS ficam fora.
// Metas (Configurações › Metas anuais) e vagas para entrar ficam só no servidor (configuração restrita), nunca no código.

const MES89=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESES89=['01','02','03','04','05','06','07','08','09','10','11','12'];
if(!CONFIG.metas89||typeof CONFIG.metas89!=='object')CONFIG.metas89={};
if(!Array.isArray(CONFIG.paraEntrar89))CONFIG.paraEntrar89=[];
S.ex89=S.ex89||{ano:hojeISO().slice(0,4),meses:[hojeISO().slice(5,7)],hh:''};

// ---------- regras ----------
const tipoV89=v=>etapaV(v.etapa).tipo;
const rep89=v=>v.tipoVaga==='Reposição';
const encerrada89=v=>['cancelada','paralisada'].includes(tipoV89(v));
const fora89=v=>/\bteste\b/i.test(semAc((v.titulo||'')+' '+(v.cliente||'')))||/^ps contrata/.test(semAc(v.cliente||''));
const base89=()=>VAGAS.filter(v=>v&&!fora89(v)&&podeVerVaga(v));
const fat89=v=>num(v.faturamento);
const dFat89=v=>v.sla2Real||(encerrada89(v)&&v.cancelCobrar==='Sim'?(v.dataFim||''):'');
const aberta89=v=>tipoV89(v)==='ativa'&&!v.sla2Real;
const atraso89=v=>aberta89(v)&&statusSLA2(v)==='Atrasado';
const stSla89=v=>v.sla2Fixo||statusSLA2(v);
const conc89=v=>!encerrada89(v)&&(tipoV89(v)==='finalizada'||!!v.sla2Real);
const refSla89=v=>v.sla2Real||(encerrada89(v)?v.dataFim:'')||metaSLA2(v)||'';
function sla89(vs,ano){
  const conta=vs.filter(v=>validaSLA(v)&&(!ano||refSla89(v).startsWith(ano))).filter(v=>{
    if(encerrada89(v))return ['Atingido','Atrasado'].includes(v.sla2Fixo);
    return conc89(v)||stSla89(v)==='Atrasado';});
  const at=conta.filter(v=>stSla89(v)==='Atingido').length;
  return {lista:conta,at,den:conta.length,pct:conta.length?at/conta.length*100:null};}
const soma89=l=>l.reduce((s,v)=>s+fat89(v),0);
const daHH89=(v,id)=>v.recrutador===id||(v.apoio||[]).includes(id);
const hhs89=()=>USERS.filter(u=>u.ativo&&['Recrutador','Master'].includes(u.perfil)&&base89().some(v=>daHH89(v,u.id))).sort((a,b)=>primeiroNome(a.nome).localeCompare(primeiroNome(b.nome),'pt'));
// quem aparece em Carga e em Resultado por headhunter (a v0.92 troca por um filtro de pessoas)
function hhsSec89(sec){return hhs89();}
const potencial89=(vs,ym)=>soma89(vs.filter(v=>!rep89(v)&&(metaSLA2(v)||'').startsWith(ym)));
const metaAno89=ano=>CONFIG.metas89[ano]||null;

// ---------- números e gráficos ----------
const r89=n=>'R$ '+(Math.round(n)||0).toLocaleString('pt-BR');
const k89=n=>(n/1000).toLocaleString('pt-BR',{maximumFractionDigits:1});
const pct89=p=>p==null?'–':p.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
const diasAte89=iso=>iso?Math.round((new Date(iso+'T12:00:00')-new Date(hojeISO()+'T12:00:00'))/864e5):null;
// colunas (real) + linha (meta ou potencial), com rótulos e dica ao passar o mouse
function graf89(o){const n=o.lab.length,W=760,top=26,bot=o.sub?44:26,H=o.alt||230,ph=H-top-bot,bw=(W-20)/n;
  const vals=[...o.bar,...(o.lin||[])].filter(x=>x!=null),mx=Math.max(1,...vals);
  const y=v=>top+ph-(v/mx)*ph,cx=i=>10+i*bw+bw/2;
  let s=`<svg class="g89" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'')}">`;
  s+=`<line x1="10" x2="${W-10}" y1="${top+ph}" y2="${top+ph}" class="ax89"/>`;
  o.bar.forEach((v,i)=>{const x=10+i*bw+bw*0.2,w=bw*0.6,h=v?Math.max(2,(v/mx)*ph):0;
    const tip=`${o.lab[i]}: ${o.fmtTip?o.fmtTip(v):v}${o.lin&&o.lin[i]!=null?` · ${o.linNome}: ${o.fmtTip?o.fmtTip(o.lin[i]):o.lin[i]}`:''}${o.sub&&o.sub[i]?' · '+o.sub[i]:''}`;
    s+=`<g class="hb89"><title>${esc(tip)}</title><rect x="${10+i*bw}" y="${top}" width="${bw}" height="${ph}" fill="transparent"/>`;
    if(h)s+=`<path d="M${x},${top+ph} v${-(h-3)} q0,-3 3,-3 h${w-6} q3,0 3,3 v${h-3} z" class="b89"/>`;
    if(v)s+=`<text x="${cx(i)}" y="${top+ph-h-5}" class="vl89">${esc(o.fmt(v))}</text>`;
    s+=`<text x="${cx(i)}" y="${top+ph+15}" class="lb89">${esc(o.lab[i])}</text>`;
    if(o.sub&&o.sub[i])s+=`<text x="${cx(i)}" y="${top+ph+31}" class="sb89">${esc(o.sub[i])}</text>`;
    s+='</g>';});
  if(o.lin){const pts=o.lin.map((v,i)=>v==null?null:[cx(i),y(v)]).filter(Boolean);
    if(pts.length)s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" class="ln89"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" class="pt89"/>`).join('');
    // valor da linha acima do ponto, só quando não encosta no rótulo da coluna
    o.lin.forEach((v,i)=>{if(v==null||!v)return;const yl=y(v),yb=top+ph-(o.bar[i]?Math.max(2,(o.bar[i]/mx)*ph):0)-5;
      if(Math.abs(yl-10-yb)>15)s+=`<text x="${cx(i)}" y="${yl-10}" class="vll89">${esc(o.fmt(v))}</text>`;});}
  s+='</svg>';
  const leg=o.lin?`<div class="lg89"><span><i class="lb"></i>${esc(o.barNome)}</span><span><i class="ll"></i>${esc(o.linNome)}</span></div>`:'';
  const tab=`<details class="tb89"><summary class="mini">Ver em tabela</summary><div class="tablewrap"><table class="t"><tr><th></th>${o.lab.map(l=>`<th>${esc(l)}</th>`).join('')}</tr>
    <tr><td>${esc(o.barNome||'')}</td>${o.bar.map(v=>`<td>${v?esc(o.fmt(v)):'–'}</td>`).join('')}</tr>${o.lin?`<tr><td>${esc(o.linNome)}</td>${o.lin.map(v=>`<td>${v==null?'–':esc(o.fmt(v))}</td>`).join('')}</tr>`:''}
    ${o.sub?`<tr><td>Vagas</td>${o.sub.map(x=>`<td>${esc(x||'–')}</td>`).join('')}</tr>`:''}</table></div></details>`;
  return leg+s+tab;}
// desvio acumulado: abaixo de zero em vermelho, acima em azul
function desvio89(lab,vals){const W=760,H=190,top=22,bot=40,ph=H-top-bot,vv=vals.filter(v=>v!=null),pos=Math.max(0,...vv),neg0=Math.max(0,...vv.map(v=>-v)),tot=Math.max(1,pos+neg0);
  const mid=top+ph*(pos/tot)+(pos?0:4),esc89=ph/tot,bw=(W-20)/lab.length;
  let s=`<svg class="g89" viewBox="0 0 ${W} ${H}" role="img" aria-label="Desvio acumulado por mês"><line x1="10" x2="${W-10}" y1="${mid}" y2="${mid}" class="ax89"/>`;
  vals.forEach((v,i)=>{const cx=10+i*bw+bw/2;s+=`<text x="${cx}" y="${H-4}" class="lb89">${esc(lab[i])}</text>`;if(v==null)return;
    const h=Math.max(2,Math.abs(v)*esc89*0.86),neg=v<0;
    s+=`<g><title>${esc(lab[i])}: desvio acumulado ${k89(v)} mil</title><rect x="${10+i*bw+bw*0.2}" y="${neg?mid:mid-h}" width="${bw*0.6}" height="${h}" rx="2" class="${neg?'dn89':'dp89'}"/>
      <text x="${cx}" y="${neg?mid+h+13:mid-h-5}" class="vl89">${k89(v)}</text></g>`;});
  return s+'</svg>';}
const kpi89=(rot,val,sub,cls,tip)=>`<div class="k89 ${cls||''}" ${tip?`title="${esc(tip)}"`:''}><div class="kl89">${rot}</div><div class="kv89">${val}</div>${sub?`<div class="ks89">${sub}</div>`:''}</div>`;
const tabVagas89=(l,cols)=>l.length?`<div class="tablewrap"><table class="t t89"><tr>${cols.map(c=>`<th class="${c[2]||''}">${c[0]}</th>`).join('')}</tr>
  ${l.map(v=>`<tr class="click" onclick="abrirFormVaga('${v.id}')">${cols.map(c=>`<td class="${c[2]||''}">${c[1](v)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<div class="mini vz89">Nenhuma vaga.</div>';
const nomeV89=v=>`<b>${esc(v.titulo)}</b> <span class="mini">${esc(cod(v))}</span>${rep89(v)?' <span class="badge b-duv">Reposição</span>':''}${encerrada89(v)&&dFat89(v)?' <span class="badge b-neu">Cancelada com cobrança</span>':''}`;
const hhTxt89=v=>esc([v.recrutador,...(v.apoio||[])].filter((x,i,a)=>x&&a.indexOf(x)===i).map(id=>primeiroNome(uNome(id))).join(', '));

// ---------- seções ----------
function secoes89(){
  const ano=S.ex89.ano,vs=base89();vs.forEach(normalizaVaga);
  const mAtual=ano===hojeISO().slice(0,4)?+hojeISO().slice(5,7):12;
  const fech=vs.filter(v=>dFat89(v).startsWith(ano)),porMes=MESES89.map(m=>fech.filter(v=>dFat89(v).slice(5,7)===m));
  const fatMes=porMes.map(soma89),fatAno=soma89(fech);
  const novas=fech.filter(v=>!rep89(v)&&!encerrada89(v)),reps=fech.filter(rep89),cobr=fech.filter(encerrada89);
  const ticket=novas.filter(v=>fat89(v)>0).length?soma89(novas)/novas.filter(v=>fat89(v)>0).length:0;
  const abertas=vs.filter(v=>aberta89(v)&&!rep89(v)),atr=abertas.filter(atraso89),and=abertas.filter(v=>!atraso89(v)),repAb=vs.filter(v=>aberta89(v)&&rep89(v));
  const perd=vs.filter(v=>statusFinal(v)==='Perda'&&(v.dataFim||'').startsWith(ano));
  const ent=CONFIG.paraEntrar89.filter(e=>e.colocar==='Sim'),fatEnt=ent.reduce((s,e)=>s+num(e.fat),0);
  const subMes=porMes.map(l=>l.length?`${l.length} vaga${l.length>1?'s':''}${l.filter(rep89).length?` · ${l.filter(rep89).length} rep.`:''}`:'');
  const pot=MESES89.map(m=>potencial89(vs,ano+'-'+m));
  const S1=`${kpis89([
    kpi89('Fechadas no ano',r89(fatAno),`${fech.length} vagas: ${novas.length} novas · ${reps.length} reposição${cobr.length?` · ${cobr.length} cancelada${cobr.length>1?'s':''} com cobrança`:''}`,'dest','Vagas com fechamento (SLA2 real) no ano. Reposição não fatura.'),
    kpi89('Ticket médio',r89(ticket),'por vaga nova fechada (sem reposição)','','Faturamento das vagas novas ÷ vagas novas fechadas com faturamento'),
    kpi89('Abertas',r89(soma89(abertas)),`${abertas.length} vagas: ${and.length} em andamento · ${atr.length} em atraso`),
    kpi89('Em atraso',r89(soma89(atr)),`${atr.length} vaga${atr.length===1?'':'s'}`,atr.length?'alerta':''),
    kpi89('Para entrar',fatEnt?r89(fatEnt):'–',`${ent.length} vaga${ent.length===1?'':'s'}`),
    kpi89('Perdidas no ano',r89(soma89(perd)),`${perd.length} vaga${perd.length===1?'':'s'}`),
    kpi89('Reposição',`${reps.length} fechada${reps.length===1?'':'s'}`,`${repAb.length} aberta${repAb.length===1?'':'s'} · não faturam`)])}
   <h3 class="h89">Faturamento por mês de fechamento <span class="mini">(colunas: realizado · linha: potencial do mês, pela data meta do SLA2)</span></h3>
   ${graf89({lab:MES89,bar:fatMes,lin:pot,barNome:'Realizado',linNome:'Potencial do mês',fmt:k89,fmtTip:r89,sub:subMes,aria:'Faturamento por mês',alt:250})}`;
  // 2. faturamento
  const mt=metaAno89(ano),mf=mt&&Array.isArray(mt.fat)?mt.fat.map(x=>+x||0):null;
  let S2;
  if(!mf)S2=`<div class="note">Sem meta de faturamento para ${esc(ano)}. ${P('config')?`<a href="#" onclick="S.view='config';S.cfg='metas';S.metaAno89='${esc(ano)}';render();return false">Lançar em Configurações › Metas anuais</a>`:'A Master lança em Configurações › Metas anuais.'}</div>
    ${graf89({lab:MES89,bar:fatMes,barNome:'Realizado (mil)',fmt:k89,fmtTip:r89,aria:'Faturamento realizado por mês'})}`;
  else{const metaAteAgora=mf.slice(0,mAtual).reduce((a,b)=>a+b,0),realAte=fatMes.slice(0,mAtual).reduce((a,b)=>a+b,0),metaAno=mf.reduce((a,b)=>a+b,0);
    let acc=0;const dev=MESES89.map((m,i)=>{if(i>=mAtual)return null;acc+=fatMes[i]-mf[i];return acc;});
    const tri=[0,1,2,3].map(t=>{const mm=mf.slice(t*3,t*3+3).reduce((a,b)=>a+b,0),rr=fatMes.slice(t*3,t*3+3).reduce((a,b)=>a+b,0);return {t:t+1,mm,rr,pc:mm?rr/mm*100:null,d:rr-mm,fut:t*3>=mAtual};});
    S2=`${kpis89([kpi89('Meta do ano',r89(metaAno)),kpi89(`Meta até ${MES89[mAtual-1]}`,r89(metaAteAgora)),kpi89('Realizado',r89(realAte),pct89(metaAteAgora?realAte/metaAteAgora*100:null)+' da meta até agora','dest'),
      kpi89('Desvio acumulado',r89(realAte-metaAteAgora),'',realAte<metaAteAgora?'alerta':'bom'),kpi89('Falta para a meta do ano',r89(Math.max(0,metaAno-fatAno)),pct89(metaAno?fatAno/metaAno*100:null)+' da meta anual')])}
     <h3 class="h89">Meta x realizado por mês <span class="mini">(em mil)</span></h3>
     ${graf89({lab:MES89,bar:fatMes,lin:mf,barNome:'Realizado',linNome:'Meta',fmt:k89,fmtTip:r89,aria:'Meta e realizado por mês'})}
     <h3 class="h89">Desvio acumulado por mês <span class="mini">(em mil)</span></h3>${desvio89(MES89,dev)}
     <div class="tablewrap"><table class="t t89 tri89"><tr><th>Trimestre</th><th class="n">Meta</th><th class="n">Realizado</th><th class="n">Atingimento</th><th class="n">Desvio</th></tr>
      ${tri.map(q=>`<tr class="${q.fut?'fut89':''}"><td>${q.t}º trimestre</td><td class="n">${r89(q.mm)}</td><td class="n">${r89(q.rr)}</td><td class="n">${pct89(q.pc)}</td><td class="n ${q.d<0?'neg89':''}">${r89(q.d)}</td></tr>`).join('')}</table></div>`;}
  // 3. SLA2
  const sl=sla89(vs,ano),metaSla=mt&&mt.sla!=null&&mt.sla!==''?+mt.sla:80,ok=sl.pct!=null&&sl.pct>=metaSla;
  const S3=`<div class="sla89"><div class="sr89"><span class="sn89">Meta</span><span class="sbar89"><i class="m" style="width:${metaSla}%"></i></span><b>${pct89(metaSla)}</b></div>
     <div class="sr89"><span class="sn89">Realizado</span><span class="sbar89"><i class="${ok?'ok':'ruim'}" style="width:${Math.min(100,sl.pct||0)}%"></i></span><b>${pct89(sl.pct)}</b></div></div>
   ${kpis89([kpi89('Vagas na conta',sl.den,'concluídas + abertas com SLA2 vencido'),kpi89('Atingidas',sl.at,'',ok?'bom':''),kpi89('Atrasadas',sl.den-sl.at,'',sl.den-sl.at?'alerta':'')])}
   <div class="mini">Atingimento do SLA2 acumulado no ano: atingidas ÷ (concluídas + abertas com SLA2 vencido). Reposição e vagas marcadas como "não vale para atingimento" ficam fora. O status ajustado à mão no cadastro vale também para vaga cancelada (ex.: problema do cliente, a PS entregou).</div>
   <details class="tb89"><summary class="mini">Ver as ${sl.den} vagas da conta</summary>${tabVagas89(sl.lista.slice().sort((a,b)=>refSla89(a).localeCompare(refSla89(b))),[['Vaga',nomeV89],['Cliente',v=>esc(v.cliente)],['Headhunter',hhTxt89,'mini'],['SLA2 meta',v=>fmtD(metaSLA2(v))],['Fechamento',v=>fmtD(v.sla2Real||v.dataFim)],['Status',v=>stBadge(stSla89(v))+(v.sla2Fixo?' <span class="mini">ajustado</span>':'')]])}</details>`;
  // 4. fechamento do mês
  const ms=S.ex89.meses.length?S.ex89.meses:[hojeISO().slice(5,7)],lm=fech.filter(v=>ms.includes(dFat89(v).slice(5,7))).sort((a,b)=>dFat89(a).localeCompare(dFat89(b)));
  const cols4=[['Mês',v=>MES89[+dFat89(v).slice(5,7)-1]],['Vaga',nomeV89],['Cliente',v=>esc(v.cliente)],['Headhunter',hhTxt89,'mini'],['Status do SLA2',v=>stBadge(stSla89(v))],['Faturamento',v=>fat89(v)?r89(fat89(v)):'–','n']];
  const S4=`<div class="row89">${MESES89.map((m,i)=>`<button class="chip89 ${ms.includes(m)?'on':''}" onclick="mes89('${m}')">${MES89[i]}</button>`).join('')}<span class="mini">clique para escolher um ou mais meses</span></div>
   ${kpis89([kpi89('Total realizado',r89(soma89(lm)),`${lm.length} vaga${lm.length===1?'':'s'}${lm.filter(rep89).length?` · ${lm.filter(rep89).length} de reposição`:''}`,'dest')])}${tabVagas89(lm,cols4)}`;
  // 5. cada mês
  const S5=`<div class="meses89">${porMes.map((l,i)=>i>=mAtual&&!l.length?'':`<div class="mc89"><div class="mh89"><b>${MES89[i]}</b><span>${r89(soma89(l))}</span><span class="mini">${l.length} vaga${l.length===1?'':'s'}${l.filter(rep89).length?` · ${l.filter(rep89).length} rep.`:''}</span></div>
     ${tabVagas89(l.slice().sort((a,b)=>fat89(a)-fat89(b)),[['Vaga',nomeV89],['Cliente',v=>esc(v.cliente),'mini'],['SLA2',v=>stBadge(stSla89(v))],['Faturamento',v=>fat89(v)?r89(fat89(v)):'–','n']])}</div>`).join('')}</div>`;
  // 6. abertas
  const colsA=[['Vaga',nomeV89],['Cliente',v=>esc(v.cliente)],['Headhunter',hhTxt89,'mini'],['SLA1',v=>fmtD(metaSLA1(v))],['SLA2',v=>fmtD(metaSLA2(v))],['Dias p/ SLA2',v=>{const d=diasAte89(metaSLA2(v));return d==null?'–':d;},'n'],['Faturamento',v=>fat89(v)?r89(fat89(v)):'–','n']];
  const ordA=l=>l.slice().sort((a,b)=>(metaSLA2(a)||'').localeCompare(metaSLA2(b)||''));
  const S6=`${kpis89([kpi89('Em andamento',and.length,r89(soma89(and)),'dest'),kpi89('Em atraso',atr.length,r89(soma89(atr)),atr.length?'alerta':'bom'),kpi89('Reposição aberta',repAb.length,'não fatura')])}
   <h3 class="h89">Em andamento</h3>${tabVagas89(ordA(and),colsA)}<h3 class="h89 r89">Em atraso</h3>${tabVagas89(ordA(atr),colsA)}
   ${repAb.length?`<h3 class="h89">Reposição aberta</h3>${tabVagas89(ordA(repAb),colsA)}`:''}`;
  // 7. para entrar
  const ag=CONFIG.paraEntrar89.filter(e=>e.colocar==='Aguardando');
  const tabE=l=>l.length?`<div class="tablewrap"><table class="t t89"><tr><th>Vaga</th><th>Cliente</th><th>Headhunter</th><th>Previsão</th><th class="n">Faturamento</th></tr>${l.map(e=>`<tr><td><b>${esc(e.vaga||'–')}</b>${e.obs?`<div class="mini">${esc(e.obs)}</div>`:''}</td><td>${esc(e.cliente||'')}</td><td class="mini">${esc(e.hh||'')}</td><td class="mini">${esc(e.mes||'')}</td><td class="n">${num(e.fat)?r89(num(e.fat)):'–'}</td></tr>`).join('')}</table></div>`:'<div class="mini vz89">Nenhuma.</div>';
  const S7=`<div class="row89">${kpis89([kpi89('Para entrar',ent.length,fatEnt?r89(fatEnt)+' previsto':'faturamento ainda em branco','dest')])}<span class="sp"></span>${P('config')?`<button class="btn sm" onclick="editarEntrar89()">Editar a lista</button>`:''}</div>
   ${tabE(ent)}${ag.length?`<details class="tb89"><summary class="mini">Mapeadas, ainda sem previsão de entrar (${ag.length})</summary>${tabE(ag)}</details>`:''}
   <div class="mini">A lista muda muito: a Master mantém em "Editar a lista". "Sim" entra aqui e na conta; "Aguardando" fica só mapeada; "Não" sai da apresentação.</div>`;
  // 8. carga por headhunter
  const hs=hhsSec89('carga').filter(u=>vs.some(v=>daHH89(v,u.id)&&aberta89(v))||CONFIG.paraEntrar89.some(e=>e.colocar!=='Não'&&semAc(e.hh||'').includes(semAc(primeiroNome(u.nome)))));
  const S8=hs.length?`<div class="cap89">${hs.map(u=>{const pn=primeiroNome(u.nome),ab=vs.filter(v=>daHH89(v,u.id)&&aberta89(v)),at=ab.filter(atraso89),an=ab.filter(v=>!atraso89(v));
     const en=CONFIG.paraEntrar89.filter(e=>e.colocar!=='Não'&&semAc(e.hh||'').includes(semAc(pn)));
     return `<div class="hc89"><div class="hn89">${esc(pn)}</div>${kpis89([kpi89('Em andamento',an.length,r89(soma89(an))),kpi89('Em atraso',at.length,r89(soma89(at)),at.length?'alerta':''),kpi89('Para entrar',en.length,en.filter(e=>e.colocar==='Sim').length+' confirmada(s)')])}
       ${tabVagas89(ordA(ab),[['Vaga',v=>`<b>${esc(v.titulo)}</b>${atraso89(v)?' <span class="badge b-nao">Atraso</span>':''}`],['Cliente',v=>esc(v.cliente),'mini'],['SLA2',v=>fmtD(metaSLA2(v)),'mini']])}
       ${en.length?`<div class="mini" style="margin-top:6px"><b>Para entrar:</b> ${en.map(e=>esc(e.vaga)+(e.colocar==='Aguardando'?' (aguardando)':'')).join(' · ')}</div>`:''}</div>`;}).join('')}</div>
     <div class="mini">Vagas abertas de cada headhunter (titular ou apoio) e as que estão para entrar com o nome dela, para ver a carga antes de distribuir.</div>`:'<div class="mini vz89">Nenhuma vaga aberta.</div>';
  // 9. resultado por headhunter
  const lista=hhsSec89('res');if(!lista.some(u=>u.id===S.ex89.hh))S.ex89.hh='';const fin=P('financeiro');
  const linhaHH=(rot,l)=>{const fe=l.filter(v=>dFat89(v).startsWith(ano)),ab=l.filter(aberta89),at=ab.filter(atraso89),s=sla89(l,ano),com=fe.filter(v=>comissaoFinal(v)==='Sim'&&!rep89(v)).reduce((a,v)=>a+valorComissao(v),0);
    return `<tr class="${rot.cls||''}" ${rot.id?`onclick="S.ex89.hh='${rot.id}';render()" style="cursor:pointer"`:''}><td><b>${esc(rot.n)}</b></td><td class="n">${r89(soma89(fe))}<div class="mini">${fe.length} fechada(s)</div></td><td class="n">${r89(soma89(ab.filter(v=>!atraso89(v))))}<div class="mini">${ab.length-at.length} em andamento</div></td><td class="n">${r89(soma89(at))}<div class="mini">${at.length} em atraso</div></td><td class="n">${pct89(s.pct)}<div class="mini">${s.at} de ${s.den}</div></td>${fin?`<td class="n">${r89(com)}</td>`:''}</tr>`;};
  const geral=`<div class="tablewrap"><table class="t t89 hh89"><tr><th></th><th class="n">Fechadas no ano</th><th class="n">Em andamento</th><th class="n">Em atraso</th><th class="n">Atingimento SLA2</th>${fin?'<th class="n">Comissão (sim)</th>':''}</tr>
    ${linhaHH({n:'Geral',cls:'g89r'},vs)}${lista.map(u=>linhaHH({n:primeiroNome(u.nome),id:u.id,cls:S.ex89.hh===u.id?'on89':''},vs.filter(v=>daHH89(v,u.id)))).join('')}</table></div>`;
  let det='';const u=lista.find(x=>x.id===S.ex89.hh);
  if(u){const l=vs.filter(v=>daHH89(v,u.id)),doAno=l.filter(v=>dFat89(v).startsWith(ano)||aberta89(v)||refSla89(v).startsWith(ano));
    const fm=MESES89.map(m=>soma89(l.filter(v=>dFat89(v).startsWith(ano+'-'+m)))),pm=MESES89.map(m=>potencial89(l,ano+'-'+m));
    const cont={};doAno.forEach(v=>{let s=stSla89(v);if(encerrada89(v))s=statusFinal(v);if(aberta89(v)&&s==='Atingido')s='Em andamento';cont[s]=(cont[s]||0)+1;});
    const fe=doAno.filter(v=>dFat89(v).startsWith(ano)&&!rep89(v)),cs=fe.filter(v=>comissaoFinal(v)==='Sim'),cn=fe.filter(v=>comissaoFinal(v)!=='Sim');
    det=`<h3 class="h89">${esc(primeiroNome(u.nome))}: potencial x realizado por mês</h3>${graf89({lab:MES89,bar:fm,lin:pm,barNome:'Realizado',linNome:'Potencial do mês',fmt:k89,fmtTip:r89,aria:'Potencial e realizado por mês'})}
     <div class="grid2"><div><h3 class="h89">Status das vagas no ano</h3>${Object.entries(cont).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="sl89r">${stBadge(k)}<span class="sbar89"><i class="m" style="width:${n/Math.max(...Object.values(cont))*100}%"></i></span><b>${n}</b></div>`).join('')||'<div class="mini">Nenhuma.</div>'}</div>
      ${fin?`<div><h3 class="h89">Comissão das vagas fechadas no ano</h3>${kpis89([kpi89('Com comissão',r89(cs.reduce((a,v)=>a+valorComissao(v),0)),cs.length+' vaga(s)','bom'),kpi89('Sem comissão',r89(cn.reduce((a,v)=>a+valorComissao(v),0)),cn.length+' vaga(s) · o que poderia ter sido','alerta')])}</div>`:''}</div>
     <h3 class="h89">Todas as vagas de ${esc(primeiroNome(u.nome))} no ano</h3>${tabVagas89(doAno.slice().sort((a,b)=>refSla89(a).localeCompare(refSla89(b))),[['Vaga',nomeV89],['Cliente',v=>esc(v.cliente),'mini'],['Status',v=>stBadge(encerrada89(v)?statusFinal(v):aberta89(v)?(atraso89(v)?'Atrasado':'Em andamento'):stSla89(v))],['Fechamento',v=>fmtD(dFat89(v)),'mini'],['Faturamento',v=>fat89(v)?r89(fat89(v)):'–','n'],
       ...(fin?[['Comissão',v=>rep89(v)?'–':r89(valorComissao(v)),'n'],['Pagar?',v=>rep89(v)||aberta89(v)?'<span class="mini">–</span>':comissaoFinal(v)==='Sim'?'<span class="badge b-sim">Sim</span>':`<span class="badge ${comissaoFinal(v)==='Não'?'b-nao':'b-duv'}">${esc(comissaoFinal(v))}</span>`]]:[])])}`;}
  const S9=`${geral}<div class="mini">Clique numa headhunter para ver o quadro dela. Conta a vaga em que ela é titular ou apoio. Comissão: ${fin?'percentual do cadastro (2,5% até duas headhunters na vaga); reposição não gera comissão.':''}</div>${det}`;
  // 10. outros indicadores lançados nas metas
  const outros=(mt&&Array.isArray(mt.outros)?mt.outros:[]).filter(o=>o&&o.nome);
  const S10=outros.length?outros.map(o=>{const u=o.unidade||'nº',f=x=>u==='R$'?k89(x):String(x).replace('.',',');
    return `<h3 class="h89">${esc(o.nome)} <span class="mini">(${esc(u==='R$'?'R$ mil':u)})</span></h3>${graf89({lab:MES89,bar:(o.real||[]).map(x=>+x||0).concat(Array(12).fill(0)).slice(0,12),lin:(o.meta||[]).map(x=>x===''||x==null?null:+x).concat(Array(12).fill(null)).slice(0,12),barNome:'Realizado',linNome:'Meta',fmt:f,fmtTip:f,aria:o.nome})}`;}).join(''):'';
  return [['Resumo executivo',S1],['Indicador de faturamento',S2],['Indicador: atingimento do SLA2 acumulado',S3],['Fechamento do mês',S4],['Fechamentos de cada mês',S5],['Vagas abertas',S6],['Vagas para entrar',S7],['Carga por headhunter',S8],['Resultado por headhunter',S9],...(S10?[['Outros indicadores',S10]]:[])];}
const kpis89=l=>`<div class="ks89w">${l.join('')}</div>`;
function mes89(m){const l=S.ex89.meses;S.ex89.meses=l.includes(m)?l.filter(x=>x!==m):l.concat(m).sort();render();}

function vExec89(){
  if(!P('financeiro'))return '<div class="empty">O resumo executivo é da Master e do financeiro.</div>';
  const anos=[...new Set([hojeISO().slice(0,4),...Object.keys(CONFIG.metas89),...base89().map(v=>dFat89(v).slice(0,4)).filter(Boolean)])].sort().reverse();
  const sec=secoes89();
  const topo=`<div class="row89 topo89"><label class="mini">Ano</label><select class="in" style="max-width:110px" onchange="S.ex89.ano=this.value;render()">${anos.map(a=>`<option ${a===S.ex89.ano?'selected':''}>${a}</option>`).join('')}</select>
    <span class="mini">${sec.length} seções · dados do cadastro de vagas, atualizados agora</span><span class="sp"></span>
    <button class="btn pri" onclick="S.pres89=0;render()">Apresentar</button></div>`;
  const nav=`<div class="nav89">${sec.map((s,i)=>`<a href="#s89_${i}" onclick="document.getElementById('s89_${i}').scrollIntoView({behavior:'smooth'});return false">${esc(s[0])}</a>`).join('')}</div>`;
  return topo+nav+sec.map((s,i)=>`<section class="s89" id="s89_${i}"><h2 class="t89h"><span class="lz89"></span>${esc(s[0])} <span class="mini">${esc(S.ex89.ano)}</span></h2>${s[1]}</section>`).join('');}

// modo apresentação: uma seção por tela, setas do teclado, Esc sai
function pres89(){if(S.pres89==null)return '';const sec=secoes89(),i=Math.max(0,Math.min(sec.length-1,S.pres89));S.pres89=i;
  return `<div class="pr89"><div class="prh89"><span class="lz89"></span><b>${esc(sec[i][0])}</b><span class="mini">${esc(S.ex89.ano)} · ${i+1} de ${sec.length}</span><span class="sp"></span>
    <button class="btn sm" ${i?'':'disabled'} onclick="S.pres89--;render()">‹ Anterior</button><button class="btn sm" ${i<sec.length-1?'':'disabled'} onclick="S.pres89++;render()">Próxima ›</button><button class="btn sm" onclick="S.pres89=null;render()">Sair (Esc)</button></div>
    <div class="prb89"><section class="s89">${sec[i][1]}</section></div></div>`;}
document.addEventListener('keydown',e=>{if(S.pres89==null||S.modal)return;const t=e.target&&e.target.tagName;if(['INPUT','TEXTAREA','SELECT'].includes(t))return;
  if(e.key==='Escape'){S.pres89=null;render();}else if(e.key==='ArrowRight'||e.key==='PageDown'){S.pres89++;render();}else if(e.key==='ArrowLeft'||e.key==='PageUp'){S.pres89=Math.max(0,S.pres89-1);render();}});

// ---------- subaba no Dashboard ----------
(function(){const _vd=vDash;
  vDash=function(){
    if(S.dtab==='exec'){S.dtab='plan';let h;try{h=_vd.apply(this,arguments);}finally{S.dtab='exec';}
      const i=h.indexOf('<div class="tabs"');const j=h.indexOf('</div>',i);
      const tabs=h.slice(i,j).replace(/class="on"/g,'class=""')+'</div>';
      return h.slice(0,i)+addTab89(tabs)+vExec89()+pres89();}
    const h=_vd.apply(this,arguments);return h.replace(/(<div class="tabs"[^>]*>)/,m=>m+btn89());};
  const btn89=()=>P('financeiro')?`<button class="${S.dtab==='exec'?'on':''}" onclick="S.dtab='exec';render()">Resumo executivo</button>`:'';
  const addTab89=t=>t.replace(/(<div class="tabs"[^>]*>)/,m=>m+btn89());})();

// ---------- vagas para entrar: edição (Master) ----------
const COLOCAR89=['Sim','Aguardando','Não'];
function editarEntrar89(){if(!P('config'))return;
  const linha=(e,i)=>`<tr data-id="${esc(e.id||'')}"><td><select class="in" name="colocar">${COLOCAR89.map(o=>`<option ${e.colocar===o?'selected':''}>${o}</option>`).join('')}</select></td>
    <td><input class="in" name="vaga" value="${esc(e.vaga||'')}"></td><td><input class="in" name="cliente" value="${esc(e.cliente||'')}"></td>
    <td><input class="in" name="hh" list="dlhh89" value="${esc(e.hh||'')}" style="max-width:130px"></td><td><input class="in" name="fat" value="${esc(e.fat||'')}" style="max-width:110px" placeholder="em branco"></td>
    <td><input class="in" name="mes" value="${esc(e.mes||'')}" style="max-width:110px"></td><td><input class="in" name="obs" value="${esc(e.obs||'')}"></td>
    <td><button type="button" class="btn sm" title="Tirar da lista" onclick="this.closest('tr').remove()">×</button></td></tr>`;
  window.__linha89=()=>linha({colocar:'Aguardando'});
  const pessoas=USERS.filter(u=>u.ativo&&['Master','Recrutador'].includes(u.perfil)).map(u=>primeiroNome(u.nome)).sort();
  const ord=CONFIG.paraEntrar89.slice().sort((a,b)=>COLOCAR89.indexOf(a.colocar)-COLOCAR89.indexOf(b.colocar)||String(a.vaga).localeCompare(String(b.vaga),'pt'));
  S.modal=()=>`<div class="ov"><div class="mod wide"><div class="modh"><h2>Vagas para entrar</h2><button class="x" onclick="S.modal=null;render()">×</button></div>
    <div class="modb"><div class="mini" style="margin-bottom:8px">"Sim": está para entrar e aparece no resumo. "Aguardando": mapeada, ainda sem previsão. "Não": fica guardada, fora da apresentação. O faturamento pode ficar em branco.</div>
     <div class="tablewrap"><table class="t ed89"><thead><tr><th>Colocar?</th><th>Vaga</th><th>Cliente</th><th>Headhunter</th><th>Faturamento</th><th>Previsão</th><th>Observação</th><th></th></tr></thead><tbody id="tb89">${ord.map(linha).join('')}</tbody></table></div>
     <datalist id="dlhh89">${pessoas.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>
     <button class="btn sm" style="margin-top:8px" onclick="document.getElementById('tb89').insertAdjacentHTML('beforeend',__linha89())">+ Vaga para entrar</button></div>
    <div class="modf"><span class="sp"></span><button class="btn" onclick="S.modal=null;render()">Cancelar</button><button class="btn pri" onclick="salvarEntrar89()">Salvar</button></div></div></div>`;
  render();}
function salvarEntrar89(){const trs=[...document.querySelectorAll('#tb89 tr')];
  const antes=new Map(CONFIG.paraEntrar89.map(e=>[e.id,e]));const nova=[],mud=[];
  trs.forEach(tr=>{const g=n=>(tr.querySelector(`[name=${n}]`).value||'').trim();const d={colocar:g('colocar'),vaga:g('vaga'),cliente:g('cliente'),hh:g('hh'),fat:g('fat'),mes:g('mes'),obs:g('obs')};
    if(!d.vaga&&!d.cliente)return;const id=tr.dataset.id,a=id&&antes.get(id);
    if(a){const dif=Object.keys(d).filter(k=>(a[k]||'')!==d[k]);const e=Object.assign({},a,d);if(dif.length){e.log=[{data:agora(),quem:U().nome,txt:dif.map(k=>`${k}: ${a[k]||'(vazio)'} → ${d[k]||'(vazio)'}`).join('; ')},...(a.log||[])];mud.push(`${d.vaga} (${d.cliente}): ${dif.join(', ')}`);}nova.push(e);antes.delete(id);}
    else{nova.push(Object.assign({id:'pe_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),criado:agora(),criadoPor:U().nome,log:[{data:agora(),quem:U().nome,txt:'Incluída na lista'}]},d));mud.push(`nova: ${d.vaga} (${d.cliente})`);}});
  const fim=()=>{CONFIG.paraEntrar89=nova;audit('Vagas para entrar: '+mud.join(' · '));S.modal=null;toast('Lista salva');render();};
  const tiradas=[...antes.values()];tiradas.forEach(e=>mud.push(`tirada: ${e.vaga} (${e.cliente})`));
  if(!mud.length){S.modal=null;render();return;}
  if(tiradas.length)confirmar(`Tirar da lista: <b>${tiradas.map(e=>esc(e.vaga)).join(', ')}</b>? Fica registrado na auditoria.`,fim);else fim();}

// ---------- Configurações › Metas anuais ----------
function cMetas89(){const anoH=+hojeISO().slice(0,4);S.metaAno89=S.metaAno89||String(anoH);const a=S.metaAno89,m=CONFIG.metas89[a];
  const anos=[...new Set([...Object.keys(CONFIG.metas89),String(anoH),String(anoH+1)])].sort();
  const sel=`<select class="in" style="max-width:110px" onchange="S.metaAno89=this.value;render()">${anos.map(x=>`<option ${x===a?'selected':''}>${x}</option>`).join('')}</select>`;
  const ant=CONFIG.metas89[String(+a-1)];
  if(!m)return `<div class="panel"><h2>Metas anuais</h2><div class="row89">${sel}</div><div class="note">Ainda não há metas para ${esc(a)}.</div>
    <div class="row89"><button class="btn pri" onclick="criarMeta89('${a}',false)">Criar metas de ${esc(a)}</button>${ant?`<button class="btn" onclick="criarMeta89('${a}',true)">Copiar as de ${+a-1} como base</button>`:''}</div></div>`;
  const inp=(path,v,w)=>`<input class="in m89" style="width:${w||84}px" value="${v==null?'':esc(String(v).replace('.',','))}" onchange="metaSet89('${a}','${path}',this.value)">`;
  const tot=(m.fat||[]).reduce((s,x)=>s+(+x||0),0);
  const outros=(m.outros||[]).map((o,i)=>`<tr><td><input class="in" value="${esc(o.nome||'')}" placeholder="Nome do indicador" onchange="metaSet89('${a}','outros.${i}.nome',this.value)">
      <select class="in" onchange="metaSet89('${a}','outros.${i}.unidade',this.value)">${['nº','%','R$'].map(u=>`<option ${(o.unidade||'nº')===u?'selected':''}>${u}</option>`).join('')}</select>
      <button class="btn sm" onclick="metaTirar89('${a}',${i})">Tirar</button></td><td class="mini">Meta<br>Realizado</td>${MESES89.map((_,j)=>`<td>${inp(`outros.${i}.meta.${j}`,(o.meta||[])[j],70)}<br>${inp(`outros.${i}.real.${j}`,(o.real||[])[j],70)}</td>`).join('')}</tr>`).join('');
  return `<div class="panel"><h2>Metas anuais</h2><div class="row89">${sel}<span class="mini">Lançadas uma vez por ano; o resumo executivo compara com o realizado. Cada mudança fica no histórico.</span></div>
   <div class="tablewrap"><table class="t ed89"><tr><th>Indicador</th><th></th>${MES89.map(x=>`<th>${x}</th>`).join('')}<th>Ano</th></tr>
    <tr><td><b>Faturamento</b><div class="mini">R$ por mês</div></td><td class="mini">Meta</td>${MESES89.map((_,j)=>`<td>${inp('fat.'+j,(m.fat||[])[j])}</td>`).join('')}<td id="tot89"><b>${r89(tot)}</b></td></tr>
    <tr><td><b>Atingimento do SLA2</b><div class="mini">% acumulado no ano</div></td><td class="mini">Meta</td><td colspan="13">${inp('sla',m.sla,70)} %</td></tr>
    ${outros}</table></div>
   <div class="row89"><button class="btn sm" onclick="metaNovo89('${a}')">+ Outro indicador</button><span class="mini">Indicador novo (só deste ano): meta e realizado lançados à mão, aparecem em "Outros indicadores" no resumo.</span></div>
   ${(m.log||[]).length?`<details class="mini" style="margin-top:8px"><summary>Histórico (${m.log.length})</summary>${m.log.slice(0,60).map(l=>`<div>${esc(l.data)} · ${esc(l.quem||'')}: ${esc(l.txt)}</div>`).join('')}</details>`:''}</div>`;}
function metaLog89(a,txt){const m=CONFIG.metas89[a];m.log=[{data:agora(),quem:U().nome,txt},...(m.log||[])].slice(0,300);audit(`Metas ${a}: ${txt}`);if(typeof srvSincronizar==='function')srvSincronizar();}
function criarMeta89(a,copiar){if(!P('config'))return;const ant=CONFIG.metas89[String(+a-1)];
  CONFIG.metas89[a]=copiar&&ant?{fat:(ant.fat||[]).slice(),sla:ant.sla,outros:(ant.outros||[]).map(o=>({nome:o.nome,unidade:o.unidade,meta:(o.meta||[]).slice(),real:[]})),log:[]}:{fat:Array(12).fill(''),sla:80,outros:[],log:[]};
  metaLog89(a,copiar?`metas criadas a partir das de ${+a-1}`:'metas criadas');render();}
function metaSet89(a,path,val){if(!P('config'))return;const m=CONFIG.metas89[a];if(!m)return;const p=path.split('.');
  const nome=p[p.length-1],ehTxt=['nome','unidade'].includes(nome),v=ehTxt?String(val).trim():(String(val).trim()===''?'':num(val));
  let o=m;for(let i=0;i<p.length-1;i++){const k=p[i];if(o[k]==null)o[k]=/^\d+$/.test(p[i+1])?[]:{};o=o[k];}
  const antes=o[nome];if(String(antes??'')===String(v))return;o[nome]=v;
  const rot=p[0]==='fat'?`meta de faturamento de ${MES89[+p[1]]}`:p[0]==='sla'?'meta do SLA2':`${(m.outros[+p[1]]||{}).nome||'indicador'}: ${p[2]==='meta'?'meta':p[2]==='real'?'realizado':p[2]}${p[3]!=null?' de '+MES89[+p[3]]:''}`;
  metaLog89(a,`${rot}: ${antes===''||antes==null?'(vazio)':antes} → ${v===''?'(vazio)':v}`);
  if(p[0]==='fat'){const t=document.getElementById('tot89');if(t)t.innerHTML='<b>'+r89((m.fat||[]).reduce((s,x)=>s+(+x||0),0))+'</b>';}}
function metaNovo89(a){const m=CONFIG.metas89[a];m.outros=m.outros||[];m.outros.push({nome:'',unidade:'nº',meta:[],real:[]});metaLog89(a,'novo indicador');render();}
function metaTirar89(a,i){const m=CONFIG.metas89[a],o=m.outros[i];confirmar(`Tirar o indicador <b>${esc(o.nome||'sem nome')}</b> de ${esc(a)}? Fica registrado no histórico das metas.`,()=>{m.outros.splice(i,1);metaLog89(a,`indicador tirado: ${o.nome||'sem nome'} (meta ${JSON.stringify(o.meta||[])}, realizado ${JSON.stringify(o.real||[])})`);S.modal=null;render();});}
(function(){const _vc=vConfig;
  vConfig=function(){if(S.cfg!=='metas'){const h=_vc.apply(this,arguments);return P('config')?h.replace(/(<div class="cfgnav">)/,'$1'+btnM()):h;}
    S.cfg='usuarios';let h;try{h=_vc.apply(this,arguments);}finally{S.cfg='metas';}
    h=h.replace(/class="on"(\s+onclick="S\.cfg='usuarios')/,'class=""$1').replace(/(<div class="cfgnav">)/,'$1'+btnM());
    return h.replace(/<div style="flex:1;min-width:0">[^]*$/,`<div style="flex:1;min-width:0">${cMetas89()}</div></div>`);};
  const btnM=()=>`<button class="${S.cfg==='metas'?'on':''}" onclick="S.cfg='metas';render()">Metas anuais</button>`;})();
