// Endereços da internet só em IPv4 (09/12/2026).
// Na rede interna do Docker da VPS, o pedido de endereço sai em par (IPv4 e IPv6 ao mesmo tempo) e um dos dois às vezes se perde:
// o app esperava 5 s e desistia (EAI_AGAIN), e o Gmail, a Agenda e o Drive falhavam de vez em quando.
// A VPS não usa IPv6; pedindo só IPv4, 30 de 30 pedidos ao Google deram certo, sem demora.
// Para voltar ao normal (ex.: um servidor com IPv6): REDE_IPV6=1 no .env.
import dns from 'node:dns';

export function soIpv4() {
  if (process.env.REDE_IPV6 === '1' || dns.lookup.__soIpv4) return;
  const original = dns.lookup;
  const lookup = function (host, opcoes, cb) {
    if (typeof opcoes === 'function') { cb = opcoes; opcoes = {}; }
    else if (typeof opcoes === 'number') opcoes = { family: opcoes };
    else opcoes = { ...(opcoes || {}) };
    if (!opcoes.family) opcoes.family = 4;
    return original.call(dns, host, opcoes, cb);
  };
  lookup.__soIpv4 = true;
  dns.lookup = lookup;
}
soIpv4();
