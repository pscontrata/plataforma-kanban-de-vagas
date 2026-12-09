// ===================== v0.33: feedback da plataforma gravando para todo o time (antes da S7) =====================
// No servidor, só quem acessa Configurações gravava configurações; o feedback de quem não é Master não era salvo.
// Agora o envio vai por /api/feedbacks (qualquer pessoa com login). Quem não acessa Configurações recebe só os seus.
// Se o envio falhar, o texto e os prints continuam no campo: nada do que a pessoa escreveu se perde.
(function(){
  if(!SRV.ativo)return;   // aberto como arquivo: continua gravando neste navegador
  const _env=fbEnviar29;let enviando=false;
  fbEnviar29=async function(){
    if(!SRV.pronto)return _env();
    if(enviando)return;
    const t=String(S.fb29.texto||'').trim();if(!t&&!S.fb29.prints.length){toast('Escreva o que você quer mudar ou cole um print');return;}
    enviando=true;toast('Enviando…');
    const r=await srvApi('POST','/api/feedbacks',{texto:t,prints:S.fb29.prints.slice()});
    enviando=false;
    if(r.status!==200){toast((r.dados&&r.dados.erro)||'Não consegui enviar agora. O texto continua aqui; tente de novo em instantes.');return;}
    // a lista que volta é a do servidor (já com os de outras pessoas, se for Master)
    CONFIG.feedbacks=r.dados.lista;SRV.cfgVer.set('feedbacks',r.dados.versao);SRV.cfgSnap.set('feedbacks',srvCanon(r.dados.lista));
    audit(`Feedback da plataforma enviado por ${nomePessoa(S.user)}`);
    S.fb29={texto:'',prints:[]};toast('Recebido, vamos avaliar. Obrigada!');render();};

  // Master mudando a situação enquanto alguém envia um feedback novo: junta pela identificação, sem perder o novo
  const _enviar=srvEnviar;
  srvEnviar=async function(p){
    if(!(p&&p.tipo==='cfg'&&p.k==='feedbacks'))return _enviar(p);
    let versao=SRV.cfgVer.get('feedbacks')||0;
    for(let i=0;i<4;i++){
      const r=await srvApi('PUT','/api/configuracoes/feedbacks',{dados:CONFIG.feedbacks,versao});
      if(r.status===200){SRV.cfgVer.set('feedbacks',r.dados.versao);SRV.cfgSnap.set('feedbacks',srvCanon(CONFIG.feedbacks));return true;}
      if(r.status===409&&r.dados&&r.dados.atual){versao=r.dados.atual.versao;
        const meus=new Set((CONFIG.feedbacks||[]).map(f=>f&&f.id)),novos=(r.dados.atual.dados||[]).filter(f=>f&&!meus.has(f.id));
        if(novos.length){CONFIG.feedbacks=[...novos,...CONFIG.feedbacks];srvRenderSePossivel(true);}
        continue;}
      if(r.status===403){SRV.bloqueados.set('cfg:feedbacks',p.j);return true;}
      return srvFalha(r);}
    return true;};
})();
