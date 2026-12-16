// ===================== v0.76: nome de cliente sempre em caixa alta =====================
// Regra da Gabu (16/12): todo nome de cliente fica em caixa alta (os nomes antigos foram convertidos no servidor no mesmo dia).
// O campo Cliente da vaga e o "Nome usado" em Clientes passam para caixa alta enquanto se digita e ao salvar.
const alta76=s=>String(s||'').replace(/\s+/g,' ').trim().toLocaleUpperCase('pt-BR');
function altaCampo76(el){if(!el)return;const p=el.selectionStart,v=el.value.toLocaleUpperCase('pt-BR');if(v!==el.value){el.value=v;try{el.setSelectionRange(p,p);}catch(e){}}}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches('#fv [name=cliente], .cli75f [name=apelido]'))altaCampo76(t);},true);
(function(){
  const _s=salvarVaga9;
  salvarVaga9=function(e){const f=e&&e.target,i=f&&f.elements&&f.elements.cliente;if(i)i.value=alta76(i.value);return _s.apply(this,arguments);};
  const _c=salvarCli75;
  salvarCli75=function(e){const f=e&&e.target,i=f&&f.elements&&f.elements.apelido;if(i)i.value=alta76(i.value);return _c.apply(this,arguments);};
})();
