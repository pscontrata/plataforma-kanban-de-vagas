// ===================== v0.36: perfil sem "ver comentários" não quebra a tela =====================
// No servidor, quem não tem a permissão de ver comentários nem recebe as anotações do candidato (campo anot).
// A tela esperava sempre uma lista e quebrava ao abrir o Kanban (ultimoParecer). Aqui a lista vazia é posta só na tela,
// e a base de comparação é ajustada junto: a tela não regrava o candidato por isso (e o servidor guarda as anotações de verdade).
(function(){
  if(!SRV.ativo)return;
  function normalizar(){
    if(!SRV.pronto)return;
    for(const c of CANDS){
      if(Array.isArray(c.anot))continue;
      const id=String(c.id),base=SRV.snap.candidatos.get(id),igual=base!==undefined&&base===srvCanon(c);
      c.anot=[];
      if(igual)SRV.snap.candidatos.set(id,srvCanon(c));}}
  const _r=render;render=function(){normalizar();return _r.apply(this,arguments);};
})();
