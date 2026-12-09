-- 006 · Retornos ao candidato: nome do modelo de e-mail usado (v0.41), para o histórico curto nas janelas.
-- Envios feitos na hora (sem agendar) também passam a ser guardados aqui, já com situação "enviado".
alter table envios_agendados add column modelo text;
