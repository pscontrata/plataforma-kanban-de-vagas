-- 007 · Lotes de hunting entregues pela sessão de hunting (Claude), para não gravar o mesmo lote duas vezes.
-- O resultado da primeira entrega fica guardado: se o mesmo loteId voltar, o servidor devolve o resultado anterior.
create table hunting_lotes (
  lote_id     text primary key,
  vaga_id     text not null,
  resultado   jsonb not null,
  criado_em   timestamptz not null default now(),
  criado_por  text
);
