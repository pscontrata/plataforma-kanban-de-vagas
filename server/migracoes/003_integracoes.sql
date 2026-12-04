-- 003 · Integrações com serviços de fora (por enquanto, o Google Drive dos prompts)
-- "segredo" guarda o código de acesso já cifrado: a chave fica só no .env do servidor, nunca no banco nem no backup.
-- Esta tabela nunca é enviada para a tela.
create table integracoes (
  nome            text primary key,
  dados           jsonb not null default '{}'::jsonb,
  segredo         text,
  atualizado_em   timestamptz not null default now(),
  atualizado_por  text
);
