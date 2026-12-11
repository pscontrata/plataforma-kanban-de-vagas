// ===================== v0.56: EligIA mais esperta no que não sabe (pedido da Gabu, 11/12/2026) =====================
// 1. "Quem é Master?" e "eu sou Master?" a própria plataforma responde, pela lista de usuários (só o primeiro nome),
//    sem passar pelo Google.
// 2. Quando o Gemini falha (ex.: Google ocupado), a EligIA só cai na busca simples se a frase parecer uma busca
//    (vírgula, "buscar", "quem", "procuro"…). Se não parecer, avisa e pede para tentar de novo. O servidor já tenta
//    uma 2ª vez sozinho antes de desistir.
// 3. Cada resposta de dúvida de uso ganha o botão "Não ajudou": guarda a pergunta e a resposta em Minha área ›
//    Feedback da plataforma, para o guia da EligIA ser melhorado a partir do uso.
const pareceBusca56=t=>{const s=semAc(String(t||'')).toLowerCase().trim();
  return s.includes(',')||/^(busc|procur|pesquis|ach[ae]|encontr|list|quem|quais pessoas|pessoas?\b|candidat|profissiona|tem alguem|alguem)/.test(s);};

function respMaster56(t){
  const s=semAc(String(t||'')).toLowerCase();
  if(!/\bmaster\b|\badministrador/.test(s))return null;
  const masters=USERS.filter(u=>u.perfil==='Master'&&u.ativo!==false).map(u=>apelido(u.id)||primeiroNome(u.nome)).filter(Boolean)
    .sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const lista=masters.length?masters.join(', ').replace(/, ([^,]*)$/,' e $1'):'ninguém cadastrado';
  const u=U(),eu=u.perfil==='Master';
  if(/\b(eu sou|sou eu|sou a|sou o|eu e a|eu e o)\b/.test(s)||/\bsou\b.*\bmaster\b/.test(s))
    return eu?`Sim, no seu login o perfil é Master. Hoje quem é Master: ${lista}.`:`No seu login o perfil é ${u.perfil||'–'}, não Master. Hoje quem é Master: ${lista}.`;
  if(/\bquem\b|\bquais\b|\bqual\b/.test(s))
    return `Hoje quem é Master: ${lista}. ${eu?'Você também pode ver e mudar os perfis em Configurações › Usuários.':'Para mudar o seu perfil, fale com uma delas.'}`;
  return null;}

(function(){
  // 1. Master: responde aqui mesmo, antes de qualquer outra coisa
  const _env=eliEnviar29;
  eliEnviar29=function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    const r=t&&respMaster56(t);
    if(r){eliPush51(t,eliResp51(r));return;}
    return _env.apply(this,arguments);};

  // 2. Gemini falhou: busca simples só quando a frase parece busca
  const _bus=eliBuscar51;
  eliBuscar51=async function(msg,termos,pre){
    if(pre&&/Busquei do jeito simples/.test(pre)&&!pareceBusca56(termos)){
      msg.txt=String(pre).replace(/\s*Busquei do jeito simples\.\s*/,'').trim()+' Tente de novo em instantes. Se for uma busca de pessoas, escreva os termos separados por vírgula (ex.: "controladoria, sênior, Campinas").';
      render();return;}
    return _bus.apply(this,arguments);};

  // 3. "Não ajudou" nas respostas de dúvida de uso que vieram do Gemini
  const _api=srvApi;
  srvApi=async function(metodo,url,corpo){const r=await _api.apply(this,arguments);
    if(url==='/api/ia/interpretar'&&r&&r.status===200&&r.dados&&r.dados.tipo==='ajuda'&&r.dados.resposta)
      S.__ajuda56={pergunta:String(corpo&&corpo.texto||''),em:Date.now()};
    return r;};
  const _render=render;
  render=function(){
    // a resposta de ajuda acabou de entrar na conversa: marca para ganhar o botão
    const a=S.__ajuda56;
    if(a&&Array.isArray(S.eliChat)){const m=S.eliChat[S.eliChat.length-1],antes=S.eliChat[S.eliChat.length-2];
      if(m&&m.de==='eli'&&!m.id56&&antes&&antes.de==='eu'&&antes.txt===a.pergunta&&m.txt&&m.txt!=='Pensando…'){
        m.id56='a'+Date.now().toString(36);m.perg56=a.pergunta;m.acoes=(m.acoes||[]).concat([['nao56_'+m.id56,'Não ajudou']]);S.__ajuda56=null;}
      else if(Date.now()-a.em>60000)S.__ajuda56=null;}
    return _render.apply(this,arguments);};

  const _chip=eliChip29;
  eliChip29=function(k){
    if(typeof k==='string'&&k.startsWith('nao56_')){naoAjudou56(k.slice(6));return;}
    return _chip.apply(this,arguments);};
})();

async function naoAjudou56(id){
  const m=(S.eliChat||[]).find(x=>x.id56===id);if(!m||m.enviando56)return;
  m.enviando56=true;
  const texto=`EligIA não ajudou (resposta do Gemini).\nPergunta: ${m.perg56||''}\nResposta: ${m.txt||''}`;
  // usa o envio de feedback de sempre, sem mexer num feedback que a pessoa esteja escrevendo em Minha área
  const guardado=S.fb29;S.fb29={texto,prints:[]};
  try{await fbEnviar29();}finally{
    const foi=!S.fb29||S.fb29.texto!==texto;S.fb29=guardado;m.enviando56=false;
    if(foi){m.acoes=(m.acoes||[]).filter(([k])=>k!=='nao56_'+id);m.txt+=' (Guardado em Feedback da plataforma, para melhorar a EligIA. Obrigada!)';}
    render();}
}
