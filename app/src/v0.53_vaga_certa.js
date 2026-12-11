// ===================== v0.53: EligIA acha a vaga certa ("gerente de RH" não é "gerente societário") (11/12/2026) =====================
// Teste da Gabu: "quantas pessoas no hunting dessa vaga de gerente de rh da <cliente>?" empatava Gerente de RH, Gerente Societário
// e uma vaga teste do mesmo cliente, porque "rh" (2 letras) não contava e "gerente" e "vaga" contavam igual para todas.
// Agora: cada palavra do título que está na pergunta soma, cada palavra do título que NÃO está tira um ponto; siglas curtas
// (RH, TI, FP&A) contam; "vaga", "teste", "de" não contam. E depois de "Achei mais de uma vaga", a resposta escolhe entre elas
// ("gerente rh é diferente de gerente societário": o que vem depois de "diferente de" não conta).

const VAZIAS53=new Set(['de','da','do','das','dos','e','em','a','o','as','os','para','com','na','no','vaga','vagas','teste','tes','i','ii','iii']);
// siglas e formas comuns que a pessoa escreve de um jeito e o título traz de outro
const EQUIV53=[['rh','recursos humanos','gente e gestao','dp'],['ti','tecnologia'],['fp&a','fpa','planejamento financeiro'],['adm','administrativo','administrativa'],
  ['coord','coordenador','coordenadora','coordenacao'],['ger','gerente','gerencia'],['sr','senior'],['jr','junior'],['pl','pleno'],['financeiro','financeira','financas'],
  ['societario','societaria','corporativo'],['contabil','contabilidade'],['comercial','vendas']];
function palavras53(txt){return sa50(txt).trim().split(' ').filter(w=>w&&!VAZIAS53.has(w));}
// a pergunta "tem" a palavra do título? (igual, sinônimo da lista ou mesmo começo com 5+ letras: financeiro/financeira)
function tem53(q,w){
  if(q.includes(' '+w+' '))return true;
  if(w.length>=5&&new RegExp(' '+w.slice(0,5)).test(q))return true;
  const g=EQUIV53.find(x=>x.includes(w));return !!(g&&g.some(o=>q.includes(' '+o+' ')));
}
// tira o que vem depois de "diferente de", "não é", "nem", "exceto"
const positivo53=q=>' '+q.split(/ (diferente d[aeo]s?|nao e|nao eh|nao a|nao o|nem|exceto|menos a|menos o) /)[0].trim()+' ';
function pontos53(v,q){
  let p=0;
  const cod=String(v.codigo||'').replace(/[^\d.]/g,'').replace(/^\.+|\.+$/g,'').replace(/\./g,' ');
  if(cod&&q.includes(' '+cod+' '))p+=100+cod.length;
  const cli=palavras53(v.cliente).filter(w=>w.length>=3&&!GENERICAS50.has(w));
  if(cli.some(w=>q.includes(' '+w+' ')))p+=10;
  const tit=palavras53(v.titulo),bate=tit.filter(w=>tem53(q,w)).length;
  if(bate)p+=bate*3-(tit.length-bate);
  return p;
}
vagasCitadas50=function(q){
  q=positivo53(q);
  const vis=VAGAS.filter(v=>typeof podeVerVaga!=='function'||podeVerVaga(v));
  const l=vis.map(v=>({v,p:pontos53(v,q)})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
  if(!l.length)return [];
  const ativas=l.filter(x=>etapaV(x.v.etapa).tipo==='ativa');   // empate: as vagas abertas primeiro
  const melhor=l[0].p;return (ativas.length&&ativas[0].p===melhor?ativas:l).filter(x=>x.p===melhor).map(x=>x.v);
};

// depois de "Achei mais de uma vaga": a próxima mensagem escolhe entre elas
(function(){
  const marcar=(t,r)=>{if(r&&/^Achei mais de uma vaga/.test(r.txt||'')){S.eliEscolha53={pergunta:t,ids:vagasCitadas50(sa50(t)).map(v=>v.id)};
    r.acoes53=S.eliEscolha53.ids.map(id=>{const v=vagaById(id);return [id,(v.codigo?'PS '+v.codigo+' · ':'')+v.titulo];});
    r.txt='Achei mais de uma vaga com esse nome. Qual delas?';r.pergunta53=t;}return r;};
  const _c=contar50;contar50=function(t){return marcar(t,_c.apply(this,arguments));};
  const _q=quem52;quem52=function(t){return marcar(t,_q.apply(this,arguments));};
  const _env=eliEnviar29;
  eliEnviar29=function(){
    const i=document.getElementById('eliIn'),t=String(i?i.value:S.eliRasc||'').trim();
    if(!t)return;
    const e=S.eliEscolha53;
    if(e){S.eliEscolha53=null;
      const q=positivo53(sa50(t)),cand=e.ids.map(vagaById).filter(Boolean).map(v=>({v,p:pontos53(v,q)})).sort((a,b)=>b.p-a.p);
      if(cand.length&&cand[0].p>0&&(cand.length===1||cand[0].p>cand[1].p)){escolher53(cand[0].v.id,t,e.pergunta);return;}
    }
    return _env.apply(this,arguments);
  };
  // os botões com as vagas na resposta
  const _chat=chat29;chat29=function(){
    let h=_chat.apply(this,arguments);let k=-1;
    return h.replace(/<div class="msg29 eli">([^<]*)(<div class="ac29">|<\/div>|<div class="res49">)/g,(m,txt,depois)=>{
      const msgs=S.eliChat.filter(x=>x.de==='eli');const mm=k<0?null:msgs[k];k++;
      if(!mm||!mm.acoes53)return m;
      return `<div class="msg29 eli">${txt}<div class="ac29">${mm.acoes53.map(([id,l])=>`<button onclick="escolher53('${esc(id)}',null,${esc(JSON.stringify(mm.pergunta53||''))})">${esc(l)}</button>`).join('')}</div>${depois}`;});
  };
})();
function escolher53(id,falou,pergunta){
  const v=vagaById(id);if(!v)return;
  pergunta=pergunta||(S.eliEscolha53&&S.eliEscolha53.pergunta)||'';S.eliEscolha53=null;
  const ref=v.codigo?' PS '+v.codigo:' '+v.titulo;
  const r=quem52(pergunta+ref,null)||contar50(pergunta+ref)||{de:'eli',txt:'Vaga escolhida: '+(v.codigo?'PS '+v.codigo+' · ':'')+v.titulo+'.',acoes50:[[v.id,'Abrir a vaga']]};
  S.eliVaga52=v.id;
  S.eliChat.push({de:'eu',txt:falou||((v.codigo?'PS '+v.codigo+' · ':'')+v.titulo)});S.eliChat.push(r);
  S.eliRasc='';S.eliChip29='chat';S.eliFoco29=true;render();
}
