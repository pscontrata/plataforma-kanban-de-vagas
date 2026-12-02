# Fase 4: plataforma no ar para o time (plano e decisões)

Registrado em 04/11/2026, atualizado em 01/12/2026. A partir da publicação, deixa de ser protótipo: as meninas trabalham de verdade nela, e as melhorias continuam entrando sem trocar o link e sem mexer no que elas estão fazendo.

**Nome oficial (01/12/2026): Plataforma Kanban de Vagas.** "PS Vagas" era provisório; os títulos antigos dos documentos deste projeto ainda usam "PS Vagas".

## Mudança de 02/12/2026: publicar pelo GitHub, não pelo Apps Script
Decisão da Gabu: a plataforma será publicada a partir do GitHub (repositório `pscontrata/plataforma-kanban-de-vagas`), e não mais como aplicativo do Apps Script. As seções abaixo que falam em "publicar no Apps Script" e "Implantar › Gerenciar implantações" ficam valendo só como histórico até o plano novo ser escrito. O que precisa ser definido antes de começar (junto com o Vertex, mais para frente):
- **Onde a página fica no ar:** GitHub Pages ou outro serviço ligado ao GitHub. O repositório ficou público em 02/12/2026 (com o código aberto, mas nunca dados nem segredos), o que permite usar o GitHub Pages sem plano pago.
- **Onde ficam os dados:** a página publicada não guarda dados sozinha; continua precisando de uma base (planilha Google com o Apps Script só como API com token, que já existe em `backend/apps-script/`, ou outro banco).
- **Login:** como garantir que só quem tem e-mail @pscontrata e está em Usuários entra.
- Continua igual: dois endereços (produção e teste), backup diário, voltar atrás em um clique, nenhum segredo no repositório.

## Onde fica tudo

Drive compartilhado › Gestão, Projetos e Iniciativas - Time Headhunter › **Ferramenta Plataforma Kanban de Vagas PS ("YAPP PS")**
- 01 Sistema (código e versões): código do Apps Script, histórico de versões e o que mudou em cada uma.
- 02 Base de dados: a planilha-base (produção) e a planilha de teste.
- 03 Backups automáticos: cópia diária da base (30 diárias + 12 mensais).
- 04 Extensão LinkedIn: arquivos da extensão para instalar.
- 05 Documentação: este plano, segurança, POPs, registro do projeto.

## Como publicar sem perder nada (mesmo link sempre)

- **O código e os dados ficam separados.** O sistema é um projeto Apps Script; os dados ficam na planilha-base. Publicar uma versão nova troca só o código: vagas, candidatos, comentários e cronogramas continuam onde estão.
- **Dois endereços:**
  - **Produção**: o link fixo que as meninas usam. Atualizado em Implantar › Gerenciar implantações › Nova versão, que mantém o mesmo link.
  - **Teste**: link só da Gabu, com a versão mais nova do código e uma **base de teste separada**. Toda mudança é testada aqui antes de ir para produção.
- **Voltar atrás:** se uma versão der problema, a produção volta para a versão anterior em um clique; os dados não são afetados.
- **Mudança na estrutura dos dados** (coluna nova, por exemplo) roda por script, sempre depois de um backup.
- Cada versão publicada fica registrada em 01 Sistema com data e o que mudou.

## Base de dados que aguenta YAPP + Recrutei sem ficar lenta

Uma planilha-base com abas separadas:

| Aba | Uma linha por | Para quê |
|---|---|---|
| Vagas | vaga | cadastro, SLA, financeiro, situação |
| Pessoas | pessoa (sem repetir) | dados, LinkedIn, contato, carreira resumida |
| Participações | pessoa em uma vaga | etapa, origem (Hunting, Inscrição, Indicação), status |
| Eventos | acontecimento | histórico que nunca se apaga: movimentações, comentários, entrevistas, troca de vaga |
| Cronograma | tarefa de vaga | planejamento e real |
| Usuários e Config | pessoa do time / ajuste | acesso, perfis, listas |
| Índice | pessoa | versão enxuta para a busca do banco de talentos |

Regras para não pesar:
- **O dia a dia carrega só as vagas abertas e as pessoas delas**, nunca o banco inteiro.
- **O banco de talentos busca no servidor**, num índice enxuto (nome, cargo, empresa, cidade, palavras-chave e um resumo dos comentários), e mostra 50 resultados por vez. A ficha completa só abre no clique.
- **Importação da YAPP e da Recrutei em lotes**, rodando sozinha em etapas (o Google limita cada execução a 6 minutos), com prévia de duplicados por LinkedIn, e-mail e telefone.
- **Limite:** a planilha aceita 10 milhões de células. Se o tamanho da Recrutei passar de ~150 mil pessoas, o banco de talentos vai para o BigQuery do Google (cota gratuita de 10 GB e 1 TB de consulta por mês), mantendo o resto igual. Base da Recrutei: ~12,7 mil pessoas (ver diagnóstico do Banco de Talentos), bem abaixo do limite.

## Banco de talentos

- Nova coluna com os **comentários das entrevistas** (resumo), e a ficha completa abre no clique com todo o histórico.
- **Mover uma pessoa de uma vaga para outra** mantém tudo: o histórico registra "saiu da vaga X, entrou na vaga Y", e as anotações e entrevistas continuam visíveis.

## Busca inteligente da EligIA

Exemplo: "quero quem já trabalhou com advocacia, nível júnior".
1. **Filtro rápido no servidor**: palavras e sinônimos (advocacia, advogado, jurídico, escritório), senioridade, cidade; lê cargos, carreira e comentários.
2. **A EligIA lê os melhores ~100 resultados por completo** (carreira e comentários das entrevistas), ordena e explica em uma linha por que cada pessoa serve.

**Decidido em 10/11:** começa com o Gemini do Workspace em uso manual (copiar e colar). A Fase 4 já sai preparada para a IA paga pelo **Vertex AI** (Google Cloud, sem treino com os dados): toda chamada de IA passa pelo servidor (Apps Script), nunca pelo navegador, com uma chave liga/desliga em Configurações. Para ligar: criar um projeto no Google Cloud com faturamento, ativar a Vertex AI, vincular ao projeto do Apps Script e ligar a chave. Custo estimado com Gemini 2.5 Flash (tabela de 10/11/2026): ~US$ 0,01 por parecer, ~US$ 0,03 a 0,04 por busca da EligIA, uso típico na casa de US$ 10 a 20 por mês.

**Ponto de decisão (custo e LGPD):** a IA do Google no plano gratuito pode usar o conteúdo para treinar o modelo, então não pode receber dados de candidatos. Para a EligIA ler comentários, precisa da chave paga (custo de centavos por busca) ou do Gemini da conta Workspace. Sem isso, a busca funciona só com o filtro rápido.

**01/12:** EligIA como painel fixo e contextual, no modelo do Sam da SAM (ver "Plataforma Kanban de Vagas - inspiracao SAM (ex-YAPP) e feedback 30-11"). Etapa 1 (painel + "Seu dia" sem IA) entra junto com esta fase.

## Ordem de execução

1. Criar a base de produção e a de teste em 02, com backup diário em 03.
2. Montar o sistema no Apps Script (login Google @pscontrata, só quem está em Usuários, permissões no servidor), publicar os dois links.
3. Levar para a base as vagas de teste, usuários e configurações do protótipo.
4. Extensão do LinkedIn e página de inscrição gravando direto na base.
5. Teste de segurança.
6. Liberar Bela e Mari nas vagas combinadas.
7. Em seguida: banco de talentos com YAPP e Recrutei (a Recrutei já está no Banco de Talentos PS) e a busca da EligIA.

## Nome da plataforma

**Decidido em 01/12/2026: Plataforma Kanban de Vagas.** As opções avaliadas antes (Elegível, Eleger, Seleta, Radar PS) ficam descartadas.
