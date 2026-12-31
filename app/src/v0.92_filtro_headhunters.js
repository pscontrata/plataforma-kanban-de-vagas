// ===================== v0.92: filtro de pessoas em Carga e Resultado por headhunter (Resumo executivo) =====================
// Pedido da Gabu (31/12): nas duas seções por headhunter, escolher quem aparece e ver também
// quem já saiu do time mas teve vaga no ano.
// - Carga por headhunter: é a carga atual; entram as pessoas (ativas ou não) com vaga aberta ou vaga para entrar.
// - Resultado por headhunter: entram as pessoas (ativas ou não) com vaga no ano escolhido no topo
//   (fechada, encerrada, aberta no ano ou ainda aberta).
// - Cada seção tem o seu filtro. A escolha fica guardada neste navegador (quem você tirou continua fora;
//   pessoa nova aparece marcada). A linha "Geral" continua com todas as vagas da PS.

const CH92='psvagas_ex92_hh';
S.ex92=(()=>{try{const o=JSON.parse(localStorage.getItem(CH92)||'{}');return {carga:Array.isArray(o.carga)?o.carga:[],res:Array.isArray(o.res)?o.res:[]};}catch(e){return {carga:[],res:[]};}})();
const salva92=()=>{try{localStorage.setItem(CH92,JSON.stringify(S.ex92));}catch(e){}};
const nomeHH92=u=>primeiroNome(u.nome);
const ordHH92=l=>l.sort((a,b)=>(b.ativo?1:0)-(a.ativo?1:0)||nomeHH92(a).localeCompare(nomeHH92(b),'pt'));

function hhsCand92(sec){
  const vs=base89(),ano=S.ex89.ano;
  const quem=USERS.filter(u=>['Recrutador','Master'].includes(u.perfil));
  if(sec==='carga')return ordHH92(quem.filter(u=>vs.some(v=>daHH89(v,u.id)&&aberta89(v))
    ||CONFIG.paraEntrar89.some(e=>e.colocar!=='Não'&&semAc(e.hh||'').includes(semAc(nomeHH92(u))))));
  const doAno=v=>dFat89(v).startsWith(ano)||refSla89(v).startsWith(ano)||(v.abertura||'').startsWith(ano)||(aberta89(v)&&ano>=hojeISO().slice(0,4));
  return ordHH92(quem.filter(u=>vs.some(v=>daHH89(v,u.id)&&doAno(v))));
}
hhsSec89=function(sec){const fora=S.ex92[sec]||[];return hhsCand92(sec).filter(u=>!fora.includes(u.id));};

function hhTog92(sec,id){const l=S.ex92[sec];S.ex92[sec]=l.includes(id)?l.filter(x=>x!==id):l.concat(id);salva92();render();}
function hhTodos92(sec,modo){const c=hhsCand92(sec);
  S.ex92[sec]=modo==='todas'?[]:modo==='ativas'?c.filter(u=>!u.ativo).map(u=>u.id):c.map(u=>u.id);salva92();render();}

function barraHH92(sec){
  const c=hhsCand92(sec);if(!c.length)return '';
  const fora=S.ex92[sec]||[],n=c.filter(u=>!fora.includes(u.id)).length,temInat=c.some(u=>!u.ativo);
  return `<div class="hf92" role="group" aria-label="Headhunters que aparecem nesta seção">
    <span class="mini">Mostrar:</span>
    ${c.map(u=>{const on=!fora.includes(u.id);return `<button class="hc92 ${on?'on':''} ${u.ativo?'':'in92'}" aria-pressed="${on}" onclick="hhTog92('${sec}','${u.id}')" title="${u.ativo?'':'Não está mais no time · '}${on?'Clique para tirar':'Clique para mostrar'}">${on?'✓ ':''}${esc(nomeHH92(u))}${u.ativo?'':' <i>inativa</i>'}</button>`;}).join('')}
    <span class="hl92">
      ${n<c.length?`<button class="btn sm" onclick="hhTodos92('${sec}','todas')">Todas</button>`:''}
      ${temInat?`<button class="btn sm" onclick="hhTodos92('${sec}','ativas')">Só as ativas</button>`:''}
      ${n?`<button class="btn sm" onclick="hhTodos92('${sec}','nenhuma')">Nenhuma</button>`:''}
    </span>
    <span class="mini">${n} de ${c.length}${sec==='res'?' com vaga em '+esc(S.ex89.ano):' com carga hoje'}</span>
  </div>`;
}

(function(){
  const _s=secoes89;
  secoes89=function(){const l=_s.apply(this,arguments);
    return l.map(([t,h])=>t==='Carga por headhunter'?[t,barraHH92('carga')+(hhsSec89('carga').length||!hhsCand92('carga').length?h:'<div class="mini vz89">Ninguém marcado no filtro.</div>')]
      :t==='Resultado por headhunter'?[t,barraHH92('res')+h]:[t,h]);};
})();
