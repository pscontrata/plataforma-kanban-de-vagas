// ===================== v0.30.1: listas internas não voltam para o topo a cada clique =====================
// Pedido da Gabu (04/12): "a tela treme quando clico em qualquer coisa em Configurações". Cada clique redesenha a tela;
// a página mantinha a rolagem, mas as listas com rolagem própria (ex.: a lista de prompts) voltavam para o topo.
// Agora, se a pessoa continua na mesma tela, cada lista que ela rolou volta para onde estava (textos só se o conteúdo não mudou).
(function(){
  const rolados=new Set();   // só o que a pessoa rolou: não pesa no redesenho
  document.addEventListener('scroll',ev=>{const e=ev.target;if(e&&e.nodeType===1&&!e.classList.contains('content'))rolados.add(e);},true);
  const telaAtual=()=>[S.view,S.cfg,S.vagaId,S.tab].join('|');
  const chaveEl=e=>e.tagName+'.'+String(e.className||'')+'#'+(e.id||'');
  const iguais=k=>[...document.getElementsByTagName(k.split('.')[0])].filter(x=>chaveEl(x)===k);
  const _r=render;render=function(){
    const antes=telaAtual(),g=[];
    rolados.forEach(e=>{if(!e.isConnected){rolados.delete(e);return;}if(!(e.scrollTop>0||e.scrollLeft>0))return;
      const k=chaveEl(e);g.push({k,n:iguais(k).indexOf(e),top:e.scrollTop,left:e.scrollLeft,val:e.tagName==='TEXTAREA'?e.value:null});});
    const x=_r.apply(this,arguments);
    if(g.length&&telaAtual()===antes)try{g.forEach(o=>{const e=iguais(o.k)[o.n];if(!e||(o.val!==null&&e.value!==o.val))return;
      e.scrollTop=o.top;e.scrollLeft=o.left;rolados.add(e);});}catch(e){}
    return x;};
})();
