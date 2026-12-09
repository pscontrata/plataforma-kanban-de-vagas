// ===================== v0.36: Google Agenda pela conta de cada pessoa (fecha a S6) =====================
// Antes, a "Agenda das responsáveis" (planejamento da vaga) lia as agendas pelo Apps Script da Gabu, e cada pessoa
// precisava compartilhar a agenda com ela. No servidor, cada pessoa conecta a própria Agenda junto com o Gmail
// (Minha área, uma conexão só, permissão só de leitura dos compromissos) e o servidor lê. Particular aparece como "Ocupado".
(function(){
  if(!SRV.ativo)return;   // aberta como arquivo: continua pelo Apps Script

  // pedidos de agenda vão para o servidor (mesmo formato de resposta)
  const _api=api;api=async function(params){
    if(params&&params.acao==='agenda'){
      const r=await srvApi('GET','/api/google/agenda?'+new URLSearchParams({emails:params.emails||'',de:params.de,ate:params.ate}));
      if(r.status===0)throw new Error('sem conexão com o servidor');
      return r.dados||{ok:false,erro:'resposta vazia ('+r.status+')'};}
    return _api(params);};

  // Minha área: Gmail e Agenda na mesma conexão
  const _vm=vMinha;
  vMinha=function(){const s=G35.sit;let h=_vm();
    h=h.replace('<h3>Gmail</h3>','<h3>Google: Gmail e Agenda</h3>').replace('>Conectar meu Gmail</a>','>Conectar meu Google</a>')
      .replace('Conecte para enviar o feedback de não seleção e os modelos de e-mail direto da plataforma. A plataforma só ganha permissão para <b>enviar</b> o que você mandar por ela: não lê a sua caixa.',
        'Conecte para enviar o feedback de não seleção pela plataforma e para os seus compromissos aparecerem no planejamento das vagas. A plataforma só ganha permissão para <b>enviar</b> o que você mandar por ela (não lê a sua caixa) e para <b>ver</b> os seus compromissos (não cria nem muda nada).');
    const ag=!s||!s.configurado?''
      :s.agenda?'<div class="mini">Conectada: os seus compromissos aparecem na Agenda das responsáveis, no planejamento das vagas. Compromisso particular aparece só como "Ocupado".</div>'
      :s.conectado?`<div class="mini">Conecte também a Agenda para os seus compromissos aparecerem no planejamento das vagas. A plataforma só vê os compromissos: não cria nem muda nada.</div>${s.podeConectar?'<a class="btn pri sm" style="margin-top:6px;display:inline-block;text-decoration:none" href="/api/google/gmail/conectar">Conectar a Agenda</a>':''}`
      :'<div class="mini">Conecta junto com o Gmail, no botão acima.</div>';
    return h.replace('<h3>Calendário</h3><div class="mini">A ligação com a sua Google Agenda chega numa próxima versão.</div>',`<h3>Agenda</h3>${ag}`);};

  // avisos que falavam do Apps Script e de compartilhar com a Gabu
  const _am=agendaMes;
  agendaMes=function(v){return _am(v).replace('A pessoa precisa compartilhar a agenda com a Gabu (ver detalhes dos eventos).','Cada pessoa conecta a própria Agenda em Minha área.')
    .replace('Falta autorizar o acesso à agenda no Apps Script; enquanto isso, o calendário','Enquanto isso, o calendário');};
  const _ba=badgeAgenda;
  badgeAgenda=function(u){return _ba(u).replace('Peça para ela compartilhar a agenda com a Gabu (ver todos os detalhes do evento)','Ela precisa conectar a Agenda em Minha área');};

})();
