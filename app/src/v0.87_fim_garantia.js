// v0.87 · Monitoramento: coluna "Fim da garantia" logo depois de Admissão (pedido da Gabu, 17/12/2026).
// Fim da garantia = data de admissão + dias de garantia (ex.: admissão 14/12 com 100 dias = 24/03).
// É até quando a pessoa é acompanhada. Garantia já vencida aparece apagada; vencendo em até 15 dias, em destaque.
(function(){const i=COLS84.findIndex(c=>c[0]==='adm');if(i>=0&&!COLS84.some(c=>c[0]==='fimg'))COLS84.splice(i+1,0,['fimg','Fim da garantia',88]);})();
function fimGar87(r){return r&&r.adm&&r.gar!=null&&r.gar!==''?somaDias79(r.adm,+r.gar):'';}
function celFim87(r){const f=fimGar87(r);if(!f)return '<td>–</td>';const hoje=hojeISO();
  const cls=f<hoje?'fg87 venc':f<=somaDias79(hoje,15)?'fg87 perto':'fg87';
  const tit=`Admissão ${fmtD(r.adm)} + ${r.gar} dias de garantia${f<hoje?' (já terminou)':''}`;
  return `<td class="${cls}" title="${esc(tit)}">${fmtD(f)}</td>`;}
const _acompMon87=acompMon84;
acompMon84=function(){const h=_acompMon87.apply(this,arguments);if(typeof h!=='string'||h.indexOf('t85')<0)return h;
  const mapa={};linhasMon84().forEach(r=>{mapa[r.id]=r;});
  const tpl=document.createElement('template');tpl.innerHTML=h;
  const col=COLS84.findIndex(c=>c[0]==='fimg');
  tpl.content.querySelectorAll('table.t85 tbody tr.click').forEach(tr=>{
    const m=(tr.getAttribute('onclick')||'').match(/decodeURIComponent\('([^']*)'\)/);const r=m?mapa[decodeURIComponent(m[1])]:null;
    const ref=tr.children[col];const t=document.createElement('template');t.innerHTML=celFim87(r);
    if(ref)tr.insertBefore(t.content.firstChild,ref);else tr.appendChild(t.content.firstChild);});
  return tpl.innerHTML;};
