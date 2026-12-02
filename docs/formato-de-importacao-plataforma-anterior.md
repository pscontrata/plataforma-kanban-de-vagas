# PS Vagas · Formato de importação da YAPP (prompt para o projeto Banco de Dados)

Versão 1.0 · 16/10/2026 · uso: Fase 4 (banco único). Guardado para quando formos atualizar a base. Copie o bloco abaixo e mande no projeto do Banco de Talentos, junto com a coleta quinzenal da YAPP.

---

## Prompt para colar

Você vai preparar a exportação da YAPP para o novo sistema PS Vagas. Use a coleta mais recente (coletar_candidatos_console.js e coletar_detalhes_console.js, ou a API pela sessão logada) e gere os arquivos abaixo. Não invente dado: o que não existir fica em branco.

**Lote:** processe por ano de abertura da vaga, do mais recente para o mais antigo (lote 2026, depois 2025, 2024...). Em atualizações quinzenais, mande só as vagas que mudaram desde a última extração (use a data de última movimentação).

**Regras para todos os arquivos**
- CSV em UTF-8, separador ponto e vírgula, primeira linha com os nomes exatos das colunas.
- Datas em AAAA-MM-DD (com hora, AAAA-MM-DD HH:MM).
- Vazio é vazio: nada de #N/A, None, 0 no lugar de "não informado" (salário 0 vira vazio).
- Telefone só com dígitos, com DDD, sem 55 (ex.: 31900000000).
- LinkedIn normalizado: https://www.linkedin.com/in/<slug>/ (sem ?parâmetros).
- E-mail em minúsculas.
- Nenhuma célula começando com =, +, - ou @ (se começar, prefixe com apóstrofo).
- Nome dos arquivos: YAPP_<lote>_<arquivo>_<AAAA-MM-DD>.csv (ex.: YAPP_2026_vagas_2026-10-30.csv).

**1) vagas.csv** (uma linha por vaga)
yapp_job_id; codigo_ps (formato PS000076); titulo; cliente; segmento (o antigo "Produto"); unidade; cidade; recrutador_nome; recrutador_email; gestores_cliente; etapa_pipeline (nome exato da lista da YAPP); data_abertura; data_fechamento; data_ultima_movimentacao; tipo_contratacao; senioridade; inscritos; url_yapp

**2) candidatos_vaga.csv** (uma linha por pessoa em cada vaga)
yapp_job_id; codigo_ps; yapp_candidate_id; nome; email; telefone; linkedin; cidade; empresa_atual; cargo_atual; origem_na_vaga (Rascunho = hunting · Matriz = inscrição); balde_matriz (Candidato, Selecionado, Descartado, Incompleto); status_rascunho (texto exato da YAPP); etapa_kanban (nome exato da coluna); rejeitado (Sim/Não); etapa_da_rejeicao (coluna em que estava quando foi rejeitado); motivo_rejeicao (se houver); data_entrada_vaga; data_ultima_movimentacao; salario_atual; pretensao; tags (linha de tags do comentário, se houver); url_curriculo

**3) anotacoes.csv** (uma linha por comentário ou formulário)
yapp_job_id; yapp_candidate_id; data; autor; tipo (E1, E2, Formulário de entrevista, Comentário geral); texto

**4) testes.csv** (DISC e outros)
yapp_candidate_id; yapp_job_id (se houver); data; tipo_teste; resultado_resumo; url_resultado

**5) historico.csv** (se a coleta trouxer o log de movimentação)
yapp_job_id; yapp_candidate_id; data; de_etapa; para_etapa; autor

**Relatório de controle** (no fim, em texto): quantas vagas, pessoas, linhas por arquivo; quantas pessoas sem LinkedIn, sem telefone e sem e-mail; duplicidades encontradas (mesmo LinkedIn ou e-mail em mais de um yapp_candidate_id); vagas sem data de abertura.

---

## Como o PS Vagas vai ler (referência para o Claude)

**Etapas do pipeline de vagas (YAPP → PS Vagas):** Alinhamento → Alinhamento · Abertura da Vaga → Abertura da vaga · Triagem/Hunting → Triagem/Hunting · Entrevista 1 → Entrevista 1 · Entrevista 2 → Entrevista 2 · Dinâmica/Case → Dinâmica/Case · Entrevista Final (Online) e Entrevista Final (Presencial) → Entrevista final (online) · Discussão Cliente → Discussão cliente · Proposta Candidato → Proposta candidato · Paralisada, Finalizada, Cancelada → iguais.

**Colunas do kanban de candidatos (YAPP → PS Vagas):** Selecionados, Hunting, Email Hunting, Aguardando Linkedin, Contato Whatsapp 1 e 2 → Selecionados · 1º Entrevista → Entrevista 1 · 2º Entrevista → Entrevista 2 · Dinâmica/Case → Case ou dinâmica · Shortlist → Apresentação ao cliente · Contratado → Contratado. Rejeitados entram com a marca de rejeição na etapa em que estavam (não mudam de coluna).

**Identidade da pessoa (para não duplicar no banco único):** LinkedIn normalizado > e-mail > telefone (10 últimos dígitos) > nome completo + cidade (este último só como sugestão, com revisão manual).

**Modelo do banco único (Fase 4):** PESSOA (dados de contato e perfil, origens: Recrutei, YAPP, Indicação, PS Vagas) + PARTICIPAÇÃO (pessoa × vaga: etapa, rejeição, anotações, testes, salário e pretensão com data). Salário e anotações só aparecem para perfis com permissão; pessoas de vagas restritas não aparecem para quem não tem acesso à vaga.
