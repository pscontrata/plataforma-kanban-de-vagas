// ===================== v0.63: Master troca o código da vaga (pedido da Gabu, 12/12/2026) =====================
// Na transição da plataforma anterior, cada vaga precisa manter o código que já tinha (rastreabilidade): uma vaga
// antiga cadastrada à mão ganha o próximo número livre e precisa voltar ao número original.
// - Só a Master (ela mesma, não "ver como") vê o lápis ao lado do código, no cabeçalho da vaga.
// - O código novo precisa ser um número maior que zero (aceita decimal, como 129.1) e não pode ser de outra vaga.
// - A troca fica no histórico da vaga, com o código antigo. Candidatos e inscrições ligam na vaga pelo id, não pelo código: nada se perde.
const podeCodigo63=()=>U().perfil==='Master'&&(!SRV.ativo||ehMaster44());
function trocarCodigo63(id){
  const v=vagaById(id);if(!v||!podeCodigo63())return;
  const r=prompt(`Novo código da vaga "${v.titulo}" (hoje PS ${v.codigo}).\nUse o mesmo número da plataforma anterior.`,String(v.codigo));
  if(r==null)return;
  const n=Number(String(r).trim().replace(/^#?\s*ps[c]?\s*/i,'').replace(',','.'));
  if(!Number.isFinite(n)||n<=0){toast('Código inválido: use só o número (ex.: 114)');return;}
  if(n===Number(v.codigo))return;
  const outra=VAGAS.find(x=>x.id!==v.id&&Number(x.codigo)===n);
  if(outra){toast(`O código PS ${n} já é da vaga "${outra.titulo}"`);return;}
  if(!confirm(`Trocar o código de PS ${v.codigo} para PS ${n}?`))return;
  const antes=v.codigo;v.codigo=n;v.codigoProvisorio=false;
  logV(v,`Código trocado de PS ${antes} para PS ${n}`);toast(`Agora a vaga é PS ${n}`);render();
}
(function(){
  const _vv=vVaga;
  vVaga=function(){
    const h=_vv.apply(this,arguments),v=vagaById(S.vagaId);
    if(!v||!podeCodigo63())return h;
    const btn=`<button class="btn sm" style="padding:0 6px;margin:0 2px" title="Trocar o código da vaga (só a Master)" onclick="trocarCodigo63('${v.id}')">✎</button>`;
    return h.replace(/(<div class="meta"[^>]*>[^<]*?PS[^<]*?\d)(\s*(?:\(provisório\))?\s*·)/,(m,a,b)=>a+' '+btn+b);
  };
})();
