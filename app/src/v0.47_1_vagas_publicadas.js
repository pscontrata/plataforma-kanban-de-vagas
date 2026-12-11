// ===================== v0.47.1: botão "Vagas publicadas" no Pipeline de vagas (Gabu, 10/12/2026) =====================
// Abre, numa aba nova, a página pública com a lista das vagas marcadas em "Aparece na lista de vagas da página?".
// O endereço vem do servidor (o mesmo dos links de inscrição); sem servidor, usa o endereço oficial.
const PAGINA_PADRAO47='https://trabalhe.pscontrata.com.br/';
const paginaVagas47=()=>{const m=INSC44&&INSC44.modelo;return m?m.split('?')[0].replace(/\/?$/,'/'):PAGINA_PADRAO47;};
function botaoVagasPublicadas47(){if(S.view!=='pipeline')return;
  const ext=document.querySelector('#ct .btnExt');const row=ext&&ext.parentNode;if(!row||row.querySelector('.btnPub47'))return;
  const a=document.createElement('a');a.className='btn btnPub47';a.href=paginaVagas47();a.target='_blank';a.rel='noopener';
  a.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg> Vagas publicadas`;
  a.title='Página pública com as vagas marcadas para aparecer na lista (abre numa aba nova)';
  row.insertBefore(a,ext);}
(function(){const _r=render;render=function(){const x=_r.apply(this,arguments);try{botaoVagasPublicadas47();}catch(e){}return x;};})();
