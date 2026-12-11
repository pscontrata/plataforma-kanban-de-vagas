// ===================== v0.60: hunting entregue direto pela sessão de hunting (Claude) =====================
// O servidor ganhou a porta POST /api/hunting/lote (só por token). Aqui na tela:
// 1) Configurações › Integrações: a Master gera, troca ou desliga o token (aparece uma vez só) e vê os últimos lotes.
// 2) Subaba Hunting: conversão por rodada (entregues, avaliados, verdes, taxa) e filtro por rodada.
//    Avaliado = tem status ou já está no Kanban; verde = status verde ou já no Kanban (mesma conta do servidor).
const HC60={st:null,lendo:false,novo:null};
async function huntSituacao60(){if(!SRV.ativo||HC60.lendo)return;HC60.lendo=true;
  const r=await srvApi('GET','/api/integracoes/hunting');HC60.lendo=false;HC60.st=r.status===200?r.dados:{semAcesso:true};renderQuieto();}
async function huntToken60(desligar){
  if(desligar&&!confirm('Desligar o token? A sessão de hunting para de conseguir gravar até você gerar outro.'))return;
  if(!desligar&&HC60.st&&HC60.st.ligado&&!confirm('Gerar um token novo? O atual para de funcionar na hora: a sessão de hunting vai precisar do novo.'))return;
  const r=await srvApi('POST','/api/integracoes/hunting',desligar?{desligar:true}:{});
  if(r.status!==200){toast((r.dados&&r.dados.erro)||'Não foi possível.');return;}
  HC60.novo=desligar?null:r.dados.token;HC60.st=null;huntSituacao60();toast(desligar?'Token desligado':'Token novo gerado: copie agora, ele não aparece de novo');render();
}
function huntCopiar60(){const el=document.getElementById('hc60tk');if(!el)return;el.select();
  (navigator.clipboard?navigator.clipboard.writeText(el.value):Promise.reject()).then(()=>toast('Token copiado')).catch(()=>{document.execCommand('copy');toast('Token copiado');});}
function painelHunting60(){
  if(!SRV.ativo||U().perfil!=='Master')return '';
  const s=HC60.st;if(!s){huntSituacao60();return '';}
  if(s.semAcesso)return '';
  const dt=x=>x?new Date(x).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  const ult=(s.ultimos||[]).map(l=>`<li>${dt(l.quando)} · ${esc(l.vaga||'')} · rodada ${esc(String(l.rodada??'–'))} · ${l.criados} criado(s), ${l.duplicados} repetido(s)</li>`).join('');
  return `<div class="panel" id="hc60p"><h2>Hunting entregue pelo Claude</h2>
   <div class="mini" style="margin-bottom:8px">A sessão de hunting (Claude) grava cada rodada direto na vaga, na lista Hunting, sem planilha. Ela entra só com este token, que só cria pessoas de hunting e lê a conversão por rodada: não vê usuários, configurações nem financeiro, e não apaga nada.</div>
   <div class="row" style="gap:8px;margin-bottom:8px">${s.ligado?`<span class="badge b-sim">Ligado</span> <span class="mini">desde ${dt(s.desde)}${s.por?' por '+esc(nomePessoa(s.por)):''} · termina em …${esc(s.final||'')}</span>`:'<span class="badge b-neu">Desligado</span>'}
    <span class="sp"></span><button class="btn pri" onclick="huntToken60(false)">${s.ligado?'Gerar token novo':'Gerar token'}</button>${s.ligado?'<button class="btn" onclick="huntToken60(true)">Desligar</button>':''}</div>
   ${HC60.novo?`<div class="fld"><label>Token novo: copie e cole na sessão de hunting. Ele não aparece de novo.</label>
    <div class="row" style="gap:6px"><input class="in" id="hc60tk" readonly style="flex:1;font-family:monospace" value="${esc(HC60.novo)}"><button class="btn pri" onclick="huntCopiar60()">Copiar</button><button class="btn" onclick="HC60.novo=null;render()">Já copiei</button></div>
    <div class="mini" style="margin-top:4px">Não cole o token em e-mail, WhatsApp ou documento compartilhado. Se vazar, gere outro: o anterior para na hora.</div></div>`:''}
   ${ult?`<div class="mini" style="margin-top:6px"><b>Últimos lotes recebidos</b><ul style="margin:4px 0 0 16px;padding:0">${ult}</ul></div>`:''}</div>`;
}
(function(){const _ci=cIntegr;cIntegr=function(){return painelHunting60()+_ci.apply(this,arguments);};})();

// Subaba Hunting: conversão por rodada e filtro
S.rod60=S.rod60||{};
function convRodadas60(h){
  const m=new Map();h.forEach(c=>{const k=Number.isInteger(c.rodada)?c.rodada:null;if(!m.has(k))m.set(k,[]);m.get(k).push(c);});
  return [...m.entries()].sort((a,b)=>(a[0]??1e9)-(b[0]??1e9)).map(([r,l])=>{
    const av=l.filter(c=>c.etapa||String(c.status||'').trim()).length,vd=l.filter(c=>c.etapa||stCor(c.status||'')==='verde').length;
    return {r,ent:l.length,av,vd,taxa:l.length?vd/l.length:0};});
}
(function(){
  const _th=tHunting55;
  tHunting55=function(v,cs){
    const h=cs.filter(ehHunt55);
    if(!h.some(c=>Number.isInteger(c.rodada)))return _th(v,cs);
    const sel=S.rod60[v.id]??'todas',rows=convRodadas60(h);
    const pct=x=>Math.round(x*100)+'%';
    const tot=rows.reduce((a,x)=>({ent:a.ent+x.ent,av:a.av+x.av,vd:a.vd+x.vd}),{ent:0,av:0,vd:0});
    const lin=x=>{const id=x.r==null?'sem':String(x.r);return `<tr class="click ${sel===id?'on60':''}" onclick="S.rod60['${v.id}']='${id}';render()"><td>${x.r==null?'Sem rodada':'Rodada '+x.r}</td><td>${x.ent}</td><td>${x.av}</td><td>${x.vd}</td><td><b>${pct(x.taxa)}</b></td></tr>`;};
    const tabela=`<div class="panel conv60"><div class="row" style="margin-bottom:6px"><b style="color:var(--navy)">Conversão por rodada</b><span class="mini" style="margin-left:8px">Avaliados: com status ou no Kanban. Verdes: status verde ou no Kanban. Clique numa rodada para filtrar.</span><span class="sp"></span>${sel!=='todas'?`<button class="btn sm" onclick="S.rod60['${v.id}']='todas';render()">Ver todas</button>`:''}</div>
     <table class="t"><tr><th>Rodada</th><th>Entregues</th><th>Avaliados</th><th>Verdes</th><th>Taxa</th></tr>${rows.map(lin).join('')}
     <tr class="${sel==='todas'?'on60':''}"><td><b>Total</b></td><td>${tot.ent}</td><td>${tot.av}</td><td>${tot.vd}</td><td><b>${tot.ent?pct(tot.vd/tot.ent):'–'}</b></td></tr></table></div>`;
    const ok=c=>!ehHunt55(c)||sel==='todas'||(sel==='sem'?!Number.isInteger(c.rodada):String(c.rodada)===sel);
    return tabela+_th(v,cs.filter(ok));
  };
})();
