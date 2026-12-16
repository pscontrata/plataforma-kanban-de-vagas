// ===================== v0.77: Clientes mostram nova vaga × reposição =====================
// Pedido da Gabu (16/12): ao abrir um cliente (ex.: 7 vagas), ver quantas são novas e quantas são reposição.
// Quadros "Novas vagas" e "Reposição" no resumo (geral e do cliente) e coluna "Tipo" na tabela de vagas do cliente.
const ehRepos77=v=>v.tipoVaga==='Reposição';
(function(){
  const _q=quadros75;
  quadros75=function(base,umCliente){
    const h=_q.apply(this,arguments),k=(v,l)=>`<div class="kpi"><div class="v">${v}</div><div class="l">${esc(l)}</div></div>`;
    const rep=base.filter(ehRepos77).length,novas=base.length-rep;
    const extra=(umCliente?k(novas,'Novas vagas'):'')+k(rep,'Reposição');
    const h2=h.replace('<div class="kpis k7">',`<div class="kpis k7 ${umCliente?'k9':'k8'}">`);
    return umCliente?h2.replace('Total de vagas</div></div>','Total de vagas</div></div>'+extra):h2.replace(/<\/div>$/,extra+'</div>');
  };
  const _f=fichaCli75;
  fichaCli75=function(){
    let h=_f.apply(this,arguments);
    h=h.replace('<th>Ano</th>','<th>Ano</th><th>Tipo</th>');
    return h.replace(/(<tr class="click" onclick="abrirFormVaga\('([^']+)'\)">(?:<td>[^]*?<\/td>){3})/g,(m,ini,id)=>{const v=vagaById(id);
      return ini+`<td>${v&&ehRepos77(v)?'<span class="badge b-duv">Reposição</span>':'Nova vaga'}</td>`;});
  };
})();
