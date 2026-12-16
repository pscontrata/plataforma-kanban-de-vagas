// ===================== v0.78: tabela de Clientes com novas vagas × reposição =====================
// Pedido da Gabu (16/12): na lista de clientes, além dos quadros, colunas "Novas" e "Reposição" logo depois de
// "Vagas no período" (ex.: AGROPARANÃ 2 novas e 0 reposição). Contam as vagas do período, pelos filtros.
(function(){
  const _l=listaCli75;
  listaCli75=function(base){
    let h=_l.apply(this,arguments);const por={};
    (base||[]).forEach(v=>{const p=por[v.cliente]=por[v.cliente]||[0,0];p[ehRepos77(v)?1:0]++;});
    h=h.replace('<th>Vagas no período</th>','<th>Vagas no período</th><th>Novas</th><th>Reposição</th>');
    h=h.replace(/(<tr class="click" onclick="abrirCli75\(decodeURIComponent\('([^']*)'\)\)">(?:<td>[^]*?<\/td>\s*){3})/g,(m,ini,enc)=>{
      const p=por[decodeURIComponent(enc)]||[0,0];return ini+`<td>${p[0]}</td><td>${p[1]}</td>`;});
    return h.replace(/colspan="9"/g,'colspan="11"');
  };
})();
