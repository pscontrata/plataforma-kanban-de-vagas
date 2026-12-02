# Diagnóstico: Banco de Talentos PS e Banco de Indicações PS

Feito em 05/11/2026 para a Fase 4 (banco único).

## Banco de Talentos PS (aba "Banco PS - consulta")
- 28.610 pessoas, 16 colunas: Nome, Email, Telefone, LinkedIn, Cidade, Area, Cargo, Senioridade, Status, Salario, Origem, Vaga_codes, Vagas, DISC, Talento, Comentarios.
- Origem: YAPP 15.866 · Recrutei 11.651 · Recrutei + YAPP 1.093 (já cruzados). Base Recrutei = ~12,7 mil pessoas, bem abaixo do limite de ~150 mil: não precisa de BigQuery.
- Não tem coluna de data; a atualidade sai das datas dentro de Comentarios ([AAAA-MM-DD/autor/fonte]).
  - Recrutei: comentários de 30/09/2020 a 15/10/2025 (histórico fechado).
  - YAPP: até 09/07/2026. Arquivo modificado pela última vez em 14/08/2026.
  - Lacuna: tudo da YAPP depois de 09/07/2026 (cerca de 4 meses) está fora.
- Preenchimento: e-mail 59%, telefone 56%, LinkedIn 15%, cidade 48%, área 74%, cargo 53%, senioridade 30%. 105 e-mails repetidos.
- Gabu tem só leitura na planilha.

## Banco de Indicações PS (aba "Indicacoes")
- 44 indicações, IND-0001 a IND-0045 (faltam 0003 e 0019), de 05/08 a 22/10/2026. Atual.
- Só 1 dos 26 e-mails aparece no Banco de Talentos (vazio de sobreposição: é fonte nova).
- Problemas para importar: datas em dois formatos (AAAA-MM-DD e DD/MM/AAAA); "#ERROR!" no telefone de IND-0044 (número começando com + virou fórmula); Origem inconsistente (vazia, "Outro", "Indicação pessoal", "Banco de Indicações"); 15 linhas da Farma Rô com texto colado com tabulação em Observacoes e cargo; telefones em formatos variados.

## Decisão sugerida
1. Usar o Banco de Talentos como carga inicial (Recrutei + YAPP até 09/07/2026).
2. Completar a YAPP com a coleta do prompt de importação, filtrando vagas movimentadas desde 2026-07-09.
3. Importar Indicações com origem "Indicação", normalizando datas, telefone e campo Quem_indicou.
4. Na importação, separar Comentarios em Eventos (uma linha por [data/autor/fonte]).
