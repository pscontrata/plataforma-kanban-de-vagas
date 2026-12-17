-- 008 · Monitoramento pós-admissão (v0.84): uma linha por pessoa contratada, com os contatos D0 a D180.
-- Base histórica vinda da planilha de monitoramento (desde 2020) e, depois, o que a equipe registra na plataforma.
create table monitoramentos (
  id            text primary key,
  dados         jsonb not null,
  versao        integer not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por text,
  excluido_em   timestamptz
);
