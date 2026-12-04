// ===================== v0.30.2: a tela não pula mais a cada clique; botões do Drive avisam que estão lendo =====================
// Pedido da Gabu (04/12, com vídeo): "a tela treme quando clico em qualquer coisa", em Configurações e em outros lugares.
// Causa: com o menu da esquerda recolhido, cada redesenho criava o menu aberto (210 px) e o recolhia em seguida;
// a animação de largura fazia o menu abrir e fechar num piscar e empurrava a tela toda para o lado.
// A animação saiu (v0.30_2_menu.css). O menu continua abrindo e recolhendo pelo botão, só que sem o efeito.

// Os botões do Drive dizem na hora que começaram (o Google às vezes demora alguns segundos para responder)
(function(){
  const lendo=()=>{if(SRV.ativo)toast('Lendo no Google Drive…');};
  const _ap=atualizarPromptDrive;
  atualizarPromptDrive=async function(avisar){
    if(!avisar)return _ap(avisar);
    lendo();
    // o aviso de quem clicou aparece mesmo se a conferência automática da abertura ainda estiver em andamento
    const q=DRV30.quietos;DRV30.quietos=0;
    try{return await _ap(avisar);}finally{DRV30.quietos+=q;}};
  const _bb=bibBuscar29;bibBuscar29=async function(id,avisar){if(avisar&&id!=='parecer')lendo();return _bb(id,avisar);};
  const _bp=bibPasta291;bibPasta291=async function(){lendo();return _bp();};
})();
