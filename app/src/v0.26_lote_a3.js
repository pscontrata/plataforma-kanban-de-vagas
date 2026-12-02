// ===================== v0.26: Lote A, parte 3 (A2, A7, A8.9, A14.1, A14.2) =====================

// ---------- A2: ao mover um card, a tela fica onde estava; card meio transparente enquanto é arrastado ----------
// A rolagem lateral do Kanban é a da área principal (#ct); antes só a vertical era guardada.
(function(){
  const _render26=render;
  render=function(){
    const chave=S.view+'|'+S.vagaId+'|'+S.tab+'|'+S.cfg,ct=document.getElementById('ct');
    const pos=ct&&S.__chave26===chave?{l:ct.scrollLeft,t:ct.scrollTop}:null;
    _render26();S.__chave26=chave;
    if(pos){const n=document.getElementById('ct');if(n){n.scrollLeft=pos.l;n.scrollTop=pos.t;}}
  };
  document.addEventListener('dragstart',e=>{const el=e.target.closest&&e.target.closest('[data-vaga],[data-cand]');if(el)el.classList.add('arrastando');});
  document.addEventListener('dragend',()=>document.querySelectorAll('.arrastando').forEach(x=>x.classList.remove('arrastando')));
})();

// ---------- A8.9: "Vale para o atingimento do SLA?" com a opção Verificar ----------
// "Verificar" conta como Sim no cálculo até a Gabu decidir (igual à comissão: Verificar → Gabu valida → Sim/Não).
(function(){
  const _abrir26=abrirFormVaga;
  abrirFormVaga=function(id){_abrir26(id);const m=S.modal;if(typeof m!=='function')return;const v=id?vagaById(id):null;
    S.modal=()=>m().replace(/(<select class="in" name="validaSLA">[^]*?)(<\/select>)(<div class="mini">)Reposição nunca conta\./,
      (t,a,b,c)=>`${a}<option ${v&&v.validaSLA==='Verificar'?'selected':''}>Verificar</option>${b}${c}Reposição nunca conta. "Verificar" conta como Sim até você decidir.`);
    render();};
})();

// ---------- A14.1: duplicou um modelo de Kanban e deixou igual ao original? pergunta antes de manter ----------
(function(){
  const _cKanban26=cKanban;
  cKanban=function(){const m=CONFIG.modelosKanban.find(x=>x.id===S.modeloEdit)||CONFIG.modelosKanban[0];
    return _cKanban26().replace('S.modeloEdit=n.id;render()">Duplicar',`S.modeloEdit=n.id;S.copiaKanban={id:n.id,orig:'${m.id}'};render()">Duplicar`);};
  const igual=(a,b)=>JSON.stringify(a.etapas.map(e=>[e.nome,e.chk||'',e.tipo]))===JSON.stringify(b.etapas.map(e=>[e.nome,e.chk||'',e.tipo]));
  const _render26b=render;
  render=function(){
    const c=S.copiaKanban;
    if(c&&!S.modal&&(S.modeloEdit!==c.id||S.view!=='config'||S.cfg!=='kanban')){
      S.copiaKanban=null;
      const copia=CONFIG.modelosKanban.find(x=>x.id===c.id),orig=CONFIG.modelosKanban.find(x=>x.id===c.orig);
      if(copia&&orig&&igual(copia,orig)&&!VAGAS.some(v=>v.modeloKanban===copia.id)){
        const voltar={view:S.view,cfg:S.cfg,modeloEdit:S.modeloEdit};
        confirmar(`O modelo <b>${esc(copia.nome)}</b> ficou com as mesmas colunas do <b>${esc(orig.nome)}</b>. Vai mudar alguma coisa nele?<br><br>
          <b>Confirmar</b> exclui a cópia. <b>Cancelar</b> mantém a cópia para você editar depois.
          <div style="margin-top:10px"><button class="btn sm" onclick="window.__manterCopia()">Manter e editar agora</button></div>`,
          ()=>{const i=CONFIG.modelosKanban.findIndex(x=>x.id===copia.id);if(i>=0)CONFIG.modelosKanban.splice(i,1);
            if(voltar.modeloEdit===copia.id)S.modeloEdit=orig.id;S.modal=null;toast('Cópia excluída');render();});
        window.__manterCopia=()=>{S.modal=null;S.view='config';S.cfg='kanban';S.modeloEdit=copia.id;render();};
        return;
      }
    }
    _render26b();
  };
})();

// ---------- A14.2: Modelos de e-mail com lista e filtro por título, novo modelo e excluir com confirmação ----------
function emailSel(){const l=CONFIG.modelosEmail;return l.find(m=>m.id===S.emailSel)||[...l].sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'))[0];}
function emailFiltrar(t){const q=String(t||'').toLowerCase();S.emailFiltro=t;
  document.querySelectorAll('.emL [data-nome]').forEach(el=>{el.style.display=el.dataset.nome.includes(q)?'':'none';});}
function emailNovo(){const n={id:'m'+Date.now(),nome:'Novo modelo',assunto:'',corpo:''};CONFIG.modelosEmail.push(n);S.emailSel=n.id;S.emailFiltro='';render();
  setTimeout(()=>{const i=document.getElementById('emNome');if(i){i.focus();i.select();}},50);}
function emailExcluir(id){const m=CONFIG.modelosEmail.find(x=>x.id===id);if(!m)return;
  confirmar(`Excluir o modelo de e-mail <b>${esc(m.nome)}</b>? Os e-mails já enviados não mudam.`,()=>{
    const i=CONFIG.modelosEmail.findIndex(x=>x.id===id);if(i>=0)CONFIG.modelosEmail.splice(i,1);
    S.emailSel=null;S.modal=null;audit(`Modelo de e-mail excluído: ${m.nome}`);toast('Modelo excluído');render();});}
cEmail=function(){
  const l=[...CONFIG.modelosEmail].sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR')),m=emailSel(),q=String(S.emailFiltro||'').toLowerCase();
  const i=m?CONFIG.modelosEmail.indexOf(m):-1;
  return `<div class="panel"><div class="row"><h2 style="margin:0">Modelos de e-mail</h2><span class="sp"></span>
     <input class="in" style="max-width:260px" placeholder="Filtrar por título" value="${esc(S.emailFiltro||'')}" oninput="emailFiltrar(this.value)">
     <button class="btn pri" onclick="emailNovo()">+ Novo modelo</button></div>
   <div class="emG"><div class="emL">${l.map(x=>`<button class="emI ${m&&x.id===m.id?'on':''}" data-nome="${esc(String(x.nome).toLowerCase())}" style="${q&&!String(x.nome).toLowerCase().includes(q)?'display:none':''}" onclick="S.emailSel='${x.id}';render()">${esc(x.nome)}</button>`).join('')||'<div class="mini">Nenhum modelo ainda.</div>'}</div>
    <div class="emE">${m?`<div class="fld"><label>Título do modelo</label><input class="in" id="emNome" value="${esc(m.nome)}" onchange="CONFIG.modelosEmail[${i}].nome=this.value;render()"></div>
     <div class="fld" style="margin-top:8px"><label>Assunto</label><input class="in" value="${esc(m.assunto)}" onchange="CONFIG.modelosEmail[${i}].assunto=this.value"></div>
     <div class="fld" style="margin-top:8px"><label>Mensagem</label><textarea class="in" rows="12" onchange="CONFIG.modelosEmail[${i}].corpo=this.value">${esc(m.corpo)}</textarea></div>
     <div class="row" style="margin-top:8px"><span class="mini">Campos automáticos: {{nome}}, {{vaga}}, {{recrutadora}}</span><span class="sp"></span>
      <button class="btn sm red" onclick="emailExcluir('${m.id}')">Excluir modelo</button></div>`:'<div class="mini">Crie o primeiro modelo em "+ Novo modelo".</div>'}</div></div></div>`;
};
