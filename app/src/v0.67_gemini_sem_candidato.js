// ===================== v0.67: o Gemini gratuito não recebe dado de candidato (14/12/2026) =====================
// Regra da Gabu (11/12): o Gemini gratuito só recebe a pergunta da EligIA, nunca dado de candidato (os termos da versão
// gratuita permitem leitura humana e uso para treino). O parecer e a leitura de perfil/currículo da versão antiga
// chamavam o Gemini direto do navegador, com o material da pessoa. Até existir a versão paga:
// - o navegador não chama mais o Gemini (a EligIA continua, porque passa pelo servidor);
// - no Parecer, o botão do Gemini fica desligado com o motivo; o caminho é "Copiar para o projeto Briefing no Claude";
// - a leitura de perfil e currículo cai na leitura simples (sem IA), como já fazia quando o Gemini falhava.
(function(){
  const _fetch=window.fetch;
  window.fetch=function(u){
    if(/generativelanguage\.googleapis\.com/i.test(String(u&&u.url||u)))
      return Promise.reject(new Error('o Gemini gratuito não recebe dados de candidato'));
    return _fetch.apply(this,arguments);
  };
  const _m=mParecer;
  mParecer=function(){
    const h=_m.apply(this,arguments);
    return h.replace(/<button class="btn pri"[^>]*onclick="parecerPasso1\(\)">1\. Conferir material \(Gemini\)<\/button>/,
      '<button class="btn" disabled title="O Gemini gratuito não recebe dados de candidato">Gemini (só na versão paga)</button>')
     .replace(/<div class="mini" style="margin-top:6px">Sem chave do Gemini[^]*?<\/div>/,'')
     .replace('<button class="btn" onclick="copiarParaClaude()">Copiar para o projeto Briefing no Claude</button>',
      '<button class="btn pri" onclick="copiarParaClaude()">Copiar para o projeto Briefing no Claude</button></div><div class="mini" style="margin-top:6px">O parecer é feito no Claude: copie e cole no projeto Briefing (que já tem a Parte A). O Gemini gratuito não recebe dados de candidato; ele volta aqui quando houver a versão paga.');
  };
})();
