// ===================== v0.37: os avisos (toast) não somem mais no redesenho =====================
// Relato da Gabu (09/12): "o botão do Drive mostra rapidinho Lendo, mas não acontece nada".
// Causa: o redesenho monta a página de novo (document.body.innerHTML) e apagava o aviso que estivesse na tela.
// Quem mostrava o aviso e redesenhava em seguida (resultado do Drive, "Cadastro salvo", "Recebido, vamos avaliar"...)
// perdia a mensagem na hora; a atualização das colegas a cada 8 s também apagava.
// Agora: o redesenho devolve à tela os avisos que ainda estavam valendo, e um aviso novo substitui o anterior
// (antes ficavam um por cima do outro, ex.: "Lendo no Google Drive…" embaixo do resultado).
(function(){
  const _t=toast;
  toast=function(m){document.querySelectorAll('.toast').forEach(el=>el.remove());return _t(m);};
  const _r=render;
  render=function(){
    const vivos=[...document.querySelectorAll('.toast')];
    const r=_r.apply(this,arguments);
    vivos.forEach(el=>{if(!el.isConnected)document.body.appendChild(el);});
    return r;};
})();
