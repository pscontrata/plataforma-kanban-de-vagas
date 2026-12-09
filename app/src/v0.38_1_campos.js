// v0.38.1 · Janelas sem <form> não perdem o que a pessoa marcou ou digitou quando a tela se redesenha.
// O protótipo só protegia campos dentro de <form> (fotoForm/voltaForm). Janelas como a de rejeição
// (caixa "Enviar e-mail de feedback", observação, assunto, mensagem) eram recriadas do zero a cada
// redesenho, por exemplo quando a sincronização traz uma mudança: a caixa voltava desmarcada.
// Regra: devolve o valor só se a pessoa mexeu no campo e se o redesenho não quis mudar o valor
// de propósito (ex.: trocar o modelo de e-mail troca o assunto e a mensagem).
(function(){
  const marcavel=el=>el.type==='checkbox'||el.type==='radio';
  const padrao=el=>{
    if(marcavel(el))return el.defaultChecked;
    if(el.tagName==='SELECT'){const o=[...el.options].find(x=>x.defaultSelected)||el.options[0];return o?o.value:'';}
    return el.defaultValue;};
  const valor=el=>marcavel(el)?el.checked:el.value;
  const campos=ov=>[...ov.querySelectorAll('input[id],textarea[id],select[id]')].filter(el=>!el.closest('form')&&el.type!=='file'&&el.type!=='password');

  const _r=render;
  render=function(){
    const ov=document.querySelector('.ov'),modal=S.modal,guardados={};
    let foco=null,ini=null,fim=null;
    if(ov){
      campos(ov).forEach(el=>{const v=valor(el),p=padrao(el);if(v!==p)guardados[el.id]={v,p};});
      const a=document.activeElement;
      if(a&&a.id&&ov.contains(a)&&!a.closest('form')){foco=a.id;try{ini=a.selectionStart;fim=a.selectionEnd;}catch(e){}}
    }
    const r=_r.apply(this,arguments);
    const nv=document.querySelector('.ov');
    if(ov&&nv&&S.modal===modal){
      campos(nv).forEach(el=>{const g=guardados[el.id];if(!g||el.disabled)return;
        if(padrao(el)!==g.p)return;               // o redesenho mudou o valor de propósito
        if(marcavel(el))el.checked=g.v;else el.value=g.v;});
      if(foco&&document.activeElement!==document.getElementById(foco)){
        const el=document.getElementById(foco);
        if(el&&nv.contains(el)){el.focus();try{if(ini!=null)el.setSelectionRange(ini,fim);}catch(e){}}}
    }
    return r;};
})();
