// ===================== v0.93: coluna "Publicada" no Cadastro de vagas =====================
// Pedido da Gabu (31/12): entre Tipo e Classificação, mostrar se a vaga está na página pública de vagas (Sim/Não).
// Mesma regra do servidor: marcada em "Aparece na lista de vagas da página?", ativa, não sigilosa e com inscrições abertas.
// Marcada mas fora da página aparece "Não" com o motivo, para a Gabu saber por que não está lá.
function pubSit93(v){
  const marcada=!!(v.pub&&v.pub.lista);
  if(!marcada)return {sim:false,motivo:''};
  if(etapaV(v.etapa).tipo!=='ativa')return {sim:false,motivo:'vaga fechada'};
  if(v.sigilosa)return {sim:false,motivo:'sigilosa'};
  if(v.inscricoesFechadas)return {sim:false,motivo:'inscrições fechadas'};
  return {sim:true,motivo:''};
}
function colPublicada93(){
  if(S.view!=='cadastro')return;
  const tab=[...document.querySelectorAll('#ct table.t')].find(t=>[...t.querySelectorAll('thead th')].some(th=>th.textContent.trim()==='Tipo'));
  if(!tab||tab.dataset.pub93)return;tab.dataset.pub93='1';
  const ths=[...tab.querySelectorAll('thead th')],iT=ths.findIndex(th=>th.textContent.trim()==='Tipo');
  const th=document.createElement('th');th.textContent='Publicada';th.title='Está na página pública de vagas (Aparece na lista de vagas da página?)';
  ths[iT].after(th);
  tab.querySelectorAll('tbody tr').forEach(tr=>{
    const m=(tr.getAttribute('onclick')||'').match(/abrirFormVaga\('([^']+)'\)/);const tds=tr.children;
    if(!m||tds.length<=iT){const c=tr.querySelector('td[colspan]');if(c)c.colSpan=c.colSpan+1;return;}
    const v=VAGAS.find(x=>String(x.id)===m[1]);if(!v)return;
    const s=pubSit93(v),td=document.createElement('td');
    td.innerHTML=s.sim?'<span class="badge b-sim">Sim</span>':`<span class="badge b-neu">Não</span>${s.motivo?`<div class="mini">marcada · ${esc(s.motivo)}</div>`:''}`;
    tds[iT].after(td);});
}
(function(){
  const _r=render;render=function(){const x=_r.apply(this,arguments);try{colPublicada93();}catch(e){console.warn('v0.93',e);}return x;};
  // planilha do Cadastro também leva a coluna, logo depois de Tipo
  const _csv=csvCadastro;
  csvCadastro=function(){const _b=baixarCSV;
    baixarCSV=function(nome,linhas){try{const i=linhas[0].indexOf('Tipo'),vs=vagasFiltradas();
      if(i>=0&&linhas.length===vs.length+1)linhas=linhas.map((l,k)=>{const n=l.slice();
        if(!k)n.splice(i+1,0,'Publicada');else{const s=pubSit93(vs[k-1]);n.splice(i+1,0,s.sim?'Sim':s.motivo?'Não ('+s.motivo+')':'Não');}return n;});}catch(e){}
      return _b.call(this,nome,linhas);};
    try{return _csv.apply(this,arguments);}finally{baixarCSV=_b;}};
})();
