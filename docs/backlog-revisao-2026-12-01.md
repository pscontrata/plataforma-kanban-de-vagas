# Plataforma Kanban de Vagas: revisão completa da Gabu (01/12/2026) · backlog organizado

Fonte: revisão gravada da Gabu, tela por tela, em 01/12/2026 (protótipo v0.20). Cada item tem um código para ser citado. "Lote A" = ajustes no protótipo antes da Fase 4. "Fase 4" = entra na versão publicada. "Depois" = desenhar com o time.

## Decisões tomadas na revisão
- Nomes de pessoas: só o primeiro nome em toda a plataforma (inclusive planejamento e agenda); inicial do sobrenome só quando houver nomes repetidos (Isabela M).
- "YAPP" sai da tela: vira "plataforma anterior".
- Primeiras a usar a versão publicada: Bela e Mari. Paola pode entrar e ver (mexe pouco). Financeiro não entra por enquanto.
- Guarda de dados de candidatos: 20 anos.
- Prompt Mestre de EligIA: continua com o nome EligIA; atualizar o conteúdo para dizer que ela atua também na Plataforma Kanban de Vagas. Prompts ficam acessíveis em Configurações › IA e prompts.
- Nova Fase 10: integração com o financeiro/comercial para "vagas para entrar" (o app de contratos do financeiro sabe antes quando a proposta é enviada e assinada; candidato tem ~10 dias para responder).
- Máquina virtual (ZeroTier, não Tailscale): fica ligada 24/7 para o Claude executar tarefas mesmo com o computador da Gabu desligado e avisar por WhatsApp quando algo falhar. Não substitui nem tem relação com o Vertex.
- Planejamento da vaga: Gabu já revisou; o próximo olhar é das meninas.
- O nome "Plataforma Kanban de Vagas" pode mudar no futuro: manter o nome num lugar só, fácil de trocar.
- "Visível para": a Gabu pediu primeiro ao lado da Equipe e, em 02/12, dentro da Identificação. Feito na Identificação (v0.22); trocar de lugar é simples se preferir.
- Gabu quer, no futuro, código no GitHub e API para conectar Claude, ChatGPT e outros sistemas (entrada e saída de dados). Decisão de arquitetura antes de começar a Fase 4.

## Lote A · ajustes no protótipo
**Geral**
- A1. Menu recolhido: nome do item aparece na hora ao passar o mouse (hoje demora).
- A2. Kanban do pipeline e Kanban de candidatos: ao mover um card, a tela fica onde estava (hoje volta para o início); mover mais leve. Translucidez só se não pesar.
- A3. Qualquer card ou janela fecha ao clicar fora; se houve alteração não salva, pergunta antes.
- A4. Primeiro nome em todo lugar (ver decisões).
- A5. Trocar "YAPP" por "plataforma anterior" em toda a tela.
- A6. Listas sempre em ordem alfabética (recrutadoras e demais listas).

**Cadastro de vagas (lista)**
- A7. Tirar o botão "Importar planilha de planejamento". Código da vaga numa linha só e mais curto (hoje "#PS" quebra a linha e o número vem com zeros, ex.: 000076). Colunas redimensionáveis arrastando; padrão: Vaga e Cliente mais largos, Recrutadoras médio (cabe dois nomes).

**Formulário da vaga**
- A8.1 Identificação: título, cliente, segmento, senioridade, tipo de contratação, modelo de trabalho, vaga sigilosa e as opções de publicação (local, modelo, contratação) sobem para cá. Tirar "Unidade". Localização da vaga fica.
- A8.2 Senioridade: trocar "Analista júnior/pleno/sênior" por "Júnior", "Pleno", "Sênior" (serve para advogado, engenheiro etc.); manter Especialista e cargos de liderança; incluir "Outro (escrever)". Tipo de contratação também com "Outro (escrever)". Tudo que for escrito em "Outro" entra na lista de Configurações (vale para todas as listas).
- A8.3 Equipe: um campo "Recrutadora(s) responsável(is)", lista com várias escolhas (até 3, em ordem alfabética), sem "apoio conta para comissão". Ao lado: "Visível para" (todo o time ou só escolhidas).
- A8.4 Prazos compactos, 4 colunas ou mais, campos do tamanho do conteúdo: Início · SLA1 (dias) · Data do SLA1 · SLA1 real / SLA2 (dias) · Data do SLA2 · SLA2 real · Garantia (dias).
- A8.5 Classificação compacta (campos menores, mais colunas).
- A8.6 Trimestre planejado automático pela data do SLA2 (meta); quando o SLA2 real é preenchido, mostra o trimestre real.
- A8.7 Comissão mais visível: hoje está na seção "5. Faturamento e comissão" (só Master), com "Comissão a pagar" Automático/Sim/Não/Verificar seguindo a regra (reposição = não; não fechou = verificar; SLA2 vencido = não, salvo atraso do cliente = sim). Levar para perto do Status do SLA2 e deixar claro o fluxo "Verificar → Gabu valida → Sim/Não".
- A8.8 Fechamento da vaga: candidato em "Contratado" já leva a vaga a Finalizada; propor preencher o SLA2 real com a data do movimento (editável) e pedir a observação de fechamento.
- A8.9 "Vale para o atingimento do SLA": incluir a opção "Verificar" (hoje só automático, sim e não).

**Ficha do candidato**
- A9.1 Três colunas: (1) abas Perfil resumido | Carreira LinkedIn ou Currículo (o que a pessoa enviou); (2) Histórico · Entrevistas · Testes.
- A9.2 Entrevistas: no topo botão "+ Anotação"; logo abaixo o checklist (já preenchido se houver); anotações em lista, a mais nova em cima (triagem, E1, E2, case, retorno do cliente...). Cada anotação abre para leitura ao clicar, recolhe, tem altura ajustável pelo canto e vira edição ao clicar em editar. Dá para ler as anteriores enquanto escreve a nova.
- A9.3 Checklist em Configurações: só "aparece" e "obrigatório" (sem separar E1/E2).
- A9.4 Testes: tipo de teste com "Outro (escrever)"; o teste salvo aparece na aba Testes do candidato e na Análise de testes da vaga.

**EligIA (painel)**
- A10.1 Primeira opção e padrão em toda página: "Conversar com a EligIA" (campo em branco estilo chat: "Boa tarde, Gabu. Como posso ajudar?"). Responder de verdade depende da IA ligada (etapa 2); até lá, avisa.
- A10.2 Cards do "Seu dia" recolhem e expandem; caminho de volta depois de clicar num item.
- A10.3 Conferir os dias mostrados em "Abaixo do previsto" (a Gabu achou estranhos).

**Banco de talentos**
- A11. Filtros com várias escolhas: ano, vaga; cliente da vaga; cargo; empresa atual; cidade/local; faixa de salário e de pretensão (de… até…); origem (Recrutei, plataforma anterior, SAM, Indicação, Kanban de Vagas). Busca livre continua.

**Banco de indicações**
- A12. Indicação entra no banco de talentos com a tag "Indicação" (no lugar da vaga), com cargo, empresa e cidade.

**Dashboard**
- A13. Filtros novos: classificação da vaga (Usual/Estratégica/C-level), tipo (Nova vaga/Reposição), classificação do cliente. Totais mostram vagas ativas por padrão. Refazer o gráfico "vagas por mês de abertura".

**Configurações**
- A14.1 Kanban: ao duplicar modelo e salvar igual ao original, perguntar se vai mudar algo.
- A14.2 Modelos de e-mail: lista/filtro por título no topo, novo modelo, excluir com confirmação.
- A14.3 IA e prompts vira biblioteca: lista com filtro de todos os prompts (parecer, e-mails, busca/hunting, pipeline, dossiê do candidato, dossiê do cliente, atualização, kickoff, template Ibra...), "adicionar" e "buscar versão vigente no Drive"; conferência automática a cada 20 dias.
- A14.4 "Fases do projeto" sempre como último item do menu de Configurações.
- A14.5 Botão "Instalar extensão do LinkedIn" no topo do Pipeline (ao lado de Quadro/Lista/Baixar planilha), com passo a passo.

**Minha área**
- A15. Campo temporário "Feedback da plataforma" (texto e print), para as meninas registrarem o que querem mudar; a resposta padrão é "recebido, vamos avaliar".

## Fase 4 (entra na versão publicada)
- Primeiro acesso / Meu cadastro: a pessoa recebe o link, já vê nome e e-mail, completa os dados (telefone, link do WhatsApp) e conecta Drive, Agenda e Gmail (etapa de "plugins").
- Gmail da PS para envio de feedback e e-mails dos modelos.
- API de entrada e saída com token (Claude, ChatGPT, outros sistemas leem e escrevem com permissão).
- Código versionado no GitHub (decisão de arquitetura: ver resposta de 01/12).
- "Ver como" só para Master.

## Fase 6 (banco único)
- Importar Recrutei no formato da plataforma (vagas, candidatos, recrutadora, cliente, comentários; sem e-mail/telefone quando não houver), plataforma anterior e SAM; cada pessoa com a origem marcada. O banco de talentos deixa de depender da planilha externa.

## Depois (desenhar com o time)
- Monitoramento (sentar com calma).
- Dashboard completo de planejamento/gestão.
- Pesquisa da EligIA com a base toda (etapas 2 e 3 do plano da EligIA).

## Fila pedida em 09/12
- F1. **Feito na v0.38.2, validado pela Gabu em 09/12.** Extensão do LinkedIn: o teste de instalação da Gabu não funcionou. Revisar o passo a passo (Pipeline › Instalar extensão): nomes como o Chrome mostra em português ("Modo de programador", "Carregar expandida", no canto superior esquerdo, logo abaixo de "Extensões"; o texto muda conforme o idioma do Chrome, então citar os dois nomes), prints de cada passo, pasta sugerida `Documentos\pscontrata\extensao-linkedin` (criar a pasta, descompactar o .zip nela, não apagar depois), recarregar a plataforma no fim. Investigar a causa da falha: o perfil do Chrome é gerenciado pela conta da empresa, e a política pode bloquear extensão carregada pelo modo de programador. Conferir também se o passo "Permitir acesso a URLs de arquivo" ainda é necessário com a plataforma no servidor.
- F2. **Feito na v0.39 a v0.41, validado pela Gabu em 09/12.** Agendar retorno ao candidato (sugestão da Mari; retorno ao candidato passou a ser obrigatório por lei): ao rejeitar ou registrar o feedback depois da entrevista, escolher "enviar daqui a X dias"; a plataforma manda o e-mail sozinha na data, pelo Gmail de quem agendou, e registra no histórico. Precisa de: fila de envios no servidor, tarefa que roda sozinha, ver/cancelar/editar o agendado na ficha, aviso se a conexão do Gmail cair antes da data. Como era na plataforma anterior: acabava a entrevista, lançava o feedback e agendava o retorno.
- F3. **Feito na v0.45 (10/12).** Combinado em 10/12: a Bela e a Mari decidem se o card de quem desistiu fica como está, esmaecido ou escondido. Decisão da Gabu: desistência fica com a tag vermelha e o status, sem retorno; reprovação da PS rejeita e manda retorno. O status do hunting (ex.: "Sem retorno", "Não tem interesse") continua no card depois que a pessoa vai para o Kanban, e pode ser trocado em qualquer etapa. Exemplo: depois da Entrevista 1 a pessoa desiste por salário, por regime PJ ou por outro motivo. Status novos a acrescentar, entre outros: "Salário abaixo do esperado", "Não aceita PJ", "Senioridade inferior", "Senioridade superior". A lista continua editável em Configurações. A combinar com a Gabu: se o status de desistência também rejeita a pessoa (tag vermelha e retorno) ou só fica registrado.
