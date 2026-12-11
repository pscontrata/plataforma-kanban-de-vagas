// ===================== v0.50: Pesquisa em lista; EligIA busca e conta pela conversa (11/12/2026) =====================
// Pedidos da Gabu (11/12):
// 1. O resultado da busca rápida na página Pesquisa vem em lista (tabela), não em cartões.
// 2. A conversa da EligIA responde igual à página: qualquer texto que não seja um atalho ("meu dia", "resumo"...) vira busca.
//    Perguntas de contagem ("quantas pessoas tem em hunting na <vaga ou cliente>?") são respondidas na hora, com os dados da tela.

// ---------- 1. Pesquisa em lista ----------
function tabela50(res){
  if(!res)return '';
  const n=res.termos.length;
  if(!res.total)return `<div class="mini" style="margin:8px 0">Ninguém encontrado com ${res.termos.map(t=>'"'+esc(t)+'"').join(', ')}. Tente menos termos ou outra palavra.</div>`;
  const linhas=res.pessoas.map(p=>{
    const card=pessoa49(p,n),mot=(card.match(/<div class="mt49">[^]*?<\/div>/g)||[]).join(''),aps=(card.match(/<div class="aps49">[^]*<\/div><\/div>$/)||[''])[0].replace(/<\/div>$/,'');
    return `<tr><td><b>${esc(p.nome||'(sem nome)')}</b></td><td><span class="badge ${p.atende===n?'b-ok':'b-neu'}" title="Termos da busca que esta pessoa atende">${p.atende} de ${n}</span></td>
      <td>${esc(p.cargo)}${p.empresa?`<div class="mini">${esc(p.empresa)}</div>`:''}</td><td>${esc(p.cidade)}</td><td class="mot50">${mot}</td><td>${aps}</td></tr>`;}).join('');
  return `<div class="mini" style="margin:8px 0">${res.total} ${res.total===1?'pessoa':'pessoas'} · termos: ${res.termos.map(esc).join(', ')}${res.total>res.pessoas.length?` · mostrando as ${res.pessoas.length} primeiras`:''}</div>
   <div class="tablewrap"><table class="t t50"><tr><th>Nome</th><th>Termos</th><th>Cargo / empresa</th><th>Cidade</th><th>Onde achou</th><th>Onde está</th></tr>${linhas}</table></div>`;
}
(function(){const _vp=vPesquisa;vPesquisa=function(){
  const h=_vp.apply(this,arguments);
  if(!SRV.ativo||BUSCA49.carregando||BUSCA49.erro||!BUSCA49.res)return h;
  return h.replace(/<div class="res49p">[^]*?(<div class="panel" style="margin-top:12px"><h2>Bases que ainda|$)/,(m,fim)=>`<div class="res50">${tabela50(BUSCA49.res)}</div>${fim}`);};})();

// ---------- 2. Conversa: contagem por vaga e etapa ----------
const GENERICAS50=new Set(['ltda','grupo','brasil','empresa','empresas','industria','comercio','servicos','holding','participacoes','sociedade']);
const sa50=t=>' '+semAc(String(t||'')).toLowerCase().replace(/[^a-z0-9&]+/g,' ').trim()+' ';
function vagasCitadas50(q){
  const vis=VAGAS.filter(v=>typeof podeVerVaga!=='function'||podeVerVaga(v));
  const pontos=v=>{let p=0;
    // código: "129.1" vira "129 1" no texto comparável; o código mais comprido ganha (129.1 antes de 129)
    const cod=String(v.codigo||'').replace(/[^\d.]/g,'').replace(/^\.+|\.+$/g,'').replace(/\./g,' ');
    if(cod&&new RegExp(' '+cod+' ').test(q))p+=10+cod.length;
    sa50(v.cliente).trim().split(' ').filter(w=>w.length>=4&&!GENERICAS50.has(w)).forEach(w=>{if(q.includes(' '+w+' '))p+=6;});
    sa50(v.titulo).trim().split(' ').filter(w=>w.length>=4).forEach(w=>{if(q.includes(' '+w))p+=1;});
    return p;};
  const l=vis.map(v=>({v,p:pontos(v)})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
  if(!l.length)return [];
  const ativas=l.filter(x=>etapaV(x.v.etapa).tipo==='ativa');   // empate: as vagas abertas primeiro
  const melhor=l[0].p;return (ativas.length&&ativas[0].p===melhor?ativas:l).filter(x=>x.p===melhor).map(x=>x.v);
}
function contar50(t){
  const q=sa50(t);
  if(!/^ (quant|qtd|qtos|numero de|total de)/.test(q))return null;
  const vs=vagasCitadas50(q);
  if(!vs.length)return {de:'eli',txt:'De qual vaga? Escreva o código (ex.: PS 140), o cliente ou o cargo da vaga na pergunta.'};
  if(vs.length>1)return {de:'eli',txt:'Achei mais de uma vaga com esse nome: '+vs.slice(0,5).map(v=>(v.codigo?'PS '+v.codigo+' · ':'')+v.titulo).join('; ')+'. Escreva o código da vaga na pergunta.'};
  const v=vs[0],m=modelo(v),cs=CANDS.filter(c=>c.vagaId===v.id),ativos=cs.filter(c=>!c.rej);
  const rot=(v.codigo?'PS '+v.codigo+' · ':'')+v.titulo;
  const hunting=ativos.filter(c=>!c.etapa),porEtapa=m.etapas.map(e=>({e,n:ativos.filter(c=>c.etapa===e.id).length}));
  const rej=cs.filter(c=>c.rej).length;
  // nome inteiro da etapa na pergunta ("Entrevista 1") vale mais que uma palavra solta ("entrevista" acha as duas)
  const inteiro=m.etapas.filter(e=>q.includes(sa50(e.nome)));
  const quer=inteiro.length?inteiro:m.etapas.filter(e=>{const n=sa50(e.nome).trim();return n.split(' ').some(w=>w.length>=4&&q.includes(' '+w));});
  const querHunting=/ (hunting|hunt|rascunho|lista) /.test(q);
  const partes=[];
  if(querHunting)partes.push(`${hunting.length} na lista de hunting (antes do Kanban)`);
  quer.forEach(e=>{const x=porEtapa.find(y=>y.e.id===e.id);partes.push(`${x.n} em ${e.nome}`);});
  let txt;
  if(partes.length)txt=`Na vaga ${rot}: ${partes.join(' e ')}.`;
  else txt=`Na vaga ${rot}: ${hunting.length} na lista de hunting; no Kanban, ${porEtapa.filter(x=>x.n).map(x=>`${x.n} em ${x.e.nome}`).join(', ')||'ninguém ainda'}.`;
  txt+=` Total ativo: ${ativos.length}${rej?`; ${rej} ${rej===1?'rejeitada ou desistente':'rejeitadas ou desistentes'} fora dessa conta`:''}.`;
  return {de:'eli',txt,acoes50:[[v.id,'Abrir a vaga']]};
}
function eliAbrirVaga50(id){eliMarca29();abrirVaga(id);}

// ---------- 2. Conversa: tudo que não é atalho vira busca ----------
(function(){
  const ATALHO=/\b(meu dia|dia do time|seu dia|hoje|tarefa|agenda|sla|prazo|atras|parad|moviment|resumo|funil|como esta|atenc|conflit|capacidade|bom dia|boa tarde|boa noite|^oi\b|^ola\b|obrigad|ajuda)/;
  const _env=eliEnviar29;   // a da v0.49 (busca só com "quem", "buscar" ou vírgula)
  eliEnviar29=function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    if(!t)return;
    const conta=contar50(t);
    if(conta){S.eliChat.push({de:'eu',txt:t});S.eliChat.push(conta);S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();return;}
    if(!SRV.ativo||ATALHO.test(semAc(t).toLowerCase()))return _env.apply(this,arguments);
    // força o caminho de busca da v0.49: ela reconhece "buscar ..." como busca
    const original=t;if(i)i.value='buscar '+t;S.eliRasc='buscar '+t;
    _env.apply(this,arguments);
    const eu=[...S.eliChat].reverse().find(m=>m.de==='eu');if(eu)eu.txt=original;BUSCA49.q=original;render();
  };
  // botão "Abrir a vaga" nas respostas de contagem
  const _chat=chat29;chat29=function(){
    let h=_chat.apply(this,arguments);let k=-1;
    // conta todas as mensagens da EligIA (inclusive as que já trazem a lista da busca) para casar com S.eliChat
    return h.replace(/<div class="msg29 eli">([^<]*)(<div class="ac29">|<\/div>|<div class="res49">)/g,(m,txt,depois)=>{
      const msgs=S.eliChat.filter(x=>x.de==='eli');const mm=k<0?null:msgs[k];k++;
      return mm&&mm.acoes50&&depois!=='<div class="res49">'?`<div class="msg29 eli">${txt}<div class="ac29">${mm.acoes50.map(([id,l])=>`<button onclick="eliAbrirVaga50('${esc(id)}')">${esc(l)}</button>`).join('')}</div></div>`:m;});
  };
})();
