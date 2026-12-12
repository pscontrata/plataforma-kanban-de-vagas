// ===================== v0.64: hunting sem token dentro do ZeroTier (pedido da Gabu, 12/12/2026) =====================
// No servidor: quem chega pela rede privada (faixa em HUNTING_REDE_LIVRE no deploy/.env) entrega hunting sem token.
// Aqui: o quadro de Integrações avisa quando isso está ligado. O token continua valendo para quem estiver fora da rede.
(function(){
  const _p=painelHunting60;
  painelHunting60=function(){
    const h=_p.apply(this,arguments),s=HC60.st;
    if(!h||!s||!s.redeLivre)return h;
    const aviso=`<div class="mini" style="margin:0 0 8px;padding:6px 10px;border-radius:8px;background:#EAF3FB;color:var(--ink)"><b>Sem token na rede do ZeroTier:</b> qualquer máquina do time ligada ao ZeroTier entrega o hunting sem colar token. O token abaixo só é preciso para quem estiver fora dessa rede.</div>`;
    return h.replace('<div class="row" style="gap:8px;margin-bottom:8px">',aviso+'<div class="row" style="gap:8px;margin-bottom:8px">');
  };
})();
