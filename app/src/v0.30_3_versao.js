// ===================== v0.30.3: aviso de versão nova =====================
// A Gabu continuou vendo a tremida corrigida na v0.30.2 porque a aba aberta ainda rodava a versão anterior
// (o servidor atualiza sozinho, mas a página aberta não). Agora, no servidor, a plataforma confere a cada minuto
// e quando a aba volta a ficar visível; se houver versão nova, mostra uma faixa com "Atualizar agora".
// Não recarrega sozinha: nada apaga o que a pessoa está digitando.
let VNOVA30=null;   // versão nova encontrada (null = nenhuma ou a pessoa clicou em "Depois")
function faixaVersao30(){if(!VNOVA30||document.getElementById('versaoNova'))return;
  const d=document.createElement('div');d.id='versaoNova';d.className='versaoNova';
  d.innerHTML=`<span>Há uma versão nova da plataforma (${esc(VNOVA30)}).</span><button class="btn pri sm" onclick="location.reload()">Atualizar agora</button><button class="btn sm" onclick="VNOVA30=null;this.parentNode.remove()">Depois</button>`;
  document.body.appendChild(d);}
(function(){if(!SRV.ativo)return;
  const _r=render;render=function(){const x=_r.apply(this,arguments);faixaVersao30();return x;};   // o redesenho não apaga a faixa
  const vistas=new Set();
  async function conferir(){try{
    const r=await fetch('/api/saude',{cache:'no-store'});if(!r.ok)return;const j=await r.json();
    if(!j.tela||j.tela===APP_VERSAO||vistas.has(j.tela))return;
    vistas.add(j.tela);VNOVA30=j.tela;faixaVersao30();}catch(e){}}
  setInterval(conferir,60000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')conferir();});
})();
