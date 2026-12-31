# Plataforma Kanban de Vagas (ex-"PS Vagas", substituto da YAPP): registro do protótipo

Atualizado em 01/12/2026. Situação: **protótipo v0.20.1 (arquivo ps_vagas_prototipo.html), que grava no navegador** + extensão do Chrome v0.3.2 + backend Apps Script v0.5 (página de inscrição, API com token, agenda e inscrições). Nome oficial desde 01/12: **Plataforma Kanban de Vagas**. Formato de importação da YAPP: ver "PS Vagas - formato de importacao da YAPP (prompt)".

## Peças reais (conta gabriela@pscontrata.com.br)
- Projeto Apps Script **"PS Vagas - Link para inscrever"**: https://script.google.com/home/projects/1z6EULGrV6g1YXTEZoWPgZYaU6YM4svx0HxaCmFLtpZoSSXlouf6wA27Y/edit . Será o backend inteiro na Fase 4.
- Link público: https://script.google.com/macros/s/AKfycbxs2yUxZXUIOhj9_YE3vxVnx2rLTS9BPVoQ-u4Ky0ni3xWraEkJ7FjzNyzEc0pjgZQ/exec + parâmetros (v, t, l, m, k, d). "c" é reservado pelo Google; cliente nunca aparece.
- API v0.3 (mesmo endereço, ?acao=...&token=...): ping, statusVaga, prompt. Token nas Propriedades do script (TOKEN_PS) ou padrão no código; o mesmo token fica no PS Vagas (Configurações › Integrações).
- Base: planilha **"PS Vagas - Base de dados"** (https://docs.google.com/spreadsheets/d/1wRb5bWbRb1RVCzbcVeO6tLlkQRZEILI_ARWuZxmRLCA/edit), abas Vagas e Matriz. Currículos: pasta **"PS Vagas - Currículos"**.
- Publicar mudança de código: Implantar › Gerenciar implantações › lápis › Versão: Nova versão › Implantar (mesmo link). Escopo novo exige rodar uma função no editor (autorizar) e aceitar.

## Fases (reorganizadas na v0.9)
1. **Protótipo clicável**: feito (v0.9).
2. **Captura de candidatos**: extensão LinkedIn, página de inscrição no ar, Gemini, link que fecha com a vaga, prompt do Drive. Fechando.
3. **Cadastro e planejamento das vagas**: cadastro completo (feito na v0.9), cronograma a partir do Modelo_Cronograma, previsto x real, capacidade por recrutadora com Google Agenda, dashboards de planejamento e gestão. Em andamento, a desenhar juntas.
4. **Versão publicada para o time**: tudo no Apps Script, login @pscontrata, perfis reais, base Google, Gmail e Agenda.
5. **Monitoramento e controle financeiro**: D0, D15 e a cada ~30 dias até a garantia; motivos de saída; reposição; visão do financeiro. Substitui a planilha "Controle Geral e Monitoramento".
6. **Banco único da PS** (Recrutei + YAPP + Indicações + monitoramento).
7. **EligIA dentro do sistema**.
8. **Painel de pré-seleção da 1ª lista** (ideia de 10/11, em aberto; definir com o time como e quando). Botão na vaga que abre um painel com todas as pessoas de Hunting / Inscrições ativas (principalmente hunting) para filtrar e puxar por headline, palavras-chave, tempo de experiência, senioridade, empresa etc., e mandar as escolhidas em lote para a próxima lista (ex.: WhatsApp). Depende dos dados de carreira da extensão (headline, experiências) e conversa com a EligIA (Fase 7) para filtros por significado.
9. **Central de testes e integração com plataformas** (ideia de 10/11, refinamento para depois). Aba "Testes" no menu lateral: todos os testes, pessoas e resultados centralizados. Na ficha do candidato, aba Testes com duas opções: (a) teste externo, escolher e enviar pela plataforma integrada (primeira candidata: Vora; DISC etc.), resultado volta para o card; (b) teste aplicado ou de plataforma sem integração (TSP, BFP), subir resultado, escrever parecer e anexar arquivo, como hoje. Validar antes: a Vora tem API ou integração, custo, e como o resultado volta.

## v0.9 (21/10/2026)
- Menu: **Cadastro de vagas** (acima do Pipeline; o botão Nova vaga mora aqui) e **Monitoramento** (antes do Dashboard).
- Abas da vaga: Detalhes da vaga · Planejamento da vaga · Hunt (antigo Rascunho) · Inscrições ativas (antiga Matriz) · Análise de teste · Kanban de candidatos · Pipeline da vaga.
- Cadastro (6 seções): identificação; equipe (responsável + apoio); prazos (início SLA, SLA1 25 d, SLA2 30 d, garantia 45 d padrão; metas calculadas; datas reais); classificação (prioridade, Nova vaga/Reposição, C-level/Estratégica/Usual, Tradicional/Especialista, trimestre planejado, situação especial Abrindo/Aguardando cliente/Paralisada/Cancelada/Perda, Paola entrou?, problema do cliente obrigatório com SLA2 atrasado, observação); financeiro (só Master/Financeiro: faturamento % ou fixo, cobrar cancelamento, comissão sugerida 2,5% até 2 recrutadoras e 1,5% com mais, nada em reposição, nada com SLA2 atrasado salvo atraso do cliente); publicação.
- Calculados: metas SLA1/SLA2, status SLA2 (Em andamento/Atrasado/Atingido + variações), status final, trimestre de entrada, aberta/fechada.
- Reposição: escolhe a vaga reposta e copia todo o hunt e histórico para um card novo marcado como reposição (contratado da original vira rejeitado "contratado na vaga original").
- Situação "Perda" move a vaga para Cancelada com motivo.
- Planejamento da vaga: previsto x real (real automático do Hunt e do Kanban), alerta abaixo de 70%, datas do SLA, modelo do cronograma listado.
- Dashboard com 4 abas: Pipeline das vagas, Planejamento das vagas, Gestão das vagas (1ª versão: KPIs, status SLA2, status final, classificação, trimestre), Monitoramento.
- Monitoramento: estrutura (acompanhamento pós-admissão e controle financeiro) e lista de contratados com pontos D0/D15/D45...

## v0.9.1 (21/10/2026)
- Cadastro de vagas › **Importar planilha de planejamento** (só Master): lê o CSV da aba "Cadastro de Vagas" da planilha Planejamento Vagas PS (Arquivo › Fazer download › .csv). Casa cada linha com a vaga do PS Vagas por nome + cliente (pares mais parecidos primeiro), mostra prévia editável (casar, criar nova, ignorar) e o que conferir. Vagas casadas recebem datas, SLA, recrutadoras, classificações e financeiro; etapa do pipeline não muda. Linhas sem par viram vagas de histórico (origem "Planilha"). Reimportar não duplica (chave nome+cliente).
- Teste com a planilha baixada em 21/10: 72 linhas, 20 casadas, 52 novas, 17 para conferir (12 com status ATINGIDO e fechamento depois do SLA2; SLA formatado como data; data em 2028; sem início).
- Campos novos: "Status do SLA2 fixado à mão" (renegociado) e "Vale para o atingimento de SLA?". Gestão usa a regra do Data Studio: atingidas ÷ (concluídas + abertas com SLA2 vencido), sem reposição e sem não válidas; meta 80%.
- Atingimento no teste: 34% pelas datas e 50% com o status da planilha (Data Studio mostrava 65,22% com seus filtros). A diferença é a decisão em aberto "critério de SLA atingido".
- Recrutadoras: IM Isabela Monteiro (Bela), MM Mariana Makaluf (Mari), MG Maria Eduarda Gomes (Duda); LS/RC/LA supostas Luana/Regina/Lívia (inativas, confirmar); Victtoria inativa.

## v0.10 e extensão v0.3 (03/11/2026)
- Base limpa (uma vez por navegador): ficaram só Gerente Financeiro TESTE e Gestor de Controladoria e Contabilidade TESTE (Alfa Holding) e Engenheiro de Planejamento TESTE (Construtora Exemplo). Cópia completa de antes (inclui Hunt da Headhunter Sênior) em Configurações › Dados e backup. Motivo: evitar duplicidade quando os dados da YAPP forem importados.
- Backend Apps Script publicado como versão 2 (03/11, 12:32): API ativa (statusVaga funciona). A leitura do prompt pelo Drive ainda dá erro de permissão de Docs: falta a Gabu rodar a função `autorizar` no editor e aceitar.
- Extensão "Captura LinkedIn · PS Contrata" v0.3: aba azul "+" dentro do perfil; lê topo, Sobre, experiência completa (páginas "ver tudo" num quadro invisível, duas por vez), formação, certificados, idiomas, competências e contato (abre e fecha a janela de contato). Painel para conferir e escolher a vaga; entra no Hunt com a carreira completa na ficha (aba "Carreira (LinkedIn)"). Nome do sistema vem do próprio sistema (troca de nome não exige nova extensão).
- LinkedIn mudou o layout em 2026 (classes embaralhadas, sem h1); a leitura usa estrutura e texto, não classes. Validado em perfis públicos reais (topo, experiência, formação, contato) e em teste automatizado completo.
- Distribuição hoje: .zip + "Carregar sem compactação" (grátis). Para instalar com um clique e atualizar sozinha: Chrome Web Store como privada para o domínio, taxa única de US$ 5 da conta de desenvolvedor + política de privacidade.
- v0.3.1 (03/11): corrigido painel em branco (perfil com acento no endereço + troca de URL ao abrir o contato). **Gabu instalou e validou a captura em perfil real no mesmo dia.**
- Limite estrutural: a extensão entrega no sistema aberto no mesmo computador; para o time usar com base comum, falta a Fase 4 (ou um passo intermediário: gravar capturas na base Google).

## v0.11 (03/11/2026) · Planejamento da vaga
- Segmento ganhou "Outros (escrever)"; o texto vira opção da lista.
- Cronograma da vaga editável: uma linha por tarefa (macrotarefa saiu da tela); colunas posição, tarefa, data, quantidade, quem executa. Incluir, excluir, inserir abaixo, mover arrastando, digitando a posição ou com ↑↓. "Quem executa" = responsáveis da vaga (recrutadora + apoio) e EligIA "por ordem de" uma delas. Data e quantidade opcionais.
- "Gerar pelo modelo": 33 linhas a partir do Modelo_Cronograma, Hunting em 5 linhas (12 perfis/dia), Busca ativa e Triagem em 3, datas em dias úteis a partir do início do SLA, SLA1/SLA2 nas metas.
- Topo: Previsto x real (com as datas da vaga compactas embaixo) e, ao lado, Agenda das responsáveis: calendário do mês (navega meses, "Hoje"), liga/desliga cada pessoa, mostra tarefas do cronograma e compromissos do Google; clicar no dia abre o detalhe.
- Backend v0.4 salvo no editor (ação `agenda`: lê CalendarApp das agendas @pscontrata compartilhadas com a Gabu). Publicação da nova versão bloqueada para o Claude (deploy de produção): Gabu roda `autorizar` e publica a versão nova.
- Backend v0.4 publicado pela Gabu em 03/11; agenda testada em 04/11: 342 compromissos de novembro lidos (Bela, Mari, Gabu), nenhuma agenda sem acesso.
- E-mails: isabela@ = Bela, mariana@ = Mari, gabriela@, paola@. **Duda saiu da PS** (04/11): inativa, fica só no histórico.
- **Regra do SLA (04/11):** dias corridos; se a meta cair em sábado, domingo ou feriado, vai para o próximo dia útil. Feriados: nacionais (inclui Carnaval seg/ter, Sexta-feira Santa, Corpus Christi, 20/11) + Belo Horizonte (15/08 e 08/12), calculados para qualquer ano.
- Próximo no planejamento: gerar o cronograma olhando a agenda e a carga das outras vagas (capacidade por pessoa), integração com a Agenda de Vagas.

## v0.12 (04/11/2026) · Cadastro de pessoas
- Configurações › Usuários e permissões: nome, apelido, e-mail (só @pscontrata.com.br, sem repetir), área, perfil, agenda, situação. Suspender (mantém histórico) ou excluir (só quem não está em nenhuma vaga).
- Área Headhunter (ou perfil Recrutador) com e-mail = entra sozinha na agenda do Planejamento da vaga; teste automático ao salvar e botão "Testar" (Agenda ligada / Sem acesso / Erro).
- Previsto x real (v0.12.1): o previsto sai sozinho do cronograma (soma das quantidades das linhas Hunting, Primeiras e Segundas entrevistas, Dinâmica, SLA1), com período previsto (primeira – última data), previsto total, previsto até hoje, real até hoje e situação (vermelho abaixo de 70% do previsto até hoje). Campos manuais saíram.
- Agenda para apresentar o planejamento (v0.12.2): cada tarefa aparece uma vez por pessoa, na cor dela, com rótulo curto e quantidade (Hunting-6, E1-3, E2-2, Dinâmica-3, Apresentação cliente). Botão "Destacar só a vaga" deixa os compromissos do Google bem clarinhos.
- Quantidade do cronograma passou a ser **por pessoa** (o previsto multiplica pelo número de executoras); o modelo divide o funil entre a dupla (Hunting 5 linhas de 6 cada, E1 em 3 dias de 3, E2 em 3 dias de 2, Dinâmica 3). SLA1 é marco da dupla (3 no total, não multiplica).
- v0.12.3: cronograma com coluna **Real** por linha (automático para Hunting, Triagem, Busca ativa, E1, E2, Dinâmica e SLA1, lido pela data e por quem fez; manual para as demais) e campo **Observação** em cada linha. Triagem = inscrições ativas avaliadas (aprovadas ou descartadas); Busca ativa = selecionadas na triagem. Previsto x real ganhou as linhas Triagem e Busca ativa.
- "Entrevista online" virou "Apresentação para o cliente" no modelo e nos cronogramas existentes.
- Planejamento: responsáveis da vaga aparecem ligadas; demais headhunters ficam disponíveis como "outras headhunters" (desligadas, um clique para ver).

## v0.12.4 (04/11/2026) · Filtros
- Ano, mês, situação, headhunter, cliente, vaga (e segmento e unidade no pipeline e cadastro) aceitam várias escolhas ao mesmo tempo, no pipeline, no cadastro e no dashboard.
- Filtro de headhunter mostra só pessoas ativas e pega vagas em que ela é responsável ou apoio.

## v0.13 (05/11/2026) · Hunting / Inscrições ativas dentro do Kanban (feedback do time)
- Sub-abas Hunting e Inscrições ativas saíram da vaga. Viraram a **1ª lista fixa do Kanban de candidatos**, "Hunting / Inscrições ativas", em todas as vagas e qualquer modelo (desenhada antes da 1ª coluna do modelo; editar ou trocar o modelo não a remove). Aparece travada no topo em Configurações › Kanban e em "Colunas desta vaga".
- Captura da extensão, "+ Pessoa", banco de indicações e inscrições da página caem direto nessa lista. Card com origem (Hunting, Inscrição, Indicação), status editável no card (mesma lista e cores de Configurações › Status do hunting), aviso de falta de telefone e de inscrição incompleta. Status vermelho = "não segue" (esmaecido, aparece com "Mostrar rejeitados").
- Sai da lista: status "Ok · movido para o Kanban" (vai para a 1ª coluna do modelo) ou arrastar para qualquer coluna (regra do telefone vale). Arrastar de volta devolve à lista, com histórico.
- Filtro por origem no topo do Kanban (botões com contagem; a dica mostra quantos estão na 1ª lista e nas etapas seguintes). Filtro por status dentro da lista. Botão "Tabela" abre a antiga visão em tabela (Hunting e Inscrições) por cima, para edição em massa.
- Dados não mudaram: previsto x real, pipeline da vaga e downloads contam igual.
- Ordem combinada: 1ª Hunting / Inscrições ativas (fixa), 2ª WhatsApp (Gabu cria no modelo), 3ª Entrevista 1; o resto varia por modelo.

- v0.13.1 (05/11): Triagem e Busca ativa saíram do modelo do cronograma ("Gerar pelo modelo" agora faz 31 linhas) e do quadro Previsto x real (ficam Hunting, E1, E2, Dinâmica, SLA1). Linhas com esses nomes em cronogramas já gerados continuam lá como tarefas manuais.

## v0.14 (05/11/2026) · Inscrições da página entram no sistema
- Problema: a página de inscrição gravava na planilha "PS Vagas - Base de dados" (aba Matriz), mas o protótipo nunca lia essa aba. Teste do time em 05/11: 4 inscrições na PS000134 "vaga teste" (Gabu 2x, Bela, Agata) estavam na planilha e não apareciam.
- Backend v0.5: nova ação `inscricoes` (só leitura da aba Matriz, com token). Precisa colar o Code.gs novo e publicar nova versão (mesmo link).
- Protótipo v0.14: busca as inscrições ao abrir, a cada 5 min e no botão "Buscar inscrições" da lista Hunting / Inscrições ativas. Não duplica (id da inscrição; mesma pessoa com mesmo e-mail ou LinkedIn na mesma vaga vira registro no histórico do card existente). Inscrição de vaga que não existe naquele navegador é ignorada.
- Limite até a Fase 4: cada navegador importa para a sua própria base local; a vaga precisa existir (mesmo código) no navegador que vai receber.

## v0.15 (10/11/2026) · Estabilidade do formulário e datas do SLA
- Bug grave relatado pela Gabu: cadastro de vaga apagado no meio da digitação. Causa: a busca automática de inscrições (v0.14, a cada 5 min) e a leitura do prompt do Drive redesenhavam a tela, e o formulário voltava ao que estava salvo.
- Correção: segundo plano não redesenha com formulário aberto ou campo em edição (espera fechar); se houver redesenho, o que foi digitado e o foco voltam; cadastro de vaga guarda rascunho a cada tecla neste navegador, pergunta antes de fechar sem salvar (×, Cancelar) e oferece "Recuperar o que eu estava escrevendo" ao reabrir; fechar a aba com cadastro aberto avisa.
- Regra fixa daqui em diante: nada apaga o que a pessoa está digitando, e nada apaga dado sem perguntar.
- Prazos no cadastro: Início · SLA1 (dias) · Data do SLA1 e SLA2 (dias) · Data do SLA2, calculadas na hora (dias corridos; sábado, domingo ou feriado vai para o próximo dia útil) e editáveis. Ajuste à mão fica gravado (sla1Meta/sla2Meta) só se diferente da calculada, com registro no histórico e link "voltar para a calculada". Todo o sistema (planejamento, status, dashboards) usa a data ajustada.
- Exemplo: início 11/11/2026 → SLA1 25 dias = 06/12 (domingo) → 07/12; SLA2 30 dias = 11/12.

## v0.16 (10/11/2026) · Critério do SLA2 e decisões
- **Critério do SLA2 (decidido pela Gabu):** vale a data. Proposta feita e aceita até a data do SLA2 = Atingido; passou da data sem contratação = Atrasado (automático). Exceção quando o atraso é do cliente (enrolou, viajou): a vaga é marcada à mão como Atingido, sempre com justificativa escrita (ex.: Agro Lambda Gestor de Confinamento, Alfa Holding Coord. FP&A, shortlist entregue e cliente atrasando).
- Cadastro ganhou o bloco "Status do SLA2": Automático pelas datas / Atingido / Atrasado, mostra o resultado automático ao lado e exige justificativa quando à mão (gravada na vaga e no histórico). Corrigido: o campo de status fixado à mão e "Vale para o atingimento" (v0.9.1) não apareciam no formulário; e salvar com campo obrigatório faltando não grava mais pedaços do cadastro.
- LS, RC, LA = Luana Souza, Regina Costa, Lívia Andrade (recrutadoras antigas que aparecem nas vagas da YAPP; nomes confirmados pelos comentários do Banco de Talentos). Ficam suspensas, só no histórico.
- Nome da plataforma: PS Vagas por enquanto (Elegível e outros em aberto). **Atualizado em 01/12: Plataforma Kanban de Vagas.**
- IA: começar com o Gemini do Workspace (uso manual, copiar e colar, como o botão "Copiar para o Claude"). IA automática dentro do sistema exige Vertex AI (Google Cloud, pago por uso, sem treino com os dados); decidir quando precisar.
- Fase 3 restante (capacidade por pessoa, dashboards, fluxo financeiro): refinar com as meninas.
- Planejamento da vaga tem que ser feito pelas meninas, não pela Gabu; isso reforça a Fase 4 como prioridade.

- v0.16.2 (10/11): backend v0.5 publicado pela Gabu e validado (4 inscrições da vaga teste entraram no Kanban). Corrigido: salário digitado como texto ("1000 + va 420 + plano...") virava "R$ 1.000.420"; agora aparece o texto como foi escrito.
- **Decidido (10/11):** depois que as meninas usarem o PS Vagas, a Agenda de Vagas para de ser atualizada; planejamento só no PS Vagas.
- **Decidido (10/11):** IA paga via Vertex AI (Google Cloud) deve ficar pronta na Fase 4 para ligar após a publicação, se o custo for baixo. Estimativa com Gemini 2.5 Flash (US$ 0,30 por 1M tokens de entrada, US$ 2,50 de saída, tabela de 10/11/2026): parecer ~US$ 0,01; busca da EligIA lendo ~100 perfis ~US$ 0,03 a 0,04; uso típico do time na casa de US$ 10 a 20 por mês. Sem cota grátis no Vertex.
- Nomes: nunca mostrar iniciais de pessoas; sempre nome (ou apelido).

- v0.17 (10/11): Planejamento da vaga com barra arrastável entre Previsto x real e Agenda das responsáveis (padrão 38% / 62%, duplo clique volta ao padrão, posição lembrada no navegador). Nomes de quem saiu sem "(saiu)" no nome (o chip mostrava "saiu"); continuam suspensas.
- Vaga real em teste: **Executivo de Prospecção** (cadastrada pela Gabu em 10/11, etapa Abertura da vaga, Bela e Mari; responsável pode trocar entre as duas). Planejamento gerado pelo modelo, a revisar com as meninas.

## v0.18 (10/11/2026) · Modelo de cronograma revisto com a Gabu + pontos de atenção
- **Regras do modelo (Gabu, vaga Executivo de Prospecção):** início do SLA = passagem de bastão (não vira tarefa). Estudo sobre o processo no dia útil anterior ao início. D+1: preenchimento do planejamento, abrir vaga nas plataformas, documento p/ MKT, postar e divulgar, **fazer estudo de mercado** (novo). D+2: **apresentar estudo de mercado e planejamento** (novo) e começa o Hunting (5 dias, 6 por pessoa = 60 com duas). E1 a partir do 3º dia de hunting, feita só pela responsável (2, 3, 2, 3, 3 = 13); E2 pela apoio (2, 2, 2, 1 = 7); definição de case D+6; dinâmica pela apoio (3 + 2 = 5); análise dos candidatos e pedido de agenda ao cliente D+12; apresentação ao cliente 3 em D+15 e 2 na data do SLA1 (shortlist = 5); SLA1 e SLA2 são marcos (só data, cinza, sem quantidade nem executora); relatório final SLA2 + 2 dias úteis.
- **EligIA não conta no previsto** (é o mecanismo do hunting, traz 20 por rodada; as meninas validam ao menos 6 cada por dia). "Por ordem de" ganhou "a decidir". Corrigido o hunting de 84 (somava a EligIA).
- Previsto com quantidade por pessoa lado a lado (ex.: Bela 6 · Mari 6, total 12); Real mostra "feito de previsto". Apresentação ao cliente conta para a dupla. Indicador Shortlist passa a ser "apresentados ao cliente". Nomes de entrevista aceitos com variações (Entrevista 2, 2ª entrevista).
- Data em fim de semana ou feriado fica marcada em vermelho na linha.
- **Pontos de atenção do planejamento** (fim da aba, com atalho no topo): por pessoa e dia, horas livres (jornada − almoço − compromissos do Google) contra horas das tarefas (1h por tarefa; 1h por entrevista, dinâmica ou apresentação; 1h de validação do hunting por dia; 15 min para abrir vaga/documento/divulgar). Avisa também férias/folga o dia todo, dia não útil, tarefa sem executora, tarefa antes do início e entrevistas depois do SLA1. Jornadas editáveis no painel: Bela 8h–16h, Mari 8h–18h, almoço 12h–13h.
- Agenda: "+N ver tudo" e "ver dia" levam ao detalhe do dia. Leitura da agenda não redesenha mais a tela enquanto alguém digita no cronograma (era a instabilidade relatada).

## v0.19 (10/11/2026) · Desfazer, histórico de 5 dias, Excel do cronograma
- **↶ Desfazer / ↷ Refazer** no topo (e Ctrl+Z fora de campo de texto): até 40 passos na sessão.
- **Histórico de 5 dias** neste computador (IndexedDB): cópia a cada 10 min de uso com alteração, ao abrir o sistema e sempre antes de ações grandes (refazer cronograma pelo modelo, voltar versão, restaurar backup). Botão "Histórico" no topo volta o sistema inteiro (o estado atual vira cópia antes). No Planejamento, **"Versões do cronograma"** volta só o cronograma daquela vaga.
- Pontos de atenção: **"Conferir de novo"** relê a agenda do Google e mostra antes x agora (quantos pontos, resolvidos, novos, lista). Toda mudança no cronograma já é gravada e reconferida na hora.
- **"Baixar em Excel"** no cronograma: posição, tarefa, observação, data, dia da semana, dia útil, quem executa, EligIA por ordem de, previsto total e por pessoa, real, tipo (marco/da dupla).
- Lembrete da Gabu (10/11): o planejamento tem que ir para as meninas; reforça começar a Fase 4.

## v0.20 (01/12/2026) · Plataforma Kanban de Vagas: visual claro, menu recolhível e EligIA etapa 1
- **Nome oficial** em toda a tela: Plataforma Kanban de Vagas (título da aba, marca no menu "Kanban de Vagas · Plataforma · PS Contrata", rodapé, textos e nome enviado à extensão). Arquivo continua **ps_vagas_prototipo.html**: a extensão v0.3.2 só conversa com arquivos cujo nome contém "ps_vagas" (include_globs do manifest). Trocar o nome do arquivo exige extensão nova com o glob do nome novo. Os dados do navegador valem para qualquer nome de arquivo local (chaves internas "psvagas" mantidas de propósito). Não há link: o protótipo é um arquivo local até a Fase 4, quando vira link fixo de produção.
- **Visual pelo manual de marca:** fundo off-white, menu lateral branco com item ativo em azul claro (#E8F1FB / #006DC7), marinho só no logo e títulos, cantos 10 a 16 px, sombra suave no lugar de borda dura, topo e painel da EligIA levemente translúcidos (blur só ali), modal com fundo esfumado.
- **Menu recolhível:** botão "Recolher menu"; recolhido fica só com ícones e o nome aparece ao passar o mouse. Escolha lembrada no navegador.
- **EligIA etapa 1 (sem IA, custo zero):** painel fixo à direita, botão "EligIA" no topo abre e fecha. Saudação + contexto da página; visão Meu / Time (Master abre em Time). "Seu dia": tarefas de hoje do cronograma, prazos de SLA nos próximos 3 dias úteis (ou vencidos), linhas abaixo do previsto nos últimos 7 dias, pontos de atenção do planejamento, pareceres pendentes (checklist da entrevista), inscrições sem status, candidatos parados há 5 dias ou mais. Cada item abre a vaga na aba certa. Dentro da vaga: chips Resumo desta vaga (SLA, funil, próximas tarefas), Quem está parado, Pontos de atenção, Meu dia. Campo de pergunta desligado até a etapa 2 (Vertex). Rodapé: "A EligIA orienta a decisão. A decisão é sua."
- Vagas importadas da YAPP ou da planilha ficam fora das filas (histórico), como pedido no documento da SAM.
- Fonte desta versão guardada em outputs/.fonte_kanban (base v0.19 + v22.js + v22.css + build.py); os módulos antigos v02 a v21 se perderam com o reinício do ambiente e estão consolidados na base.

- v0.20.1 (01/12): nomes das pessoas na tela = só o primeiro nome (Isabela, Mariana, Gabriela); a inicial do sobrenome entra só quando duas pessoas têm o mesmo primeiro nome (Isabela M / Isabela S). Vale para recrutadoras no cadastro, no topo da vaga, no pipeline e nas planilhas. Tabela do cadastro mais compacta (letra 12 px, código e recrutadoras sem quebrar linha). Chips do planejamento e da agenda continuam com apelido (Bela, Mari) até a Gabu decidir.

## v0.21 (02/12/2026) · Lote A, parte 1 (ajustes rápidos da revisão de 01/12)
Módulo `app/src/v0.21_lote_a.js` + `.css`; o código antigo só recebeu duas trocas no `build.py` (`uNome` e `apelido` passam a usar o nome curto). Primeira versão feita direto no repositório do GitHub.
- **A1 · dica imediata no menu recolhido:** o nome do item aparece na hora, ao lado do ícone, em vez da dica do navegador (que demora cerca de 1 s). Com o menu aberto não aparece dica, porque o nome já está escrito.
- **A4 · primeiro nome em toda a plataforma:** decisão da revisão (inclusive planejamento e agenda), então o apelido cadastrado deixa de ser usado na tela: Gabriela, Isabela, Mariana. Inicial do sobrenome só quando o primeiro nome se repete (Isabela M). Vale para cadastro, topo da vaga, pipeline, dashboard, EligIA, chips da agenda e do cronograma, pontos de atenção e a variável {{recrutadora}} dos e-mails. O nome completo continua gravado e aparece em Configurações › Usuários e no "Ver como". O histórico antigo (log) guarda o nome como foi escrito na época e não foi reescrito.
- **A5 · "YAPP" sai da tela:** a troca é feita só na exibição (textos, dicas, avisos e mensagens rápidas) e vira "plataforma anterior" (maiúscula no começo de frase). Os dados gravados continuam com origem "YAPP", para os filtros e as regras (vagas históricas fora das filas) seguirem funcionando. Campos que a pessoa está digitando nunca são alterados.
- **A6 · ordem alfabética:** toda lista em que todas as opções são pessoas sai em ordem alfabética pelo nome curto (seleções e o filtro de várias escolhas "Headhunter" do Dashboard), e as recrutadoras da vaga aparecem em ordem alfabética ("Isabela / Mariana"). Listas que têm ordem própria (etapas, senioridade) não mudam.
- **A14.4:** "Fases do projeto" sempre como último item do menu de Configurações (ficava antes de "IA e prompts" e "Dados e backup").
- Testado no Chrome (Playwright): sem erro no console; nenhuma ocorrência de "YAPP" na tela em todas as páginas, abas da vaga e abas de Configurações; dica do menu aparece em 120 ms.
- Em aberto: Maria Eduarda (que saiu) aparece como "Maria"; se a Gabu preferir "Duda", é só confirmar.
- Gabu aprovou A1, A4, A5, A6 e A14.4 em 02/12.

## v0.22 (02/12/2026) · Cadastro de vagas (pedido da Gabu em 02/12, itens A7, A8.1, A8.3, A8.4, A8.5)
Módulo `app/src/v0.22_cadastro.js` + `.css`. O formulário só tem os campos mudados de lugar e de tamanho: os nomes dos campos são os mesmos, então salvar, rascunho e "não perder o que está sendo digitado" continuam iguais.
- **A7 · colunas ajustáveis na lista do cadastro:** arrastar a borda direita do título da coluna. A largura fica guardada no navegador (`kv_cad_colunas`); duplo clique na borda volta ao padrão. Sem ajuste, a tabela fica como estava (a Gabu achou o formato atual bom). Arrastar não abre a vaga.
- **A8.1 · Identificação:** título, cliente e segmento como estavam (3 colunas largas). Abaixo, 4 colunas com caixas menores: Senioridade · Tipo de contratação · Modelo de trabalho · Localização / Gestor responsável · Visível para · Vaga sigilosa · Publicar localização / Publicar modelo de trabalho · Publicar tipo de contratação. Sim/Não com caixa do tamanho da resposta. A seção "Quem vê e publicação" deixou de existir (o aviso "o nome do cliente nunca aparece" veio junto). "Unidade" saiu da tela; o valor continua gravado.
- **A8.3 · Equipe:** um campo "Recrutadora(s) responsável(is)", com as pessoas em ordem alfabética para marcar uma ou mais (até 3; a 4ª é recusada com aviso). Sem "recrutadoras de apoio / contam para a comissão". Por dentro continua igual: a primeira vira a responsável principal (a que já era responsável continua principal se seguir marcada) e as outras entram como apoio, então comissão e dashboard não mudam.
- **A8.4 · Prazos:** 2 linhas × 4 colunas: Início · SLA1 (dias) · Data do SLA1 · SLA1 real / Garantia · SLA2 (dias) · Data do SLA2 · SLA2 real. A explicação dos dias corridos fica numa linha abaixo.
- **A8.5 · Classificação:** 4 colunas; "Problema do cliente" e "Observação" continuam na largura toda. "Status do SLA2" ficou como estava (Gabu: "é isso aqui mesmo").
- Testado no Chrome (Playwright): sem erro; coluna "Vaga" de 93 para 173 px, mantida depois de redesenhar; marcar 3 recrutadoras e salvar grava a principal + 2 de apoio e reabre com as 3 marcadas; 4ª recusada; texto digitado continua depois de redesenhar; vaga nova abre com quem está usando já marcada.
- Ainda do formulário, para as próximas partes: A8.2 (senioridade Júnior/Pleno/Sênior e "Outro"), A8.6 (trimestre automático), A8.7 (comissão perto do Status do SLA2), A8.8 (fechamento da vaga) e, na lista, A7 tirar o botão "Importar planilha de planejamento".

## v0.23 (02/12/2026) · Formulário da vaga, parte 2 (A3, A7 botão, A8.2, A8.6, A8.7, A8.8)
Módulo `app/src/v0.23_formulario.js` + `.css`.
- **A3 · clicar fora fecha a janela:** só fecha quando o clique começa e termina fora da janela (selecionar texto e soltar fora não fecha). Se nada foi mexido, fecha direto; se algo foi mexido, pergunta "fechar sem salvar?". No cadastro da vaga usa a mesma pergunta do ×, e o que foi escrito continua guardado como rascunho.
- **A7 · botão "Importar planilha de planejamento"** sai da lista do cadastro.
- **A8.2 · senioridade:** "Analista júnior/pleno/sênior" viram "Júnior/Pleno/Sênior" (na lista, nas vagas e nos indicadores). Senioridade e tipo de contratação têm "Outro (escrever)"; o texto escrito vira opção da lista para as próximas vagas.
- **A8.6 · trimestre de entrega automático:** calculado pela data do SLA2 (meta); quando o SLA2 real é preenchido, passa a valer o real. Aparece no formulário como informação e muda na hora ao mexer nas datas. O trimestre escolhido à mão antes da v0.23 fica guardado (`triEntregaAntigo`) e sai numa coluna própria da planilha.
- **A8.7 · comissão junto do Status do SLA2:** seção "Status do SLA2 e comissão", com a explicação: Automático segue a regra; Verificar → a Gabu valida → Sim/Não. Só aparece para quem vê o financeiro.
- **A8.8 · fechamento da vaga:** ao mover uma candidata para Contratado numa vaga sem SLA2 real, abre a janela "Fechamento da vaga" com SLA2 real (hoje como sugestão) e observação; "Agora não" fecha sem mudar nada. O fechamento entra no histórico da vaga. Campo "Observação de fechamento" também no formulário.
- **Correção:** vaga cuja recrutadora não estava na lista de pessoas (ex.: inativa) não salvava ("recrutadora é obrigatória"); agora a pessoa aparece marcada.
- Testado no Chrome (Playwright): sem erro no console; testes da v0.21 e v0.22 repetidos sem erro.

## v0.24 (02/12/2026) · Botão da extensão LinkedIn (A14.5)
Módulo `app/src/v0.24_extensao.js` + `.css`.
- Botão "Extensão LinkedIn" no fim da linha do Pipeline de vagas (depois de Quadro, Lista, Baixar planilha e Cadastro de vagas), em quadro e em lista.
- Abre a janela "Extensão LinkedIn: como instalar": botão para a pasta "04 Extensão LinkedIn" no Drive compartilhado (link da pasta, para continuar valendo nas versões novas) e os 8 passos do LEIA-ME. O endereço `chrome://extensions` tem botão de copiar, porque o Chrome não deixa abrir esse endereço por link.
- Decisão da Gabu no mesmo dia: a publicação será pelo GitHub, não pelo Apps Script (registrado em `docs/fase-4-plano-e-decisoes.md`). Vertex fica para mais à frente.
- Testado no Chrome (Playwright): sem erro; botão só no Pipeline; clicar fora fecha a janela.

## Repositório público (02/12/2026)
Pedido da Gabu: sair do repositório privado e ir para o público, sem nenhuma credencial.
- Varredura de todas as versões: nenhuma credencial (token, chave de IA, senha, chave privada). O token do backend continua fora do código.
- Havia dados reais no código e no histórico, que saíram de todas as versões (histórico reescrito, mantendo as versões v0.20.1 a v0.24):
  - os 181 candidatos da lista de hunting da vaga interna Headhunter Sênior, com nome, LinkedIn, telefones e comentários;
  - os nomes dos clientes das vagas da plataforma anterior;
  - um telefone real usado como exemplo;
  - dois documentos antigos já apagados, um deles com números de faturamento e comissão.
- No lugar: 12 candidatos fictícios e clientes fictícios (Alfa Holding, Construtora Exemplo…). O protótipo funciona igual. Os dados já gravados no navegador de quem usa não mudam: os exemplos só entram num navegador sem nada salvo.
- O repositório antigo virou `pscontrata/plataforma-kanban-de-vagas-privado` (arquivo, continua privado, com o histórico original). O público `pscontrata/plataforma-kanban-de-vagas` tem só o histórico limpo, conferido de novo depois de baixado do GitHub.
- Ficam no código, por não serem credenciais: e-mails do time @pscontrata, endereço da página de inscrição (Apps Script; a API exige token) e identificadores de documentos do Drive (só abre quem tem permissão no Drive).

## v0.25 (02/12/2026) · A tela grava no servidor (fase S3 da versão servidor)
Módulo `app/src/v0.25_servidor.js` + `.css`. Só age quando a tela é aberta pelo servidor; como arquivo (file://), tudo igual.
- Ao abrir: confere `/api/saude`, pede login (`/entrar`) se não houver sessão, carrega `/api/carregar` e roda os mesmos ajustes de versão de sempre (o que eles mudarem é gravado de volta). Enquanto carrega, aparece "Carregando…"; a base de exemplo e a limpeza de novembro não rodam.
- Gravar: a cada alteração, compara cada registro com a última versão vinda do servidor e envia só o que mudou (PUT com a versão; DELETE para exclusões; configurações só para quem acessa Configurações; auditoria nova).
- Conflito (outra pessoa gravou antes): junta campo a campo. Campo que só um lado mudou fica com a mudança; o mesmo campo fica com quem grava por último e a versão anterior fica no histórico do servidor; listas que só crescem (histórico da candidata, anotações, testes) somam os itens. Registro excluído por outra pessoa: o que foi mudado fica em "Alterações que não entraram" (Configurações › Dados e backup).
- Receber: `/api/mudancas` a cada 8 s e ao voltar para a aba. Registro que a pessoa está mexendo não é trocado (junta ao gravar). Com campo em foco ou janela aberta, a tela espera para redesenhar (nada apaga o que está sendo digitado).
- Sem conexão / sessão vencida: aviso no rodapé, pendências guardadas em `psvagas_pendentes_v1` e reenviadas ao voltar, inclusive depois de recarregar a página.
- Quem entrou vira o usuário da tela; "Ver como" só para Master. Código de candidato novo é único entre várias pessoas.
- Limitação conhecida: o número (`codigo`) de vaga nova pode repetir se duas pessoas criarem vaga no mesmo instante; vira sequência do servidor mais à frente.
- Login Google configurado com a Gabu: a PS é domínio secundário do Workspace da Paola; projeto "PS Contrata Vagas", público Interno. Servidor passou a aceitar o hd da organização (`GOOGLE_ORGANIZACAO`) e a enviar `Cross-Origin-Opener-Policy: same-origin-allow-popups` (a janela do Google ficava em branco).
- Testado no Chrome (Playwright) com duas pessoas ao mesmo tempo (Master e recrutadora) num banco de teste com dados fictícios: criar, receber, campos diferentes juntados, mesmo campo com histórico, digitação preservada, sem conexão e volta, recarregar, excluir. Testes da v0.21 a v0.24 repetidos no modo arquivo sem erro. Servidor: 28 testes.

## v0.26 (02/12/2026) · Lote A, parte 3 (A2, A7, A8.9, A14.1, A14.2)
Módulo `app/src/v0.26_lote_a3.js` + `.css`; o código curto da vaga é uma troca no `build.py`.
- A2: a rolagem lateral do Kanban é a da área principal da tela (`#ct`), e o redesenho só guardava a vertical. Agora guarda as duas, no pipeline, no Kanban da vaga e em Configurações. Card arrastado fica com 45% de opacidade (leve, sem efeito pesado).
- A7: `cod(v)` passa a "PS 76" com espaço que não quebra. O servidor de inscrições já ignora o que não é número, então links e inscrições continuam iguais.
- A8.9: opção "Verificar" no "Vale para o atingimento de SLA?". No cálculo conta como Sim (a regra `validaSLA` só exclui "Não"), até a Gabu decidir.
- A14.1: depois de "Duplicar como novo modelo", se a cópia sai da tela com as mesmas colunas (nome, checklist e tipo) do original e sem vaga usando, a plataforma pergunta: Confirmar exclui a cópia; Cancelar mantém; "Manter e editar agora" volta para ela.
- A14.2: Modelos de e-mail em duas colunas: lista alfabética à esquerda, com filtro por título que não redesenha a tela (o que se digita não se perde), e o editor do modelo escolhido à direita. "+ Novo modelo" já abre com o título selecionado. "Excluir modelo" pergunta antes e fica na auditoria.
- Testado no Chrome (Playwright): os cinco itens; testes da v0.21 a v0.24 no modo arquivo; teste do modo servidor com duas pessoas (v0.25) repetido no banco de teste. Sem erro.

## v0.27 (02/12/2026) · A9 ficha do candidato
Módulo `app/src/v0.27_ficha.js` + `.css`. A ficha é montada por um último embrulho de `mCand`: o cabeçalho (etapa, Rejeitar, Gerar parecer, Excluir, origem) e o aviso "já está na PS" continuam vindo dos módulos antigos; o corpo é novo.
- A9.1: três colunas. (1) Dados da pessoa; (2) abas Perfil resumido | Carreira (LinkedIn), ou Currículo quando não veio do LinkedIn, com os anexos; (3) Histórico · Entrevistas · Testes. Abaixo de 1150 px as colunas empilham.
- A9.2: "+ Anotação" no topo; logo abaixo o checklist com o que já foi respondido; anotações em lista, a mais nova em cima, cada uma com tipo (Triagem, Entrevista 1, Entrevista 2, Case, Retorno do cliente, Outra). Clicar abre e recolhe sem redesenhar a tela; o corpo aberto tem altura ajustável pelo canto; "Editar" vira formulário no lugar. Enquanto escreve a nova, dá para abrir as anteriores.
- O que está sendo escrito numa anotação ou teste fica guardado na sessão até salvar ou descartar, mesmo se a tela redesenhar ou a ficha fechar. "Cancelar" com texto pergunta antes de descartar.
- Anotações e testes novos ganham `id`; as antigas continuam iguais e ganham `id` só quando editadas. O campo `chkKey` (e1/e2) continua sendo gravado a partir do tipo, para compatibilidade.
- A9.3: Configurações › Checklist com só "Aparece" e "Obrigatório". Por baixo, marcar grava `['e1','e2']` (formato antigo). O obrigatório é cobrado ao avançar o card de uma coluna com checklist e vale a resposta dada em qualquer anotação. Remover pergunta pede confirmação e fica na auditoria; as respostas já dadas continuam nas anotações.
- A9.4: tipo de teste com "Outro (escrever)" (não salva sem o tipo escrito). A aba "Análise de teste" da vaga, que era um aviso, agora lista os testes de todos os candidatos da vaga, com filtro por tipo e link para a ficha.
- Autores de anotações e testes aparecem pelo primeiro nome.
- Testado no Chrome (Playwright): todos os itens acima, inclusive texto mantido ao redesenhar e ao fechar e reabrir a ficha, e cobrança do obrigatório. Testes da v0.21 a v0.26 no modo arquivo sem erro.

## v0.27.1 (03/12/2026) · Ficha com rolagem por coluna
Pedido da Gabu ao ver a v0.27: uma barra de rolagem em cada coluna, para ler as informações de forma independente na mesma janela.
- Em telas largas a janela da ficha ocupa a altura da tela; cada coluna (Dados; Perfil resumido | Carreira; Histórico · Entrevistas · Testes) rola sozinha, com as abas presas no topo. O Perfil resumido ocupa a coluna inteira.
- Um embrulho de `render` guarda a rolagem de cada coluna por candidato e aba (`data-sc`), então salvar uma anotação ou trocar de aba não volta a coluna ao topo.
- Abaixo de 1150 px continua como antes (colunas empilhadas, rolagem da janela).
- Testado no Chrome (Playwright) com 12 anotações longas e perfil de 60 linhas; teste da v0.27 repetido sem erro.

## v0.28 (03/12/2026) · A11 banco de talentos, A12 indicações no banco, A13 Dashboard
Módulo `app/src/v0.28_banco_dash.js` + `.css`.
- A11: `vBanco` refeito. As linhas são as pessoas das vagas que o perfil pode ver mais as indicações (para quem tem acesso a indicações). Filtros de várias escolhas próprios do banco (`S.bf`), separados dos filtros do Pipeline e do Dashboard; listas longas ganham campo "Procurar". Ano é o da entrada da pessoa (primeiro registro do histórico; sem isso, a data da vaga). Faixas de salário e pretensão aparecem só para quem vê salário e deixam de fora quem não tem valor. Lista em ordem alfabética.
- Origem: o campo `origemBanco` (para quando o Banco PS for importado: Recrutei, plataforma anterior, SAM); sem ele, Indicação quando a pessoa veio do banco de indicações, senão Kanban de Vagas.
- A12: indicação vira linha do banco com a tag "Indicação" no lugar da vaga; clicar abre a indicação para editar.
- A13: filtros `cv` (classificação da vaga), `tv` (tipo; vaga sem tipo conta como Nova vaga) e `cc` (classificação do cliente) entram na barra de filtros do Dashboard e do Pipeline, que é a mesma. Sem situação escolhida, a aba "Pipeline das vagas" do Dashboard mostra as ativas (aplicado só durante o desenho, sem mexer no filtro do Pipeline); clicar em "Total de vagas" mostra todas.
- Gráfico "Vagas por mês de abertura": colunas verticais dos 12 meses até o mês atual (ou o último mês com vaga), zero aparece, cor de destaque da marca, número em cima da coluna, dica ao passar o mouse, "Ver em tabela" e clique para filtrar ano e mês (clique de novo tira).
- Testado no Chrome (Playwright) com dados fictícios: filtros combinados, indicação no banco, faixa de salário, ativas por padrão, filtros novos no Dashboard e no Pipeline, gráfico. Testes da v0.21 a v0.27 repetidos sem erro.

## v0.28.1 (03/12/2026) · Faixa de salário inclui quem não tem valor
Decisão da Gabu: no banco de talentos, filtrar por faixa de salário ou pretensão não tira quem está sem o valor preenchido.

## v0.29 (03/12/2026) · A10 EligIA, A14.3 biblioteca de prompts, A15 feedback (fecha o Lote A)
Módulo `app/src/v0.29_eligia_prompts.js` + `.css`.
- A10.1: `painelEli` refeito. Chip "Conversar com a EligIA" primeiro e escolhido sempre que a página muda. A conversa fica na sessão (`S.eliChat`); o que se digita fica em `S.eliRasc` e não se perde quando a tela redesenha. Sem IA ligada, a resposta é honesta ("ainda não consigo responder perguntas livres") e oferece atalhos conforme as palavras (dia, prazo, parado, resumo, atenção).
- A10.2: `cardFila` vira `<details>`: recolhe e abre sem redesenhar; o estado de cada card fica guardado na sessão; cards vazios começam recolhidos. Itens que levam a uma vaga ou ficha guardam de onde a pessoa saiu (`eliMarca29`) e o painel mostra "← Voltar para [opção] · [página]".
- A10.3: conferido o "Abaixo do previsto". Causa provável dos dias estranhos: no "Meu", o previsto era a meta somada de todas as pessoas da tarefa, e o feito era só o da pessoa. Agora, em tarefa dividida, o previsto é a meta da pessoa e o feito conta só os registros dela. A lista sai da data mais recente para a mais antiga, com o dia da semana. **A validar com a Gabu num caso real.**
- A14.3: biblioteca em `CONFIG.bibPrompts` (vai para o backup e para o servidor; `CONFIG.prompts` continua fora do armazenamento, como antes). O parecer (Briefing de Candidato) continua sendo o prompt do botão "Gerar parecer". Itens iniciais: E-mails, Busca e hunting, Pipeline, Dossiê do candidato, Dossiê do cliente, Atualização, Kickoff, Template Ibra; o "nome no Drive" de cada um é um palpite e pode ser corrigido na tela. A busca usa a ação `prompt` do backend (documento "Prompt Mestre de [nome]" de versão mais alta, PARTE A). Conferência automática 6 s depois de abrir, um por vez, só os que passaram de 20 dias, e só com endereço e token preenchidos.
- A15: `CONFIG.feedbacks` com texto, até 3 prints reduzidos (máx. 1280 px, JPEG) e situação (Recebido, Em avaliação, Feito, Não vamos fazer). Cada envio entra na auditoria. No modo servidor só quem pode mudar configurações grava; vale rever quando o time entrar (S7).
- Testado no Chrome (Playwright): conversa, rascunho, cards, voltar, biblioteca (filtro, adicionar, excluir, busca no Drive simulada), feedback com print. Testes da v0.21 a v0.28 repetidos sem erro.

## v0.93 · 31/12/2026 · Cadastro de vagas: coluna Publicada

- Coluna "Publicada" (Sim/Não) entre Tipo e Classificação, na tabela e na planilha baixada do Cadastro de vagas: diz se a vaga está na página pública de vagas.
- Mesma regra do servidor: marcada em "Aparece na lista de vagas da página?", ativa, não sigilosa e com inscrições abertas. Marcada mas fora da página mostra "Não" com o motivo (vaga fechada, sigilosa ou inscrições fechadas).

## v0.92 · 31/12/2026 · Resumo executivo: filtro de pessoas por headhunter

- Carga por headhunter e Resultado por headhunter ganham, cada um, um filtro de pessoas: clique no nome para tirar ou mostrar, com atalhos Todas, Só as ativas e Nenhuma.
- Entram também as pessoas que já saíram do time (marcadas como inativas): na Carga, quem tem vaga aberta ou para entrar; no Resultado, quem teve vaga no ano escolhido no topo.
- A escolha fica guardada no navegador: quem foi tirado continua fora; pessoa nova aparece marcada. A linha Geral continua com todas as vagas.

## v0.91 · 31/12/2026 · Cadastro de vagas: concluídas por data de conclusão

- Quadro "Concluídas" no resumo do Cadastro de vagas, clicável como os outros.
- Filtro "Concluída entre" (mês inicial e final, com atalho "Este mês") pela data do SLA2 real; vaga finalizada sem SLA2 real usa a data de fim. Com ele marcado, Ano e Mês de abertura ficam de lado, porque a vaga pode abrir num ano e fechar em outro.
- Com o filtro marcado, a tabela vem da conclusão mais recente para a mais antiga e mostra o total: vagas, reposições e, para quem vê o financeiro, faturamento e comissão a pagar.

## v0.90 · 18/12/2026 · Master sempre vê o financeiro

- O perfil Master (e o Financeiro) passa a ter sempre a permissão financeiro na tela, igual ao servidor. Uma importação de 02/12 tinha regravado os perfis sem essa chave, o que escondia o Resumo executivo e os campos de faturamento e comissão da Master.
- A permissão também foi devolvida nos perfis salvos no servidor, com histórico.

## v0.89 · 18/12/2026 · Dashboard › Resumo executivo, metas anuais e vagas para entrar

- Nova subaba Dashboard › Resumo executivo (Master e financeiro), com o fechamento de resultados que antes saía do BI: resumo do ano (fechadas com reposição separada, ticket médio, abertas, em atraso, para entrar, perdidas), faturamento por mês com o potencial do mês, indicador de faturamento (meta x realizado, desvio acumulado, trimestres), atingimento do SLA2 acumulado, fechamento do mês (mês atual já marcado), fechamentos de cada mês, vagas abertas (em andamento e em atraso), vagas para entrar, carga por headhunter e resultado por headhunter (potencial x realizado, status das vagas, comissão com e sem).
- Botão Apresentar: uma seção por tela, setas do teclado para passar, Esc para sair.
- Regras do BI: faturamento no mês do SLA2 real; cancelada só entra com "cobrar? Sim"; o status ajustado à mão no cadastro vale também para vaga cancelada no atingimento do SLA2; potencial do mês pela data meta do SLA2; vagas de teste e internas ficam fora.
- Configurações › Metas anuais: meta de faturamento por mês, meta do SLA2 e outros indicadores por ano (com cópia do ano anterior e histórico).
- Lista de vagas para entrar (Sim, Aguardando, Não), editada pela Master no próprio resumo, com histórico.
- Metas e vagas para entrar ficam só no servidor e só para quem acessa Configurações.

## v0.88 · 18/12/2026 · Monitoramento: data prevista editável, duplicados e excluir

- Na ficha, a data "Previsto" de cada contato pode ser mudada à mão (ex.: fazer no dia 15 em vez do 14). A calculada continua sendo o padrão; a mudada fica em azul e entra no histórico. Voltar para a calculada desfaz.
- Status do contato (atrasado, próximos 7 dias) passa a contar pela data mudada, quando houver.
- Linha da planilha que repete uma pessoa já fechada pela plataforma (mesmo candidato e empresa) ganha o selo "duplicado" e um aviso na ficha, para a Master excluir.
- Linha que vem do fechamento de uma vaga pode ser tirada do monitoramento (Master), sem mudar a vaga; volta pelo aviso no fim da tabela. Tudo fica no histórico da vaga.

## v0.87 · 17/12/2026 · Fim da garantia no monitoramento

- Coluna "Fim da garantia" logo depois de Admissão: data de admissão + dias de garantia (ex.: 14/12 + 100 dias = 24/03).
- Garantia já terminada aparece apagada; terminando nos próximos 15 dias, em azul. Passar o mouse mostra a conta.

## v0.86 · 17/12/2026 · Cancelado, Perdido e Paralisado no status do cadastro

- Campo "Status do SLA2" do cadastro ganha Cancelado, Perdido e Paralisado, além de Automático, Atingido e Atrasado.
- Escolher uma delas leva a vaga para a etapa Cancelada ou Paralisada pelo mesmo caminho do Pipeline: pede o motivo, registra no histórico e encerra o link de inscrição. Perdido é Cancelada com situação Perda.
- Vaga já cancelada ou paralisada abre com a opção certa marcada; trocar Cancelado por Perdido (e o contrário) acerta a situação e fica no histórico.
- Desistir do motivo no meio não muda nada na vaga.

## v0.85 · 16/12/2026 · Monitoramento com cara de planilha

- Atualização do financeiro editável direto na tabela (financeiro e Master), com registro no histórico.
- Filtros numa linha só, em lista suspensa de múltipla escolha, como no Cadastro: Ano (ano vigente já marcado), Mês, Empresa, Vaga, Atualização, Saiu?, Headhunter, Contatos e busca por candidato.
- Cabeçalho da tabela fixo ao rolar e barra de rolagem horizontal sempre visível.
- Colunas mais estreitas; arrastar a borda do título muda a largura, guardada no navegador.
- Linhas mais compactas.

## v0.84 · 16/12/2026 · Monitoramento pós-admissão
Pedido da Gabu (16/12): trazer a planilha de monitoramento (aba geral, base desde 2020) para a plataforma e passar a fazer os contatos por ela. A base histórica fica na coleção `monitoramentos` (uma linha por pessoa, com `contatos` 1 a 8); quem é fechado pela plataforma vem de `fechamento` da vaga (v0.79) e as mudanças dessa linha vão para o histórico da vaga. As datas previstas são calculadas (admissão + 0, 15, 45, 60, 90, 120, 150, 180 dias). A lista de status do financeiro fica num registro de configuração da própria coleção, para o financeiro poder mudar sem ter acesso a Configurações.

## v0.83 · 16/12/2026 · Resumo de Clientes clicável e observação ao lado do "Saiu?"
Pedidos da Gabu (16/12). O filtro do resumo escolhe os clientes que têm pelo menos uma vaga na situação; as colunas da lista continuam contando todas as vagas do cliente no período. A observação ao lado do "Saiu?" usa o mesmo campo da v0.81 (`fechamento.saiuObs`).

## v0.82 · 16/12/2026 · Seções do cadastro abrem e fecham
Pedido da Gabu (16/12): ver só os títulos das seções (Identificação, Equipe, Prazos, Status do SLA2, Classificação, Controle e monitoramento, Cobrança) e abrir só o que quiser. Estado guardado em `psvagas_secoesCadastro` (chave nova, só de tela).

## v0.81 · 16/12/2026 · Motivo da saída no monitoramento
Pedido da Gabu (16/12): registrar o motivo quando a pessoa sai dentro da garantia, sem ser obrigatório. Fica em `fechamento.saiuObs`.

## v0.80 · 16/12/2026 · Retorno manual (WhatsApp, telefone)
Pedido da Gabu (16/12): retornos dados pelo WhatsApp ficavam como "Rejeitada · sem retorno". Agora o retorno manual é registrado na rejeição ou depois, pela ficha, em `retorno` do candidato (situação "manual", canal, data, quem registrou e observação).

## v0.79 · 16/12/2026 · Fechamento da vaga e controle de monitoramento
Pedido da Gabu (16/12): registrar o fechamento no momento em que o card vai de Proposta para Contratado e gerar sozinho o calendário de contatos pós-admissão. Os contatos que aparecem dependem da garantia: 45 dias = 3; 60 = 4; 90 ou 100 = 5; 180 = 8. A janela antiga (SLA2 real + observação) foi substituída; a observação de fechamento continua no cadastro. Os dados ficam em `fechamento` dentro da vaga (candidato, telefone, admissão, remuneração, saiu, quem registrou e quando). A ligação com a aba Monitoramento fica para depois.

## v0.78 · 16/12/2026 · Lista de clientes com novas × reposição
Pedido da Gabu (16/12): ver na própria lista (não só na ficha) quantas vagas de cada cliente são novas e quantas são reposição. Mesma regra da v0.77, pelas vagas do período filtrado.

## v0.77 · 16/12/2026 · Clientes: nova vaga × reposição
Pedido da Gabu (16/12): ao abrir um cliente, ver quantas vagas são novas e quantas são reposição. Usa o campo Tipo da vaga (Nova vaga / Reposição); vaga sem tipo conta como nova.

## v0.76 · 16/12/2026 · Cliente sempre em caixa alta
Pedido da Gabu (16/12), depois de ver a subaba Clientes: os pares que só diferiam em maiúscula e minúscula são o mesmo cliente, e a regra passa a ser caixa alta para todos. Feito direto no servidor (script único, quem = ajuste-claude, histórico em cada vaga e na configuração `clientes`), com backup antes de cada etapa. Na tela, o campo passa a converter sozinho. Nomes diferentes de verdade (ex.: sigla e nome completo do mesmo cliente) ficam para a Gabu juntar pela tela.

## v0.75 · 16/12/2026 · Subaba Clientes no Cadastro de vagas
Pedido da Gabu (16/12): clientes escritos de jeitos diferentes (maiúscula, "PS" e "PS Contrata") só se corrigiam vaga por vaga, e não havia visão por cliente. Decisões: (1) a lista vem das vagas, sem cadastro obrigatório, e os dados extras ficam na configuração `clientes` (gravada no servidor, com histórico; todos leem, só quem acessa Configurações grava); (2) o nome usado continua sendo o texto do campo Cliente da vaga, então nada muda em filtros, Dashboard e planilha; trocar o nome atualiza as vagas e cada uma registra a troca; (3) juntar dois nomes é trocar um pelo outro, com confirmação; (4) o dossiê do cliente fica para depois (campo de vínculo quando a Gabu quiser).

## v0.74 · 16/12/2026 · Faturamento na Identificação da vaga
Pedido da Gabu (16/12): o faturamento (base da comissão de 2,5%) precisa estar no cadastro desde a entrada da vaga. Ele já existia, mas ficava na seção 5, depois de Classificação, e passava despercebido. Decisões: (1) o mesmo campo muda de lugar (nada muda em salvar, comissão, planilha e Dashboard); (2) continua visível só para quem tem a permissão de ver faturamento; (3) calculadora com a regra da Gabu (bônus anual ÷ 12 somado ao salário; clientes com acordo pagam 80%), que só preenche o campo e não grava os valores dela.

## v0.73 · 15/12/2026 · Master exclui vaga
Pedido da Gabu (15/12): não havia como excluir vaga (ex.: vaga de teste). Decisões: (1) só a Master, dentro do Cadastro da vaga (não na lista, para não clicar sem querer); (2) confirmação digitando o código, porque a exclusão leva junto todas as pessoas da vaga; (3) usa a exclusão que o servidor já tinha (marca `excluido_em` e grava o antes no histórico), então nada se perde e dá para recuperar; (4) fica registrado na auditoria.

## v0.72 · 15/12/2026 · Resumo no Cadastro de vagas
Pedido da Gabu (15/12). Decisões: (1) os números usam as mesmas regras das colunas Status SLA2 e Status final da tabela, para nunca divergirem; (2) "Em aberto" soma status final Em andamento, Abrindo e Aguardando cliente (todas as vagas que não acabaram nem pararam); (3) "SLA2 em atraso" é o status SLA2 Atrasado, que inclui vaga concluída depois do prazo, igual à coluna; (4) o filtro Situação não muda os quadros, para o resumo não zerar; (5) ano vigente marcado na primeira abertura do Cadastro na sessão; no Pipeline ele não filtra, para não esconder vaga ativa aberta em ano anterior; (6) quadro clicável filtra só a tabela.

## v0.71 · 15/12/2026 · Painel de vagas por código
Pedido da Gabu (15/12): os cards do Painel de vagas não tinham ordem definida (vinham na ordem do servidor). Decisão: ordenar pelo código, decrescente, em todas as colunas e na lista, porque o código maior é a vaga mais nova; empate (não deveria ocorrer) pelo título. Só a exibição muda.

## v0.70 · 15/12/2026 · Parecer salvo aparece na ficha
Pedido da Gabu (15/12): depois de salvar o parecer, ela não achou onde ficou (ficava só na lista dentro de "Gerar parecer"). Decisões: (1) mostrar o parecer na lista de anotações da aba Entrevistas, encaixado pela data, com selo azul "Parecer" e "Parecer emitido por [primeiro nome]"; (2) só leitura e Copiar, sem Excluir (nada apaga sem perguntar); (3) ao salvar, voltar para a ficha na aba Entrevistas com o parecer aberto. Nenhum dado muda: é só a leitura de `pareceres` que já existia.

## v0.69 · 15/12/2026 · Parecer com o prompt de Pareceres de Candidatos
Correção da Gabu (15/12): o parecer usava o prompt de Briefing; o certo é o de Pareceres de Candidatos (v1.1, da Isabela). Decisões: (1) o texto vem da biblioteca de prompts da plataforma (sincronizada com o Drive), não do código, para valer a versão vigente; (2) só a Parte B vai ao Gemini, com uma nota curta de adaptação (fonte = ficha; o campo opcional vira anotação da headhunter e a opinião dela sai no Comentário interno); (3) um passo só, porque o prompt manda entregar sem prévia e sem perguntas; (4) a versão salva na ficha fica "Pareceres vX".

## v0.68 · 14/12/2026 · Parecer volta a ser gerado na plataforma
Decisão da Gabu (14/12): revoga a regra de 11/12 (Gemini gratuito sem dado de candidato) para o parecer; o material são anotações do time e o perfil público do LinkedIn, e ela quer o parecer dentro da plataforma, sem copiar para o Claude. Decisões técnicas: (1) a chamada sai do navegador e vai pelo servidor, com a chave cifrada da EligIA (a chave antiga ficava nas configurações da tela, que vão para todos os navegadores, e estava inválida); (2) a resposta é texto livre, até 8192 tokens, temperatura 0,3; (3) conta no mesmo limite diário do Gemini da EligIA; (4) a leitura de perfil e currículo pelo Gemini da versão antiga continua usando a chave da tela (hoje inválida, cai na leitura simples): passar para o servidor se a Gabu pedir.

## v0.67 · 14/12/2026 · Gemini gratuito sem dado de candidato
Relato da Gabu (14/12): o Parecer de uma candidata deu "Gemini falhou: API key not valid". Causa: o Parecer da versão antiga chama o Gemini direto do navegador com a chave guardada nas configurações da tela (inválida). Decisão: em vez de consertar a chave, desligar esse caminho, porque ele mandaria entrevistas, testes e dados da pessoa ao Gemini gratuito, contra a regra de 11/12. O bloqueio é no próprio navegador (nenhum pedido sai para o Gemini); volta quando houver a versão paga.

## v0.66 · 12/12/2026 · Vagas importadas da plataforma anterior voltam a abrir
Relato da Gabu (12/12): durante a importação das vagas finalizadas, as vagas importadas não abriam. Causa: o selo de fonte do card (badgeFonte) não tratava fonte fora da lista FONTE, e a importação gravou outra fonte. Decisão: corrigir só a leitura na tela (fonteC), sem mexer nos dados nem na importação em andamento.

## v0.65 · 12/12/2026 · Código da vaga no Cadastro da vaga
Pedido da Gabu (12/12): o código se edita sempre no mesmo lugar, o Cadastro da vaga, e não no pipeline. Decisões: (1) o campo fica no título do pop-up, onde o código já aparecia, ligado ao formulário (form="fv"), sem mexer nas seções; (2) na vaga nova ele já vem com o próximo número livre, então a vaga antiga nasce com o código certo e não precisa de troca depois; (3) número inválido ou de outra vaga avisa e não salva, com o formulário aberto e o que foi digitado intacto; (4) a troca fica no histórico da vaga.

## v0.64 · 12/12/2026 · Hunting sem token dentro do ZeroTier
Pedido da Gabu (12/12): o hunting roda à noite, em várias rodadas por vaga e em várias máquinas (dela, a máquina virtual, Bela, Mari, Paola e quem entrar), e não pode depender de alguém colar o token. Ela assume o risco: estar no ZeroTier basta. Decisões: (1) a liberação é pela origem do pedido (IP da rede privada), não por um token guardado em cada máquina, porque assim máquina nova no ZeroTier já funciona sem nada; (2) a faixa fica no deploy/.env (o IP da rede não vai para o repositório público); sem a variável, volta a valer só o token; (3) o token continua existindo para quando a plataforma sair do ZeroTier (Cloudflare): quem vier de fora precisa dele; (4) o IP é o que o Caddy repassa, e ele substitui o X-Forwarded-For que vier do pedido, então não dá para fingir o endereço. Quem grava continua sendo "Hunting (Claude)" no histórico.

## v0.63 · 12/12/2026 · Master troca o código da vaga
Pedido da Gabu (12/12): na transição, toda vaga mantém o código da plataforma anterior, para não perder rastreabilidade. Decisões: (1) só a Master, ela mesma (não pelo "ver como"); (2) fica fora do formulário de cadastro, num lápis no cabeçalho, para não mexer no formulário antigo; (3) o próximo código de vaga nova continua sendo o maior código + 1, então um número liberado pela troca pode ser usado de novo por uma vaga nova; (4) candidatos, inscrições e histórico ligam na vaga pelo id, não pelo código.

## v0.62 · 12/12/2026 · Hunting chega como "Hunting LinkedIn" e ganha "Selecionados"
Pedido da Gabu (12/12), com o hunting de uma vaga real já entrando pela integração: o fluxo é Hunting LinkedIn (entregue, não analisado) → Selecionado (escolhido; pedir contato no LinkedIn) → Ok · movido para o Kanban. Decisões: (1) o servidor põe o status de entrada sozinho, procurando "Hunting LinkedIn" nos status da plataforma (sem acento e sem diferença de maiúscula), para a sessão de hunting não precisar mudar nada; (2) "Hunting LinkedIn" é tratado como sem veredito em tudo (conversão, desfazer lote, relatório final); (3) no mini dash cada pessoa conta num quadradinho só, então "Selecionados" ali são os que ainda não foram para o Kanban; na conversão por rodada "Selecionados" soma quem já foi para o Kanban, porque passou por essa etapa; (4) a subaba Hunting passou a ser montada inteira na v0.62 (as camadas da v0.55, v0.60 e v0.61 usavam o agrupamento antigo). Quem chegou antes desta versão continua sem status.

## v0.61.1 · 11/12/2026 · Rede do hunting nas Fases
Decisão da Gabu (11/12): a API do hunting não vai para a internet agora. A sessão de hunting roda numa máquina do ZeroTier (PCs do time ou a máquina virtual, que é a usada). Na migração para o Cloudflare, expor só /api/hunting pelo Tunnel.

## v0.61 · 11/12/2026 · Hunting pelo Claude: desfazer lote, revistos e duas taxas
Retorno da sessão de hunting depois do teste na vaga de teste. Decisões: (1) desfazer apaga só quem o lote criou e continua intocado; "tocado" = tem status, está no Kanban ou tem no histórico alguma alteração feita por outra pessoa que não o hunting. O loteId desfeito continua usado (reenviar com loteId novo); a anotação de revisto em quem já estava na vaga fica. (2) Revisto x duplicado: revisto = já estava na vaga (de outra rodada ou de antes da integração) e reapareceu numa rodada nova; duplicado = repetido no mesmo lote ou na mesma rodada. O revisto não cria registro: ganha `revistas` (lista de rodadas) e uma linha no histórico. (3) `taxa` continua na resposta como sinônimo de `taxaAvaliados`, para não quebrar quem já lê. (4) Procedência x fonte (decisão do Claude, pedida pela sessão de hunting): a tela mostra um selo só; `fonte` é o selo (Hunting PS / Inscrição / Indicação) e `procedencia` + rodada aparecem dentro dele e na dica. Ninguém preenche nenhum dos dois à mão, então não há risco de preencher um e ler o outro.

## v0.60 · 11/12/2026 · Hunting entregue direto pelo Claude
Pedido da Gabu (especificação da sessão de hunting): cortar a planilha de rodadas. Decisões e o que mudou em relação ao pedido: (1) o token não fica em variável de ambiente: a Master gera em Configurações › Integrações, aparece uma vez, o banco guarda só o hash SHA-256 (tabela integracoes, que nunca vai para a tela nem para o backup em texto); trocar é gerar outro, na hora, sem publicar versão nem mexer no servidor. Sem prazo de validade. (2) O token só abre `/api/hunting/lote` e `/api/hunting/conversao`, não as rotas gerais de candidatos: menos superfície, e o que a sessão precisa está nas duas. Essas rotas não aceitam o cookie de login, por isso não pedem o X-Kanban. (3) O campo `fonte` já existia na tela com os valores `hunting`/`inscricao`/`indicacao` (selo do card): continua assim, e a procedência por extenso foi para o campo novo `procedencia`. `origem` continua `rascunho`, para a pessoa aparecer na lista Hunting como sempre. (4) Item inválido recusa o lote inteiro com 400 e o problema de cada item (nada é gravado); não há 207 porque nunca há gravação parcial. (5) LinkedIn comparado também sem protocolo, sem www e sem subdomínio de país (br.linkedin.com). (6) Ids das pessoas criadas pelo servidor começam com "h", para não cruzar com os ids da tela ("c" + número). Migração 007 cria `hunting_lotes`.

## v0.59.1 · 11/12/2026 · Relatório final: aviso mais claro
O aviso dizia "sem status", mas também conta quem está em "Em avaliação" e, quando a Gabu criar, em "Hunting LinkedIn". Texto ajustado.

## v0.59 · 11/12/2026 · Relatório final da vaga
Pedido da Gabu, a partir do "Prompt Mestre de Relatório de Fechamento" v1.0 e de dois relatórios-piloto feitos à mão. Decisões: (1) sem IA, porque os textos fixos já estão no prompt e assim nenhum dado de candidato sai da plataforma; o PDF sai pela impressão do navegador (custo zero). (2) Leads selecionados = hunting da vaga (a Gabu vai passar a lançar todo hunting na plataforma com o status "Hunting LinkedIn"); leads ranqueados fica à mão (vem do Diário da planilha). (3) Qualificados e abordados = seguiram + não responderam + recusaram + não avançaram, então as sub-linhas somam o total; quem está sem status ou em avaliação fica fora e aparece em "Falta confirmar", para a headhunter confirmar (regra do prompt: não marcar "sem retorno" por conta própria). (4) Etapas do Kanban reconhecidas pelo modelo: Entrevista 1 (chk e1), 2ª entrevista (chk e2), case/dinâmica, apresentação, proposta e contratado; quem está em "Não selecionados" não conta nas etapas porque não se sabe onde parou. (5) O relatório fica gravado na vaga (`relFinal`) com a versão do modelo usada, para não mudar sozinho quando o prompt for atualizado. (6) Entrevistadores do cliente: uma linha por entrevistador, à mão; sem elas, uma barra "Apresentados ao cliente" com o número do Kanban.

## v0.58.1 · 11/12/2026 · Relatório final da vaga nos próximos passos
Pedido da Gabu: subaba ao lado do Kanban da vaga com o relatório final. A inteligência já está num prompt que ela está escrevendo; o esqueleto é o mesmo para todas as vagas e o texto muda por vaga. Entrou como 2º próximo passo, antes da Fase 6, aguardando o prompt.

## v0.58 · 11/12/2026 · Contador de inscritos da vaga
Item que estava em "Ficou para depois". O campo `inscritos` da vaga só subia na busca do Apps Script antigo; as inscrições do servidor (v0.44) entravam como candidatos de origem 'matriz', mas o número ficava parado. Decisão: mostrar o maior entre o número gravado (vagas da plataforma anterior só têm o número) e a contagem real de inscrições da vaga. Somar daria contagem dupla nas vagas do Apps Script, que gravam o número e a pessoa. O valor é trocado só durante o desenho do Pipeline e da planilha de vagas e volta em seguida, para não disparar gravação nem sincronização.

## v0.57.1 · 11/12/2026 · Decisão sobre o acesso pelo celular nas Fases
- Só `v0.42_fases.js` (`DEPOIS42`). Comparação apresentada à Gabu: ZeroTier gratuito (10 aparelhos, 1 rede, descrito como uso pessoal), ZeroTier Essential (US$ 18/mês com 10 aparelhos + US$ 2 por aparelho) e Cloudflare Access + Tunnel (gratuito até 50 pessoas, exige o DNS do domínio na Cloudflare). Preços de sites de terceiros, a conferir nas páginas oficiais antes da troca.
- Decisão da Gabu: fica o ZeroTier gratuito, sem celulares do time por enquanto; Cloudflare Access no futuro, antes se faltar aparelho.

## v0.57 · 11/12/2026 · Feedbacks com cor e filtro
- Módulo `v0.57_feedback_filtro.js` + `.css`: `fbBloco29` reescrita com o mesmo formulário (mesmo `id="fbTxt"`, então colar print e o rascunho continuam iguais). `ST_FB29` ganha "Fica para outro momento" (só acrescenta; o servidor não restringe os status). `COR_FB57` dá as cores; status fora da lista conta como Recebido só na tela, sem mudar o dado.
- Filtro em `S.fbF57`, guardado em `kv_fb_filtro57` (preferência de tela, não dado); padrão `ABERTOS57` (Recebido, Em avaliação, Fica para outro momento). Busca em `S.fbQ57`.
- Motivo: pedido da Gabu em 11/12 (controle dos feedbacks que vão chegar, inclusive os do botão "Não ajudou").

## v0.56 · 11/12/2026 · EligIA: Master, Google ocupado e "Não ajudou"
- Módulo `v0.56_eligia_ajustes.js`: `respMaster56` responde antes de tudo (USERS com perfil Master e ativos, `apelido`/primeiro nome, ordem alfabética). `eliBuscar51` embrulhada: quando o prefixo é "Busquei do jeito simples" e `pareceBusca56` é falso, troca a busca por um aviso. `srvApi` embrulhado marca a resposta de `ajuda` (`S.__ajuda56`); o `render` põe `id56`/`perg56` e a ação `nao56_<id>` na mensagem; `eliChip29` embrulhada chama `naoAjudou56`, que usa `fbEnviar29` com `S.fb29` temporário e devolve o rascunho da pessoa depois.
- Servidor (`ia.js`): status 500+ do Google na 1ª tentativa espera `GEMINI_PAUSA_MS` (padrão 1,2 s) e tenta de novo; na 2ª, erro 502 "O Google está ocupado agora". Teste novo em `ia.test.js` com o Google falso respondendo 503.
- Motivo: teste da Gabu em 11/12 ("e quem é master?" sem resposta; "eu sou a master" virou busca de 28 pessoas depois de um 503) e a pergunta "ela aprende com as respostas?": não aprende sozinha; o "Não ajudou" junta os casos para eu atualizar o guia.

## v0.55 · 11/12/2026 · Subaba Hunting de volta, em lista
- Módulo `v0.55_hunting_aba.js` + `.css`. Aba `hunt55` montada como a de inscrições da v0.43 (usa o lugar da "Análise de teste" para o conteúdo) e inserida antes de "Inscrições da vaga". O contador da aba mostra quem está no hunting sem etapa e sem status vermelho.
- `tHunting55`: mini dash com `grupoHunt55` (kanban = tem etapa; fora = rejeitada ou status vermelho; semresp = sem status ou "sem resposta"/"não respondeu"; outro = o resto). Filtro em `S.hf55`.
- `lista55`: tabela própria (a `tRascunho` antiga deixava telefone e observações fora da tela), com `table-layout:fixed`, campos que gravam ao sair (`editC`, como antes), marcar e "Mover marcados para o Kanban", baixar planilha, adicionar linha e pelo LinkedIn. Salário e pretensão saíram da lista e continuam no card. A tela não redesenha enquanto alguém digita (`renderQuieto`/`ocupado`).
- Kanban: `cardEntrada` reescrita só para a lista Hunting (`.hc55`, 69 px no teste contra cerca de 150 antes), com a tag da v0.40 quando houver; "Tabela" virou "Ver em lista". Nenhum dado muda: hunting continua sendo origem `rascunho`.
- Motivo: pedido da Gabu em 11/12 (lista para atualizar rápido, visão do todo, card menor no Kanban).

## v0.54 · 11/12/2026 · Contador do Gemini na EligIA; dúvidas de uso da plataforma
- Módulo `v0.54_eligia_contador.js` + `.css`: `painelEli` ganha `.eliUso54` ao lado do título quando `IA51.st.ligado`, visível para todos os perfis; `srvApi` embrulhado atualiza `IA51.st.usoHoje` com o número que volta em cada `/api/ia/interpretar` (sem chamada a mais). Placeholder da chave em Integrações trocado.
- Servidor (`server/src/ia.js`): `ehFragmento` (até 4 palavras e não começa com como/onde/o que/qual/quem/quant) decide se as 2 mensagens anteriores vão junto; quando vão, seguem num único bloco marcado como contexto. `INSTRUCAO` ganhou a regra de só juntar fragmentos, "como/onde" como `ajuda` e um guia da plataforma conferido no código (botão "Extensão LinkedIn" no Pipeline de vagas, "+ Nova vaga" no Cadastro e no Pipeline, etc.), com "se o guia não cobre, diga que não sabe". A resposta de `interpretar` traz `usoHoje` e `limiteDia`.
- Testes: `ia.test.js` confere que pergunta completa vai sem as anteriores, que fragmento leva o contexto, que o guia está na instrução e os casos de `ehFragmento`.
- Motivo: pedido da Gabu em 11/12 (contador para todo mundo; resposta errada à dúvida da extensão).

## v0.53 · 11/12/2026 · EligIA acha a vaga certa; chave do Gemini no formato novo
- Módulo `v0.53_vaga_certa.js`: `vagasCitadas50` reescrita com `pontos53` (código +100; cliente +10; título: +3 por palavra que bate, −1 por palavra que falta; `VAZIAS53` tira de/da/vaga/teste; `EQUIV53` para siglas e variações; mesmo começo com 5+ letras). `positivo53` corta a pergunta em "diferente de", "não é", "nem", "exceto". `S.eliEscolha53` guarda a pergunta e as vagas empatadas; a mensagem seguinte ou o botão (`escolher53`) responde a pergunta original com a vaga escolhida.
- `ia.js`: `CHAVE_OK` aceita 20 a 400 caracteres visíveis; a chave é limpa de espaços, quebras e aspas antes do teste. Teste com chave fictícia no formato novo.

## v0.52.1 · 11/12/2026 · Gemini com nomes novos de modelo
- `ia.js` `escolherModelo`: aceita qualquer modelo com generateContent fora de preview/experimental/imagem/voz/embedding, na ordem lite → flash → gemini sem "pro". Teste com lista falsa (gemini-4-pro, gemini-4-hydrogen, embedding, tts) escolhe gemini-4-hydrogen.

## v0.52 · 11/12/2026 · EligIA responde "quem" numa vaga
- Módulo `v0.52_eligia_quem.js`: `quem52()` exige quem/quais/qual foi/lista/nome E (etapa citada, por palavra-chave ou nome de etapa de qualquer modelo de Kanban, OU `vagaForte52`: código ou palavra do cliente). Etapa: contratado = tipo "contratado" do modelo; nome inteiro; hunting = sem etapa; rejeitados = `c.rej`; palavra de 4+ letras; senão o Kanban todo. Até 15 nomes, em ordem alfabética. Etapa Contratado vazia: comentários (`anot`, que o servidor só manda a quem pode ver) com contratad/admitid/aceitou a proposta/fechou com.
- `S.eliVaga52`: última vaga das respostas de "quem" e de contagem; usada quando a pergunta não cita vaga. `S.eliPend52`: "De qual vaga?" de uma pergunta "quem".
- Rolagem: depois de cada render, se a última mensagem da EligIA mudou (nova ou "Buscando…" que virou resposta), o painel rola até a pergunta que a originou.

## v0.51 · 11/12/2026 · Filtros na Pesquisa, lista na EligIA e Gemini gratuito
- `server/src/ia.js`: `limparTexto()` (e-mail, link, CPF, telefone viram marcadores); `POST /api/ia/chave` (Master real, testa com uma chamada antes de guardar; vazio apaga), `GET /api/ia/situacao` (nunca devolve a chave), `POST /api/ia/interpretar` (20 por minuto; limite diário `GEMINI_LIMITE_DIA`, padrão 200, contado no fuso do Pacífico como a cota do Google). Chamada REST `generateContent` com a chave no cabeçalho `x-goog-api-key`, resposta JSON com esquema (tipo, termos, vaga, etapa, atalho, resposta), temperatura 0,1. Modelo `GEMINI_MODELO` (padrão `gemini-flash-lite-latest`); se o Google responder 404, lista os modelos e escolhe o Flash-Lite estável mais novo. Chave cifrada com `cifrar()` do Drive na tabela integracoes (nome "gemini"). Testes em `server/test/ia.test.js` com Gemini falso.
- `GET /api/busca` aceita `limite` (até 500).
- Tela `app/src/v0.51_eligia_gemini.js`: filtros `multi51` (campo "Escreva para achar", contagem por opção, texto mantido ao marcar); `linhas51` no painel e na conversa; `S.eliPend51` guarda a pergunta de contagem sem vaga; com o Gemini ligado, a tela manda a pergunta e as 2 anteriores da própria pessoa, exceto atalhos e perguntas com nome e sobrenome de candidato carregado na tela (essas ficam na busca local).
- Termos do Gemini gratuito conferidos em 11/12 (versões arquivadas de 2025 dos termos adicionais da API): conteúdo de serviço gratuito pode ser lido por revisores e usado para melhorar produtos; "não envie informação sensível, confidencial ou pessoal". Por isso a regra de nunca enviar dado de candidato.

## v0.50 · 11/12/2026 · Pesquisa em lista e EligIA que busca e conta
- Módulo `v0.50_eligia_lista.js`: `tabela50()` monta a tabela a partir dos mesmos trechos da v0.49 (`pessoa49`); `vPesquisa` troca os cartões pela tabela só na plataforma online.
- `contar50()`: pergunta que começa com quant/qtd/total de; acha a vaga pelo código (o mais comprido ganha: 129.1 antes de 129), por palavras do cliente (sem genéricas como ltda, grupo) e do cargo; empate prefere vaga aberta e, se continuar empatado, pede o código. Etapa: nome inteiro na pergunta primeiro, senão palavra de 4+ letras; "hunting" = candidatos da vaga ainda sem etapa do Kanban. Só vagas que a pessoa pode ver.
- `eliEnviar29`: contagem primeiro; atalhos seguem para a resposta antiga; o resto passa pela busca da v0.49 (o "buscar" que a tela acrescenta é palavra de ligação no servidor).

## v0.49.1 · 11/12/2026 · Busca mais precisa
- `busca.js`: grupos de sinônimos estreitos e `AMPLOS` (palavra geral → grupos vizinhos). Variante do próprio grupo ganha +0,5 de peso sobre a de grupo vizinho. Conferido no servidor com os 161 candidatos reais (só contagens e cargos, sem nomes): controladoria 121 → 44, tesouraria 121 → 39 (Tesoureira primeiro), FP&A 121 → 73 (FP&A no cargo primeiro); 30 a 190 ms por busca.

## v0.49 · 10/12/2026 · Fase 7: busca rápida da EligIA
- `server/src/busca.js`: `lerPergunta()` separa por vírgula, tira palavras de ligação ("quem já trabalhou com"), reconhece frases conhecidas ("são paulo", "recursos humanos") e expande pelos grupos de `SINONIMOS` (assunto, senioridade, lugar e modelo). Variante com 4+ letras vale como começo de palavra (advog → advogada); curta ou frase, palavra inteira.
- Campos e pesos: cargo 5; título do LinkedIn e cidade 4; nome, área e senioridade (indicações), carreira (cargo · empresa) 3; empresa, perfil, competências 2; sobre, formação, descrição e local da carreira, comentários 1. Por termo vale o campo de maior peso; ordem: termos atendidos, pontos, nome. `normalizar()` mantém o tamanho do texto para recortar o trecho original.
- Pessoas juntadas por LinkedIn, e-mail ou telefone; cada vaga vira uma "aparição". Lista de candidatos e indicações em memória, relida só quando o cursor do histórico avança.
- `GET /api/busca?q=` (60 por minuto): candidatos só com a permissão de candidatos e vaga visível; indicações só com a de indicações; comentários só com verComentarios; salário e pretensão não são lidos. Testes em `server/test/busca.test.js`.
- Tela `app/src/v0.49_busca.js`: chip "Buscar pessoas" no painel da EligIA, conversa responde a perguntas de busca com as 5 primeiras, e a página Pesquisa (EligIA) usa o servidor em tela cheia (no arquivo local continua a busca antiga). Trecho repetido aparece uma vez, com os termos em negrito.
- Fases: Fase 7 em andamento; próximo passo novo "Fase 7: IA paga" (decisão do cartão com a Paola).

## v0.48 · 10/12/2026 · Revisão de segurança
- `server/src/app.js`: `urlSegura()` e `opcoesLog()`; com `logger: true` (index.js), o serializador do pedido troca por `***` os valores de code, state, credential, token, chave, id_token, access_token e refresh_token. Conferido na VPS antes da mudança: o registro guardava `url` com a consulta inteira (ex.: `/api/mudancas?desde=`), então a volta do OAuth do Gmail/Drive gravaria o `code`. Teste `server/test/log_seguro.test.js`.
- `backend/apps-script/Code.gs`: `api_()` recusa quando TOKEN_PS está vazio ou tem menos de 20 caracteres (antes, propriedade apagada + `TOKEN_PADRAO=''` deixaria `?token=` vazio passar). Vale quando a Gabu republicar o script; até lá, o TOKEN_PS atual está definido (24 caracteres), então não há brecha aberta.
- Conferido sem mudança: `trustProxy` ligado fora do ambiente local é seguro porque a porta 3000 só escuta em 127.0.0.1 (o Caddy repassa pela rede interna do Docker e sobrescreve o X-Forwarded-For); permissões por coleção e campos ocultos (`permissoes.js`, `rotas.js`), criação e exclusão de usuário só com Configurações, Gmail e Drive com estado (state) conferido em tempo constante e tokens cifrados (AES-256-GCM).
- Varredura do repositório e do histórico (git log -S/-G): sem IP da VPS, rede do ZeroTier, link da pasta de backups, chaves do Google ou de IA, nenhum `.env` adicionado em commit algum.
- Pendente (Gabu): novo TOKEN_PS no Apps Script antigo (Propriedades do script; não apagar) e token removido de Configurações › Integrações e API. Com o receptor (v0.44) e o Drive pelo servidor (v0.30), a plataforma não depende mais dele; os links antigos de inscrição continuam funcionando porque não usam a chave.
- Feito em 10/12: a Gabu criou TOKEN_PS com valor novo nas Propriedades do script (a chave antiga estava escrita no código dela, nunca no GitHub; a propriedade tem prioridade). Teste pelo servidor: chave antiga e chave vazia recusadas, link antigo de inscrição abrindo com o formulário.

## v0.47.1 · 10/12/2026 · Botão "Vagas publicadas"
- Módulo `v0.47_1_vagas_publicadas.js`: link (abre em aba nova) antes do botão da extensão no Pipeline de vagas. Endereço: o do modelo de link que o servidor informa (`/api/saude`), sem o `?v=`; sem servidor, https://trabalhe.pscontrata.com.br/.

## v0.47 · 10/12/2026 · Ícone PS e descrição em Markdown na página
- `pagina-inscricao/favicon.svg` (quadrado azul #006DC7, cantos arredondados, "PS" em #F9F8F4). Na plataforma o mesmo SVG vai embutido no `<head>` pelo build.py (data URI), para o arquivo continuar único.
- Página: `secoes()` entende Markdown: títulos `**Título**` ou `# Título`, listas `- `/`* `, negrito inline, `\\` no fim da linha e caracteres escapados. Testado com as descrições reais das 11 vagas abertas: nenhum símbolo sobrando.
- Receptor v2 publicado pela Gabu (pscontrata-meet) e pasta de backups compartilhada com a conta de administração. Primeiro envio do backup feito à mão e aceito (SHA-256 conferido pelo receptor).

## v0.46.1 · 10/12/2026 · Últimas vagas do SAM
- PS 120 e PS 129 importadas da extração de 09/12 (mesmo processo das outras 10, script fora do repositório). Na PS 120 o SAM não guardou movimentação de coluna: a etapa de cada pessoa saiu das fichas (2 fichas = Entrevista 2, 1 = Entrevista 1, nenhuma = WhatsApp). Recrutadora: só a Bela. Segmento da PS 120: Agro; da PS 129, vazio (a preencher). Backup feito antes da gravação.

## v0.46 · 10/12/2026 · Lista de vagas na página pública e backup fora da VPS
Pedidos da Gabu em 10/12: "seguir para a próxima atualização" (próximo passo: cópia do backup fora do computador dela) e, no meio, "aparecer as vagas em aberto na página, as que foram permitidas publicar, com escolha a sua área e o seu cargo". Juntei os dois porque os dois mexem no receptor: a Gabu publica a versão nova uma vez só.
- Lista: campo novo `pub.lista` no cadastro da vaga (troca no build.py; começa em Não, porque abrir a vaga não quer dizer divulgar). O servidor manda `lista` e `area` (segmento, só se lista) junto das vagas abertas; o receptor v2 guarda nas colunas novas da aba Vagas e responde `GET ?acao=lista` só com as marcadas (código, título, área, local, modelo, contratação; sem descrição). O código passa a ser guardado como a plataforma mostra (129.1), em formato de texto na planilha; a busca continua comparando só os dígitos.
- Página: sem `?v=`, busca a lista; com receptor antigo ou lista vazia, mostra o texto de antes. Filtros Área e Cargo (o cargo lista só os da área escolhida), cards em duas colunas (uma no celular).
- Backup: `deploy/backup.sh` chama `src/enviar-backup.js` no container do app, que manda o arquivo (base64 + SHA-256) ao receptor (`acao: backup`, com a chave do servidor). O receptor confere o SHA-256, substitui o arquivo do mesmo dia e guarda 30 diários + o do dia 1 de 12 meses. Não existe ação de baixar backup pela API. Limite de 35 MB por arquivo (hoje 4,5 MB). A situação fica num registro próprio (`integracoes: backup-externo`) para a busca de inscrições não apagar; aparece no painel da Master. Falha na cópia não derruba o backup local.
- Custo: zero (Apps Script e Drive da conta da PS). A cópia pelo computador da Gabu continua até a nova ficar 2 dias em dia; depois a tarefa agendada pode ser desligada.
- Testes: servidor 65/65 (novo: backup inteiro, situação preservada, receptor antigo); página com receptor simulado (lista, filtros, celular, vaga, envio); cadastro grava `pub.lista`; sem erro no console.

## v0.45 · 10/12/2026 · Status do hunting no card (F3) e visual da página de inscrição
Pedido da Gabu em 10/12: o status do hunting fica no card em todas as etapas, com motivos de desistência (salário, PJ, senioridade). Decisão dela: "fica com a tag vermelha e o status, se a pessoa desistiu fica assim; se a gente que rejeitou, a gente rejeita e manda retorno".
- Módulo `v0.45_status_card.js`: seletor de status no card (`stKanban45`). Cada status vermelho tem `quem` (`candidato`, `ps` ou vazio). Padrão pelos nomes que já existem (ex.: "Sem interesse do candidato" e "Não avalia modelo de contratação" = desistiu; "Senioridade abaixo/acima", "Abaixo/Acima da faixa" e "Reprovação técnica" = PS reprova); quem mexer em Configurações manda.
- Desistência grava `c.rej` com `desistiu:true` e motivo "Declinou / desistiu": o card aparece com os rejeitados, com a tag vermelha só com o status e o texto "Desistência registrada · sem retorno". Nenhum e-mail sai. Trocar para status não vermelho desfaz a desistência (não desfaz rejeição da PS, que tem o botão próprio).
- PS reprova: abre a janela de rejeição de sempre (motivo, retorno ao candidato), com o status já escrito na observação.
- Status novos acrescentados uma vez (só por quem pode mudar Configurações): "Desistiu por salário" e "Desistiu por outro motivo". Nenhum status existente foi renomeado nem apagado.
- Página pública (`pagina-inscricao/index.html`): visual baseado no Prompt Mestre de Arte de Vaga (navy em gradiente com grade, dourado, Archivo e Inter, logo-ps-offwhite do kit). A descrição é separada em seções: linha terminada em ":" ou "Título: • item" vira título; "Obrigatório", "Desejável" e parecidos viram subtítulo; "•", "-" e "·" viram lista com losango dourado; "prefixo: texto" curto num item fica em negrito. O dourado é um gradiente (a textura original tem 1,8 MB, pesada demais para a página).
- Testado (Playwright): desistência, desfazer, reprovação abrindo a rejeição, coluna em Configurações, sem erro no console; página com receptor simulado (envio, vaga fechada, sem código, celular).

## v0.44 · 10/12/2026 · Página de inscrição para candidatos de fora da PS
Próximo passo recomendado em 10/12 e aprovado pela Gabu ("depois segue sua sugestão"). Problema: a plataforma só abre na rede privada (ZeroTier), então candidato de fora não chega em `/inscricao/<código>`. Decisões, dentro das regras dela (custo perto de zero, independente dela, sem mudar o domínio de lugar, nada aberto na VPS):
- Página estática em `pagina-inscricao/`, publicada pelo GitHub Pages (`.github/workflows/pagina-inscricao.yml`), no endereço trabalhe.pscontrata.com.br (CNAME na Hostinger apontando para pscontrata.github.io). Link: `/?v=<código>`.
- Receptor em `backend/receptor-inscricoes/Code.gs` (projeto novo, só de inscrições; o Apps Script antigo continua para os links velhos). A página manda `text/plain` para o Apps Script não precisar responder à consulta prévia do navegador (CORS). Guarda a candidatura numa planilha e o currículo numa pasta da conta que publicou; só aceita vaga que está na lista de abertas.
- Servidor (`server/src/inscricao-externa.js`), a cada 5 minutos: manda a lista de vagas abertas só com os campos públicos, busca as inscrições em lotes de 5 com o currículo, grava com a mesma função da página do servidor (`entrarNaVaga`) e confirma; o receptor então manda o currículo para a lixeira. Não duplica (cada inscrição guarda `externoId`). Inscrição de vaga apagada ou com dados inválidos fica guardada em `inscricoes`, sem entrar na vaga.
- Chave: o servidor gera e grava no receptor no primeiro contato, que o receptor só aceita nas 48 horas depois de `configurar()`. No servidor fica cifrada na tabela `integracoes`. Ninguém copia chave nem senha pelo chat. O endereço do receptor é colado pela Master na tela, sem precisar mexer no servidor.
- Testes: `server/test/inscricao_externa.test.js` (receptor de mentira: conexão, só vagas abertas e sem cliente, lotes, código 129.1, sem duplicar, chave errada). Página testada com um receptor local de mentira (envio sem consulta prévia, validações, vaga encerrada, link sem código).
- A validar no uso real: se o Workspace da PS permite publicar o App da Web para "Qualquer pessoa" (o administrador pode bloquear); o primeiro envio real com currículo.

## v0.43 · 10/12/2026 · Subaba "Inscrições da vaga"
Pedido da Gabu: separar quem se inscreve de quem foi hunteado. Módulo `v0.43_inscricoes.js`. Os dados não mudam: inscrição continua sendo `origem: 'matriz'`; quem ainda não tem etapa sai da 1ª lista do Kanban (`tKanban` recebe a lista sem elas) e aparece na subaba nova (`S.tab='insc'`), que entra antes do Kanban. A tela da vaga monta as abas por um dicionário fixo, então a aba nova usa o lugar do conteúdo da aba de teste durante o desenho e o botão é inserido antes de "Kanban de candidatos". "Mandar para o Kanban" usa `enviarKanban` (regra do telefone) e "Rejeitar" usa `rejeitarCand` (motivo, e-mail e retorno agendado). `ENTRADA.nome` passa a "Hunting". O card da EligIA "Inscrições para avaliar" (v0.20 e v0.29) abre a subaba, trocado no build.

## v0.42 · 10/12/2026 · Fases do projeto em dia
A Gabu apontou que Configurações › Fases do projeto estava parada desde 03/11 (ainda falava em Apps Script e planilha-base). O quadro foi reescrito num módulo próprio (`v0.42_fases.js`), que substitui `FASES` e `cFases`: feito, em andamento e falta por fase, com as versões; "Próximos passos" em ordem e "Ficou para depois". Regra nova no CLAUDE.md: cada versão atualiza esse quadro. Sem nome de cliente nem de candidato (repositório público).
Importação das vagas abertas do SAM (09 e 10/12, feita por script fora do repositório; dados só no servidor): vagas com o Kanban, as pessoas rejeitadas (o Kanban do SAM as esconde) na etapa em que pararam, fichas de entrevista como Entrevista 1 e 2, motivo de rejeição e retorno já enviado. No SAM há dois códigos repetidos (PS000129/PSC000129 e PS000130/PSC000130, da migração deles); decisão da Gabu em 10/12: a do "C" vira 129.1 e 130.1. O build passa a calcular o próximo código com `Math.floor`, para um ".1" nunca gerar código quebrado. Link de inscrição de código com ".1": o servidor compara só os dígitos (1291), sem colisão hoje.

## v0.41 · 09/12/2026 · Histórico curto dos retornos nas janelas de e-mail
Pedido da Gabu depois de validar a v0.40 (agendar, mudar data, enviar agora, cancelar e tags funcionando): ao mandar outro retorno, ver o que já foi dado (data, situação, modelo, quem).
- Migração `006_envio_modelo.sql` (coluna `modelo`). `POST /api/email/agendar` guarda `modelo`; `POST /api/email/enviar` com `candidatoId` passa a gravar o envio feito na hora como "enviado" (gancho `gmail.ganchos.depoisDeEnviar` → `agendados.registrarEnvio`, só se a pessoa vê o candidato; se a gravação falhar, o e-mail já saiu e só fica um aviso no log).
- Tela (`v0.41_historico_retorno.js` + `.css`): `srvApi` leva `modelo`, `candidatoId` e `origem` quando o envio parte das janelas (`S.envio41`, preenchido no clique, antes de a janela fechar); bloco "Retornos já dados a este candidato" no topo da janela de feedback/agendar e na de rejeição (até 6, do mais novo); envios na hora anteriores à v0.41 vêm do histórico do candidato, sem repetir os que já estão na lista.
Testado: teste do servidor ampliado (60). Na tela, servidor local com Gmail fictício: lista vazia, agendado com o modelo, envio na hora levando candidato e modelo, bloco na janela de rejeição, sem erro no console.

## v0.40 · 09/12/2026 · Rejeitar x agendar retorno, tags no card
Pedido da Gabu depois da v0.39 (desenho aprovado com "pode seguir"): rejeitar não pode fazer a pessoa sumir; separar rejeição (vermelho) de retorno para quem fica em espera (amarelo); aviso se rejeitar sem marcar o e-mail; modelos de e-mail na janela; mais motivos.
- `c.retorno = {situacao, em, envioId}` no candidato: a tela grava ao agendar (`agendar39`) ou enviar na hora (`g35Enviar`); o servidor atualiza para enviado ou parado (`anotarCandidato` com `envioId`); `carregar39` acerta a partir da lista de envios; `mudar39` refeita para cancelar e editar.
- Card (`cardCand`): tag vermelha "Rejeitada · retorno…/sem retorno" ou amarela "Retorno agendado/enviado dd/mm". `tKanban`: rejeitados aparecem por padrão (`S.ocultarRej40` guarda a escolha de esconder, sem mexer no `S.showRej` usado no pipeline de vagas); card rejeitado sem esmaecer, com borda vermelha.
- `moverCand`: mudar de coluna marca o retorno como "retirado" e anota no histórico; o servidor não envia um retorno cuja tag foi retirada (para, com aviso).
- Ficha: "Agendar retorno" ao lado de Rejeitar e de Desfazer rejeição (abre a janela de feedback com título próprio, padrão 7 dias).
- Rejeição: seletor de modelo (`#rj_mod`); `confirmarRej` com a caixa desmarcada (e habilitada) mostra o aviso dentro da janela, com "Voltar e marcar" e "Rejeitar sem e-mail".
- `padroes40`: uma vez, por quem pode mudar configurações, acrescenta os modelos `rej_muitos` e `vaga_paralisada` e o motivo "Não foi bem no teste" (só acrescenta; marca `CONFIG.padroes40`). Painel "Motivos de rejeição" no fim de Configurações › Modelos de e-mail.
Testado: 1 teste novo no servidor (60 no total). Na tela, servidor local com Gmail fictício: padrões acrescentados, agendar retorno com modelo "vaga paralisada" e tag amarela, tag retirada ao mover, aviso ao rejeitar sem e-mail, tag vermelha "sem retorno" e "retorno agendado", painel de motivos, sem erro no console.

## v0.39 · 09/12/2026 · Retorno agendado ao candidato (F2)
Pedido da Gabu e sugestão da Mari (o retorno ao candidato passou a ser obrigatório por lei). Decisões da Gabu em 09/12: prazos 2, 5, 7 ou 15 dias ou data escolhida, padrão 7 dias; envio às 9h em dia útil (sábado e domingo vão para a segunda; feriados não tratados); sai do Gmail de quem agendou; se a conexão cair, aviso para a pessoa e para a Master, e o e-mail fica parado até alguém decidir, nunca sai por outra conta.
- Servidor: migração `005_envios_agendados.sql` (situação agendado, enviando, enviado, parado, cancelado; nada é apagado). `agendados.js`: rotas `POST /api/email/agendar`, `GET /api/email/agendados?candidatoId=`, `GET /api/email/agendados/avisos`, `PATCH /api/email/agendados/:id` (texto, data, `agora`), `POST /api/email/agendados/:id/cancelar`. Só perfil que vê candidatos; agendar só a própria pessoa (não em "Ver como"); mudar, só quem agendou ou a Master. Fila `rodarFila` a cada minuto (`index.js`): marca "enviando" antes de mandar (duas rodadas não pegam o mesmo); antes de enviar, para se o candidato foi excluído, se a rejeição foi desfeita (origem rejeição) ou se quem agendou não está mais ativo; erro 5xx do Gmail (nada saiu) tenta de novo em 15 min, até 3 vezes; qualquer outro erro para; envio interrompido no meio (servidor reiniciou) vira parado pedindo para conferir os Enviados. Enviado e parado entram no histórico do candidato pelo servidor (com a regra de versão).
- `gmail.js`: o envio virou `enviarComo(id, mensagem)`, usado pela rota de enviar e pela fila; `conectado(id)`.
- Tela (`v0.39_retorno_agendado.js` + `.css`): campo "Quando enviar o e-mail" na rejeição e na janela de feedback (padrão 7 dias, mostra o dia em que sai); bloco "Retorno agendado" no topo da ficha; aviso no topo das páginas para parados (meus; do time para a Master) e para Gmail desconectado com retornos na fila; janela "Ver e resolver".
Testado: 6 testes novos no servidor (59 no total): cálculo das datas, permissões, envio na hora certa e só uma vez, Gmail desconectado para e avisa, "Enviar agora" depois de reconectar, rejeição desfeita, erro 5xx com nova tentativa, editar e cancelar. Na tela, servidor local com Gmail fictício recusado pelo Google: agendar na rejeição, bloco na ficha, "Enviar agora" virando parado, aviso no topo, cancelar pelo aviso, histórico com todas as linhas, sem erro no console.

## v0.38.2 · 09/12/2026 · Instalação da extensão do LinkedIn (F1)
Relato da Gabu: baixou, extraiu e tentou carregar a extensão, sem sucesso. Achados: a pasta "04 Extensão LinkedIn" do Drive só tinha `captura_linkedin_ps_v0.3.2.zip` (mais arquivos soltos de versões antigas); a v0.4.0 nunca foi subida, e a 0.3.2 só roda em página com `ps_vagas` no endereço, ou seja, não conversa com a plataforma do servidor. A pasta extraída por ela carrega sem erro num Chromium de teste, e o perfil gerenciado do Chrome não tem regra contra extensões (políticas vazias), então a falha de carregar em si não foi reproduzida; a janela agora pede print do erro se acontecer de novo. O Chrome da PS está em português de Portugal ("Modo de programador", "Carregar expandida").
- Extensão 0.4.1: `popup.js` lê a versão do manifesto (o popup mostrava v0.3.1); `ps_bridge.js` anuncia 0.4.1; LEIA-ME com o passo a passo novo. Pacote `captura_linkedin_ps_v0.4.1.zip` subido na pasta do Drive em 09/12.
- `v0.38_2_extensao.js` + `.css`: `abrirInstalarExtensao` reescrita: situação no topo (`S.extVersao`, do `PSV_PING`: não encontrada, antiga, conectada), 9 passos com os dois nomes de cada botão, pasta `Documentos\pscontrata\extensao-linkedin`, 3 prints (`app/src/img/ext_*.jpg`, Chromium de teste limpo em pt-PT, só a extensão PS). A janela se atualiza quando a extensão se anuncia.
- `build.py`: marcador `__IMG:nome__` no JS vira data URI da imagem de `src/img` (o arquivo continua único).
Testado (Chromium com e sem a extensão, servidor local): sem extensão, "não encontrada"; com a 0.4.1, "Extensão conectada (v0.4.1)"; 3 imagens carregadas; sem erro no console.

## v0.38.1 · 09/12/2026 · Campos de janelas sem formulário preservados no redesenho
Relato da Gabu: rejeitou um candidato de teste (com o próprio e-mail) marcando "Enviar e-mail de feedback" e o e-mail não chegou. O histórico mostrou a rejeição sem a linha "E-mail enviado pelo Gmail", e o servidor não recebeu nenhum `/api/email/enviar`, ou seja, a caixa estava desmarcada no clique em Rejeitar. Reproduzido no servidor local: marcar a caixa e chamar `render()` deixa a caixa desmarcada. A proteção `fotoForm`/`voltaForm` do protótipo só vale para campos dentro de `<form>`; a janela de rejeição não tem `<form>`. O redesenho vem da busca de mudanças a cada 8 s (`srvBuscarMudancas`) e do salvamento.
- `v0.38_1_campos.js`: o `render` guarda os campos com `id` da janela aberta (fora de `<form>`, sem arquivo nem senha) que a pessoa mudou em relação ao valor de origem e os devolve depois de redesenhar, se a janela continuar a mesma (`S.modal`). Não devolve quando o valor de origem mudou no redesenho (troca de modelo na janela de feedback) nem em campo desabilitado. O foco e a posição do cursor voltam também.
Testado no servidor local com Gmail simulado: caixa marcada e observação continuam depois de um redesenho, e o clique em Rejeitar envia o e-mail e registra as duas linhas no histórico.

## v0.38 · 09/12/2026 · HTTPS na rede privada (S4)
Decisões da Gabu (09/12): o domínio continua onde está, sem domínio novo e sem mover o DNS; ZeroTier continua (grátis até 10 aparelhos); certificado pelo "caminho A" (validação por DNS com um CNAME fixo). O DNS do pscontrata.com.br fica numa conta da PS na Hostinger (servidores dns-parking.com); a Gabu criou: A `vagas` → IP do servidor no ZeroTier, e CNAME `_acme-challenge.vagas` → subdomínio do auth.acme-dns.io (conta registrada a partir do servidor; credenciais só no servidor).
- `deploy/Dockerfile.proxy` (Caddy 2 + caddy-dns/acmedns) e `deploy/Caddyfile` (`{$DOMINIO}` com `tls { dns acmedns {...} }`, gzip, HSTS, `reverse_proxy app:3000`). Serviço `proxy` no compose com `profiles: ["https"]`: só sobe com `COMPOSE_PROFILES=https`, e publica 443/80 só no `PROXY_EM` (IP da rede privada). Sem as variáveis, nada muda.
- `config.retornoPara(host)`: `GOOGLE_DRIVE_RETORNO` aceita vários endereços separados por vírgula e o servidor usa o do endereço em que a pessoa está (Drive, Gmail e Agenda), para a transição túnel → https.
- O Google precisa conhecer o endereço de volta novo (`https://vagas.pscontrata.com.br/api/google/drive/retorno`) no cliente OAuth (conta administradora).
Testado: 1 teste novo (53 no total); Caddy com o módulo montado e configuração validada na VPS antes do envio.

## v0.37 · 09/12/2026 · Avisos (toast) que não somem no redesenho
Relato da Gabu: botões do Drive mostram "Lendo no Google Drive…" rapidinho e nada acontece. O servidor respondeu 200 a todos os pedidos (/prompts e /prompt, menos de 1 s). Reproduzido no servidor local com o Drive simulado: o aviso do resultado era chamado, mas nenhum `.toast` ficava na tela. Causa: o `render` monta a página com `document.body.innerHTML`, o que apaga o aviso; `bibPasta291` e `bibBuscar29` chamam `toast` e redesenham em seguida (e a atualização das colegas a cada 8 s também redesenha). É a causa do lembrete de 04/12 (botões "não funcionam").
- `v0.37_avisos.js`: o `render` guarda os avisos na tela e os devolve depois de redesenhar (o tempo de vida de 2,8 s continua o mesmo); um aviso novo tira o anterior.
Testado no servidor local com o Drive simulado: "Trazer da pasta do Drive" mostra o resultado e ele continua depois de dois redesenhos seguidos; some sozinho depois do tempo normal.
Agenda (v0.36/v0.36.2) validada pela Gabu em 09/12.

## v0.36.2 · 09/12/2026 · Causa da falha de DNS: pedidos IPv4 e IPv6 em par
Depois da v0.36.1 o teste de dentro do app ainda deu `EAI_AGAIN`. Medições na VPS (45 consultas cada): rede padrão do Docker sem falha; rede do compose (`kanban_default`, resolvedor interno 127.0.0.11 encaminhando ao 127.0.0.53) sem falha mas 40 lentas; a mesma rede com DNS direto, 28 falhas; `dns.lookup` com `family: 4`, 45 de 45 sem demora. É o problema conhecido de consultas A e AAAA saindo juntas pela mesma porta e uma se perdendo no NAT.
- `server/src/rede.js`, importado primeiro em `index.js`: `dns.lookup` passa a pedir IPv4 quando ninguém pediu família (vale para o fetch do Node e para a biblioteca do Google). `REDE_IPV6=1` desliga. Teste com fetch real ao Google de dentro de um contêiner na rede do compose: 30 de 30, nenhum lento.
- O DNS de reserva da v0.36.1 na VPS fica (não atrapalha).
Testado: 1 teste novo (52 no total).

## v0.36.1 · 09/12/2026 · Falha de DNS na VPS
A Gabu conectou a Agenda e o planejamento mostrou "Sem acesso" para ela. Log: `agenda: falha ao ler`, `fetch failed`; teste de dentro do app: `EAI_AGAIN` em gmail.googleapis.com e oauth2.googleapis.com (5 s), enquanto www.googleapis.com respondia. A VPS usava só 1.1.1.1/1.0.0.1.
- `gmail.js`: `comRede()` repete até 3 vezes em falha de rede (espera crescente). Na renovação do acesso e na leitura da Agenda, qualquer falha de rede; no envio do Gmail, só falha de endereço (EAI_AGAIN, ENOTFOUND, ECONNREFUSED), em que o pedido não saiu, para nunca mandar o mesmo e-mail duas vezes. Se ainda falhar, a mensagem pede para conferir os Enviados antes de repetir.
- VPS: `/etc/systemd/resolved.conf.d/10-dns-reserva.conf` com 8.8.8.8 e 8.8.4.4 além da Cloudflare (os contêineres pegam ao serem recriados, o que a atualização automática faz).
Testado: 1 teste novo (51 no total).

## v0.36 · 09/12/2026 · Google Agenda pela conta de cada pessoa (fecha a S6)
A "Agenda das responsáveis" (v0.11) lia as agendas pelo Apps Script publicado pela Gabu: cada recrutadora tinha de compartilhar a agenda com ela. Isso prende a plataforma à conta da Gabu (contra o princípio de 09/12: funcionar sem depender dela).
- Servidor (`gmail.js`, agora "conta Google de cada pessoa"): a conexão pede `gmail.send` e `calendar.events.readonly`, com `include_granted_scopes`; o registro guarda `escopos` (os da v0.35 sem a lista contam como só Gmail). `GET /api/google/agenda?emails&de&ate` devolve o mesmo formato do Apps Script ({ok, eventos, semAcesso}): só e-mails do domínio, até 8 pessoas, até 62 dias, agenda principal, horários em São Paulo; cancelado sai; particular/confidencial vira "Ocupado"; quem não conectou a Agenda (ou dá erro) vai para `semAcesso`. Exige perfil com pipeline.
- Tela (`v0.36_agenda.js`): `api({acao:'agenda'})` vai para o servidor (planejamento e o "Testar" de Usuários); Minha área mostra "Google: Gmail e Agenda" e, para quem só tinha o Gmail, "Conectar a Agenda"; os avisos deixam de falar em compartilhar com a Gabu.
- Correção (`v0.36_1_comentarios.js`): o servidor não envia `anot` a quem não vê comentários, e `ultimoParecer` quebrava o Kanban. A tela põe a lista vazia só localmente e ajusta a base de comparação, então não regrava o candidato (conferido: nenhuma gravação nova no banco depois de abrir).
- Gmail (v0.35) validado pela Gabu em 09/12 com a Gmail API ativada: o e-mail de feedback chegou.
Testado: 2 testes novos no servidor (50 no total, Google simulado) e, no servidor local, Minha área nos três estados e o planejamento da vaga pedindo a agenda ao servidor, sem erro.
Falta para usar: ativar a Google Calendar API no projeto do Google Cloud e cada pessoa clicar em "Conectar a Agenda".

## v0.35 · 09/12/2026 · E-mail pelo Gmail de cada pessoa (S6)
Decisão: cada pessoa conecta o próprio Gmail (o e-mail sai de quem cuida da vaga e fica nos Enviados dela), em vez de uma conta única. Permissão pedida ao Google: só `gmail.send`.
- Servidor (`gmail.js`): `/api/google/gmail/situacao`, `/conectar`, `/desconectar` e `POST /api/email/enviar` ({para, assunto, corpo}). O acesso fica cifrado em `integracoes` com nome `gmail:<id>` (mesma cifra do Drive, exportada de `drive.js`). Para não precisar cadastrar outro endereço de volta no Google, a conexão usa o mesmo `GOOGLE_DRIVE_RETORNO`: um cookie próprio (`kv_gmail_estado`) faz o retorno do Drive entregar o pedido ao Gmail. A conta conectada precisa ser a mesma do login. Em "Ver como" ninguém conecta nem envia pela outra pessoa. Mensagem em texto simples UTF-8, sem quebra de linha em destinatário e assunto (ninguém injeta Cc/Bcc); limite de 30 envios a cada 10 minutos. Erros do Google viram mensagens claras (Gmail não ligado no projeto, conexão cancelada, destinatário recusado).
- Tela (`v0.35_gmail.js`): bloco Gmail na Minha área; `pedirFeedback` vira a janela de envio de verdade (o seletor de modelo passa a trocar o texto); `rejeitarCand`/`confirmarRej`: a caixa "Enviar e-mail de feedback" envia de verdade depois de registrar a rejeição; sem Gmail conectado, a caixa fica desativada com o aviso. Falha no envio reabre a janela com o texto. Histórico do candidato: "E-mail enviado pelo Gmail para ...". Aberta como arquivo, continua a simulação.
Testado: 4 testes novos no servidor (48 no total, Google simulado) e, no servidor local com o Gmail simulado no navegador, envio com falha (janela e texto ficam) e com sucesso, rejeição com e-mail, Minha área conectada e desconectada.
Falta para usar: ativar a Gmail API no projeto do Google Cloud da PS (conta administradora).

## v0.34 · 09/12/2026 · Primeiro acesso e Meu cadastro (S6)
Item da S6 (backlog Fase 4: "a pessoa recebe o link, já vê nome e e-mail, completa os dados").
- Tela (`v0.34_meu_cadastro.js`, só na plataforma do servidor): o painel "Trocar senha" da Minha área vira "Meu cadastro" (apelido, telefone com DDD, "Este número é WhatsApp" com o link wa.me) e "Entrada e segurança" (senha e 2FA são os do Google). O botão "Conectar Google Agenda", que só avisava, vira um aviso de que Agenda e Gmail chegam numa próxima versão. O selo "Protótipo" some. Campos novos no usuário: `telefone` (só números), `whatsapp`, `primeiroAcesso`.
- Primeiro acesso: com `primeiroAcesso` vazio e sem telefone, abre a janela de boas-vindas depois de carregar; "Salvar" ou "Depois" marcam `primeiroAcesso`, então não volta (vale em qualquer computador). O que é digitado fica num rascunho até salvar.
- Servidor: quem não grava usuários (Financeiro, Marketing) grava o próprio registro; `preservar` mantém perfil, e-mail e ativo. Criar pessoa e mexer no cadastro de outra continua como antes.
Testado: 1 teste novo no servidor (44 no total) e, no servidor local, janela no primeiro acesso, redesenho no meio da digitação sem perder o texto, gravação e recarga sem a janela, Minha área sem senha e sem selo.

## v0.33 · 09/12/2026 · Feedback da plataforma para todo o time (antes da S7)
Pendência anotada na v0.29: no servidor só quem acessa Configurações grava configurações, e o A15 guarda os feedbacks em `CONFIG.feedbacks`. Para a Bela e a Mari (S7), o envio delas se perdia.
- Servidor (`feedbacks.js`): `POST /api/feedbacks` para qualquer pessoa com login. O autor vem do login (o pedido não escolhe autor nem situação); texto até 5.000 caracteres, até 3 prints como imagem; limite de 20 envios a cada 10 minutos. Entra no começo de `configuracoes.feedbacks` pelo `gravarConfig` (versão e histórico), tentando de novo se outra pessoa gravou ao mesmo tempo.
- Quem não acessa Configurações recebe só os próprios feedbacks em `/api/carregar`, `/api/configuracoes` e `/api/mudancas`. Regravar a lista inteira continua só para quem acessa Configurações (Master muda a situação).
- Tela (`v0.33_feedback.js`): no servidor, "Enviar feedback" usa a rota nova e só limpa o campo depois de gravado. Quando a Master muda uma situação ao mesmo tempo em que chega um feedback novo, a tela junta os dois pela identificação, em vez de ficar só com a lista dela.
Testado: 2 testes novos no servidor (43 no total) e, no servidor local, Recrutadora enviando e recarregando (continua lá, sem bloqueio), Master vendo todos, e envio da Recrutadora durante mudança de situação da Master sem perder nenhum.

## v0.32 · 04/12/2026 · Página de inscrição no servidor (S6)
Próximo passo do plano (S6): a inscrição sai do Apps Script. Servidor:
- Migração 004: tabela `inscricoes` (o envio como veio, com o currículo em `bytea`, até 5 MB). O currículo fica no banco para entrar no backup diário; só sai pela rota com login `GET /api/inscricoes/:id/curriculo` (perfil com acesso a candidatos e à vaga).
- `GET /inscricao/:codigo`: página pública (sem login, `noindex`), sem o nome do cliente; local, modelo e contratação só se marcados para publicar. Vaga com etapa não ativa, sigilosa ou com inscrições fechadas mostra "encerradas".
- `POST /api/publico/inscricao/:codigo`: mesmas validações do Apps Script; tipo do currículo conferido pelo conteúdo (PDF, DOC, DOCX); armadilha anti-robô; limite de 5 envios a cada 10 minutos por endereço. A pessoa entra na vaga pelo `gravar` (com versão e histórico, autor "Página de inscrição"), então as colegas recebem pelas mudanças; mesmo e-mail ou LinkedIn na mesma vaga junta ao card (como a importação da v0.14).
- `PUBLICO_URL` no .env: preenchido, `/api/saude` informa o endereço e a tela gera o link `PUBLICO_URL/inscricao/<código>`; vazio, continua o link do Apps Script. A busca das inscrições do Apps Script continua enquanto houver link antigo circulando.
Tela (v0.32_inscricao.js): link novo, abrir/encerrar sem chamar o Google, e o currículo abre na ficha (aba Currículo).
Testado: 4 testes novos no servidor (41 no total) e, no servidor local com `PUBLICO_URL` de teste, inscrição fictícia pelo celular entrando na vaga sozinha em até 8 s, currículo baixando na ficha, encerrar e reabrir valendo na página.
Falta para usar com candidatos: endereço público com HTTPS (DNS do vagas.pscontrata.com.br na Hostinger + proxy com certificado na VPS + porta 443 liberada), depois `PUBLICO_URL` no deploy/.env.
- Limite conhecido: o contador `inscritos` da vaga não sobe pelas inscrições do servidor (a lista de inscrições mostra as pessoas).

## v0.31 · 04/12/2026 · Extensão do LinkedIn na plataforma do servidor (S6)
A ponte da extensão (`ps_bridge.js`) só entrava em endereço com "ps_vagas", então não falava com a plataforma em localhost:3000. Extensão v0.4.0: a ponte também entra em `http://localhost/*`, `http://127.0.0.1/*` e `https://vagas.pscontrata.com.br/*`, mas só age se a página tiver `<meta name="ps-plataforma" content="kanban-de-vagas">` (o build põe na página), para não entregar perfis a outro site aberto no mesmo endereço. A forma de arquivo continua igual.
Risco encontrado e tratado: no servidor, os dados chegam alguns segundos depois de abrir; um perfil entregue antes disso não achava a vaga, era confirmado (PSV_ACK) e saía da fila. Agora a tela ignora PSV_PING/PSV_ADD até `SRV.pronto` e então manda `PSV_PRONTO`, que faz a ponte reenviar o PING e a fila. A pessoa criada é gravada pelo salvamento normal do servidor (o que não foi enviado fica guardado no navegador).
Testado com a extensão carregada num Chromium de teste e o servidor local: perfil fictício na fila com a plataforma fechada, ao abrir entrou na vaga com a carreira, a fila esvaziou e outra aba leu a pessoa do servidor.
- Limite conhecido: com duas abas da plataforma abertas ao mesmo tempo, as duas podem receber o mesmo perfil antes de uma ver a gravação da outra (pessoa duplicada). A validar no uso; se acontecer, tratar no servidor.
- Pacote: `captura_linkedin_ps_v0.4.0.zip`, a subir na pasta "04 Extensão LinkedIn" do Drive.

## v0.30.3 · 04/12/2026 · Aviso de versão nova
Depois da v0.30.2 a Gabu disse que a animação continuava. Nos registros do servidor, a aba dela não baixou a página nova depois da publicação (só voltou a buscar dados), ou seja, ainda rodava a v0.30.1. Medição local com o menu recolhido e a EligIA aberta, gravando a tela quadro a quadro: nenhum movimento passageiro em Configurações. Para não depender de Ctrl+F5: a página confere `/api/saude` a cada minuto e ao voltar para a aba; se `tela` for diferente de `APP_VERSAO`, mostra a faixa "Atualizar agora" / "Depois" (fora da área redesenhada, recolocada a cada redesenho). Não recarrega sozinha para não apagar o que estiver sendo digitado. Validado pela Gabu em 04/12: depois de atualizar, a tremida parou.

## v0.30.2 · 04/12/2026 · A tremida era o menu recolhido
A Gabu mandou vídeo: a tremida continuava em Configurações e em outros lugares. Nos quadros do vídeo, a plataforma inteira (menu e conteúdo) pulava uns 60 px para a direita e voltava. Causa: ela usa o menu da esquerda recolhido; cada redesenho cria o menu aberto e a casca (`cascaKV`) põe a classe `recolhido` logo depois; como algum código lê o layout no meio, a transição de largura (`.side{transition:width .18s}`) rodava de 210 px para 64 px a cada clique. Medido quadro a quadro: antes, o menu passava por 210, 198, 172… até 64 em todo clique de Configurações; depois, fica em 64. Correção: sem transição de largura no menu. A v0.30.1 (rolagem das listas) não era a causa principal, mas continua valendo.
Drive: os registros do servidor mostram todas as leituras com sucesso (200) e a tela da Gabu já tinha os prompts da pasta com o selo do Drive. Provável motivo de "não funciona": nenhum sinal enquanto o Google respondia (até 9 s na primeira leitura) e o aviso de "Buscar versão vigente" era escondido enquanto a conferência automática da abertura rodava. Agora aparece "Lendo no Google Drive…" na hora e o resultado sempre aparece. A validar com a Gabu.

## v0.30.1 · 04/12/2026 · Rolagem das listas e falha de rede do Drive
A Gabu relatou que a tela treme ao clicar em qualquer coisa em Configurações. Medido: o redesenho leva 10 a 20 ms, sem deslocamento de layout e com a rolagem da página mantida; o que mudava era a rolagem das listas internas (ex.: lista de prompts), que voltava para o topo. Correção geral: o redesenho devolve a rolagem das listas que a pessoa rolou, se ela continua na mesma tela. A validar com a Gabu se a tremida sumiu.
Na primeira leitura real do Drive, o servidor não achou o endereço do Google por um instante (DNS, EAI_AGAIN) e respondeu erro 500; as leituras seguintes funcionaram. Agora tenta até 3 vezes.

## v0.30 · 04/12/2026 · Prompts lidos do Google Drive pelo servidor (S6)
A Gabu perguntou por que continuar usando o Apps Script para ler os prompts. Decisão: o servidor lê o Drive direto. A Master autoriza uma vez (OAuth do Google, escopo `drive.readonly`, cliente "PS Contrata Vagas", app interno); o servidor guarda o código de acesso cifrado (AES-256-GCM, chave derivada de `GOOGLE_CLIENT_SECRET`, que fica só no .env) na tabela `integracoes`, que nunca vai para a tela. Rotas: `/api/google/drive/situacao`, `conectar` e `desconectar` (só Master, nem com "Ver como"), `retorno`, `prompts` e `prompt?nome=` (qualquer pessoa com login).
- Conta de serviço descartada: o Google a trata como pessoa de fora, e a pasta fica num Drive compartilhado que provavelmente bloqueia compartilhar com gente de fora.
- A permissão de leitura vale para o Drive todo da conta que conectou; o código só abre a pasta PROMPTS PS.
- Endereço de volta cadastrado no Google: `http://localhost:3000/api/google/drive/retorno`. Quando houver domínio (vagas.pscontrata.com.br), cadastrar o novo e definir `GOOGLE_DRIVE_RETORNO`.
- Aberta como arquivo, a tela continua usando o Apps Script.

## v0.29.2 · 03/12/2026 · Caixa de busca dos prompts
A Gabu pediu uma caixa com os prompts para filtrar: a lista do navegador (datalist) da v0.29.1 só mostrava opções ao digitar e escondia as outras quando o campo já tinha um nome. Agora o campo é um botão que abre a caixa com a lista completa e um filtro. Corrigida também a comparação de nomes, que tirava o trecho entre parênteses.

## v0.29.1 · 03/12/2026 · Ajustes da conferência da v0.29
Pedidos da Gabu ao conferir a v0.29.
- **Saudação**: a EligIA usa o apelido do cadastro (Gabu, Bela, Mari). Exceção à regra do primeiro nome (A4), só na saudação. Sem apelido, primeiro nome.
- **Biblioteca de prompts**: os nomes da v0.29 eram chutes. Agora a lista inicial é a da pasta PROMPTS PS (títulos "Prompt Mestre de … - PS Contrata (vX.Y)" e "Prompt · … · vX.Y"). Os chutes que ninguém preencheu saem; os que alguém mexeu ficam. "Nome no Drive" ganhou lista de opções. "Trazer da pasta do Drive" (com endereço e token) acrescenta o que faltar, sem apagar nada. Prompts de cliente não entram na lista fixa do código (repositório público): vêm da pasta pelo botão.
- **Feedbacks**: card "Feedbacks novos da plataforma" no "Seu dia" da Master, com os de situação "Recebido".
- **Backend v0.6**: `listaPrompts` (nome e versão vigente de cada prompt da pasta) e `prompt` pelo nome exato (sem acento e sem diferença de maiúsculas), escolhendo a maior versão e ignorando [OBSOLETO] e [PARA CONSOLIDAR].
- A validar: qual prompt o botão "Gerar parecer" deve usar ("Briefing de Candidato" v1.6 ou o novo "Pareceres de Candidatos" v1.1).

## Relação com a Agenda de Vagas (projeto Planejamento de Vagas PS)
- A Agenda de Vagas (https://claude.ai/artifact/LCPcQNCcT41Y7yRZm8mNbE, v31) já faz planejamento por pessoa com Google Agenda, cronograma e capacidade. Proposta: não recriar a grade no PS Vagas; PS Vagas vira fonte da verdade do cadastro e do realizado (Hunt e Kanban = o "realizado do dia" que a Agenda não conseguia ler da YAPP), e a Agenda lê daqui. Decisão da Gabu pendente.
- Data Studio "Resultados PS" (PDF 21/10): Resumo executivo, Indicador faturamento (meta mensal 90/110/180 mil), Atingimento SLA2 (meta 80%), Fechamento do mês, Concluídas por mês, Vagas abertas, Para entrar, Resultado e dash por headhunter, Comissionamento, Monitoramento (agenda de contatos). Base para a aba Gestão das vagas.

## Decidido (acumulado)
- Protótipo grava tudo no navegador do computador da Gabu (localStorage), com backup .json em Configurações › Dados e backup. Outros computadores só na Fase 4.
- Trocar ou excluir modelo de Kanban não perde ninguém (coluna equivalente ou anterior; histórico). Estratégica E1+E2 é o modelo base protegido.
- Paralisar ou cancelar pede motivo; paralisada/cancelada/finalizada fecham o link de inscrição.
- Prompt do parecer lido do Drive (maior versão sem [OBSOLETO]); cópia v1.5 de reserva.
- Hunt: recentes em cima, cabeçalho fixo, "Ok · movido para o Kanban" move na hora; telefone exigido com exceção.
- Colunas próprias por vaga, coluna de reserva (ex.: Júnior), origem no card, busca no Kanban, Gerar parecer, rejeição esmaecida, Pipeline da vaga, "já está na PS", Pesquisa, Banco de indicações, filtros, perfis.

## Em aberto
- Desenhar juntas: cronograma da vaga e capacidade (Google Agenda de isabela@, mariana@, paola@, gabriela@), dashboards de planejamento/gestão/monitoramento, fluxo do financeiro.
- Vagas antigas da YAPP não têm SLA real: aparecem como atrasadas pelo cálculo; precisam de data real ou importação da planilha de planejamento.
- Confirmar se o "parecer" é o Briefing de Candidato.
- Chave do Gemini (LGPD no plano gratuito); stack de dados da Fase 4.

## Achados
- YAPP: salário e pretensão aparecem R$ 0,00 nos cards.
- Planilhas de hunting e de controle têm dados pessoais e financeiros sensíveis: não importar sem decidir perfis de acesso.
- Dados digitados antes da v0.7 não foram gravados.
