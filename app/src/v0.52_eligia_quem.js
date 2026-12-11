// ===================== v0.52: EligIA responde "quem" numa vaga, lembra a vaga da conversa e rola até a resposta (11/12/2026) =====================
// Pedidos da Gabu (11/12), depois de testar:
// 1. "Quem foi o contratado da vaga de FP&A da <cliente>?" trazia uma busca com 132 pessoas. Agora: acha a vaga, a etapa
//    (contratado, uma etapa do Kanban, hunting, rejeitados) e diz quem está lá, com o nome clicável. Se a etapa estiver vazia,
//    procura nos comentários das entrevistas da vaga ("contratado", "aceitou a proposta"...). Só com os dados da tela, sem IA.
// 2. "E quem está na lista de contratados?": sem vaga na pergunta, usa a última vaga citada na conversa.
// 3. A resposta nova aparece sem precisar rolar: o painel desce até o começo dela.

S.eliVaga52=S.eliVaga52||null;
const rotVaga52=v=>(v.codigo?'PS '+v.codigo+' · ':'')+v.titulo;
// texto que faz vagasCitadas50 achar esta vaga de novo
const refVaga52=v=>v.codigo?' PS '+v.codigo:' '+(v.cliente||'')+' '+v.titulo;
function vagaDaPergunta52(q){
  const vs=vagasCitadas50(q);
  if(vs.length===1)return {v:vs[0]};
  if(vs.length>1)return {varias:vs};
  return null;
}
// vaga citada com clareza: código (PS 130, 129.1) ou palavra do cliente
function vagaForte52(q){return VAGAS.filter(v=>typeof podeVerVaga!=='function'||podeVerVaga(v)).some(v=>{
  const cod=String(v.codigo||'').replace(/[^\d.]/g,'').replace(/^\.+|\.+$/g,'').replace(/\./g,' ');
  if(cod&&q.includes(' '+cod+' '))return true;
  return sa50(v.cliente).trim().split(' ').some(w=>w.length>=4&&!GENERICAS50.has(w)&&q.includes(' '+w+' '));});}
const COM_CONTRATO52=/contratad|admitid|aceitou a proposta|aceitou proposta|fechou com|foi aprovad|aprovad[oa] pelo cliente|assinou|vai comecar|comeca dia|start/;

function quem52(t,vagaLembrada){
  const q=sa50(t);
  // é pergunta sobre pessoas de uma vaga? precisa de "quem/qual/quais/lista" E (uma etapa citada OU a vaga citada com clareza)
  if(!/ (quem|quais|qual foi|qual e|lista|nomes?) /.test(q))return null;
  const etapaCitada=/contratad|admitid|contrataram|contratou| hunting | hunt |rejeitad|reprovad|desist/.test(q)
    ||(CONFIG.modelosKanban||[]).some(mk=>mk.etapas.some(e=>q.includes(sa50(e.nome))));
  if(!etapaCitada&&!vagaForte52(q))return null;
  let achou=vagaDaPergunta52(q);
  if(achou&&achou.varias)return {de:'eli',txt:'Achei mais de uma vaga com esse nome: '+achou.varias.slice(0,5).map(rotVaga52).join('; ')+'. Escreva o código da vaga na pergunta.'};
  let v=achou&&achou.v,lembrada=false;
  if(!v&&vagaLembrada){v=vagaById(vagaLembrada);lembrada=!!v;}
  if(!v)return {de:'eli',txt:'De qual vaga? Escreva o código (ex.: PS 140), o cliente ou o cargo da vaga.',pend52:t};
  const m=modelo(v),cs=CANDS.filter(c=>c.vagaId===v.id);
  const inteiro=m.etapas.filter(e=>q.includes(sa50(e.nome)));
  let alvo,rot;
  if(/contratad|admitid|contrataram|contratou/.test(q)){alvo=cs.filter(c=>!c.rej&&(m.etapas.find(e=>e.id===c.etapa)||{}).tipo==='contratado');rot='Contratado';}
  else if(inteiro.length){alvo=cs.filter(c=>!c.rej&&inteiro.some(e=>e.id===c.etapa));rot=inteiro.map(e=>e.nome).join(' e ');}
  else if(/ (hunting|hunt) /.test(q)){alvo=cs.filter(c=>!c.rej&&!c.etapa);rot='lista de hunting';}
  else if(/rejeitad|reprovad|desist/.test(q)){alvo=cs.filter(c=>c.rej);rot='rejeitados e desistentes';}
  else{
    const palavra=m.etapas.filter(e=>sa50(e.nome).trim().split(' ').some(w=>w.length>=4&&q.includes(' '+w)));
    if(palavra.length){alvo=cs.filter(c=>!c.rej&&palavra.some(e=>e.id===c.etapa));rot=palavra.map(e=>e.nome).join(' e ');}
    else{alvo=cs.filter(c=>!c.rej&&c.etapa);rot='Kanban (todas as etapas)';}
  }
  S.eliVaga52=v.id;
  const pre=`Na vaga ${rotVaga52(v)}${lembrada?' (a que você citou antes)':''}`;
  const nomes=alvo.slice().sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR')).slice(0,15);
  if(nomes.length){
    const etapaDe=c=>c.etapa?((m.etapas.find(e=>e.id===c.etapa)||{}).nome||''):'';
    return {de:'eli',txt:`${pre}, em ${rot}: ${alvo.length} ${alvo.length===1?'pessoa':'pessoas'}${alvo.length>15?' (as 15 primeiras)':''}.`,
      pessoas52:nomes.map(c=>[c.id,c.nome+(rot.startsWith('Kanban')&&etapaDe(c)?' · '+etapaDe(c):'')]),acoes50:[[v.id,'Abrir a vaga']]};
  }
  // ninguém na etapa: procura nos comentários das entrevistas (só aparecem para quem pode ver comentários)
  if(rot==='Contratado'){
    const viu=[];cs.forEach(c=>(c.anot||[]).forEach(a=>{const tx=String(a&&a.texto||''),n=semAc(tx).toLowerCase(),i=n.search(COM_CONTRATO52);
      if(i>=0)viu.push([c.id,c.nome,(i>40?'…':'')+tx.slice(Math.max(0,i-40),i+80).replace(/\s+/g,' ').trim()+'…']);}));
    if(viu.length)return {de:'eli',txt:`${pre}, ninguém está na etapa Contratado. Nos comentários das entrevistas aparece:`,
      pessoas52:viu.slice(0,8).map(([id,nome,tr])=>[id,nome+' — '+tr]),acoes50:[[v.id,'Abrir a vaga']]};
  }
  return {de:'eli',txt:`${pre}, ninguém em ${rot}${rot==='Contratado'?' (nem comentário de entrevista falando em contratação)':''}.`,acoes50:[[v.id,'Abrir a vaga']]};
}

(function(){
  const _env=eliEnviar29;   // v0.51: pergunta continuada, contagem, Gemini e busca
  eliEnviar29=function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    if(!t)return;
    const push=(r)=>{S.eliChat.push({de:'eu',txt:t});S.eliChat.push(r);S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();};
    // resposta ao "De qual vaga?" de uma pergunta "quem"
    if(S.eliPend52){const r=quem52(S.eliPend52+' '+t,null);
      if(r&&!r.pend52){S.eliPend52=null;push(r);return;}
      S.eliPend52=null;}
    const r=quem52(t,S.eliVaga52);
    if(r){if(r.pend52)S.eliPend52=r.pend52;push(r);return;}
    // contagem sem vaga na pergunta: usa a vaga citada antes na conversa
    const q=sa50(t);
    if(S.eliVaga52&&/^ (quant|qtd|qtos|numero de|total de)/.test(q)&&!vagasCitadas50(q).length){
      const v=vagaById(S.eliVaga52);
      if(v){const c=contar50(t+refVaga52(v));if(c&&!/^De qual vaga/.test(c.txt)){c.txt=c.txt.replace(/^Na vaga ([^:]+):/,'Na vaga $1 (a que você citou antes):');push(c);return;}}
    }
    return _env.apply(this,arguments);
  };
  // lembra a vaga das contagens também (as respostas trazem o botão "Abrir a vaga" com o id)
  const _c50=contar50;contar50=function(){const r=_c50.apply(this,arguments);if(r&&r.acoes50&&r.acoes50[0])S.eliVaga52=r.acoes50[0][0];return r;};
  // nomes clicáveis na resposta
  const _chat=chat29;chat29=function(){
    let h=_chat.apply(this,arguments);let k=-1;
    return h.replace(/<div class="msg29 eli">([^<]*)(<div class="ac29">|<\/div>|<div class="res49">)/g,(m,txt,depois)=>{
      const msgs=S.eliChat.filter(x=>x.de==='eli');const mm=k<0?null:msgs[k];k++;
      if(!mm||!mm.pessoas52)return m;
      const lista=`<div class="lst51 p52">${mm.pessoas52.map(([id,l])=>`<div class="l51 cl" onclick="eliMarca29();abrirCand('${esc(id)}')">${esc(l)}</div>`).join('')}</div>`;
      return `<div class="msg29 eli">${txt}${lista}${depois}`;});
  };
  // 3. rola até o começo da resposta nova (ou da mensagem "Buscando…" que vira resposta)
  let assinatura='';
  const _r=render;render=function(){const x=_r.apply(this,arguments);
    try{const msgs=S.eliChat||[],ult=msgs[msgs.length-1];
      const nova=msgs.length+'|'+(ult?ult.de+':'+String(ult.txt).slice(0,40)+(ult.busca49?'+':''):'');
      if(nova!==assinatura){const antes=assinatura;assinatura=nova;
        if(antes&&S.eliOn&&ult&&ult.de==='eli'){const eb=document.querySelector('.eli .eb'),el=eb&&[...eb.querySelectorAll('.msg29.eli')].pop();
          if(eb&&el){const pergunta=el.previousElementSibling&&el.previousElementSibling.classList.contains('eu')?el.previousElementSibling:el;
            eb.scrollTop+=pergunta.getBoundingClientRect().top-eb.getBoundingClientRect().top-8;}}}}catch(e){}
    return x;};
})();
