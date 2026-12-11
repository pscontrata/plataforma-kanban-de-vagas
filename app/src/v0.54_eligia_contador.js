// v0.54 · Contador do Gemini no topo da EligIA e respostas de uso da plataforma (Gabu, 11/12/2026).
// - Ao lado do título "EligIA" aparece, para todo mundo, quantas perguntas ao Gemini gratuito o time já fez hoje.
//   O número vem junto de cada resposta do servidor (/api/ia/interpretar), sem pedido a mais.
// - O servidor passou a mandar as perguntas anteriores ao Gemini só quando a nova é curta (ex.: "tagpro" depois de
//   "quantas no hunting?") e deu a ele um guia da plataforma para dúvidas de uso ("como instalo a extensão?").
(function(){
  const _api=srvApi;
  srvApi=async function(metodo,url,corpo){const r=await _api.apply(this,arguments);
    if(url==='/api/ia/interpretar'&&r&&r.dados&&IA51.st&&typeof r.dados.usoHoje==='number'){
      IA51.st.usoHoje=r.dados.usoHoje;IA51.st.limiteDia=r.dados.limiteDia||IA51.st.limiteDia;}
    return r;};
  const _p=painelEli;painelEli=function(){let h=_p.apply(this,arguments);const s=IA51.st;
    if(SRV.ativo&&s&&s.ligado){const n=s.usoHoje||0,lim=s.limiteDia||200,perto=n>=lim*0.8;
      h=h.replace('<b>EligIA</b><span class="sp"></span>',`<b>EligIA</b><span class="eliUso54${perto?' perto':''}" title="${n} de ${lim} perguntas do time ao Gemini gratuito hoje. Quando acaba, a busca continua sem ele e o contador volta a zero no dia seguinte.">Gemini ${n}/${lim}</span><span class="sp"></span>`);}
    return h;};
  const _g=painelGemini51;painelGemini51=function(){return _g.apply(this,arguments).replace('Cole aqui a chave (começa com AIza…)','Cole aqui a chave copiada do AI Studio');};
})();
