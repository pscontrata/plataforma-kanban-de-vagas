// ===================== v0.62: hunting chega como "Hunting LinkedIn" e ganha "Selecionados" (pedido da Gabu, 12/12/2026) =====================
// Fluxo novo do hunting: a sessão do Claude entrega a pessoa com o status "Hunting LinkedIn" (ainda não analisada);
// a recrutadora escolhe quem quer, põe "Selecionado" e pede contato no LinkedIn (e-mail, telefone); com o contato,
// passa para o Kanban ("Ok · movido para o Kanban").
// - Mini dash da subaba Hunting: novo quadradinho "Selecionados" logo depois do total. "Hunting LinkedIn" e "Sem retorno"
//   contam em "Sem resposta ou sem status" (ainda sem resultado). Cada pessoa continua contando em um quadradinho só.
// - Conversão por rodada: "Hunting LinkedIn" não conta como avaliado; nova coluna "Selecionados" (quem foi selecionado,
//   contando quem já seguiu para o Kanban) e "Verdes" passa a se chamar "No Kanban".
const ehEntrada62=c=>semAc(c.status||'').trim()==='hunting linkedin';
const ehSelec62=c=>/^selecionad/.test(semAc(c.status||'').trim());
const avaliado62=c=>!!c.etapa||(!!String(c.status||'').trim()&&!ehEntrada62(c));
const noKanban62=c=>!!c.etapa||stCor(c.status||'')==='verde';
const grupo62=c=>c.etapa?'kanban':declinou55(c)?'fora':ehSelec62(c)?'selec':(semResp55(c)||ehEntrada62(c)||/sem retorno/i.test(c.status||''))?'semresp':'outro';

function convRodadas62(h){
  const m=new Map(),add=k=>{if(!m.has(k))m.set(k,[]);return m.get(k);};
  h.forEach(c=>{add(Number.isInteger(c.rodada)?c.rodada:null).push(c);(Array.isArray(c.revistas)?c.revistas:[]).forEach(r=>add(r));});
  return [...m.entries()].sort((a,b)=>(a[0]??-1)-(b[0]??-1)).map(([r,l])=>{
    const av=l.filter(avaliado62).length,kb=l.filter(noKanban62).length,se=l.filter(c=>noKanban62(c)||ehSelec62(c)).length;
    const rev=r==null?0:h.filter(c=>Array.isArray(c.revistas)&&c.revistas.includes(r)).length;
    return {r,ent:l.length,av,sem:l.length-av,se,kb,rev};});
}
function tabelaConv62(v,h){
  const sel=S.rod60[v.id]??'todas',rows=convRodadas62(h),pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
  const tot=rows.reduce((a,x)=>({ent:a.ent+x.ent,av:a.av+x.av,sem:a.sem+x.sem,se:a.se+x.se,kb:a.kb+x.kb,rev:a.rev+x.rev}),{ent:0,av:0,sem:0,se:0,kb:0,rev:0});
  const cels=x=>`<td>${x.ent}</td><td>${x.av}</td><td class="${x.sem?'sem61':''}">${x.sem}</td><td>${x.se}</td><td>${x.kb}</td><td>${x.rev||''}</td><td><b>${pct(x.se,x.av)}</b></td><td>${pct(x.kb,x.ent)}</td>`;
  const lin=x=>{const id=x.r==null?'sem':String(x.r);
    return `<tr class="click ${sel===id?'on60':''}" onclick="S.rod60['${v.id}']='${id}';render()"><td>${x.r==null?SEM_RODADA61:'Rodada '+x.r}</td>${cels(x)}</tr>`;};
  return `<div class="panel conv60"><div class="row" style="margin-bottom:6px"><b style="color:var(--navy)">Conversão por rodada</b><span class="mini" style="margin-left:8px">Clique numa rodada para filtrar a lista.</span><span class="sp"></span>${sel!=='todas'?`<button class="btn sm" onclick="S.rod60['${v.id}']='todas';render()">Ver todas</button>`:''}</div>
   <table class="t"><tr><th>Rodada</th><th>Entregues</th><th title="Já analisados: com status (menos Hunting LinkedIn) ou no Kanban">Avaliados</th><th title="Entregues ainda sem análise (sem status ou Hunting LinkedIn): é o que falta a recrutadora avaliar">Sem veredito</th><th title="Selecionados para pedir contato, contando quem já foi para o Kanban">Selecionados</th><th title="Já foram para o Kanban">No Kanban</th><th title="Já estavam na vaga e reapareceram nesta rodada (não contam como entregues de novo). Muitos revistos = recorte esgotado.">Revistos</th><th title="Qualidade do recorte: selecionados dividido pelos já avaliados">Selecionados ÷ avaliados</th><th title="No Kanban dividido por tudo o que foi entregue">Kanban ÷ entregues</th></tr>
   ${rows.map(lin).join('')}
   <tr class="${sel==='todas'?'on60':''}"><td><b>Total</b></td>${cels(tot)}</tr></table></div>`;
}

// A subaba inteira é montada aqui (substitui as camadas da v0.55, v0.60 e v0.61, que usavam o agrupamento antigo)
tHunting55=function(v,cs){
  const tudo=cs.filter(ehHunt55),temRod=tudo.some(c=>Number.isInteger(c.rodada)||(Array.isArray(c.revistas)&&c.revistas.length));
  const sel=S.rod60[v.id]??'todas';
  const h=!temRod||sel==='todas'?tudo:tudo.filter(c=>sel==='sem'?!Number.isInteger(c.rodada):String(c.rodada)===sel);
  const n=k=>k==='todos'?h.length:h.filter(c=>grupo62(c)===k).length;
  const k=(id,l,t)=>`<div class="kpi f ${S.hf55===id?'on':''}" title="${t}" onclick="S.hf55='${id}';render()"><div class="v">${n(id)}</div><div class="l">${l}</div></div>`;
  const lst=S.hf55==='todos'?h:h.filter(c=>grupo62(c)===S.hf55);
  return `${temRod?tabelaConv62(v,tudo):''}<div class="kpis hunt55 hunt62">${k('todos','Total de hunting','Todas as pessoas do hunting desta vaga, inclusive as que já foram para o Kanban')}
    ${k('selec','Selecionados','Ainda no hunting, com status "Selecionado": escolhidos para pedir contato (e-mail, telefone) antes de ir para o Kanban')}
    ${k('kanban','Passados para o Kanban','Já estão numa etapa do Kanban')}
    ${k('semresp','Sem resposta ou sem status','Ainda no hunting: sem status, Hunting LinkedIn (ainda não analisado), sem resposta ou sem retorno')}
    ${k('fora','Declinaram, desistiram ou reprovados','Ainda no hunting, com status vermelho (não segue) ou rejeitadas')}
    ${k('outro','Com outro status','Ainda no hunting, com outro status (ex.: em avaliação, stand by)')}</div>
  ${S.hf55!=='todos'?`<div class="mini" style="margin:-4px 0 8px">Mostrando só um grupo. <a href="#" onclick="S.hf55='todos';render();return false">Ver todos</a></div>`:''}
  ${lista55(v,lst)}`;
};
