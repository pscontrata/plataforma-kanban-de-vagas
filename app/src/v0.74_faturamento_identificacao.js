// ===================== v0.74: Faturamento na Identificação da vaga =====================
// Pedido da Gabu (16/12): o faturamento entra no cadastro já na abertura (salário previsto) e é ajustado no fechamento,
// depois de confirmar com o financeiro. Ele ficava escondido na seção 5, depois de Classificação; agora vem logo depois
// de Gestor. O campo é o mesmo (nome "faturamento"), então salvar, comissão e planilha não mudam.
// Calculadora opcional: salário mensal + bônus do ano ÷ 12, vezes o % que o cliente paga (ex.: 80% em clientes com acordo).

const num74=s=>num(s);
function calc74(){const fv=document.getElementById('fv');if(!fv)return;
  const sal=num74(fv.querySelector('#c74sal').value),bon=num74(fv.querySelector('#c74bon').value),pct=num74(fv.querySelector('#c74pct').value)||100;
  const tot=(sal+bon/12)*pct/100,out=fv.querySelector('#c74res');
  out.innerHTML=sal?`${brl(sal)}${bon?` + ${brl(bon)} ÷ 12 (${brl(bon/12)})`:''}${pct!==100?` × ${pct}%`:''} = <b>${brl(tot)}</b> <button type="button" class="btn sm" onclick="usar74(${tot.toFixed(2)})">Usar no faturamento</button>`:'<span class="mini">Informe o salário mensal.</span>';}
function usar74(v){const i=document.querySelector('#fv [name=faturamento]');if(!i)return;i.value=String(v.toFixed(2)).replace('.',',');
  i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));toast('Faturamento preenchido: '+brl(v));}

function faturamentoNaIdent74(){const fv=document.getElementById('fv');if(!fv||fv.dataset.f74)return;
  const inp=fv.querySelector('[name=faturamento]'),f=inp&&inp.closest('.fld'),gest=fv.querySelector('[name=gestor]'),fg=gest&&gest.closest('.fld');
  if(!f||!fg)return;fv.dataset.f74='1';
  const lab=f.querySelector('label');if(lab)lab.innerHTML='Faturamento (R$) <span class="mini">previsto; ajuste ao fechar</span>';
  inp.placeholder='ex.: 8.000,00';
  fg.after(f);
  const pct=(fv.querySelector('[name=percentual]')||{}).value||'100';
  const calc=document.createElement('details');calc.className='calc74';calc.style.gridColumn='1/-1';
  calc.innerHTML=`<summary>Calcular faturamento (salário + bônus, % que o cliente paga)</summary>
   <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">
    <label class="mini">Salário mensal (R$)<input class="in" id="c74sal" placeholder="8.000" oninput="calc74()"></label>
    <label class="mini">Bônus no ano (R$)<input class="in" id="c74bon" placeholder="12.000" oninput="calc74()"></label>
    <label class="mini">% que o cliente paga<input class="in" id="c74pct" value="${esc(pct)}" oninput="calc74()" style="max-width:90px"></label></div>
   <div id="c74res" class="mini" style="margin-top:6px">Informe o salário mensal.</div>
   <div class="mini" style="margin-top:4px">O bônus do ano é dividido por 12 e somado ao salário. Clientes com acordo de 80% pagam 80% desse valor. Os campos da calculadora não são gravados: só o faturamento.</div>`;
  f.after(calc);
  // a seção 5 continua com forma de cobrança, % negociado e comissão; o título avisa onde foi o faturamento
  const h5=[...fv.querySelectorAll(':scope > h3')].find(h=>/Faturamento e comiss/.test(h.textContent));
  if(h5)h5.innerHTML=h5.textContent.replace('Faturamento e comissão','Cobrança e comissão')+' <span class="mini">(o faturamento fica em Identificação)</span>';
}
(function(){const _r=render;render=function(){const r=_r.apply(this,arguments);try{faturamentoNaIdent74();}catch(e){}return r;};})();
