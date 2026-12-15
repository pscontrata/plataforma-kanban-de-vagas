// ===================== v0.72: quadros-resumo no Cadastro de vagas =====================
// Pedido da Gabu (15/12): no Cadastro de vagas, um retângulo com: total de vagas, em aberto (status final em andamento),
// SLA2 em andamento, SLA2 em atraso, canceladas e/ou paralisadas, perdidas. Vale o ano selecionado no filtro Ano.
// O ano vigente entra marcado na primeira vez que o Cadastro abre na sessão; dá para desmarcar, marcar outros ou todos.
// Esse ano automático só vale no Cadastro: o Pipeline continua sem filtro de ano até a pessoa escolher um.
// Cada quadro é clicável: filtra a tabela; clicar de novo (ou em Total) volta a mostrar tudo.

const ABERTO72=['Em andamento','Abrindo','Aguardando cliente'];
const KPI72={
  total:{l:'Total de vagas',f:()=>true},
  aberto:{l:'Em aberto (status final em andamento)',f:v=>ABERTO72.includes(statusFinal(v))},
  sla2and:{l:'SLA2 em andamento',f:v=>statusSLA2(v)==='Em andamento'},
  sla2atr:{l:'SLA2 em atraso',f:v=>statusSLA2(v)==='Atrasado',alert:true},
  cancpar:{l:'Canceladas e/ou paralisadas',f:v=>['Cancelada','Paralisada'].includes(statusFinal(v))},
  perda:{l:'Perdidas',f:v=>statusFinal(v)==='Perda'}
};
S.anoAuto72=false;
function kpiCad72(id){S.kpiCad72=(S.kpiCad72===id||id==='total')?null:id;render();}
function rotAno72(){const a=fLista(S.f.ano).slice().sort();return !a.length?'todos os anos':a.length===1?a[0]:a.slice(0,-1).join(', ')+' e '+a[a.length-1];}

(function(){
  // ano vigente por padrão, uma vez por sessão, ao abrir o Cadastro
  const _r=render;
  render=function(){
    if(S.view==='cadastro'&&!S.anoDef72){S.anoDef72=true;if(!fLista(S.f.ano).length){S.f.ano=[String(new Date().getFullYear())];S.anoAuto72=true;}}
    if(S.view!=='cadastro')S.kpiCad72=null;
    return _r.apply(this,arguments);
  };
  const _ft=fToggle;fToggle=function(k){if(k==='ano')S.anoAuto72=false;return _ft.apply(this,arguments);};
  const _fl=fLimpar;fLimpar=function(k){if(k==='ano')S.anoAuto72=false;return _fl.apply(this,arguments);};
  // fora do Cadastro, o ano automático não filtra nem aparece
  const semAnoAuto=fn=>function(){
    if(!S.anoAuto72||S.view==='cadastro')return fn.apply(this,arguments);
    const f=S.f;S.f=Object.assign({},f);delete S.f.ano;try{return fn.apply(this,arguments);}finally{S.f=f;}};
  passaFiltro=semAnoAuto(passaFiltro);
  barraFiltros=semAnoAuto(barraFiltros);
  // filtro do quadro clicado vale só para a tabela do Cadastro
  const _vf=vagasFiltradas;
  vagasFiltradas=function(){const l=_vf.apply(this,arguments),k=S.view==='cadastro'&&S.kpiCad72&&KPI72[S.kpiCad72];return k?l.filter(k.f):l;};

  const _vc=vCadastro;
  vCadastro=function(){
    let h=_vc.apply(this,arguments);
    const base=VAGAS.filter(v=>passaFiltro(v,true));
    const q=id=>{const k=KPI72[id];return `<div class="kpi f ${k.alert?'alert':''} ${S.kpiCad72===id||(id==='total'&&!S.kpiCad72)?'on':''}" onclick="kpiCad72('${id}')"><div class="v">${base.filter(k.f).length}</div><div class="l">${esc(k.l)}</div></div>`;};
    const bloco=`<div class="res72"><div class="row"><b>Resumo · ${esc(rotAno72())}</b><span class="mini">pelos filtros acima (menos Situação); clique num quadro para filtrar a tabela</span></div>
      <div class="kpis">${Object.keys(KPI72).map(q).join('')}</div></div>`;
    const m=h.match(/Headhunter mostra só[^<]*<\/div>/);
    return m?h.replace(m[0],m[0]+bloco):h.replace('<div class="tablewrap rasc">',bloco+'<div class="tablewrap rasc">');
  };
})();
