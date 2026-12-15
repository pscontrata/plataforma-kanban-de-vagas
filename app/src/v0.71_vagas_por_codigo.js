// ===================== v0.71: Painel de vagas por código, do maior para o menor =====================
// Pedido da Gabu (15/12): os cards de vaga no quadro (e na lista) seguiam a ordem em que chegavam do servidor.
// Agora vêm pelo código, do maior (mais nova) para o menor. Decimal (129.1) fica logo acima do 129; vaga sem código vai para o fim.
(function(){
  const num71=v=>{const n=parseFloat(String(v.codigo==null?'':v.codigo).replace(',','.'));return isNaN(n)?-Infinity:n;};
  const _vf=vagasFiltradas;
  vagasFiltradas=function(){return _vf.apply(this,arguments).slice().sort((a,b)=>num71(b)-num71(a)||String(a.titulo||'').localeCompare(String(b.titulo||''),'pt-BR'));};
})();
