-- 001 · Estrutura inicial
-- Cada vaga, candidato, indicação e usuário é um registro com os dados da tela (dados) e um número de versão.
-- Nada é apagado de verdade: excluir preenche excluido_em. Toda alteração vai para historico (antes e depois).

create table vagas (
  id            text primary key,
  dados         jsonb not null,
  versao        integer not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por text,
  excluido_em   timestamptz
);

create table candidatos (
  id            text primary key,
  vaga_id       text,                       -- copiado de dados.vagaId, para buscar os candidatos de uma vaga rápido
  dados         jsonb not null,
  versao        integer not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por text,
  excluido_em   timestamptz
);
create index candidatos_vaga on candidatos (vaga_id) where excluido_em is null;

create table indicacoes (
  id            text primary key,
  dados         jsonb not null,
  versao        integer not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por text,
  excluido_em   timestamptz
);

create table usuarios (
  id            text primary key,
  email         text,                       -- copiado de dados.email, usado no login (S2)
  dados         jsonb not null,
  versao        integer not null default 1,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por text,
  excluido_em   timestamptz
);
create unique index usuarios_email on usuarios (lower(email)) where excluido_em is null and email is not null;

-- Configurações da plataforma (listas, modelos de Kanban, modelos de e-mail...). Uma linha por bloco.
create table configuracoes (
  chave         text primary key,
  dados         jsonb not null,
  versao        integer not null default 1,
  atualizado_em timestamptz not null default now(),
  atualizado_por text
);

-- Registro de auditoria que a tela mostra (só acrescenta).
create table auditoria (
  id     bigserial primary key,
  quando timestamptz not null default now(),
  quem   text,
  dados  jsonb not null
);

-- Histórico de todas as alterações: base do "nunca perde histórico" e de quem mudou o quê.
create table historico (
  id          bigserial primary key,
  colecao     text not null,
  registro_id text not null,
  operacao    text not null check (operacao in ('criar', 'alterar', 'excluir')),
  versao      integer not null,
  antes       jsonb,
  depois      jsonb,
  quem        text,
  quando      timestamptz not null default now()
);
create index historico_registro on historico (colecao, registro_id, id);
