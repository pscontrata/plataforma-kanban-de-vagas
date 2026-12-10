// ===================== v0.44: página de inscrição pública (10/12/2026) =====================
// O candidato se inscreve em https://trabalhe.pscontrata.com.br/?v=<código> (GitHub Pages). A página entrega a
// candidatura ao receptor do Apps Script, e o servidor da plataforma busca a cada 5 minutos: a pessoa aparece
// na subaba "Inscrições da vaga". Abrir ou encerrar as inscrições chega à página em até 5 minutos.
// Configurações › Integrações: a Master cola o endereço do receptor e acompanha a situação.
const INSC44={modelo:null,st:null,carregando:false,url:''};
if(SRV.ativo)fetch('/api/saude',{cache:'no-store'}).then(r=>r.json()).then(j=>{if(j&&j.inscricaoModelo){INSC44.modelo=j.inscricaoModelo;renderQuieto();}}).catch(()=>{});

(function(){
  const _li=linkInscricao;
  linkInscricao=function(v){return INSC44.modelo?INSC44.modelo.replace('{codigo}',encodeURIComponent(String(Number(v.codigo)||v.codigo))):_li(v);};
  const _sync=syncInscricao;
  syncInscricao=function(v){if(!INSC44.modelo)return _sync(v);
    const ab=inscricaoAberta(v)?'Sim':'Não';v.inscricao={aberta:ab,em:agora(),ok:true};
    logV(v,ab==='Sim'?'Link de inscrição aberto':'Link de inscrição encerrado');
    toast(ab==='Sim'?'Inscrições abertas: a página pública mostra a vaga em até 5 minutos':'Inscrições encerradas: a página pública para de aceitar em até 5 minutos');render();};
  const _td=tDetalhes;
  tDetalhes=function(v){const h=_td(v);if(!INSC44.modelo)return h;
    return h.replace(/Página de inscrição da plataforma · atualizado em ([^<]*)/,'Página pública de inscrição · atualizado em $1').replace(/Google atualizado em ([^<]*)/,'Página pública de inscrição · atualizado em $1')
      .replace('Ainda não sincronizado com o Google','Página pública de inscrição').replace('Página de inscrição da plataforma','Página pública de inscrição');};
})();

// ---------- Configurações › Integrações (só a Master) ----------
const ehMaster44=()=>!!(SRV.ativo&&SRV.eu&&SRV.eu.perfil==='Master'&&S.user===SRV.eu.id);
async function carregarReceptor44(){if(INSC44.carregando)return;INSC44.carregando=true;
  const r=await srvApi('GET','/api/inscricao-externa');INSC44.carregando=false;
  INSC44.st=r.status===200?r.dados:{erroTela:(r.dados&&(r.dados.message||r.dados.erro))||'Não foi possível ler a situação.'};
  if(INSC44.st&&INSC44.st.url&&!INSC44.url)INSC44.url=INSC44.st.url;renderQuieto();}
async function salvarReceptor44(){const el=document.getElementById('rc44_url');const url=(el?el.value:INSC44.url).trim();INSC44.url=url;
  toast(url?'Conectando ao receptor…':'Desligando…');
  const r=await srvApi('POST','/api/inscricao-externa',{url});
  if(r.status!==200){toast((r.dados&&(r.dados.message||r.dados.erro))||'Não foi possível salvar.');return;}
  INSC44.st=r.dados;toast(r.dados.ultimoErro?'Salvo, mas com erro: '+r.dados.ultimoErro:url?'Receptor conectado':'Receptor desligado');
  fetch('/api/saude',{cache:'no-store'}).then(x=>x.json()).then(j=>{INSC44.modelo=j&&j.inscricaoModelo||null;renderQuieto();}).catch(()=>{});render();}
async function rodarReceptor44(){toast('Buscando inscrições…');const r=await srvApi('POST','/api/inscricao-externa/rodar');
  if(r.status===200){INSC44.st=r.dados;toast(r.dados.ultimoErro?'Erro: '+r.dados.ultimoErro:'Pronto');}else toast('Não foi possível buscar agora.');render();}
function painelReceptor44(){
  if(!ehMaster44())return '';
  if(!INSC44.st){carregarReceptor44();return '<div class="panel"><h2>Página pública de inscrição</h2><div class="mini">Lendo a situação…</div></div>';}
  const s=INSC44.st,dt=x=>x?new Date(x).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'–';
  const sit=s.erroTela?`<span class="badge b-nao">${esc(s.erroTela)}</span>`
    :!s.url?'<span class="badge b-neu">Não conectado</span>'
    :s.ultimoErro?`<span class="badge b-nao">Com erro</span> <span class="mini">${esc(s.ultimoErro)} (${dt(s.ultimoErroEm)})</span>`
    :s.conectado?`<span class="badge b-sim">Funcionando</span> <span class="mini">última busca ${dt(s.ultimaVez)} · ${s.vagasAbertas??'–'} vaga(s) aberta(s) na página · ${s.recebidasTotal||0} inscrição(ões) recebida(s)</span>`
    :'<span class="badge b-duv">Conectando…</span>';
  return `<div class="panel" id="rc44"><h2>Página pública de inscrição (nova)</h2>
   <div class="mini" style="margin-bottom:8px">O candidato se inscreve em <b>${esc(s.pagina||'')}</b>/?v=código. A inscrição passa pelo receptor (Apps Script numa conta da PS) e o servidor busca a cada 5 minutos: a pessoa aparece em "Inscrições da vaga". O nome do cliente nunca vai para a página.</div>
   <div class="row" style="gap:8px;margin-bottom:8px">${sit}</div>
   <div class="fld"><label>Endereço do receptor (App da Web do Apps Script, termina em /exec)</label>
    <div class="row" style="gap:6px"><input class="in" id="rc44_url" style="flex:1" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(INSC44.url||s.url||'')}">
    <button class="btn pri" onclick="salvarReceptor44()">Salvar e conectar</button>${s.url?'<button class="btn" onclick="rodarReceptor44()">Buscar agora</button>':''}</div></div>
   <div class="mini" style="margin-top:6px">Trocar o endereço conecta um receptor novo. Deixar vazio e salvar desliga: os links voltam a ser os de antes.</div></div>`;
}
(function(){const _ci=cIntegr;cIntegr=function(){
  // o painel antigo (Apps Script da plataforma anterior) tinha o mesmo título: passa a ser "antiga"
  const antigo=_ci().replace('<h2>Página pública de inscrição</h2>','<h2>Página de inscrição antiga (Apps Script)</h2>');
  return (ehMaster44()?painelReceptor44():'')+antigo;};})();
