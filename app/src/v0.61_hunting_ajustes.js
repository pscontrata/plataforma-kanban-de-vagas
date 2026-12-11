// ===================== v0.61: ajustes do hunting entregue pelo Claude (11/12/2026) =====================
// Retorno da sessão de hunting depois do teste na vaga de teste:
// 1) Conversão por rodada: a linha sem rodada ganha nome ("Entrou antes da integração"), as duas taxas aparecem
//    com rótulo (verdes ÷ avaliados e verdes ÷ entregues), mais "Sem veredito" (o passivo) e "Revistos"
//    (quem já estava na vaga e reapareceu numa rodada nova: sinal de recorte esgotado).
// 2) Procedência x fonte: a tela mostra um selo só. "fonte" (Hunting PS / Inscrição / Indicação) continua sendo o selo;
//    a procedência que a integração grava (Hunting LinkedIn, Banco de talentos, SAM) e a rodada entram no próprio selo
//    ("Hunting PS · R4") e na dica ao passar o mouse. Nenhum dos dois é preenchido à mão.
const SEM_RODADA61='Entrou antes da integração';
function convRodadas61(h){
  const m=new Map(),add=k=>{if(!m.has(k))m.set(k,[]);return m.get(k);};
  h.forEach(c=>{add(Number.isInteger(c.rodada)?c.rodada:null).push(c);(Array.isArray(c.revistas)?c.revistas:[]).forEach(r=>add(r));});
  return [...m.entries()].sort((a,b)=>(a[0]??-1)-(b[0]??-1)).map(([r,l])=>{
    const av=l.filter(c=>c.etapa||String(c.status||'').trim()).length,vd=l.filter(c=>c.etapa||stCor(c.status||'')==='verde').length;
    const rev=r==null?0:h.filter(c=>Array.isArray(c.revistas)&&c.revistas.includes(r)).length;
    return {r,ent:l.length,av,sem:l.length-av,vd,rev,txAv:av?vd/av:null,txEnt:l.length?vd/l.length:null};});
}
function tabelaConv61(v,h){
  const sel=S.rod60[v.id]??'todas',rows=convRodadas61(h),pct=x=>x==null?'–':Math.round(x*100)+'%';
  const tot=rows.reduce((a,x)=>({ent:a.ent+x.ent,av:a.av+x.av,sem:a.sem+x.sem,vd:a.vd+x.vd,rev:a.rev+x.rev}),{ent:0,av:0,sem:0,vd:0,rev:0});
  const lin=x=>{const id=x.r==null?'sem':String(x.r);
    return `<tr class="click ${sel===id?'on60':''}" onclick="S.rod60['${v.id}']='${id}';render()"><td>${x.r==null?SEM_RODADA61:'Rodada '+x.r}</td><td>${x.ent}</td><td>${x.av}</td><td class="${x.sem?'sem61':''}">${x.sem}</td><td>${x.vd}</td><td>${x.rev||''}</td><td><b>${pct(x.txAv)}</b></td><td>${pct(x.txEnt)}</td></tr>`;};
  return `<div class="panel conv60"><div class="row" style="margin-bottom:6px"><b style="color:var(--navy)">Conversão por rodada</b><span class="mini" style="margin-left:8px">Clique numa rodada para filtrar a lista.</span><span class="sp"></span>${sel!=='todas'?`<button class="btn sm" onclick="S.rod60['${v.id}']='todas';render()">Ver todas</button>`:''}</div>
   <table class="t"><tr><th>Rodada</th><th>Entregues</th><th title="Com status ou já no Kanban">Avaliados</th><th title="Entregues ainda sem status: é o que falta a recrutadora avaliar">Sem veredito</th><th title="Status verde ou já no Kanban">Verdes</th><th title="Já estavam na vaga e reapareceram nesta rodada (não contam como entregues de novo). Muitos revistos = recorte esgotado.">Revistos</th><th title="Qualidade do recorte: verdes dividido pelos já avaliados">Verdes ÷ avaliados</th><th title="Verdes dividido por tudo o que foi entregue. A diferença para a outra taxa vem dos sem veredito.">Verdes ÷ entregues</th></tr>
   ${rows.map(lin).join('')}
   <tr class="${sel==='todas'?'on60':''}"><td><b>Total</b></td><td>${tot.ent}</td><td>${tot.av}</td><td class="${tot.sem?'sem61':''}">${tot.sem}</td><td>${tot.vd}</td><td>${tot.rev||''}</td><td><b>${pct(tot.av?tot.vd/tot.av:null)}</b></td><td>${pct(tot.ent?tot.vd/tot.ent:null)}</td></tr></table></div>`;
}
(function(){
  const _th=tHunting55;
  tHunting55=function(v,cs){
    const h=cs.filter(ehHunt55),out=_th(v,cs);
    if(!h.some(c=>Number.isInteger(c.rodada)||(Array.isArray(c.revistas)&&c.revistas.length)))return out;
    // a v0.60 põe a tabela antiga no começo: troca pela nova
    const fim=out.indexOf('</table></div>');
    return out.startsWith('<div class="panel conv60">')&&fim>0?tabelaConv61(v,h)+out.slice(fim+'</table></div>'.length):tabelaConv61(v,h)+out;
  };
})();

// Selo único: procedência e rodada dentro do selo "Hunting PS"
function seloHunting61(c,html){
  if(!Number.isInteger(c.rodada)&&!c.procedencia)return html;
  const ttl=[c.procedencia||'Hunting PS',Number.isInteger(c.rodada)?'rodada '+c.rodada:'',c.loteId?'entregue pelo hunting (Claude)':'',
    Array.isArray(c.revistas)&&c.revistas.length?'apareceu também na rodada '+c.revistas.join(', '):''].filter(Boolean).join(' · ');
  const [txt,,dica]=FONTE.hunting;
  return html.replace(`title="${dica}">${txt}</span>`,`title="${esc(ttl)}">${txt}${Number.isInteger(c.rodada)?' · R'+c.rodada:''}</span>`);
}
(function(){const _ce=cardEntrada;cardEntrada=function(c){return seloHunting61(c,_ce.apply(this,arguments));};})();
