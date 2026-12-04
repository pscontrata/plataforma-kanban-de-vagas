// ===================== v0.30: prompts lidos do Google Drive pelo servidor (S6) =====================
// No servidor, "Buscar versão vigente no Drive" e "Trazer da pasta do Drive" deixam de usar o Apps Script:
// a Master conecta o Google Drive uma vez em Configurações › IA e prompts e o servidor lê a pasta PROMPTS PS.
// Aberta como arquivo (file://), tudo continua como antes (Apps Script com endereço e token em Integrações).
const DRV30={situacao:null,auto:false,quietos:0};
function driveOk30(){return SRV.ativo?!!(DRV30.situacao&&DRV30.situacao.conectado):!!(CONFIG.integr.urlInscricao&&CONFIG.integr.tokenPS);}

// Pedidos de prompt vão para o servidor
(function(){const _api=api;api=async function(params){
  if(SRV.ativo&&params&&(params.acao==='listaPrompts'||params.acao==='prompt')){
    const url=params.acao==='listaPrompts'?'/api/google/drive/prompts':'/api/google/drive/prompt?nome='+encodeURIComponent(params.nome||'Briefing de Candidato');
    const r=await srvApi('GET',url);
    if(r.status===0)throw new Error('sem conexão com o servidor');
    return r.dados||{ok:false,erro:'resposta vazia ('+r.status+')'};}
  return _api(params);};})();

async function drv30Situacao(){const r=await srvApi('GET','/api/google/drive/situacao');
  if(r.status!==200)return;DRV30.situacao=r.dados;renderQuieto();
  // Ao abrir: o prompt do parecer é lido de novo (no servidor ele não fica guardado no navegador);
  // quem cuida das Configurações também confere a biblioteca a cada 20 dias.
  if(r.dados.conectado&&!DRV30.auto){DRV30.auto=true;
    try{await atualizarPromptDrive(false);CONFIG.prompts.parecer.conferido29=hojeISO();
      if(SRV.perms.config)for(const p of CONFIG.bibPrompts||[]){const d=diasDesde29(p.conferido);if(d==null||d>=DIAS_CONF29)await bibBuscar29(p.id,false);}}catch(e){}
    renderQuieto();}}
// a leitura automática ao abrir não avisa (só a feita pelo botão)
(function(){const _t=toast;toast=function(m){if(SRV.ativo&&DRV30.quietos>0&&/^Prompt de parecer atualizado/.test(String(m)))return;return _t(m);};
  const _ap=atualizarPromptDrive;atualizarPromptDrive=async function(avisar){if(avisar)return _ap(avisar);DRV30.quietos++;try{return await _ap(avisar);}finally{DRV30.quietos--;}};})();
function drv30Conectar(){location.href='/api/google/drive/conectar';}
function drv30Desconectar(){confirmar('Desconectar o Google Drive? A plataforma para de ler os prompts da pasta até alguém conectar de novo. Os textos já trazidos ficam.',async()=>{
  S.modal=null;const r=await srvApi('POST','/api/google/drive/desconectar',{});
  if(r.status===200){audit('Google Drive desconectado da biblioteca de prompts');toast('Google Drive desconectado');}else toast('Não consegui desconectar agora');
  await drv30Situacao();render();});}

// Volta do Google (?drive=ok ou ?drive=erro&motivo=...)
if(SRV.ativo){
  const q=new URLSearchParams(location.search),volta=q.get('drive');
  if(volta)history.replaceState(null,'',location.pathname);
  const esperar=setInterval(()=>{if(!SRV.pronto)return;clearInterval(esperar);
    if(volta==='ok'){audit('Google Drive conectado à biblioteca de prompts');toast('Google Drive conectado. Os prompts já podem ser lidos da pasta.');}
    if(volta==='erro')toast('Não consegui conectar o Google Drive: '+(q.get('motivo')||'tente de novo'));
    if(volta){S.view='config';S.cfg='ia';S.vagaId=null;render();}
    drv30Situacao();},300);
}

function drv30Painel(){if(!SRV.ativo)return '';const s=DRV30.situacao;
  if(!s)return `<div class="note drv30">Google Drive: verificando a conexão…</div>`;
  if(!s.configurado)return `<div class="note drv30"><b>Google Drive:</b> falta a chave do Google no servidor. Avise quem cuida do servidor.</div>`;
  if(!s.conectado)return `<div class="note drv30 row"><span><b>Google Drive não conectado.</b> ${s.podeConectar?'Conecte uma vez para a plataforma ler a pasta PROMPTS PS (só leitura).':'Peça para a Master conectar.'}</span><span class="sp"></span>
    ${s.podeConectar?'<button class="btn pri sm" onclick="drv30Conectar()">Conectar Google Drive</button>':''}</div>`;
  const quando=s.desde?new Date(s.desde).toLocaleDateString('pt-BR'):'';
  return `<div class="note drv30 ok row"><span><b>Google Drive conectado</b>${s.por?' por '+esc(nomePessoa(s.por)):''}${quando?' em '+esc(quando):''}. A plataforma lê só a pasta PROMPTS PS.</span><span class="sp"></span>
    ${s.podeConectar?'<button class="btn sm" onclick="drv30Desconectar()">Desconectar</button>':''}</div>`;}

(function(){const _cb=cBib29;cBib29=function(){let h=_cb();if(!SRV.ativo)return h;
  const ok=driveOk30();
  h=h.split('disabled title="Preencha endereço e token em Integrações"').join(ok?'':'disabled title="Conecte o Google Drive acima"');
  h=h.replace('Para buscar no Drive e conferir sozinha a cada 20 dias, preencha o endereço e o token em Integrações.',
    ok?`A plataforma confere sozinha a cada ${DIAS_CONF29} dias.`:'Para buscar no Drive, conecte o Google Drive acima.');
  return drv30Painel()+h;};})();
(function(){const _bs=bibSituacao29;bibSituacao29=function(p){
  if(SRV.ativo&&p.erro&&driveOk30())return `<span class="badge b-nao" title="${esc(p.erro)}">Drive: não li</span>`;return _bs(p);};})();
