// ===================== v0.91: vagas concluídas por data de conclusão, no Cadastro de vagas =====================
// Pedido da Gabu (31/12): ver as vagas fechadas no mês (para conferir o comissionamento).
// 1) quadro "Concluídas" no resumo do Cadastro, clicável como os outros;
// 2) filtro "Concluída entre" (mês inicial e final) pela data de conclusão: o SLA2 real; vaga finalizada sem SLA2 real usa a data de fim.
//    Com esse filtro marcado, Ano e Mês (que são pela abertura) ficam de lado, porque a vaga pode ter aberto num ano e fechado em outro;
// 3) com o filtro marcado, a tabela vem ordenada pela conclusão e mostra o total de faturamento e de comissão (só para quem vê o financeiro).

KPI72.concl={l:'Concluídas',f:v=>statusFinal(v)==='Concluído'};
(function(){const o={};['total','aberto','concl'].forEach(k=>o[k]=KPI72[k]);Object.keys(KPI72).forEach(k=>{if(!o[k])o[k]=KPI72[k];});
  Object.keys(KPI72).forEach(k=>delete KPI72[k]);Object.assign(KPI72,o);})();

const dConc91=v=>v.sla2Real||(etapaV(v.etapa).tipo==='finalizada'?(v.dataFim||''):'');
const conc91On=()=>S.view==='cadastro'&&!!(S.f.concDe||S.f.concAte);
const mesTxt91=ym=>ym?MESES[+ym.slice(5,7)-1]+'/'+ym.slice(0,4):'';
function concPer91(){const a=S.f.concDe,b=S.f.concAte;
  return a&&b?(a===b?mesTxt91(a):mesTxt91(a)+' a '+mesTxt91(b)):a?'a partir de '+mesTxt91(a):'até '+mesTxt91(b);}
function setConc91(k,val){S.f[k]=val;if(k==='concDe'&&val&&!S.f.concAte)S.f.concAte=val;render();}
function concMes91(){const m=hojeISO().slice(0,7);S.f.concDe=m;S.f.concAte=m;render();}
function concLimpa91(){delete S.f.concDe;delete S.f.concAte;render();}

(function(){
  const _pf=passaFiltro;
  passaFiltro=function(v){
    if(!conc91On())return _pf.apply(this,arguments);
    const d=dConc91(v).slice(0,7);
    if(!d||statusFinal(v)!=='Concluído')return false;
    if(S.f.concDe&&d<S.f.concDe)return false;
    if(S.f.concAte&&d>S.f.concAte)return false;
    const f=S.f;S.f=Object.assign({},f);delete S.f.ano;delete S.f.mes;
    try{return _pf.apply(this,arguments);}finally{S.f=f;}
  };
  const _vf=vagasFiltradas;
  vagasFiltradas=function(){const l=_vf.apply(this,arguments);
    return conc91On()?l.slice().sort((a,b)=>dConc91(b).localeCompare(dConc91(a))||String(b.codigo).localeCompare(String(a.codigo),undefined,{numeric:true})):l;};

  const _bf=barraFiltros;
  barraFiltros=function(extra){const h=_bf.apply(this,arguments);
    if(S.view!=='cadastro')return h;
    const on=conc91On();
    const campo=`<span class="conc91 ${on?'on':''}" title="Pela data do SLA2 real (vaga finalizada sem SLA2 real usa a data de fim)">
      <span class="mini">Concluída entre</span>
      <input class="in" type="month" value="${esc(S.f.concDe||'')}" onchange="setConc91('concDe',this.value)" aria-label="Concluída a partir do mês">
      <span class="mini">e</span>
      <input class="in" type="month" value="${esc(S.f.concAte||'')}" onchange="setConc91('concAte',this.value)" aria-label="Concluída até o mês">
      ${on?`<button class="btn sm" onclick="concLimpa91()" title="Tirar o filtro de conclusão">×</button>`:`<button class="btn sm" onclick="concMes91()">Este mês</button>`}
    </span>`;
    let r=h.replace(/(\s*(?:<span class="chip blue"|<button class="btn sm" onclick="S\.f=\{\})|\s*<\/div><div class="mini")/,campo+'$1');
    if(on)r=r.replace(/(<div class="mini" style="margin:-6px 0 10px">)([^<]*)/,'$1<b>Concluídas '+esc(concPer91())+'</b>, pela data do SLA2 real. Ano e mês de abertura ficam de lado enquanto esse filtro estiver marcado.');
    return on?r.replace('<div class="filters">','<div class="filters conc91f">'):r;};

  const _ra=rotAno72;
  rotAno72=function(){return conc91On()?'concluídas '+concPer91():_ra.apply(this,arguments);};

  const _vc=vCadastro;
  vCadastro=function(){let h=_vc.apply(this,arguments);
    if(!conc91On()||S.cadTab==='clientes')return h;
    const vs=vagasFiltradas(),fin=P('financeiro');
    const fat=vs.reduce((s,v)=>s+num(v.faturamento),0);
    const pag=vs.filter(v=>num(v.faturamento)&&comissaoFinal(v)==='Sim'),com=pag.reduce((s,v)=>s+valorComissao(v),0),sem=vs.length-pag.length;
    const rep=vs.filter(v=>v.tipoVaga==='Reposição').length;
    const tot=`<div class="tot91"><b>${vs.length}</b> vaga${vs.length===1?'':'s'} concluída${vs.length===1?'':'s'} ${esc(concPer91())}${rep?` · ${rep} reposição`:''}
      ${fin?` · faturamento <b>${brl(fat)}</b> · comissão a pagar <b>${brl(com)}</b> (${pag.length} vaga${pag.length===1?'':'s'})${sem?` · ${sem} sem comissão`:''}`:''}</div>`;
    return h.replace('<div class="tablewrap rasc">',tot+'<div class="tablewrap rasc">');};
})();
