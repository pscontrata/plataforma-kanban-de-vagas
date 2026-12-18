// ===================== v0.88: Monitoramento · data prevista editável, duplicados e excluir =====================
// Pedido da Gabu (18/12/2026):
// - Na ficha, a data "Previsto" de cada contato passa a ser editável (ex.: em vez do dia 14, fazer no dia 15).
//   A data calculada (admissão + dias) continua sendo o padrão; só a que for mudada à mão fica guardada no contato
//   (campo prev). Voltar para a data calculada, ou apagar o campo, devolve ao cálculo. Tudo vai para o histórico.
// - Linha da planilha que repete uma pessoa já fechada pela plataforma (mesmo candidato e mesma empresa) ganha o selo
//   "duplicado" na tabela, para a Master excluir.
// - Linha que vem do fechamento de uma vaga também pode sair do monitoramento (Master): a vaga e o fechamento não mudam,
//   só deixam de aparecer aqui. Fica registrado no histórico da vaga e pode voltar pelo aviso no fim da tabela.

// ---------- contato: data prevista (calculada ou mudada à mão) ----------
function prevCalc88(r,i){return r.adm?somaDias79(r.adm,PONTOS79[i]):'';}
const _stCont88=stCont84;
stCont84=function(r,i){const c=(r.contatos||[])[i]||{};
  if(!c.prev)return _stCont88.apply(this,arguments);
  // com data mudada à mão: mesma regra, contando a partir da data nova
  const off=PONTOS79[i],tem=!!(c.feito||c.data||c.comCand||c.comCli);
  if(r.gar!=null&&off>r.gar&&!tem)return null;
  const prev=c.prev,hoje=hojeISO(),fimGar=r.adm&&r.gar!=null?somaDias79(r.adm,r.gar):'',m={manual:1};
  if(c.feito==='Sim')return {k:'feito',l:'Feito',prev,...m};
  if(['Sim','Cancelada'].includes(r.saiu))return {k:'enc',l:'Encerrado',prev,...m};
  if(c.feito==='Não')return {k:'nao',l:'Não feito',prev,...m};
  if(prev<hoje)return fimGar&&fimGar<hoje?{k:'nao',l:'Não feito',prev,...m}:{k:'atr',l:'Atrasado',prev,...m};
  if(prev<=somaDias79(hoje,7))return {k:'prox',l:'Próximos 7 dias',prev,...m};
  return {k:'fut',l:'Futuro',prev,...m};};

// ---------- duplicados e linhas tiradas do monitoramento ----------
const chave88=(cand,emp)=>semAc84(String(cand||'').trim())+'|'+semAc84(String(emp||'').trim());
const _linhas88=linhasMon84;
linhasMon84=function(){const l=_linhas88.apply(this,arguments).filter(r=>!(r.fonte==='v'&&r.obj.fechamento&&r.obj.fechamento.foraMon));
  const vs=new Map(l.filter(r=>r.fonte==='v').map(r=>[chave88(r.cand,r.emp),r]));
  l.forEach(r=>{if(r.fonte==='m'){const v=vs.get(chave88(r.cand,r.emp));r.dup=v?(v.cod||v.vaga||'vaga'):'';}});
  return l;};
const foraMon88=()=>VAGAS.filter(v=>v.fechamento&&v.fechamento.nome&&v.fechamento.foraMon&&podeVerVaga(v));

const _acomp88=acompMon84;
acompMon84=function(){let h=_acomp88.apply(this,arguments);if(typeof h!=='string'||h.indexOf('t85')<0)return h;
  const mapa={};linhasMon84().forEach(r=>{mapa[r.id]=r;});
  const tpl=document.createElement('template');tpl.innerHTML=h;
  const col=COLS84.findIndex(c=>c[0]==='cand');
  tpl.content.querySelectorAll('table.t85 tbody tr.click').forEach(tr=>{
    const m=(tr.getAttribute('onclick')||'').match(/decodeURIComponent\('([^']*)'\)/);const r=m?mapa[decodeURIComponent(m[1])]:null;
    if(!r)return;const td=tr.children[col];
    if(r.dup&&td){td.insertAdjacentHTML('beforeend',` <span class="badge b-duv dup88" title="Esta pessoa já está no monitoramento pelo fechamento da vaga ${esc(r.dup)}. Abra esta linha para excluir a repetida.">duplicado</span>`);}
    r.contatos.forEach((c,i)=>{if(c&&c.prev){const cel=tr.querySelectorAll('td.c84')[i];if(cel){cel.classList.add('man88');cel.title=(cel.title||'')+'\nData mudada à mão';}}});});
  h=tpl.innerHTML;
  const fora=foraMon88();
  if(fora.length){const nomes=fora.map(v=>`<span class="fora88">${esc(primeiroNome(v.fechamento.nome))} <span class="mini">${esc(cod(v))}</span>${U().perfil==='Master'?` <button class="btn sm" onclick="voltarMon88('${esc(v.id)}')">Voltar</button>`:''}</span>`).join(' ');
    h+=`<div class="mini fora88w">Tiradas do monitoramento (a vaga continua com o fechamento): ${nomes}</div>`;}
  return h;};

// ---------- ficha: data prevista editável e botões de excluir ----------
const _ficha88=fichaMon84;
fichaMon84=function(id){_ficha88.apply(this,arguments);if(!S.modal||!S.mon84)return;
  const r=id?linhasMon84().find(x=>x.id===id):null,ed=podeEditarMon84(),master=U().perfil==='Master';
  const _m=S.modal;
  S.modal=function(){let h=_m.apply(this,arguments);
    // coluna Previsto vira campo de data
    h=h.replace(/<td>([^<]*)<\/td>(\s*<td><select class="in" name="c(\d)_feito")/g,(t,txt,resto,i)=>{i=+i;
      const c=(r&&r.contatos[i])||{},calc=r?prevCalc88(r,i):'',val=c.prev||calc;
      return `<td><input class="in prev88${c.prev?' man88':''}" type="date" name="c${i}_prev" value="${esc(val)}" data-calc="${esc(calc)}" ${ed?'':'disabled'} title="${calc?'Calculada: '+fmtD(calc):'Sem admissão: preencha se quiser marcar a data'}${c.prev?' · mudada à mão':''}">${c.prev&&calc?`<div class="mini">calculada ${fmtD(calc).slice(0,5)}</div>`:''}</td>${resto}`;});
    h=h.replace('<th>Previsto</th>','<th>Previsto <span class="mini">(pode mudar)</span></th>');
    if(r&&r.dup)h=h.replace('<h3>Dados</h3>',`<div class="note">Esta pessoa já está no monitoramento pelo fechamento da vaga ${esc(r.dup)}. Esta linha veio da planilha e está repetida: se for o caso, use Excluir.</div><h3>Dados</h3>`);
    if(r&&r.fonte==='v'&&master)h=h.replace('<span class="sp"></span>',`<button class="btn red" onclick="tirarMon88('${esc(r.obj.id)}')">Tirar do monitoramento</button><span class="sp"></span>`);
    return h;};
  render();};

// ---------- salvar: grava a data prevista mudada ----------
const _salvar88=salvarMon84;
salvarMon84=function(){const fm=document.getElementById('fm84');if(!fm||!podeEditarMon84())return _salvar88.apply(this,arguments);
  const st=S.mon84||{};const novos=[];
  fm.querySelectorAll('input.prev88').forEach(inp=>{const i=+inp.name.match(/c(\d)_prev/)[1];novos[i]={val:inp.value||'',calc:inp.dataset.calc||''};});
  const aplicar=(alvo,adm)=>{const mud=[];const cs=alvo.contatos||(alvo.contatos=[]);
    novos.forEach((n,i)=>{if(!n)return;const calc=adm?somaDias79(adm,PONTOS79[i]):'';const nv=n.val&&n.val!==calc?n.val:'';
      const c=cs[i]||{n:i+1},antes=c.prev||'';if(antes===nv)return;
      if(nv)c.prev=nv;else delete c.prev;cs[i]=c;
      mud.push(`${i+1}º contato: data prevista ${antes?fmtD(antes):fmtD(calc)||'(vazio)'} → ${nv?fmtD(nv)+' (mudada à mão)':(calc?fmtD(calc)+' (calculada)':'(vazio)')}`);});
    for(let i=0;i<cs.length;i++)if(!cs[i])cs[i]={n:i+1};
    return mud;};
  if(!st.id){const n0=MONIT.length;_salvar88.apply(this,arguments);
    if(MONIT.length>n0){const a=MONIT[MONIT.length-1],mud=aplicar(a,a.admissao);if(mud.length){a.log[0].txt+='; '+mud.join('; ');render();}}
    return;}
  const r=linhasMon84().find(x=>x.id===st.id);if(!r)return _salvar88.apply(this,arguments);
  // admissão nova no formulário: a data calculada é a da admissão nova
  const admF=fm.querySelector('[name=adm]');const adm=admF&&!admF.disabled?admF.value:r.adm;
  const alvo=r.fonte==='v'?r.obj.fechamento:r.obj,mud=aplicar(alvo,adm);
  if(mud.length){if(r.fonte==='v')logV(r.obj,'Monitoramento: '+mud.join('; '));
    else alvo.log=[{data:agora(),quem:U().nome,txt:mud.join('; ')},...(alvo.log||[])];
    audit(`Monitoramento alterado: ${r.cand} (data prevista)`);}
  _salvar88.apply(this,arguments);
  if(mud.length&&!S.modal){toast('Monitoramento salvo');}};

// ---------- linha do fechamento da vaga: tirar e voltar ----------
function tirarMon88(vid){const v=VAGAS.find(x=>x.id===vid);if(!v||!v.fechamento||U().perfil!=='Master')return;
  confirmar(`Tirar <b>${esc(v.fechamento.nome)}</b> (${esc(v.cliente||'')} · ${esc(cod(v))}) do monitoramento?<br><span class="mini">A vaga e os dados do fechamento continuam como estão; a pessoa só deixa de aparecer nesta tabela. Dá para voltar pelo aviso no fim da tabela.</span>`,()=>{
    v.fechamento.foraMon=true;logV(v,'Monitoramento: pessoa tirada do monitoramento ('+v.fechamento.nome+')');
    audit(`Monitoramento: ${v.fechamento.nome} tirado(a) do monitoramento (${cod(v)})`);S.modal=null;toast('Tirado do monitoramento');render();});}
function voltarMon88(vid){const v=VAGAS.find(x=>x.id===vid);if(!v||!v.fechamento||U().perfil!=='Master')return;
  delete v.fechamento.foraMon;logV(v,'Monitoramento: pessoa voltou para o monitoramento ('+v.fechamento.nome+')');
  audit(`Monitoramento: ${v.fechamento.nome} voltou para o monitoramento (${cod(v)})`);toast('Voltou para o monitoramento');render();}
