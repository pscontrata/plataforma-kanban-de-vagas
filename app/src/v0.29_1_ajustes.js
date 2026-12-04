// ===================== v0.29.1: ajustes pedidos na conferência da v0.29 (03/12) =====================
// 1. EligIA cumprimenta pelo apelido (Configurações › Usuários › Apelido); sem apelido, pelo primeiro nome.
// 2. Biblioteca de prompts: "Nome no Drive" com as opções da pasta PROMPTS PS (lista fixa + o que o script do Google devolver);
//    botão "Trazer da pasta do Drive" acrescenta os que faltam. A lista inicial passa a ser a da pasta (os nomes chutados saem se ninguém mexeu neles).
// 3. Feedbacks: quem é Master vê os novos num card do "Seu dia" da EligIA; clicar leva para Minha área › Feedback da plataforma.

// ---------- 1. Saudação pelo apelido ----------
const APELIDO_PADRAO291={gabu:'Gabu',IM:'Bela',MM:'Mari'};   // os mesmos apelidos da base (v0.19), para quem ainda não tem o campo preenchido
function apelidoSaud291(id){const u=USERS.find(x=>x.id===id)||{};if(String(u.apelido||'').trim())return String(u.apelido).trim();
  if(APELIDO_PADRAO291[id])return APELIDO_PADRAO291[id];
  const m=String(u.nome||'').match(/\(([^)·]+)\)/);if(m&&!/confirmar|inativa|usuário/.test(m[1]))return m[1].trim();
  return primeiroNome(semParen(u.nome||''))||'';}
(function(){const _c=chat29;chat29=function(ola,nome){return _c(ola,apelidoSaud291(S.user)||nome);};})();

// ---------- 2. Biblioteca de prompts com as opções da pasta ----------
// Nomes como aparecem nos títulos da pasta: "Prompt Mestre de [nome] - PS Contrata (vX.Y)" ou "Prompt · [nome] · vX.Y".
const DRIVE291=['Arte de Vaga','Briefing de Candidato','Checagem de Conexão LinkedIn','Conexão LinkedIn com Nota','Contato Inicial no WhatsApp','Criação de POP',
  'Documento da Vaga','Dossiê de Cliente','E-mail de encerramento de vaga','EligIA (Agente da PS)','Estudo de Mercado','Hunting','Kickoff',
  'Mensagens de Abordagem (LinkedIn e WhatsApp)','Pareceres de Candidatos','Raio-X da vaga (pipeline e painel)','Resumo de Reunião','Triagem de Tráfego Pago (Hunting Invertido)'];
const chave291=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();   // sem acento, mas mantém o que está entre parênteses
const novoP291=n=>({id:'p'+Math.random().toString(36).slice(2,9),nome:n,drive:n,versao:'',texto:'',docId:'',doDrive:'',conferido:'',erro:''});
function opcoesDrive291(){const m=new Map();[...DRIVE291,...(CONFIG.bibDriveLista||[]).map(x=>x.nome)].forEach(n=>{if(n&&!m.has(chave291(n)))m.set(chave291(n),n);});
  return [...m.values()].sort((a,b)=>a.localeCompare(b,'pt-BR'));}
function acrescentar291(nomes){if(!Array.isArray(CONFIG.bibPrompts))CONFIG.bibPrompts=[];
  const tem=new Set(CONFIG.bibPrompts.map(p=>chave291(p.drive)));tem.add(chave291('Briefing de Candidato'));   // esse é o do parecer (fixo)
  let n=0;nomes.forEach(x=>{if(!tem.has(chave291(x))){CONFIG.bibPrompts.push(novoP291(x));tem.add(chave291(x));n++;}});return n;}
// Troca única da lista inicial: tira os nomes chutados na v0.29 que ninguém preencheu e põe os da pasta.
function migra291(){if(CONFIG.bibSeed291||!Array.isArray(CONFIG.bibPrompts))return;
  const chutes={emails:'E-mails',hunting:'Busca e Hunting',pipeline:'Pipeline',dossieCand:'Dossiê do Candidato',dossieCli:'Dossiê do Cliente',atualizacao:'Atualização',kickoff:'Kickoff'};
  CONFIG.bibPrompts=CONFIG.bibPrompts.filter(p=>!(chutes[p.id]&&p.drive===chutes[p.id]&&!String(p.texto||'').trim()&&!p.doDrive));
  acrescentar291(DRIVE291);CONFIG.bibSeed291=true;}
function bibDrive291(id,val){const p=CONFIG.bibPrompts.find(x=>x.id===id);if(!p)return;val=String(val||'').trim();
  if(!String(p.nome||'').trim()||p.nome==='Novo prompt'||p.nome===p.drive)p.nome=val;p.drive=val;p.erro='';render();}
async function bibPasta291(){
  try{const j=await api({acao:'listaPrompts'});
    if(!j.ok)throw new Error(j.erro==='acao'?'o script do Google ainda está na versão antiga (precisa da v0.6)':(j.erro||'resposta vazia'));
    CONFIG.bibDriveLista=j.prompts||[];const n=acrescentar291(CONFIG.bibDriveLista.map(x=>x.nome));
    audit(`Biblioteca de prompts: lista da pasta do Drive lida (${CONFIG.bibDriveLista.length} prompts, ${n} novos)`);
    toast(`Pasta do Drive lida: ${CONFIG.bibDriveLista.length} prompts. `+(n?`${n} novo(s) entraram na biblioteca.`:'A biblioteca já tinha todos.'));render();}
  catch(e){toast(`Não consegui ler a pasta do Drive: ${e.message||e}`);}}
(function(){const _cb=cBib29;
  cBib29=function(){migra291();let h=_cb();
    const l=bibLista29(),p=l.find(x=>x.id===S.bibSel)||l[0],temApi=!!(CONFIG.integr.urlInscricao&&CONFIG.integr.tokenPS);
    const dl=`<datalist id="dl291">${opcoesDrive291().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;
    if(p&&!p.fixo)h=h.replace(/<div class="fld"><label>Nome no Drive \(depois de "Prompt Mestre de"\)<\/label><input .*?render\(\)"><\/div>/,
      `<div class="fld"><label>Nome no Drive</label><input class="in" list="dl291" placeholder="Escolha da lista ou escreva" value="${esc(p.drive||'')}" onchange="bibDrive291('${p.id}',this.value)">${dl}</div>`);
    h=h.replace('<button class="btn pri" onclick="bibNovo29()">',
      `<button class="btn" ${temApi?'':'disabled title="Preencha endereço e token em Integrações"'} onclick="bibPasta291()">Trazer da pasta do Drive</button><button class="btn pri" onclick="bibNovo29()">`);
    h=h.replace('lê o documento "Prompt Mestre de [nome no Drive]" de número mais alto.','lê o documento daquele nome na pasta PROMPTS PS, na versão de número mais alto.');
    return h;};})();
// O "+ Adicionar prompt" já abre com a lista de opções no campo "Nome no Drive".
(function(){const _bn=bibNovo29;bibNovo29=function(){_bn();setTimeout(()=>{const i=document.querySelector('input[list="dl291"]');if(i)i.focus();},60);};})();

// ---------- 3. Feedbacks novos para a Master ----------
(function(){const _sd=seuDia;
  seuDia=function(visao){let h=_sd(visao);if(U().perfil!=='Master'||!Array.isArray(CONFIG.feedbacks))return h;
    const novos=CONFIG.feedbacks.filter(f=>f.status==='Recebido');
    return h+cardFila('Feedbacks novos da plataforma',novos.slice(0,8).map(f=>`<button class="it" onclick="eliMarca29();S.view='minha';S.vagaId=null;S.fbFoco291=true;render()">${esc(String(f.texto||'(só print)').slice(0,80))}<small>${esc(nomePessoa(f.autor))} · ${esc(f.data)}</small></button>`),'Nenhum feedback novo.',true);};})();
(function(){const _r=render;render=function(){const x=_r.apply(this,arguments);
  if(S.fbFoco291){S.fbFoco291=false;const e=document.querySelector('.fb29 h3');if(e)e.scrollIntoView({block:'start',behavior:'smooth'});}return x;};})();
