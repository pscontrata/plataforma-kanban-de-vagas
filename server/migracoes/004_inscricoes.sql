-- 004 · Inscrições pela página da vaga (S6: sai do Apps Script)
-- Cada envio da página pública fica guardado aqui como veio, com o currículo (PDF ou Word, até 5 MB).
-- O currículo fica no banco para entrar no backup diário junto com o resto. Só quem tem login baixa o currículo.
-- A pessoa também entra na vaga (tabela candidatos, com histórico); candidato_id liga uma coisa à outra.
create table inscricoes (
  id              text primary key,
  vaga_id         text not null,
  dados           jsonb not null,
  curriculo       bytea,
  curriculo_tipo  text,
  curriculo_nome  text,
  candidato_id    text,
  criado_em       timestamptz not null default now()
);
create index inscricoes_vaga on inscricoes (vaga_id);
