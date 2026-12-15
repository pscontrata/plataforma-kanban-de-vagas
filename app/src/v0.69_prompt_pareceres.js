// ===================== v0.69: o parecer usa o prompt "Pareceres de Candidatos" (pedido da Gabu, 15/12/2026) =====================
// O botão "Gerar parecer" usava o Prompt Mestre de Briefing de Candidato. O certo é o Prompt Mestre de Pareceres de
// Candidatos (Drive, pasta PROMPTS PS), que já está na biblioteca de prompts da plataforma (Configurações): o texto vem
// de lá, nunca do código, então uma versão nova no Drive vale aqui assim que a biblioteca for atualizada.
// - Vai ao Gemini só a Parte B (o prompt em si), como manda a Parte A.
// - Esse prompt entrega o parecer direto, sem prévia e sem perguntas: o fluxo é um passo só (gerar, revisar, salvar).
// - A opinião da headhunter pode ir no campo de cima: volta separada como "Comentário interno".
const promptParecer69=()=>(Array.isArray(CONFIG.bibPrompts)?CONFIG.bibPrompts:[]).find(p=>/pareceres? de candidatos?/.test(semAc(String(p.nome||p.drive||'')).toLowerCase())&&String(p.texto||'').trim())||null;
function parteB69(t){t=String(t||'');const i=t.search(/PARTE B/i),f=t.search(/Fim do prompt\.?/i);return i>=0?t.slice(i,f>i?f+'Fim do prompt.'.length:undefined):t;}
const ADAPT69=`\n\n---\nADAPTAÇÃO DE ENTREGA (só a forma; as regras acima continuam valendo): você está rodando dentro da Plataforma de Vagas da PS Contrata. O material vem da ficha do candidato (dados, perfil, LinkedIn, anotações das entrevistas, checklist e testes); as anotações das entrevistas são a fonte principal. O bloco [ANOTAÇÕES DA HEADHUNTER], quando houver, também é anotação dela (a opinião dela vai para o Comentário interno). Entregue só o parecer, em texto, usando **negrito** como no modelo.`;
parecerPasso1=async function(){
  const p=S.par,c=cand(p.id),pr=promptParecer69();
  if(!pr){toast('Não achei o prompt "Pareceres de Candidatos" na biblioteca de prompts. Atualize a biblioteca em Configurações.');return;}
  p.extra=($('#par_extra')||{}).value||'';
  p.msg1=materialCand(c)+(p.extra?'\n\n[ANOTAÇÕES DA HEADHUNTER]\n'+p.extra:'');
  p.carregando=true;render();
  try{p.saida=await gemini(parteB69(pr.texto)+ADAPT69,[p.msg1]);p.etapa='final';p.pr69=pr;}catch(e){toast('Gemini falhou: '+e.message);}
  p.carregando=false;render();
};
(function(){
  const _m=mParecer;
  mParecer=function(){
    const pr=promptParecer69(),ver=pr?pr.versao||'':'';
    let h=_m.apply(this,arguments);
    h=h.replace(/<span class="badge b-neu">prompt [^<]*<\/span>/,`<span class="badge b-neu">Pareceres ${esc(ver)}</span>`);
    if(S.par.etapa==='inicio'){
      h=h.replace(/<div class="note" style="margin-top:0">Usa o <b>Prompt Mestre[^]*?<\/div>/,`<div class="note" style="margin-top:0">Usa o <b>Prompt Mestre de Pareceres de Candidatos ${esc(ver)}</b> (pasta PROMPTS PS) com tudo o que está na ficha: dados, perfil, LinkedIn, anotações das entrevistas, checklist e testes. O parecer sai pronto, sem perguntas; você revisa e salva na ficha.${pr?'':' <b>Atenção: o prompt não está na biblioteca de prompts.</b>'}</div>`)
       .replace(/<label>Algo a acrescentar desde já\?[^<]*<\/label>/,'<label>Algo a acrescentar? (opcional: anotação que não está na ficha ou sua opinião sobre a pessoa, que volta separada como Comentário interno)</label>')
       .replace(/(<button class="btn pri"[^>]*onclick="parecerPasso1\(\)">)1\. Conferir material \(Gemini\)/,'$1Gerar parecer (Gemini)')
       .replace(/<button class="btn" onclick="copiarParaClaude\(\)">Copiar para o projeto Briefing no Claude<\/button>/,'');
    }
    if(S.par.etapa==='final')h=h.replace(/<div class="note" style="margin-top:0">Os blocos 09 e 10[^<]*<\/div>/,'<div class="note" style="margin-top:0">Revise antes de enviar ao cliente: apague o Comentário interno e confira se não sobrou campo entre colchetes, como [Nome].</div>');
    return h;
  };
  const _s=salvarParecer;
  salvarParecer=function(){
    const pr=S.par.pr69,ant=CONFIG.prompts.parecer;
    if(!pr)return _s.apply(this,arguments);
    CONFIG.prompts.parecer=Object.assign({},ant,{versao:'Pareceres '+(pr.versao||'')});
    try{return _s.apply(this,arguments);}finally{CONFIG.prompts.parecer=ant;}
  };
})();
