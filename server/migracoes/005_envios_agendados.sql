-- 005 · Retorno agendado ao candidato (F2)
-- Cada linha é um e-mail que sai do Gmail de quem agendou (usuario_id), às 9h (horário de Brasília) de um dia útil.
-- situacao: agendado -> enviando -> enviado; ou parado (precisa de alguém decidir: nunca sai sozinho depois de parar);
-- ou cancelado. Nada é apagado: o histórico de cada envio fica aqui.
create table envios_agendados (
  id              text primary key,
  usuario_id      text not null,
  candidato_id    text not null,
  vaga_id         text,
  origem          text not null default 'feedback',
  para            text not null,
  assunto         text not null,
  corpo           text not null,
  enviar_em       timestamptz not null,
  situacao        text not null default 'agendado',
  erro            text,
  tentativas      int not null default 0,
  gmail_id        text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),
  atualizado_por  text,
  enviado_em      timestamptz
);
create index envios_agendados_fila on envios_agendados (situacao, enviar_em);
create index envios_agendados_candidato on envios_agendados (candidato_id);
