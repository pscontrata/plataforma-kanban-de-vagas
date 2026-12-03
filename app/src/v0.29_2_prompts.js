// ===================== v0.29.2: "Nome no Drive" com caixa de busca =====================
// Pedido da Gabu (03/12): a lista de opções do v0.29.1 só aparecia ao digitar. Agora o campo abre uma caixa com todos os prompts
// da pasta, um campo para filtrar e a opção de usar um nome escrito à mão.
S.pk292=S.pk292||{aberto:false,q:''};
function pk292Abrir(id){S.pk292={aberto:!(S.pk292.aberto&&S.pk292.id===id),q:'',id};render();
  setTimeout(()=>{const i=document.getElementById('pk292q');if(i)i.focus();},40);}
function pk292Filtrar(t){S.pk292.q=t;const q=chave291(t);let n=0;
  document.querySelectorAll('.pk292 .pkL .pkI').forEach(b=>{const ok=!q||b.dataset.k.includes(q);b.style.display=ok?'':'none';if(ok)n++;});
  const o=document.getElementById('pk292outro');if(o){o.style.display=t.trim()&&!opcoesDrive291().some(x=>chave291(x)===q)?'':'none';o.querySelector('b').textContent=t.trim();}
  const v=document.getElementById('pk292vazio');if(v)v.style.display=n?'none':'';}
function pk292Escolher(id,nome){S.pk292={aberto:false,q:''};bibDrive291(id,nome);}
(function(){const _cb=cBib29;
  cBib29=function(){let h=_cb();const l=bibLista29(),p=l.find(x=>x.id===S.bibSel)||l[0];if(!p||p.fixo)return h;
    const ops=opcoesDrive291(),jid=jsq29(p.id);
    const caixa=S.pk292.aberto&&S.pk292.id===p.id?`<div class="pk292"><input class="in" id="pk292q" placeholder="Filtrar prompts da pasta" value="${esc(S.pk292.q)}" oninput="pk292Filtrar(this.value)"
        onkeydown="if(event.key==='Escape'){S.pk292.aberto=false;render()}if(event.key==='Enter'){const b=[...document.querySelectorAll('.pk292 .pkL .pkI,#pk292outro')].find(x=>x.style.display!=='none');if(b)b.click()}">
      <div class="pkL">${ops.map(n=>`<button class="pkI ${chave291(n)===chave291(p.drive)?'on':''}" data-k="${esc(chave291(n))}" onclick="pk292Escolher('${jid}','${esc(jsq29(n))}')">${esc(n)}</button>`).join('')}
       <div class="mini" id="pk292vazio" style="display:none;padding:6px">Nenhum prompt da pasta com esse nome.</div></div>
      <button class="pkI" id="pk292outro" style="display:none" onclick="pk292Escolher('${jid}',document.getElementById('pk292q').value)">Usar o nome escrito: <b></b></button></div>`:'';
    return h.replace(/<div class="fld"><label>Nome no Drive<\/label>.*?<\/datalist><\/div>/,
      `<div class="fld pkW"><label>Nome no Drive</label><button type="button" class="in pkB" onclick="pk292Abrir('${jid}')">${p.drive?esc(p.drive):'<span class="mini">Escolher prompt da pasta</span>'}<span class="sp"></span>▾</button>${caixa}</div>`);};})();
// O "+ Adicionar prompt" abre já com a caixa de busca.
(function(){const _bn=bibNovo29;bibNovo29=function(){_bn();S.pk292={aberto:true,q:'',id:S.bibSel};render();setTimeout(()=>{const i=document.getElementById('pk292q');if(i)i.focus();},80);};})();
// Trocar de prompt na lista fecha a caixa (ela só aparece para o prompt em que foi aberta).
