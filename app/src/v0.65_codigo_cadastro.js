// ===================== v0.65: código da vaga no Cadastro da vaga (pedido da Gabu, 12/12/2026) =====================
// O código se troca sempre no mesmo lugar: no Cadastro da vaga (o lápis da v0.63 saiu do cabeçalho do pipeline).
// - Só a Master vê o código como campo, no título do pop-up ("Cadastro da vaga PS [114]"); para as outras, o título continua igual.
// - Vaga já criada: vem com o código atual. Vaga nova: vem com o próximo número livre; numa vaga antiga da plataforma
//   anterior, basta trocar pelo número de lá antes de salvar.
// - Aceita decimal (129.1). Número de outra vaga ou inválido: avisa e não salva (nada do que foi digitado se perde).
// - A troca fica no histórico da vaga. Candidatos e inscrições ligam na vaga pelo id: nada se perde.
const proxCodigo65=()=>Math.max(0,...VAGAS.map(x=>Number(x.codigo)||0))+1;
const lerCodigo65=r=>Number(String(r??'').trim().replace(/^#?\s*psc?\s*/i,'').replace(',','.'));
(function(){
  const _a=abrirFormVaga;
  abrirFormVaga=function(id){
    _a.apply(this,arguments);const m=S.modal;
    if(typeof m!=='function'||!podeCodigo63())return;
    const v=id?vagaById(id):null,val=v?v.codigo:proxCodigo65();
    const campo=`<span class="cod65" title="Use o mesmo número da plataforma anterior, para não perder a rastreabilidade">PS <input class="in" form="fv" name="codigo65" value="${esc(String(val))}" inputmode="decimal" aria-label="Código da vaga"></span>${v?'':'<span class="mini" style="font-weight:400;margin-left:8px">vaga antiga: troque pelo número de lá</span>'}`;
    S.modal=()=>m().replace(/<h2>(Cadastro da vaga )[^<]*<\/h2>|<h2>Nova vaga<\/h2>/,(t,ed)=>`<h2>${ed||'Nova vaga · '}${campo}</h2>`);
    render();
  };
  const _s=salvarVaga9;
  salvarVaga9=function(e,id){
    const f=e&&e.target,fd=f&&f.elements&&f.elements.codigo65?new FormData(f):null;
    if(!fd||!podeCodigo63())return _s.apply(this,arguments);
    const v0=id?vagaById(id):null,n=lerCodigo65(fd.get('codigo65'));
    if(!Number.isFinite(n)||n<=0){e.preventDefault();toast('Código inválido: use só o número (ex.: 114)');return;}
    const outra=VAGAS.find(x=>(!v0||x.id!==v0.id)&&Number(x.codigo)===n);
    if(outra){e.preventDefault();toast(`O código PS ${n} já é da vaga "${outra.titulo}"`);return;}
    const antes=new Set(VAGAS.map(x=>x.id)),r=_s.apply(this,arguments);
    if(S.modal)return r;                       // não salvou (faltou algum campo): o formulário continua aberto
    const v=v0||VAGAS.find(x=>!antes.has(x.id));
    if(v&&Number(v.codigo)!==n){
      const ant=v.codigo;v.codigo=n;v.codigoProvisorio=false;
      logV(v,v0?`Código trocado de PS ${ant} para PS ${n}`:`Código definido como PS ${n} no cadastro`);
      toast(v0?`Cadastro atualizado · agora a vaga é PS ${n}`:`Vaga PS ${n} cadastrada`);render();
    }
    return r;
  };
})();
