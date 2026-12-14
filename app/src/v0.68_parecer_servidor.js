// ===================== v0.68: parecer volta a ser gerado na plataforma (pedido da Gabu, 14/12/2026) =====================
// A Gabu tirou a regra de 11/12 (Gemini sem dado de candidato): o material do parecer são anotações do time e o perfil
// público do LinkedIn. A v0.67 (que bloqueava o Gemini no navegador) saiu.
// O parecer agora passa pelo servidor (/api/ia/gerar), com a chave do Gemini guardada cifrada em Configurações ›
// Integrações (a mesma da EligIA). A chave antiga que ficava nas configurações da tela não é mais usada no parecer.
// O fluxo é o mesmo de antes: 1. conferir material (a IA faz até cinco perguntas), 2. gerar o briefing, salvar na ficha.
gemini=async function(sistema,usuario){
  if(!SRV.ativo)throw new Error('o parecer pela IA só funciona com a plataforma ligada ao servidor');
  const r=await srvApi('POST','/api/ia/gerar',{instrucao:sistema,conversa:usuario});
  if(r.status!==200)throw new Error((r.dados&&r.dados.erro)||(r.status?'erro '+r.status:'sem conexão com o servidor'));
  return r.dados.texto;
};
(function(){
  const _m=mParecer;
  mParecer=function(){
    const h=_m.apply(this,arguments);
    if(!SRV.ativo)return h;
    // o botão dependia da chave antiga da tela; agora quem decide é o servidor (se a chave não estiver lá, ele avisa)
    return h.replace(/<button class="btn pri" disabled onclick="parecerPasso1\(\)">/,'<button class="btn pri" onclick="parecerPasso1()">')
     .replace(/<div class="mini" style="margin-top:6px">Sem chave do Gemini[^]*?<\/div>/,'');
  };
})();
