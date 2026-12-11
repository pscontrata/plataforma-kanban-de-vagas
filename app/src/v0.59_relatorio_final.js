// ===================== v0.59: subaba "Relatório final" da vaga (pedido da Gabu, 11/12/2026) =====================
// Segue o "Prompt Mestre de Relatório de Fechamento" v1.0 da Gabu: uma página A4 para o cliente, com o mesmo
// esqueleto para todas as vagas. A plataforma preenche o que sabe (datas, hunting, Kanban, inscritos, contratado);
// a recrutadora completa o resto à mão (marcos, motivo, trajetória, cor do selo...). Todo número automático pode
// ser trocado à mão; etapa sem número sai da página. Sem IA: os textos fixos vêm de CONFIG.relFinal59, que a
// Master pode trocar ("Salvar textos como padrão"). O PDF sai pela impressão do navegador (custo zero).
// Fora da página, sempre: código da vaga, salário, honorários e nome de candidato não contratado.
const RF_MODELO59='1.0';
CONFIG.relFinal59=Object.assign({
  estudo:'Estudo de nomenclaturas, empresas-alvo e praças mais aderentes.',
  hunting:'Hunting ativo com inteligência PS',
  huntingTrafego:' e hunting de tráfego pago',
  trafego:'Campanha de alcance{canal}, com {n} inscritos triados com o mesmo perfil.',
  obrigadaF:'Obrigada pela confiança.',
  fraseF:'Foi um prazer conduzir esta escolha com a {cliente}. Seguimos ao lado de vocês e de {nome} durante os {garantia} dias de garantia, acompanhando a chegada a partir de {inicio}.',
  obrigadaE:'Obrigada pela parceria.',
  fraseE:'Agradecemos a confiança da {cliente} e seguimos à disposição para as próximas posições. Os perfis mapeados seguem conhecidos pela PS e podem ser retomados.',
  rodape:'PS Contrata · Belo Horizonte · pscontrata.com.br',
  assinatura:'Pessoas certas sustentam o futuro.'},CONFIG.relFinal59||{});
const RF_TEXTOS59=Object.keys(CONFIG.relFinal59);

const ddmm59=iso=>{const f=fmtD(iso);return f==='–'?'':f.slice(0,5);};
const diasEntre59=(a,b)=>a&&b?Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5):null;
const num59=x=>{const s=String(x??'').trim();return s===''?null:s;};       // "250+" vale como número (piso)
const fmtN59=n=>{const s=String(n);return /^\d{4,}$/.test(s)?Number(s).toLocaleString('pt-BR'):s;};

// O relatório da vaga, criado na primeira vez com o que a plataforma já sabe
function rf59(v){
  if(!v.relFinal){
    const contr=CANDS.find(c=>c.vagaId===v.id&&c.etapa&&(etapasKb(v).find(e=>e.id===c.etapa)||{}).tipo==='contratado');
    v.relFinal={modelo:RF_MODELO59,resultado:contr?'fechada':'encerrada',cargo:v.titulo||'',local:(v.local||'').replace(/\s*·\s*Brasil$/i,''),
      conduzida:recrutadorasTxt(v).split(' / ').join(' e '),cliente:v.cliente||'',corCliente:'#24272B',
      abertura:v.abertura||'',fechamento:v.dataFim||'',inicio:'',garantia:'',trajetoria:'',motivo:'',propostaNota:'',
      estudo:true,trafego:false,canal:'',entrevistadores:'',marcos:'',ov:{},textos:{}};
  }
  const r=v.relFinal;r.ov=r.ov||{};r.textos=r.textos||{};return r;
}
const txt59=(r,k)=>r.textos[k]!=null&&r.textos[k]!==''?r.textos[k]:CONFIG.relFinal59[k];

// Números automáticos (cada um pode ser trocado à mão em r.ov)
function rfAuto59(v){
  const cs=CANDS.filter(c=>c.vagaId===v.id),et=etapasKb(v),ix=id=>et.findIndex(e=>e.id===id);
  const ras=cs.filter(c=>c.origem==='rascunho');
  const g=c=>{const s=c.status||'';if(c.etapa||/^ok\b/i.test(s))return 'seguiram';if(/sem resposta/i.test(s))return 'naoResp';
    if(/sem interesse|declin|desist/i.test(s))return 'recusaram';if(stCor(s)==='vermelho'||c.rej)return 'naoAvanc';return '';};
  const n=k=>ras.filter(c=>g(c)===k).length;
  const pos=c=>{const e=et[ix(c.etapa)];if(!e)return -1;if(e.tipo==='contratado')return 999;if(e.tipo==='nao_selecionado')return -1;return ix(c.etapa);};
  const kb=cs.filter(c=>c.etapa&&ix(c.etapa)>=0);
  const chegou=pred=>{const i=et.findIndex(pred);return i<0?null:kb.filter(c=>pos(c)>=i).length;};
  const contr=kb.filter(c=>(et[ix(c.etapa)]||{}).tipo==='contratado');
  const a={selecionados:ras.length,seguiram:n('seguiram'),naoResp:n('naoResp'),recusaram:n('recusaram'),naoAvanc:n('naoAvanc'),
    semStatus:ras.filter(c=>!g(c)).length,
    entrevistadosPS:chegou(e=>e.chk==='e1')??chegou(e=>/entrevista/i.test(e.nome)),
    e2:chegou(e=>e.chk==='e2'),caseN:chegou(e=>/case|din[aâ]mica/i.test(e.nome)),
    apresentados:chegou(e=>/apresenta/i.test(e.nome)),proposta:chegou(e=>/proposta/i.test(e.nome)),
    contratado:contr.length,contratadoNome:contr[0]?contr[0].nome||'':'',inscritos:nInscritos58(v)};
  a.abordados=a.seguiram+a.naoResp+a.recusaram+a.naoAvanc;
  a.entrevistas=(a.entrevistadosPS||0)+(a.e2||0)+(a.apresentados||0);
  return a;
}
const NUMS59=[['ranqueados','Leads ranqueados no mercado'],['selecionados','Leads selecionados'],['abordados','Qualificados e abordados'],
  ['naoResp','  não responderam'],['recusaram','  recusaram'],['naoAvanc','  não avançaram'],['seguiram','  seguiram'],
  ['entrevistadosPS','Entrevistados pela PS'],['e2','  em 2ª entrevista'],['caseN','  em case'],['prontos','Prontos para apresentação'],
  ['apresentados','Apresentados ao cliente'],['proposta','Proposta'],['contratado','Contratado'],['inscritos','Inscritos do tráfego pago'],['entrevistas','Entrevistas realizadas']];
function rfNums59(v,r){const a=rfAuto59(v),o={};NUMS59.forEach(([k])=>{const m=num59(r.ov[k]);o[k]=m!=null?m:(a[k]==null?null:a[k]);});o.auto=a;return o;}
const pos59=x=>x!=null&&x!==''&&String(x)!=='0';

function rfMarcos59(r){
  return String(r.marcos||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
    const m=l.match(/^(\[?[\wÀ-ú\/]{2,10}\]?)\s*(?:·|-|–)?\s+(.+)$/);return m?[m[1],m[2]]:['',l];});
}
function rfPend59(v,r,N){
  const p=[];const fechada=r.resultado==='fechada';
  if(!r.abertura)p.push('Data de abertura (início do SLA)');if(!r.fechamento)p.push(fechada?'Data em que a vaga fechou':'Data do encerramento');
  if(!/kickoff/i.test(r.marcos||''))p.push('Data do kickoff com o cliente (nos marcos)');
  if(fechada){if(!r.inicio)p.push('Data de início do contratado');if(!r.garantia)p.push('Dias de garantia');if(!r.trajetoria)p.push('Uma linha de trajetória do contratado');
    if(!N.auto.contratadoNome&&!r.contratadoNome)p.push('Nome do contratado');}
  else if(!r.motivo)p.push('Motivo do encerramento, na visão do cliente');
  if(N.auto.semStatus&&!num59(r.ov.abordados))p.push(`${N.auto.semStatus} pessoa(s) do hunting ainda sem resultado da abordagem (sem status, Hunting LinkedIn ou Em avaliação): ficam fora de "Qualificados e abordados". Confirmar com a headhunter antes de contar como "não responderam"`);
  if(r.corCliente==='#24272B')p.push('Cor da marca do cliente (para o selo)');
  return p;
}

// A página A4 (794 × 1123). Usada na prévia e no PDF.
function rfPagina59(v){
  const r=rf59(v),N=rfNums59(v,r),fechada=r.resultado==='fechada';
  const nome=r.contratadoNome||N.auto.contratadoNome||'';
  const sub=(k,t)=>esc(t).replace(/\{(\w+)\}/g,(_,x)=>esc(({cliente:r.cliente,nome:primeiroNome(nome)||nome,garantia:r.garantia||'[dias]',inicio:ddmm59(r.inicio)||'[data]',
    n:fmtN59(N.inscritos||0),canal:r.canal?' no '+r.canal:''})[x]??''));
  const tempo=diasEntre59(r.abertura,r.fechamento);
  const tempoTxt=tempo==null?'–':tempo>=60?`${Math.round(tempo/30.4)} meses`:`${tempo} dias`;
  const cards=[['Abertura da vaga',fmtD(r.abertura)],[fechada?'Vaga fechada':'Encerramento alinhado',fmtD(r.fechamento)],
    [fechada?'Tempo até o fechamento':'Duração',tempoTxt],fechada?['Início do contratado',fmtD(r.inicio)]:['Entrevistas realizadas',fmtN59(N.entrevistas||'–')]];
  // funil
  const bars=[];const B=(l,n,s)=>{if(pos59(n))bars.push([l,n,s||'']);};
  B('Leads ranqueados no mercado',N.ranqueados);B('Leads selecionados',N.selecionados);
  const sAb=[['naoResp','não responderam'],['recusaram','recusaram'],['naoAvanc','não avançaram'],['seguiram','seguiram']].filter(([k])=>pos59(N[k]))
    .map(([k,l])=>`<b class="${k==='seguiram'?'az':''}">${fmtN59(N[k])}</b> ${l}`).join('&nbsp;&nbsp; ');
  B('Qualificados e abordados',N.abordados,sAb);
  const sPS=['Entrevistas, testes e análises de inteligência e comportamento',...[['e2','em 2ª entrevista'],['caseN','em case']].filter(([k])=>pos59(N[k])).map(([k,l])=>`<b class="az">${fmtN59(N[k])}</b> ${l}`)].join(' · ');
  B('Entrevistados pela PS',N.entrevistadosPS,sPS);B('Prontos para apresentação',N.prontos);
  const ent=String(r.entrevistadores||'').split('\n').map(l=>l.split(':')).filter(x=>x.length>1&&x[0].trim()&&pos59(x[1].trim()));
  if(ent.length)ent.forEach(([l,n])=>B(l.trim(),n.trim()));else B('Apresentados ao cliente',N.apresentados);
  B('Proposta',N.proposta,r.propostaNota?esc(r.propostaNota):'');if(fechada)B('Contratado',N.contratado);
  const cores=['#0C3664','#1D4F86','#006DC7','#2F84D2','#4D9AE0','#6EAFE8','#93C4EF','#B8D8F4'];
  const fun=bars.map(([l,n,s],i)=>{const ult=i===bars.length-1,w=Math.max(42,100-i*Math.min(9,58/Math.max(1,bars.length-1)));const c=ult?'#A68A56':cores[Math.min(i,cores.length-1)];
    const claro=!ult&&i>=5;return `<div class="rf-bar" style="width:${w}%;background:${c};color:${claro?'#0C3664':'#fff'}"><span>${esc(l)}</span><b>${esc(fmtN59(n))}</b></div>${s?`<div class="rf-sub">${s}</div>`:''}`;}).join('');
  const marcos=rfMarcos59(r).map(([d,t],i,a)=>`<div class="rf-m ${i===a.length-1?'ult':''}"><b>${esc(d)}</b> ${esc(t)}</div>`).join('');
  const est=[r.estudo?['Estudo de mercado',txt59(r,'estudo')]:null,['Hunting',txt59(r,'hunting')+(r.trafego?txt59(r,'huntingTrafego'):'')+'.'],
    r.trafego?['Tráfego pago',sub('',txt59(r,'trafego')).replace(/(\d[\d.]*) inscritos/,'<b>$1 inscritos</b>')]:null].filter(Boolean)
    .map(([t,d])=>`<div class="rf-est"><b>${t}</b><div>${t==='Tráfego pago'?d:esc(d)}</div></div>`).join('');
  const final=fechada
    ?`<div class="rf-dark"><div class="rf-k">PROFISSIONAL CONTRATADO</div><div class="rf-nome">${esc(nome||'[nome do contratado]')}</div>
       <div class="rf-cg">${esc(r.cargo)}${r.inicio?' · início em '+fmtD(r.inicio):''}</div>${r.trajetoria?`<div class="rf-tj">${esc(r.trajetoria)}</div>`:''}</div>
      <div class="rf-obr"><b>${esc(txt59(r,'obrigadaF'))}</b><div>${sub('',txt59(r,'fraseF'))}</div></div>`
    :`<div class="rf-dark"><div class="rf-k">POR QUE ENCERRAMOS</div><div class="rf-tj">${esc(r.motivo||'[motivo do encerramento, na visão do cliente]')}</div></div>
      <div class="rf-obr"><b>${esc(txt59(r,'obrigadaE'))}</b><div>${sub('',txt59(r,'fraseE'))}</div></div>`;
  return `<div class="rf-pg">
  <div class="rf-hd"><div class="rf-top"><span class="rf-logo"><i></i>PS CONTRATA</span><span class="rf-tipo">RELATÓRIO DE ${fechada?'FECHAMENTO':'ENCERRAMENTO'} DE VAGA</span></div>
   <div class="rf-tl"><div><div class="rf-cargo">${esc(r.cargo)}</div><div class="rf-loc">${esc([r.local,r.conduzida?'Conduzida por '+r.conduzida:''].filter(Boolean).join(' · '))}</div></div>
   <div class="rf-cli"><span>CLIENTE</span><b style="background:${esc(r.corCliente||'#24272B')}">${esc(r.cliente)}</b></div></div></div>
  <div class="rf-cards">${cards.map(([l,d],i)=>`<div class="${i===3?'on':''}"><span>${l}</span><b>${esc(d)}</b></div>`).join('')}</div>
  <div class="rf-cols"><div class="rf-c1"><h3>${fechada?'DO MERCADO À CONTRATAÇÃO':'DO MERCADO AO CLIENTE'}</h3>${fun||'<div class="rf-sub">Sem números ainda.</div>'}
    ${fechada?'':`<h3>ESTRATÉGIA ADOTADA</h3>${est}`}</div>
   <div class="rf-c2"><h3>MARCOS DO PROCESSO</h3><div class="rf-ms">${marcos||'<div class="rf-sub">Preencha os marcos ao lado.</div>'}</div>
    ${fechada?`<h3>ESTRATÉGIA ADOTADA</h3>${est}`:''}</div></div>
  <div class="rf-fim">${final}</div>
  <div class="rf-ft"><span>${esc(txt59(r,'rodape'))}</span><i>${esc(txt59(r,'assinatura'))}</i></div></div>`;
}

const RF_CSS59=`.rf-pg{width:794px;height:1123px;background:#F9F8F4;color:#24272B;font-family:"Obvia","Segoe UI","Helvetica Neue",Arial,sans-serif;position:relative;overflow:hidden;box-sizing:border-box;font-size:13px;line-height:1.35}
.rf-pg *{box-sizing:border-box}
.rf-hd{background:#0C3664;color:#fff;padding:26px 44px 24px}
.rf-top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(166,138,86,.55);padding-bottom:14px}
.rf-logo{font-weight:700;letter-spacing:2px;font-size:15px;display:flex;align-items:center;gap:10px}.rf-logo i{width:16px;height:16px;border:2px solid #fff;transform:rotate(45deg);display:inline-block}
.rf-tipo{color:#A68A56;letter-spacing:1.5px;font-size:12px;font-weight:600}
.rf-tl{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:20px}
.rf-cargo{font-size:31px;font-weight:800;line-height:1.1}.rf-loc{font-size:13px;opacity:.85;margin-top:8px}
.rf-cli{text-align:right;flex-shrink:0}.rf-cli span{display:block;font-size:12px;letter-spacing:1.5px;opacity:.85;margin-bottom:6px}
.rf-cli b{display:inline-block;padding:11px 18px;border-radius:7px;font-size:19px;color:#fff;max-width:240px}
.rf-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:20px 44px 6px}
.rf-cards div{background:#fff;border:1px solid #E6E2D8;border-radius:8px;padding:12px 14px}.rf-cards span{display:block;font-size:12px;color:#5B6066}
.rf-cards b{display:block;font-size:20px;color:#0C3664;margin-top:4px}.rf-cards .on{background:#0C3664;border-color:#0C3664}.rf-cards .on span{color:#E6ECF5}.rf-cards .on b{color:#fff}
.rf-cols{display:grid;grid-template-columns:54% 1fr;gap:26px;padding:8px 44px 0}
.rf-pg h3{font-size:15px;letter-spacing:1.2px;color:#0C3664;margin:18px 0 12px;font-weight:800}.rf-pg h3:after{content:"";display:block;width:40px;height:2px;background:#A68A56;margin-top:7px}
.rf-bar{display:flex;justify-content:space-between;align-items:center;border-radius:5px;padding:8px 14px;margin-bottom:6px;font-size:13.5px}.rf-bar b{font-size:16px}
.rf-sub{font-size:12px;color:#4A4F55;margin:-2px 0 8px 14px}.rf-sub b{color:#24272B}.rf-sub b.az{color:#006DC7}
.rf-ms{border-left:2px solid #E6E2D8;padding-left:14px}.rf-m{margin-bottom:9px;font-size:12.5px}.rf-m b{color:#006DC7}.rf-m.ult b{color:#A68A56}.rf-m.ult{font-weight:700;color:#0C3664}
.rf-est{background:#fff;border:1px solid #E6E2D8;border-radius:8px;padding:10px 14px;margin-bottom:8px;font-size:12.5px}.rf-est b{color:#0C3664;display:block}.rf-est div b{display:inline;color:#0C3664}
.rf-fim{display:grid;grid-template-columns:48% 1fr;gap:26px;padding:16px 44px 0;align-items:start}
.rf-dark{background:#0C3664;color:#fff;border-radius:10px;padding:18px 22px}.rf-k{color:#A68A56;font-size:12px;letter-spacing:1.5px;font-weight:600;margin-bottom:6px}
.rf-nome{font-size:23px;font-weight:800}.rf-cg{opacity:.9;margin:4px 0 8px}.rf-tj{font-size:13px;line-height:1.45}
.rf-obr b{color:#0C3664;font-size:16px;display:block;margin-bottom:8px}.rf-obr div{font-size:13px;line-height:1.5}
.rf-ft{position:absolute;left:44px;right:44px;bottom:22px;border-top:1px solid #A68A56;padding-top:12px;display:flex;justify-content:space-between;font-size:12px;color:#5B6066}.rf-ft i{color:#0C3664;font-weight:600}`;
(function(){const s=document.createElement('style');s.textContent=RF_CSS59;document.head.appendChild(s);})();

// Formulário + prévia
function tRelFinal59(v){
  const r=rf59(v),N=rfNums59(v,r),a=N.auto,fechada=r.resultado==='fechada',id=v.id;
  const set=(k,extra)=>`onchange="rfSet59('${id}','${k}',this.${extra||'value'})"`;
  const inp=(l,k,ph,tipo)=>`<label class="rf59-l">${l}<input class="in" ${tipo?`type="${tipo}"`:''} value="${esc(r[k]||'')}" placeholder="${esc(ph||'')}" ${set(k)}></label>`;
  const area=(l,k,ph,rows)=>`<label class="rf59-l">${l}<textarea class="in" rows="${rows||3}" placeholder="${esc(ph||'')}" ${set(k)}>${esc(r[k]||'')}</textarea></label>`;
  const numLinha=([k,l])=>{const au=a[k];const ind=l.startsWith('  ');
    return `<div class="rf59-n ${ind?'ind':''}"><span>${esc(l.trim())}</span><input class="in" value="${esc(r.ov[k]??'')}" placeholder="${au==null?'à mão':'auto: '+au}" onchange="rfOv59('${id}','${k}',this.value)"></div>`;};
  const pend=rfPend59(v,r,N);
  const podeTexto=U().perfil==='Master';
  return `<div class="rf59">
  <div class="rf59-form">
   <div class="row" style="gap:6px;margin-bottom:8px"><button class="btn pri" onclick="rfPdf59('${id}')">Baixar PDF</button><span class="sp"></span><span class="mini" title="Versão do Prompt Mestre de Relatório de Fechamento usada neste relatório">modelo v${esc(r.modelo||RF_MODELO59)}</span></div>
   ${pend.length?`<div class="rf59-pend"><b>Falta confirmar (${pend.length})</b><ul>${pend.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`:'<div class="rf59-ok">Tudo preenchido. Confira os números antes de enviar.</div>'}
   <details open><summary>Vaga e resultado</summary>
    <label class="rf59-l">Resultado<select class="in" ${set('resultado')}><option value="fechada" ${fechada?'selected':''}>Fechada com contratação</option><option value="encerrada" ${fechada?'':'selected'}>Encerrada sem contratação</option></select></label>
    ${inp('Cargo (como vai no relatório)','cargo')}${inp('Cidade, estado','local','Belo Horizonte, Minas Gerais')}${inp('Conduzida por','conduzida','Nome e sobrenome das headhunters')}
    <div class="rf59-2">${inp('Cliente','cliente')}<label class="rf59-l">Cor do selo<input class="in" type="color" value="${esc(r.corCliente||'#24272B')}" ${set('corCliente')}></label></div>
    <div class="rf59-2">${inp('Abertura (início do SLA)','abertura','','date')}${inp(fechada?'Vaga fechada em':'Encerramento','fechamento','','date')}</div>
    ${fechada?`${inp('Nome do contratado','contratadoNome',a.contratadoNome||'Nome do contratado')}<div class="rf59-2">${inp('Início do contratado','inicio','','date')}${inp('Dias de garantia','garantia','100')}</div>
     ${area('Uma linha de trajetória do contratado','trajetoria','Ex.: Área desde 2010, com gestão de equipes e passagens por empresas do setor.',2)}`
     :area('Por que encerramos (visão do cliente, tom neutro)','motivo','Mudança de estratégia, estrutura ou orçamento, e um fato de entrega (ex.: houve profissionais aderentes).',4)}
   </details>
   <details open><summary>Números do funil</summary><div class="mini" style="margin-bottom:6px">Em branco usa o número da plataforma. Escreva para trocar (aceita "250+"). Zero ou vazio sai da página.</div>
    ${NUMS59.map(numLinha).join('')}
    ${area('Entrevistas do cliente, uma linha por entrevistador (opcional)','entrevistadores','Entrevistados pelo diretor: 2',2)}
    ${inp('Observação da proposta (opcional)','propostaNota','Ex.: Não aceita pela candidata')}
   </details>
   <details open><summary>Marcos do processo</summary>
    ${area('Uma linha por marco: data e o que aconteceu','marcos','16/10 Kickoff com o diretor comercial\n20/10 Abertura da vaga e início do hunting\nAbr Primeiras entrevistas com o cliente',7)}
    <button class="btn sm" onclick="rfMarcosBase59('${id}')">Sugerir abertura e fechamento</button>
   </details>
   <details><summary>Estratégia e textos</summary>
    <label class="rf59-c"><input type="checkbox" ${r.estudo?'checked':''} ${set('estudo','checked')}> Estudo de mercado</label>
    <label class="rf59-c"><input type="checkbox" ${r.trafego?'checked':''} ${set('trafego','checked')}> Houve tráfego pago</label>
    ${r.trafego?inp('Canal do tráfego (opcional)','canal','LinkedIn e Meta'):''}
    ${RF_TEXTOS59.map(k=>`<label class="rf59-l">${esc(k)}<textarea class="in" rows="2" onchange="rfTexto59('${id}','${k}',this.value)">${esc(txt59(r,k))}</textarea></label>`).join('')}
    <div class="mini">{cliente}, {nome}, {garantia}, {inicio}, {n} e {canal} são trocados pelos dados da vaga.</div>
    ${podeTexto?`<button class="btn sm" onclick="rfPadrao59('${id}')">Salvar textos como padrão</button>`:''}
   </details>
  </div>
  <div class="rf59-prev"><div class="rf59-esc">${rfPagina59(v)}</div></div></div>`;
}
function rfSet59(id,k,val){const v=vagaById(id);if(!v)return;rf59(v)[k]=val;render();}
function rfOv59(id,k,val){const v=vagaById(id);if(!v)return;const o=rf59(v).ov;if(String(val).trim()==='')delete o[k];else o[k]=String(val).trim();render();}
function rfTexto59(id,k,val){const v=vagaById(id);if(!v)return;const t=rf59(v).textos;if(val.trim()===''||val===CONFIG.relFinal59[k])delete t[k];else t[k]=val;render();}
function rfPadrao59(id){const v=vagaById(id);if(!v||U().perfil!=='Master')return;const r=rf59(v);
  Object.keys(r.textos).forEach(k=>{CONFIG.relFinal59[k]=r.textos[k];});r.textos={};toast('Textos salvos como padrão para os próximos relatórios.');render();}
function rfMarcosBase59(id){const v=vagaById(id);if(!v)return;const r=rf59(v);
  const l=[r.abertura?`${ddmm59(r.abertura)} Abertura da vaga e início do hunting`:'',r.fechamento?`${ddmm59(r.fechamento)} ${r.resultado==='fechada'?'Proposta aceita':'Encerramento alinhado com o cliente'}`:''].filter(Boolean);
  const atual=String(r.marcos||'').trim();
  r.marcos=[...l.filter(x=>!atual.includes(x)).slice(0,1),...(atual?[atual]:[]),...l.slice(1).filter(x=>!atual.includes(x))].join('\n');render();}
function rfPdf59(id){const v=vagaById(id);if(!v)return;const r=rf59(v);
  const w=window.open('','_blank');if(!w){toast('O navegador bloqueou a janela. Libere pop-ups para a plataforma e tente de novo.');return;}
  const nome=`Relatório de ${r.resultado==='fechada'?'fechamento':'encerramento'} · ${r.cliente||''} · ${r.cargo||''}`;
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(nome)}</title><style>${RF_CSS59}
   @page{size:A4;margin:0}html,body{margin:0;background:#F9F8F4}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
   .rf-pg{width:210mm;height:296mm}</style></head><body>${rfPagina59(v)}<script>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}

// Subaba nova, depois de "Pipeline da vaga". Mesmo jeito da v0.43/v0.55: usa o lugar da aba de teste.
(function(){
  const _vVaga=vVaga;
  vVaga=function(){
    const v=vagaById(S.vagaId),pc=P('candidatos');
    if(!v)return _vVaga();
    if(S.tab==='relfinal59'&&!pc)S.tab='detalhes';
    const em=S.tab==='relfinal59',tt=tTeste;let h;
    if(em){S.tab='teste';tTeste=tRelFinal59;}
    try{h=_vVaga();}finally{if(em){tTeste=tt;S.tab='relfinal59';}}
    if(em)h=h.replace(`<button class="on" onclick="S.tab='teste';render()">`,`<button class="" onclick="S.tab='teste';render()">`);
    const btn=`<button class="${em?'on':''}" ${pc?`onclick="S.tab='relfinal59';render()"`:'disabled title="Seu perfil não vê candidatos"'} title="Relatório de fechamento ou encerramento para o cliente, em PDF">Relatório final</button>`;
    const i=h.indexOf('>Pipeline da vaga</button>');
    return i<0?h:h.slice(0,i+'>Pipeline da vaga</button>'.length)+btn+h.slice(i+'>Pipeline da vaga</button>'.length);
  };
})();
