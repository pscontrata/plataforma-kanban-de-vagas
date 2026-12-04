// ===================== v0.31: extensão do LinkedIn gravando na plataforma do servidor (S6) =====================
// A extensão v0.4 entra também na plataforma do servidor (reconhece a marca <meta name="ps-plataforma"> que o build põe na página).
// No servidor os dados chegam alguns segundos depois de abrir: se um perfil chegasse antes, a tela não acharia a vaga,
// confirmaria o recebimento e o perfil sairia da fila. Agora a tela só aceita perfis depois de carregada e avisa a extensão
// (PSV_PRONTO) para ela mandar o que está na fila. O que entra é gravado no servidor pelo salvamento normal
// (o que ainda não foi enviado fica guardado no navegador até conseguir).
(function(){if(!SRV.ativo)return;
  window.addEventListener('message',e=>{
    if(e.source!==window||!e.data||typeof e.data!=='object')return;
    if(!SRV.pronto&&(e.data.type==='PSV_PING'||e.data.type==='PSV_ADD'))e.stopImmediatePropagation();
  },true);
  const esperar=setInterval(()=>{if(!SRV.pronto)return;clearInterval(esperar);window.postMessage({type:'PSV_PRONTO'},'*');},300);
})();

// Passo a passo de instalação: no servidor não precisa do acesso a arquivos; nome do pacote novo
(function(){const _a=abrirInstalarExtensao;abrirInstalarExtensao=function(){_a();const f=S.modal;
  S.modal=()=>{let h=f().replace('captura_linkedin_ps_v0.3.2.zip','captura_linkedin_ps_v0.4.0.zip');
    if(SRV.ativo)h=h.replace(/<li>Em <b>Detalhes<\/b> da extensão, ligue <b>Permitir acesso a URLs de arquivo<\/b>.<\/li>/,'')
      .replace('<li>Abra a plataforma uma vez: isso leva a lista de vagas para a extensão. Pronto.</li>',
        '<li>Recarregue a plataforma (F5): isso leva a lista de vagas para a extensão. Pronto.</li>');
    return h;};
  render();};})();
