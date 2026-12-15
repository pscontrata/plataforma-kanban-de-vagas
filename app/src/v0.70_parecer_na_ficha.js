// ===================== v0.70: parecer salvo aparece na ficha =====================
// Pedido da Gabu (15/12): o parecer salvo ficava só dentro de "Gerar parecer". Agora aparece na aba Entrevistas,
// na mesma lista das anotações, por data, como "Parecer emitido por Fulana · data/hora", com botão Copiar.
// Ao salvar o parecer, volta para a ficha na aba Entrevistas com o parecer aberto.

const ts70=s=>{const m=String(s||'').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\D+(\d{2}):(\d{2}))?/);
  return m?new Date(+m[3],m[2]-1,+m[1],+(m[4]||0),+(m[5]||0)).getTime():0;};
const negrito70=t=>esc(String(t||'')).replace(/\*\*([^*\n]+?)\*\*/g,'<b>$1</b>');
const chavePar70=x=>'par|'+(x.data||'')+'|'+(x.autor||'');
function copiarPar70(cid,ix){const c=cand(cid),x=c&&(c.pareceres||[])[ix];if(!x)return;
  const plano=String(x.texto||'').replace(/\*\*([^*\n]+?)\*\*/g,'$1'),html='<div style="font-family:Arial">'+negrito70(x.texto).replace(/\n/g,'<br>')+'</div>';
  const ok=()=>toast('Parecer copiado (com negrito)'),erro=()=>toast('Não foi possível copiar');if(!navigator.clipboard)return erro();
  if(window.ClipboardItem)navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plano],{type:'text/plain'})})]).then(ok,()=>navigator.clipboard.writeText(plano).then(ok,erro));
  else navigator.clipboard.writeText(plano).then(ok,erro);}
function abrirPar70(cid,ix,aberto){const c=cand(cid),x=c&&(c.pareceres||[])[ix];if(x)S.annAb27[cid+'|'+chavePar70(x)]=aberto;}
function itemPar70(c,x,ix){const ab=S.annAb27[c.id+'|'+chavePar70(x)];
  return `<details class="annD par70" ${ab?'open':''} ontoggle="abrirPar70('${c.id}',${ix},this.open)"><summary><span class="badge par70b">Parecer</span>
    <span>Parecer emitido por <b>${esc(autor27(x.autor))}</b></span><span class="mini">${esc(x.data||'')}${x.versao?' · '+esc(x.versao):''}</span>
    <span class="prev">${esc(String(x.texto||'').replace(/\*\*/g,'').replace(/\s+/g,' ').slice(0,160))}</span></summary>
   <div class="annCorpo"><pre>${negrito70(x.texto)}</pre>
    <div class="row" style="margin-top:6px"><span class="sp"></span><button class="btn sm" onclick="copiarPar70('${c.id}',${ix})">Copiar</button></div></div></details>`;}

(function(){
  const _b=blocoEntrevistas27;
  blocoEntrevistas27=function(c){
    let h=_b.apply(this,arguments);const ps=(c.pareceres||[]).map((x,ix)=>({x,ix})).filter(o=>String(o.x.texto||'').trim());
    if(!ps.length)return h;
    const n=ps.length;h=h.replace(/<h3>Anotações \((\d+)\)/,(m,a)=>`<h3>Anotações (${a}) · ${n} ${n>1?'pareceres':'parecer'}`);
    if(!c.anot.length)return h.replace('<div class="mini">Nenhuma anotação ainda.</div>',ps.map(o=>itemPar70(c,o.x,o.ix)).join(''));
    // a lista das anotações vem na ordem de c.anot (mais nova em cima): encaixa cada parecer antes da primeira anotação mais antiga
    const marca='<details class="annD" ',partes=h.split(marca),ini=partes.shift();
    const antes=partes.map(()=>[]),fim=[];
    ps.forEach(o=>{const t=ts70(o.x.data);const i=c.anot.findIndex(a=>ts70(a.data)<=t);(i<0||i>=partes.length?fim:antes[i]).push(itemPar70(c,o.x,o.ix));});
    let out=ini+partes.map((p,i)=>antes[i].join('')+marca+p).join('');
    if(fim.length){const k=out.lastIndexOf('</details>')+10;out=out.slice(0,k)+fim.join('')+out.slice(k);}
    return out;
  };
  const _s=salvarParecer;
  salvarParecer=function(){
    const r=_s.apply(this,arguments),c=cand(S.par&&S.par.id),x=c&&(c.pareceres||[])[0];
    if(x&&S.candId===c.id){S.annAb27[c.id+'|'+chavePar70(x)]=true;S.candTab='ent';S.modal=mCand;render();toast('Parecer salvo na ficha, aba Entrevistas');}
    return r;
  };
})();
