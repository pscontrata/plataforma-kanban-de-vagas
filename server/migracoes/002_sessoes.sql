-- 002 · Sessões de login
-- O navegador guarda só um código aleatório (cookie); aqui fica o resumo (hash) desse código, nunca o código em si.
create table sessoes (
  hash        text primary key,
  usuario_id  text not null references usuarios(id),
  criada_em   timestamptz not null default now(),
  expira_em   timestamptz not null,
  ultimo_uso  timestamptz not null default now(),
  ip          text,
  navegador   text
);
create index sessoes_usuario on sessoes (usuario_id);
