// ===================== v0.46: lista de vagas na página pública e backup fora da VPS (10/12/2026) =====================
// 1. Cadastro da vaga › "Aparece na lista de vagas da página?" (começa em Não). As marcadas aparecem em
//    trabalhe.pscontrata.com.br, com filtro por área (o segmento da vaga) e cargo. A troca está no build.py.
// 2. O backup diário do banco também vai para uma pasta do Drive da conta da PS que publicou o receptor
//    (fora da VPS e fora do computador de qualquer pessoa). A Master vê a situação no painel da página pública.
(function(){
  const _p=painelReceptor44;
  painelReceptor44=function(){let h=_p();const s=INSC44.st;if(!s||!h)return h;
    const b=s.backup,dt=x=>x?new Date(x).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'–';
    const kb=n=>n?(n/1048576).toFixed(1).replace('.',',')+' MB':'';
    const linha=!b?'<span class="badge b-neu">Ainda não rodou</span> <span class="mini">O primeiro envio acontece no backup da madrugada (02:30).</span>'
      :b.erro&&(!b.em||b.erroEm>b.em)?`<span class="badge b-nao">Com erro</span> <span class="mini">${esc(b.erro)} (${dt(b.erroEm)})${b.ultimo?' · última cópia boa: '+esc(b.ultimo):''}</span>`
      :`<span class="badge b-sim">Em dia</span> <span class="mini">última cópia ${esc(b.ultimo||'')} (${kb(b.tamanho)}) em ${dt(b.em)} · ${b.guardados??'–'} arquivo(s) guardado(s) no Drive</span>`;
    const bloco=`<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line,#E3E1DA)"><b style="color:var(--navy);font-size:13px">Cópia do backup fora da VPS</b>
      <div class="mini" style="margin:2px 0 6px">Todo dia, depois do backup das 02:30, o servidor manda o arquivo ao receptor, que guarda na pasta "Plataforma Kanban - Backups" do Drive da conta que o publicou (30 dias e 12 meses).</div>
      <div class="row" style="gap:8px">${linha}</div></div>`;
    const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+bloco+h.slice(i);};
})();
