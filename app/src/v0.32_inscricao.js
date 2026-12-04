// ===================== v0.32: página de inscrição no servidor (S6: sai do Apps Script) =====================
// O servidor tem a própria página de inscrição (/inscricao/<código>): a pessoa inscrita entra direto na vaga,
// na lista de inscrições, sem esperar a busca no Google, e o currículo fica guardado no banco (só baixa quem tem login).
// A página só serve para candidatos quando a plataforma tiver endereço na internet (PUBLICO_URL no servidor).
// Até lá, o link das vagas continua sendo o do Apps Script e a busca das inscrições de lá continua funcionando.
const INSC32={base:null};
function inscServidor32(){return !!(SRV.ativo&&INSC32.base);}
if(SRV.ativo)fetch('/api/saude',{cache:'no-store'}).then(r=>r.json()).then(j=>{if(j&&j.inscricao){INSC32.base=j.inscricao;renderQuieto();}}).catch(()=>{});

(function(){
  const _li=linkInscricao;
  linkInscricao=function(v){return inscServidor32()?INSC32.base+'/inscricao/'+(Number(v.codigo)||v.codigo):_li(v);};
  // abrir/encerrar: a página do servidor lê a vaga na hora; não há nada para mandar ao Google
  const _sync=syncInscricao;
  syncInscricao=function(v){if(!inscServidor32())return _sync(v);
    const ab=inscricaoAberta(v)?'Sim':'Não';v.inscricao={aberta:ab,em:agora(),ok:true};
    logV(v,ab==='Sim'?'Link de inscrição aberto':'Link de inscrição encerrado');toast(ab==='Sim'?'Inscrições abertas no link':'Link de inscrição encerrado');render();};
  const _td=tDetalhes;
  tDetalhes=function(v){const h=_td(v);if(!inscServidor32())return h;
    return h.replace(/Google atualizado em ([^<]*)/,'Página de inscrição da plataforma · atualizado em $1').replace('Ainda não sincronizado com o Google','Página de inscrição da plataforma');};
  // ficha: o currículo enviado na inscrição abre num clique
  const _mc=mCand;
  mCand=function(){let h=_mc();const c=cand(S.candId);
    if(c&&c.curriculoUrl&&/^\/api\/inscricoes\/[0-9a-f-]{36}\/curriculo$/.test(c.curriculoUrl))
      h=h.split('<span class="badge b-neu">Currículo enviado na inscrição</span>').join(`<a class="badge b-neu" href="${esc(c.curriculoUrl)}" title="Baixar o currículo que a pessoa enviou">Currículo enviado na inscrição ↓</a>`);
    return h;};
})();
