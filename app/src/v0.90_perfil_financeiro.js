// v0.90 · A Master (e o perfil Financeiro) sempre enxergam o financeiro, como o servidor já faz.
// Motivo: a importação de 02/12 regravou os perfis sem a chave "financeiro" e o Resumo executivo sumiu para a Master.
// Os perfis chegam inteiros do servidor, do armazenamento local ou de backup: o getter garante a chave em qualquer origem.
(function(){
  const FIXO90=['Master','Financeiro'];
  let atual=CONFIG.perfis;
  const garante=o=>{if(o&&typeof o==='object')FIXO90.forEach(p=>{if(o[p]&&o[p].financeiro!==true)o[p].financeiro=true;});return o;};
  Object.defineProperty(CONFIG,'perfis',{configurable:true,enumerable:true,
    get(){return garante(atual);},
    set(v){atual=v;}});
})();
