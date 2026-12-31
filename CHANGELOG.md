# Changelog

Resumo por versão. Detalhes, motivos e decisões em `docs/registro-do-prototipo.md`.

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
- A aba Monitoramento vira uma planilha: atualização do financeiro, empresa, vaga, candidato, contato, fechamento, admissão, garantia, dupla de headhunter, remuneração e benefícios, saiu?, contatos 1º a 8º (só os que cabem na garantia) e motivo da saída.
- Filtros por ano da admissão, empresa, vaga, atualização, candidato, saiu?, headhunter e situação dos contatos; quadros-resumo clicáveis (em garantia, contato atrasado, próximos 7 dias, saíram).
- Ficha de cada pessoa com os contatos (feito?, data, quem fez, comentário do candidato e do cliente) e histórico. Vagas fechadas pela plataforma entram sozinhas.
- A coluna Atualização é só do financeiro (e da Master); a lista de status fica em Monitoramento › Controle financeiro.
- Servidor: coleção nova "monitoramentos" (migração 008), com versão e histórico; lê e grava quem vê candidatos ou o financeiro.

## v0.83 · 16/12/2026 · Resumo de Clientes clicável e observação ao lado do "Saiu?"
- Cadastro de vagas › Clientes: clicar num quadro do resumo (em aberto, SLA2 em andamento, SLA2 em atraso, canceladas/paralisadas, perdidas, reposição) mostra só os clientes com vaga naquela situação. Clicar de novo, em "Clientes com vaga" ou em "Mostrar todos" volta à lista completa.
- Seção 5 do cadastro: a caixa de observação fica sempre ao lado do "Saiu?".

## v0.82 · 16/12/2026 · Seções do cadastro abrem e fecham
- No Cadastro da vaga, clicar no título de uma seção abre ou fecha a seção. Botões "Abrir tudo" e "Recolher tudo" no topo. A escolha fica guardada no navegador.
- Campo obrigatório vazio numa seção fechada: a seção abre sozinha ao salvar. Nada é apagado ao fechar uma seção.

## v0.81 · 16/12/2026 · Motivo da saída no monitoramento
- Na seção 5 do Cadastro da vaga, quando "Saiu?" = Sim, aparece o campo opcional "Motivo da saída / observação". A mudança vai para o histórico da vaga.

## v0.80 · 16/12/2026 · Retorno manual (WhatsApp, telefone)
- Na janela de Rejeitar, nova opção "Retorno dado manualmente" com canal (WhatsApp, Telefone, Pessoalmente, Outro), data e o que foi dito. Não envia e-mail e não mostra o aviso de e-mail não marcado.
- Na ficha, botão "Retorno manual" para registrar depois, inclusive em quem já foi rejeitado.
- O card mostra "Rejeitada · retorno via WhatsApp 16/12" (ou a tag amarela, se a pessoa não foi rejeitada). Tudo vai para o histórico do candidato.

## v0.79 · 16/12/2026 · Fechamento da vaga e controle de monitoramento
- Ao mover um card para Contratado, a plataforma pergunta "Essa vaga foi fechada?". Sim abre o registro do fechamento: data de fechamento (vira o SLA2 real), candidato, telefone, admissão, garantia, headhunter, remuneração e benefícios e "Saiu?" (começa em Não).
- Nova seção "5. Controle e monitoramento de vagas" no Cadastro da vaga, editável, com as datas de contato calculadas a partir da admissão (D0, D+15, D+45, D+60, D+90, D+120, D+150, D+180) limitadas pelo prazo de garantia. "Saiu?" = Sim encerra o monitoramento.
- Cobrança e comissão passa a ser a seção 6. Toda mudança vai para o histórico da vaga.

## v0.78 · 16/12/2026 · Lista de clientes com novas × reposição
- A tabela de Clientes ganha as colunas "Novas" e "Reposição", logo depois de "Vagas no período".

## v0.77 · 16/12/2026 · Clientes: nova vaga × reposição
- Resumo da ficha do cliente ganha "Novas vagas" e "Reposição" logo depois do total; o resumo geral ganha "Reposição". A tabela de vagas do cliente ganha a coluna Tipo.

## v0.76 · 16/12/2026 · Cliente sempre em caixa alta
- Regra nova: nome de cliente em caixa alta. O campo Cliente da vaga e o "Nome usado" em Clientes viram caixa alta enquanto se digita e ao salvar (espaços sobrando saem).
- No servidor (ajuste único, com backup antes): nomes do mesmo cliente que só mudavam em maiúscula e minúscula foram unificados (22 vagas) e todos os clientes passaram para caixa alta (115 vagas); cada vaga registra a troca no histórico.

## v0.75 · 16/12/2026 · Subaba Clientes no Cadastro de vagas
- Cadastro de vagas ganha as subabas Vagas e Clientes. A lista de clientes nasce das vagas (não precisa cadastrar antes) e usa os mesmos filtros, com o ano vigente marcado.
- Resumo: clientes com vaga, clientes com vaga em aberto, vagas em aberto, SLA2 em andamento e em atraso, canceladas e/ou paralisadas, perdidas. Tabela com nome usado, nome real, vagas no período por situação, anos com vaga e unidades; nomes escritos de jeitos diferentes aparecem como "parecido com".
- Ficha do cliente: quadros só dele, dados (nome usado, nome real, contato, unidades e endereços, observação, com histórico) e as vagas em Todas, Em aberto, Concluídas, Canceladas/paralisadas, Perdidas e Reposição. Só a Master edita. Trocar o nome usado troca o cliente em todas as vagas dele; se o nome já existe, os dois viram um só (com confirmação).

## v0.74 · 16/12/2026 · Faturamento na Identificação da vaga
- O campo Faturamento (R$) sai da seção 5 e vem para Identificação, logo depois de Gestor: preenche na abertura (previsto) e ajusta no fechamento. A seção 5 vira "Cobrança e comissão".
- Calculadora opcional embaixo do campo: salário mensal + bônus do ano ÷ 12, vezes o % que o cliente paga (ex.: 80%); "Usar no faturamento" preenche o campo. Só o faturamento é gravado.

## v0.73 · 15/12/2026 · Master exclui vaga
- Botão "Excluir vaga" no Cadastro da vaga (só a Master). A confirmação mostra quantas pessoas saem junto e pede para digitar o código da vaga. No servidor a vaga e as pessoas só ficam marcadas como excluídas: continuam no histórico e podem ser recuperadas.

## v0.72 · 15/12/2026 · Resumo no Cadastro de vagas
- Retângulo de resumo no Cadastro de vagas com seis quadros: total de vagas, em aberto (status final em andamento, abrindo ou aguardando cliente), SLA2 em andamento, SLA2 em atraso, canceladas e/ou paralisadas e perdidas. Segue os filtros (menos Situação); clicar num quadro filtra a tabela.
- O filtro Ano já abre com o ano vigente no Cadastro (dá para marcar outros anos ou nenhum, que é todos). Esse ano automático não vale no Pipeline.

## v0.71 · 15/12/2026 · Painel de vagas por código
- Os cards do Painel de vagas (quadro e lista) passam a vir pelo código, do maior para o menor. Código decimal (129.1) fica logo acima do inteiro; vaga sem código vai para o fim.

## v0.70 · 15/12/2026 · Parecer salvo aparece na ficha
- O parecer salvo passa a aparecer na aba Entrevistas da ficha, na mesma lista das anotações e na ordem das datas, como "Parecer emitido por Fulana · data/hora · versão do prompt", com botão Copiar. Ao salvar, a plataforma volta para a ficha na aba Entrevistas com o parecer aberto.

## v0.69 · 15/12/2026 · Parecer com o prompt de Pareceres de Candidatos
- O botão "Gerar parecer" passa a usar o Prompt Mestre de Pareceres de Candidatos (lido da biblioteca de prompts, que vem do Drive), no lugar do Briefing de Candidato. Vai só a Parte B. O parecer sai direto, sem perguntas: gerar, revisar e salvar na ficha. O botão de copiar para o Claude saiu.

## v0.68 · 14/12/2026 · Parecer volta a ser gerado na plataforma
- A Gabu tirou a regra de 11/12: o parecer pode mandar o material da pessoa ao Gemini. A v0.67 saiu.
- O parecer passa pelo servidor (`POST /api/ia/gerar`), com a chave do Gemini guardada cifrada em Configurações › Integrações (a mesma da EligIA). O fluxo é o de antes: conferir material e perguntas, gerar o briefing, salvar na ficha.

## v0.67 · 14/12/2026 · Gemini gratuito sem dado de candidato
- O navegador não chama mais o Gemini direto. O Parecer e a leitura de perfil e currículo da versão antiga mandavam o material da pessoa para o Gemini, o que a regra do Gemini gratuito proíbe. No Parecer, o caminho é "Copiar para o projeto Briefing no Claude"; a leitura de perfil e currículo usa a leitura simples (sem IA). A EligIA continua igual (passa pelo servidor e só leva a pergunta).

## v0.66 · 12/12/2026 · Vagas importadas da plataforma anterior voltam a abrir
- Candidatos importados com uma fonte que a tela não conhece travavam a vaga ao abrir o Kanban. Agora a fonte desconhecida é lida pelo critério de sempre (origem, observação, histórico) e o selo aparece como Hunting PS, Inscrição ou Indicação. Nenhum dado foi alterado.

## v0.65 · 12/12/2026 · Código da vaga no Cadastro da vaga
- O código se troca no título do pop-up "Cadastro da vaga PS [114]" (só a Master). Na vaga nova, o pop-up já mostra o próximo número livre, que pode ser trocado pelo número da plataforma anterior antes de salvar. O lápis da v0.63 saiu do cabeçalho da vaga.

## v0.64 · 12/12/2026 · Hunting sem token dentro do ZeroTier
- Quem chega pela rede privada (faixa em `HUNTING_REDE_LIVRE` no deploy/.env, fora do GitHub) usa `/api/hunting/*` sem token: qualquer máquina do time no ZeroTier roda o hunting sem colar nada. Fora da faixa, o token continua obrigatório. A faixa nunca passa de um /8.
- Configurações › Integrações avisa quando a entrada sem token está ligada.

## v0.63 · 12/12/2026 · Master troca o código da vaga
- No cabeçalho da vaga, a Master vê um lápis ao lado do código para trocar o número (ex.: vaga antiga cadastrada à mão que precisa manter o código da plataforma anterior). Aceita decimal (129.1), recusa número que já é de outra vaga e registra a troca no histórico da vaga.

## v0.62 · 12/12/2026 · Hunting chega como "Hunting LinkedIn" e ganha "Selecionados"
- Quem a sessão de hunting entrega chega com o status "Hunting LinkedIn" (o nome que estiver em Configurações; se ele não existir, chega sem status). Esse status quer dizer "ainda não analisado": não conta como avaliado e não impede desfazer o lote. A resposta do lote traz `status`.
- Subaba Hunting: quadradinho novo "Selecionados" logo depois do total (status "Selecionado", escolhidos para pedir contato antes do Kanban). "Hunting LinkedIn" e "Sem retorno" contam em "Sem resposta ou sem status". O filtro por rodada também vale para os quadradinhos.
- Conversão por rodada: coluna "Selecionados" (contando quem já foi para o Kanban), "Verdes" passa a se chamar "No Kanban", e as taxas são "Selecionados ÷ avaliados" e "Kanban ÷ entregues". A API devolve `selecionados` a mais; os outros campos continuam iguais.

## v0.61.1 · 11/12/2026 · Rede do hunting nas Fases
- Ficou para depois: a entrada do hunting continua só pelo ZeroTier (a sessão de hunting roda na máquina virtual, que está na rede); abrir só /api/hunting pelo Cloudflare Tunnel junto com a troca para o Cloudflare.

## v0.61 · 11/12/2026 · Hunting pelo Claude: desfazer lote, revistos e duas taxas
- `DELETE /api/hunting/lote/<loteId>` desfaz um lote: apaga só quem o lote criou e ninguém da PS tocou (sem status, fora do Kanban e sem alteração de outra pessoa). Devolve apagados, mantidos e o motivo de cada um que ficou. Apagar continua sendo só marcar.
- Revistos: quem já estava na vaga e reaparece numa rodada nova não é criado de novo; ganha no histórico "Apareceu também na rodada N" e conta como revisto da rodada (sinal de recorte esgotado). Duplicado fica só para repetido no próprio lote ou na mesma rodada.
- Conversão: cada linha tem `rotulo` (a sem rodada é "Entrou antes da integração"), `semVeredito`, `revistos`, `taxaAvaliados` e `taxaEntregues`. Na subaba Hunting, a tabela mostra as colunas com nome e as duas taxas.
- Selo único no card: "Hunting PS · R4", com a procedência (Hunting LinkedIn, Banco de talentos, SAM) na dica.

## v0.60 · 11/12/2026 · Hunting entregue direto pelo Claude
- Servidor: `POST /api/hunting/lote` grava uma rodada de hunting (até 100 pessoas) direto na vaga, na lista Hunting, tudo ou nada, sem repetir quem já está na vaga (LinkedIn ou nome + empresa) e sem gravar duas vezes o mesmo lote. `GET /api/hunting/conversao` devolve entregues, avaliados, verdes e taxa por rodada (ou por vaga).
- As duas rotas só aceitam o token do hunting (`Authorization: Bearer`), que a Master gera, troca ou desliga em Configurações › Integrações. Ele aparece uma vez só e o banco guarda só o hash. O token não abre nenhuma outra rota.
- Candidato de hunting ganha `rodada`, `procedencia` ("Hunting LinkedIn", "Banco de talentos", "Indicação" ou "SAM"), `capturadoEm` e `loteId`. O `status` entra vazio: é o veredito da recrutadora.
- Subaba Hunting: tabela "Conversão por rodada" (entregues, avaliados, verdes, taxa); clicar numa rodada filtra a lista e o mini dash.

## v0.59.1 · 11/12/2026 · Relatório final: aviso mais claro
- "Falta confirmar" explica que quem está sem status, em "Hunting LinkedIn" ou "Em avaliação" fica fora de "Qualificados e abordados".

## v0.59 · 11/12/2026 · Relatório final da vaga
- Subaba nova "Relatório final", depois de "Pipeline da vaga": a página A4 de fechamento (com contratação) ou de encerramento (sem contratação) para o cliente, no esqueleto do Prompt Mestre de Relatório de Fechamento v1.0.
- A plataforma preenche: cargo, cliente, cidade, headhunters, datas, leads selecionados (hunting), qualificados e abordados com a divisão (não responderam, recusaram, não avançaram, seguiram), entrevistados pela PS (com 2ª entrevista e case), apresentados ao cliente, proposta, contratado e inscritos. Todo número pode ser trocado à mão; zero ou vazio sai da página.
- À mão: leads ranqueados, marcos, entrevistadores do cliente, motivo do encerramento ou trajetória, início e garantia do contratado, cor do selo do cliente e tráfego pago. A lista "Falta confirmar" mostra o que ainda está em aberto.
- "Baixar PDF" abre a página pronta para salvar em PDF pela impressão do navegador. Sem IA e sem custo.
- Textos fixos (estratégia, agradecimento, rodapé) podem ser ajustados por relatório; a Master salva como padrão.
- Nunca vão para a página: código da vaga, salário, honorários e nome de candidato não contratado.

## v0.58.1 · 11/12/2026 · Relatório final da vaga nos próximos passos
- Configurações › Fases do projeto › Próximos passos: subaba "Relatório final da vaga" (esqueleto igual para todas as vagas, preenchido com o que a plataforma já sabe e completado à mão). Aguardando o prompt.

## v0.58 · 11/12/2026 · Contador de inscritos da vaga
- O número de inscritos (lista de vagas, card do Pipeline e planilha de vagas) agora conta também as inscrições que chegam pelo servidor. Vale o maior entre o número gravado na vaga (vagas da plataforma anterior) e as inscrições reais. Nada é gravado de novo.

## v0.57.1 · 11/12/2026 · Decisão sobre o acesso pelo celular nas Fases
- Configurações › Fases do projeto › Ficou para depois: ZeroTier gratuito por enquanto (até 10 aparelhos, sem celulares do time); Cloudflare Access quando faltar aparelho.

## v0.57 · 11/12/2026 · Feedbacks com cor e filtro
- Minha área › Feedback da plataforma: cada feedback tem uma bolinha (e a borda) com a cor do status: Recebido amarelo, Em avaliação laranja, Fica para outro momento azul, Feito verde, Não vamos fazer vermelho.
- Status novo: "Fica para outro momento" (vai ser feito, mas não agora).
- Filtro por status com a contagem de cada um (clicar liga e desliga), busca no texto ou pelo nome e atalhos "Só os em aberto" e "Todos". Começa mostrando só os em aberto e a escolha fica guardada no navegador.

## v0.56 · 11/12/2026 · EligIA: Master, Google ocupado e "Não ajudou"
- "Quem é Master?" e "eu sou a Master" a própria plataforma responde, pela lista de usuários (primeiro nome), sem passar pelo Google.
- Google ocupado (erro 503): o servidor tenta de novo uma vez sozinho. Se continuar, a EligIA só faz a busca simples quando a frase parece busca (vírgula, "buscar", "quem"…); senão avisa e pede para tentar de novo.
- Respostas de dúvida de uso ganham o botão "Não ajudou": a pergunta e a resposta vão para Minha área › Feedback da plataforma, para o guia da EligIA ser melhorado. Um feedback que a pessoa esteja escrevendo não é mexido.

## v0.55 · 11/12/2026 · Subaba Hunting de volta, em lista
- A vaga volta a ter a subaba "Hunting", antes de "Inscrições da vaga". Uma pessoa por linha: nome, cargo, empresa, telefone, e-mail, LinkedIn, observações e status, tudo editável direto na linha, sem abrir o card.
- Mini dash em cima, como o das inscrições: total de hunting, passados para o Kanban, sem resposta ou sem status, declinaram/desistiram/reprovados e com outro status. Cada pessoa conta em um só grupo, então a soma dá o total. Clicar num número filtra a lista.
- O Kanban continua com a lista Hunting: são as mesmas pessoas e os mesmos dados. O botão "Tabela" virou "Ver em lista" e leva para a subaba.
- O card da lista Hunting no Kanban ficou achatado (mais ou menos metade da altura): nome, LinkedIn e origem na 1ª linha, cargo e empresa na 2ª, status na 3ª. As outras etapas do Kanban não mudaram.

## v0.54 · 11/12/2026 · Contador do Gemini na EligIA; dúvidas de uso da plataforma
- Topo do painel da EligIA, ao lado do título, para todo mundo: "Gemini X/200" (perguntas do time ao Gemini gratuito hoje; o detalhe aparece ao passar o mouse). Fica amarelo a partir de 80%.
- Teste da Gabu: "como eu adiciono a extensão do LinkedIn?" foi respondida com a contagem da vaga perguntada antes. Agora as perguntas anteriores só vão ao Gemini quando a nova é curta (até 4 palavras, ex.: "tagpro"), e pergunta completa é tratada sozinha.
- O Gemini ganhou um guia da plataforma (menu, nova vaga, extensão do LinkedIn, Pesquisa, Vagas publicadas, Gmail e Agenda, Feedback, Configurações). Se a dúvida não está no guia, ele diz que não sabe e sugere perguntar a quem é Master.
- Integrações: o campo da chave do Gemini não fala mais em "AIza" (o formato da chave mudou).

## v0.53 · 11/12/2026 · EligIA acha a vaga certa; chave do Gemini no formato novo
- Teste da Gabu: "quantas no hunting da vaga de gerente de RH da <cliente>?" empatava com Gerente Societário e com uma vaga teste do mesmo cliente. Agora cada palavra do título que está na pergunta soma e cada uma que não está tira ponto; siglas (RH, TI, FP&A) contam e têm equivalentes (RH = recursos humanos). Resultado: Gerente de RH direto.
- Quando ainda há dúvida, a EligIA pergunta "Qual delas?" com um botão para cada vaga; a resposta escrita também escolhe ("gerente rh é diferente de gerente societário": o que vem depois de "diferente de", "não é", "nem" não conta).
- Chave do Gemini: o AI Studio passou a gerar chaves num formato novo e a plataforma recusava ("não parece uma chave"). Agora aceita qualquer formato e tira espaço, quebra de linha e aspas que vêm ao copiar; quem decide se vale é o teste no Google.

## v0.52.1 · 11/12/2026 · Gemini com nomes novos de modelo
- O AI Studio passou a mostrar modelos com nome novo (ex.: "Gemini 4 Hydrogen"). Se o modelo configurado não existir, a plataforma escolhe na lista do Google o mais leve (lite, depois flash, depois qualquer Gemini estável que não seja Pro, que costuma sair do plano gratuito).

## v0.52 · 11/12/2026 · EligIA responde "quem" numa vaga
- Teste da Gabu: "quem foi o contratado da vaga de FP&A da <cliente>?" trazia uma busca com 132 pessoas. Agora a EligIA acha a vaga (código, cliente ou cargo) e a etapa citada (contratado, uma etapa do Kanban, hunting, rejeitados) e responde com os nomes, que abrem a ficha. Se ninguém estiver na etapa Contratado, procura nos comentários das entrevistas da vaga (contratado, aceitou a proposta, admitido) e mostra o trecho.
- Lembra a última vaga da conversa: "mas quem foi o contratado?", "quem está na lista de contratados?" e "quantas no hunting?" usam a vaga citada antes (a resposta avisa).
- "Quem já trabalhou com advocacia?" continua sendo busca: só vira pergunta sobre a vaga quando cita uma etapa ou a vaga com clareza (código ou cliente).
- Pedido da Gabu: ao responder, o painel rola sozinho até a pergunta e o começo da resposta.

## v0.51 · 11/12/2026 · Filtros na Pesquisa, lista na EligIA e Gemini gratuito
- Pedido da Gabu: a lista da Pesquisa ganha filtros de várias escolhas (termos atendidos, cidade, cargo, empresa, vaga, etapa), cada um com campo para escrever e achar a opção, e o número de pessoas em cada opção. A busca da página traz até 500 pessoas para os filtros valerem sobre o resultado inteiro.
- Pedido da Gabu: no painel da EligIA, o resultado vem em lista (uma linha por pessoa: nome, cargo, cidade, vaga e etapa; clicar abre a ficha).
- Conversa: depois de "De qual vaga?", a resposta seguinte ("tagpro", "129.1", "PS 129") completa a pergunta em vez de virar uma busca nova.
- Decisão da Gabu: Gemini gratuito na EligIA. Ele entende perguntas livres e devolve só a intenção (buscar com quais termos, contar em qual vaga e etapa, abrir um atalho ou responder uma dúvida de uso); a busca e a contagem rodam no nosso servidor. Regra fixa: o Gemini gratuito nunca recebe dado de candidato. Vai só a pergunta, sem e-mail, telefone, link e CPF; pergunta com nome de candidato nem sai daqui; embaixo do campo aparece o aviso. Limite de 200 perguntas por dia; sem chave, ou com o limite do Google esgotado, a EligIA busca do jeito simples.
- A chave fica em Configurações › Integrações › EligIA · Gemini gratuito (só Master), testada antes de guardar e cifrada no servidor.

## v0.50 · 11/12/2026 · Pesquisa em lista e EligIA que busca e conta
- Pedido da Gabu: na página Pesquisa (EligIA), o resultado vem em lista: nome, termos atendidos, cargo e empresa, cidade, onde achou (com os termos em negrito) e onde a pessoa está (botão para cada vaga).
- Pedido da Gabu: a conversa da EligIA responde igual à página. Qualquer texto que não seja atalho (meu dia, resumo, parados, atenção) vira busca, e a resposta mostra as primeiras pessoas com "Ver todas".
- Perguntas de contagem respondidas na hora, com os dados da tela: "quantas pessoas tem em hunting na <cliente, cargo ou código da vaga>?" ou "quantas em Entrevista 1 na PS 140?". Sem etapa na pergunta, mostra a lista de hunting e cada etapa do Kanban; rejeitados e desistentes ficam fora da conta (e o número aparece à parte). Botão "Abrir a vaga".

## v0.49.1 · 11/12/2026 · Busca mais precisa
- Testada com os dados reais: "controladoria", "tesouraria" e "FP&A" traziam o financeiro inteiro (121 pessoas) e o especialista não vinha primeiro. Agora cada termo procura só o próprio assunto (controladoria acha controller; tesouraria acha tesoureira), e a palavra geral (financeiro, jurídico, RH, comercial, TI, agro) continua abrindo os assuntos vizinhos. A palavra digitada vale mais que a de um assunto vizinho. Resultado: controladoria 44 pessoas, com os especialistas em controladoria no topo.

## v0.49 · 10/12/2026 · Fase 7: busca rápida da EligIA
- Pedido da Gabu: busca sem IA e sem custo. Escreva os termos separados por vírgula (ex.: "advocacia, júnior, Campinas") em Pesquisa (EligIA) ou no painel da EligIA, em "Buscar pessoas". A conversa da EligIA também entende perguntas de busca ("quem já trabalhou com advocacia?") e mostra as primeiras pessoas.
- Procura cada termo e os sinônimos (advocacia acha jurídico, advogado, direito; júnior acha jr; SP acha São Paulo) no nome, cargo, título do LinkedIn, carreira, competências, formação, cidade, comentários das entrevistas e nas indicações. Quem atende mais termos vem primeiro, com o trecho onde achou cada termo.
- A mesma pessoa em várias vagas aparece uma vez, com um botão para cada vaga (abre a ficha).
- Roda no servidor, com as mesmas regras de sempre: vaga restrita só para quem pode vê-la, comentários só para quem pode ver comentários, salário e pretensão nunca entram.
- Gemini gratuito: as regras do Google pedem para não mandar dados pessoais na versão gratuita (pode ser lido por pessoas e usado para treinar). Por isso a IA da EligIA continua esperando a versão paga.

## v0.48 · 10/12/2026 · Revisão de segurança
- Conferido e em ordem: login só com conta Google @pscontrata cadastrada e ativa; perfis checados no servidor (quem não pode ver um dado nem recebe); sessão de 14 dias em cookie protegido, só o resumo (hash) no banco; "Ver como" só para Master; pedidos que gravam exigem o cabeçalho da plataforma; limite de tentativas no login e na inscrição.
- VPS: a plataforma só atende na própria máquina (127.0.0.1) e o HTTPS só na rede privada; o banco não tem porta aberta; firewall ligado (só SSH pela rede privada e ZeroTier).
- Repositório público, inclusive o histórico: nenhuma senha, chave, endereço da VPS, rede do ZeroTier ou link da pasta de backups.
- Corrigido: o registro do servidor guardava o endereço completo de cada pedido, inclusive o código de uso único que o Google devolve ao conectar Gmail ou Drive. Agora esse código (e state, token, chave) sai como ***.
- Corrigido: o Apps Script antigo aceitaria pedidos sem chave se a propriedade TOKEN_PS fosse apagada. Agora, sem chave (ou com chave curta), recusa tudo.
- Falta (Gabu): trocar o TOKEN_PS do Apps Script antigo por um valor novo e tirar o token de Configurações › Integrações e API. A plataforma no servidor não usa mais essa chave.
- Feito em 10/12: a Gabu criou TOKEN_PS com valor novo nas Propriedades do script (a chave antiga estava escrita no código dela, nunca no GitHub; a propriedade tem prioridade). Teste pelo servidor: chave antiga e chave vazia recusadas, link antigo de inscrição abrindo com o formulário.

## v0.47.1 · 10/12/2026 · Botão "Vagas publicadas"
- Pedido da Gabu: no Pipeline de vagas, ao lado de "Extensão LinkedIn", o botão "Vagas publicadas" abre https://trabalhe.pscontrata.com.br/ numa aba nova, com a lista das vagas marcadas para aparecer.

## v0.47 · 10/12/2026 · Ícone PS na aba do navegador
- Pedido da Gabu: no lugar do globo da aba aparece o símbolo PS, em azul #006DC7 com as letras em off-white, na plataforma e na página de inscrição.
- Página de inscrição: descrição escrita em Markdown (ex.: **negrito** e quebras com \) aparece formatada, sem os símbolos. Afetava PS 129.1, 130.1 e 131.
- Receptor versão 2 publicado pela Gabu em 10/12: lista de vagas e cópia do backup no Drive funcionando (1º backup enviado e conferido). Fases: próximo passo passa a ser a revisão de segurança; a Fase 6 espera o retorno da Bela e da Mari.

## v0.46.1 · 10/12/2026 · Últimas vagas do SAM
- Importadas a Gestor de Confinamento (PS 120, 23 pessoas, todas rejeitadas no SAM; etapa de cada uma deduzida pelas fichas, com o ok da Gabu) e a Comprador (PS 129, 19 pessoas). As duas só da Bela, na etapa Discussão com o cliente. Com isso todas as vagas abertas do SAM estão na plataforma.
- Fases do projeto: item das vagas do SAM concluído.

## v0.46 · 10/12/2026 · Lista de vagas na página e backup fora da VPS
- Pedido da Gabu: trabalhe.pscontrata.com.br (sem código) passa a mostrar as vagas abertas, com filtro por área e por cargo. Só aparecem as vagas marcadas no cadastro em "Aparece na lista de vagas da página?" (começa em Não). A área é o segmento da vaga. O link de cada vaga continua funcionando mesmo para vaga fora da lista.
- Na página da vaga, "Ver outras vagas" leva à lista.
- Cópia do backup fora da VPS sem depender do computador da Gabu: depois do backup diário, o servidor manda o arquivo ao receptor, que guarda na pasta "Plataforma Kanban - Backups" do Drive da conta da PS (30 dias e 12 meses). Custo zero. A Master vê a situação em Configurações › Integrações e API.
- As duas coisas ligam quando a versão 2 do receptor for publicada (3 minutos, passo a passo em `backend/receptor-inscricoes/README.md`). Até lá, tudo continua como estava.
- Combinado com a Gabu: o card de quem desistiu fica como na v0.45; a Bela e a Mari dizem depois se preferem esconder ou esmaecer.

## v0.45 · 10/12/2026 · Status do hunting no card e página de inscrição nova
- Pedido F3 da Gabu: o status que a pessoa tinha no hunting continua no card em todas as etapas do Kanban e pode ser trocado ali mesmo (ex.: depois da Entrevista 1 a pessoa desiste por salário).
- Decisão da Gabu: nos status vermelhos, "Quem decidiu" define o que acontece. Desistência do candidato (ex.: "Desistiu por salário", "Não avalia modelo de contratação" para quem não aceita PJ): o card fica com a tag vermelha e o status, sem retorno. Reprovação da PS (ex.: "Senioridade abaixo" ou "acima"): abre a rejeição de sempre, com motivo e retorno ao candidato.
- Status novos: "Desistiu por salário" e "Desistiu por outro motivo". Configurações › Status do hunting ganha a coluna "Quem decidiu" (desistiu, PS reprova ou só registra). Voltar o card para um status verde ou amarelo desfaz a desistência; tudo fica no histórico.
- Página de inscrição (trabalhe.pscontrata.com.br) com o visual da arte de vaga da PS: topo azul-marinho com grade, logo oficial, tag dourada "Vaga aberta", cargo em destaque, local e contratação em etiquetas. A descrição vira seções (responsabilidades, requisitos, obrigatório, desejável) com listas, em vez de um bloco de texto corrido. Formulário embaixo, com a chamada "Se esse desafio é pra você, candidate-se agora".
- Sem o código da vaga no link, a página explica que cada vaga tem o seu link, em vez de "Link incompleto".

## v0.44.1 · 10/12/2026 · Página de inscrição no ar
- https://trabalhe.pscontrata.com.br no ar, com HTTPS: receptor publicado na conta pscontrata-meet, endereço criado pela Gabu na Hostinger. Testada de ponta a ponta com uma inscrição fictícia (entrou na vaga de teste e foi apagada depois).
- Fases do projeto: Fase 2 funcionando; F3 (status do hunting no card) nos próximos passos.

## v0.44 · 10/12/2026 · Página de inscrição para candidatos de fora da PS
- O candidato se inscreve em trabalhe.pscontrata.com.br/?v=código, uma página pública e gratuita (GitHub Pages). A plataforma continua fechada na rede privada: a candidatura passa por um receptor do Google (Apps Script, numa conta da PS que não é de uma pessoa) e o servidor busca as novas a cada 5 minutos. A pessoa aparece em "Inscrições da vaga", com o currículo.
- A página mostra só o que pode ser público (título, local, modelo, contratação e descrição, conforme as opções de publicação da vaga). O nome do cliente nunca sai do servidor. Vaga encerrada, paralisada, cancelada ou sigilosa não aparece; abrir ou encerrar as inscrições chega à página em até 5 minutos.
- Configurações › Integrações e API (só a Master): "Página pública de inscrição (nova)", onde se cola o endereço do receptor e se vê se está funcionando (última busca, vagas na página, inscrições recebidas, erro). O painel antigo passa a se chamar "Página de inscrição antiga (Apps Script)".
- Com o receptor conectado, o link de inscrição de cada vaga passa a ser o da página nova. Antes disso, nada muda.
- Passo a passo para publicar o receptor e criar o endereço: `backend/receptor-inscricoes/README.md`.

## v0.43 · 10/12/2026 · Subaba "Inscrições da vaga"
- Pedido da Gabu: quem se inscreve pela página da vaga entra na subaba nova "Inscrições da vaga", antes do Kanban. A 1ª lista do Kanban passa a se chamar só "Hunting" e fica só com o hunting.
- Na subaba: "Mandar para o Kanban" (vai para a 1ª etapa do modelo, com a mesma regra do telefone) ou "Rejeitar" (a mesma janela do Kanban, com motivo e retorno ao candidato). Quem já foi para o Kanban continua na lista, com a etapa em que está.
- Contadores: A avaliar (inclui as incompletas), Mandadas para o Kanban, Rejeitadas e Total. O número na subaba é quem ainda espera avaliação.
- O card "Inscrições para avaliar" da EligIA abre a subaba nova.

## v0.42 · 10/12/2026 · Fases do projeto em dia
- Configurações › Fases do projeto reescrita: cada fase diz o que foi feito (com a versão), o que está em andamento e o que falta. A Fase 4 passa a contar a ida para o servidor próprio; entram a Fase 10 (financeiro e comercial) e a Fase 11 (API para outros sistemas).
- No topo, "Próximos passos" em ordem; no fim, "Ficou para depois" com os pontos pequenos conhecidos. Data da última atualização visível.
- Códigos com ".1": duas vagas vieram do SAM com o código repetido (PS e PSC, erro da migração deles). Decisão da Gabu: a do "C" fica com ".1" (129.1 e 130.1), para manter a rastreabilidade. A numeração das vagas novas ignora o ".1" (depois da 141 vem a 142, nunca 142.1).

## v0.41 · 09/12/2026 · Retornos já dados, na própria janela
- Nas janelas de rejeição e de agendar retorno aparece "Retornos já dados a este candidato": quando, a situação (enviado, agendado, parado, cancelado), qual modelo (ex.: "Feedback: vaga paralisada") e quem mandou. Assim dá para ver o que a pessoa já recebeu antes de mandar outro.
- O e-mail mandado na hora também passa a ficar guardado no servidor, com o modelo. Os mandados na hora antes desta versão aparecem pelo assunto.

## v0.40 · 09/12/2026 · Rejeitar ou agendar retorno, com tags no card
- Ninguém some mais do Kanban: quem foi rejeitado continua na coluna, com a tag vermelha "Rejeitada" e a situação do retorno (agendado, enviado ou sem retorno). "Mostrar rejeitados" continua lá para quem quiser esconder.
- Novo botão "Agendar retorno" na ficha, para quem fica em espera (vaga paralisada, não passou de uma etapa para a outra) sem ser rejeitado. O card ganha a tag amarela "Retorno agendado 16/12", que vira "Retorno enviado" quando o e-mail sai.
- A tag amarela sai quando o card muda de coluna. Se o e-mail ainda não tinha saído, ele não sai mais (fica parado, com aviso).
- Rejeitar sem marcar o e-mail de feedback mostra o aviso "Você não marcou para enviar o e-mail de feedback", com "Voltar e marcar" ou "Rejeitar sem e-mail".
- Modelo de e-mail escolhido na própria janela de rejeição. Dois modelos novos: "muitos candidatos (currículo no banco)" e "vaga paralisada".
- Motivos de rejeição editáveis em Configurações › Modelos de e-mail; novo motivo "Não foi bem no teste".

## v0.39 · 09/12/2026 · Retorno agendado ao candidato (F2)
- Ao rejeitar (com "Enviar e-mail de feedback" marcado) ou na janela de feedback, escolha quando o e-mail sai: agora, daqui a 2, 5, 7 ou 15 dias, ou numa data. O padrão é 7 dias.
- O e-mail sai às 9h do dia marcado, do Gmail de quem agendou, mesmo com a plataforma fechada. Se cair no sábado ou no domingo, vai na segunda.
- Na ficha do candidato aparece o retorno marcado, com Editar ou mudar a data, Enviar agora e Cancelar envio. Tudo entra no histórico.
- Se o e-mail não puder sair (Gmail desconectado, rejeição desfeita, candidato excluído), ele fica parado e aparece um aviso no topo para quem agendou e para a Master. Parado nunca sai sozinho: alguém escolhe enviar agora, mudar a data ou cancelar.
- Quem tem retorno agendado e está com o Gmail desconectado recebe o aviso antes da data.

## v0.38.2 · 09/12/2026 · Extensão do LinkedIn: passo a passo novo e versão 0.4.1
- Por que a instalação da Gabu não deu certo: a pasta do Drive só tinha a versão 0.3.2 da extensão, que não funciona com a plataforma no servidor. A 0.4.1 já está na pasta.
- Passo a passo refeito, com prints do Chrome e o ponto a clicar marcado. Os nomes dos botões aparecem do jeito que o Chrome da PS mostra ("Modo de programador", "Carregar expandida") e também do outro jeito ("Modo do desenvolvedor", "Carregar sem compactação"). Pasta fixa: Documentos › pscontrata › extensao-linkedin.
- A janela mostra se a extensão está conectada no computador, e avisa quando a versão é antiga.
- Extensão 0.4.1: a janelinha da extensão mostra a versão certa.

## v0.38.1 · 09/12/2026 · Janelas não perdem o que foi marcado
- O e-mail da rejeição de teste da Gabu (19:04) não saiu porque a caixa "Enviar e-mail de feedback" voltava desmarcada sozinha: a tela se redesenha quando chega uma atualização das colegas (a cada 8 s), e a janela de rejeição era recriada do zero. O mesmo podia apagar o que estava digitado em outras janelas.
- Agora caixas marcadas e textos digitados em qualquer janela continuam como estavam depois do redesenho. Quando a própria plataforma troca o valor de propósito (ex.: escolher outro modelo de e-mail), vale o valor novo.

## v0.38 · 09/12/2026 · Endereço com HTTPS na rede privada (S4)
- Novo "porteiro" HTTPS (Caddy) no servidor: a plataforma passa a abrir em https://vagas.pscontrata.com.br para quem está na rede privada da PS (ZeroTier). O certificado é gratuito e se renova sozinho.
- Os registros do DNS foram criados pela Gabu na Hostinger em 09/12 (o DNS do domínio fica numa conta da PS na Hostinger, não com a Vime).
- A volta do Google (Drive, Gmail e Agenda) funciona tanto pelo endereço novo quanto pelo localhost do túnel, durante a transição.

## v0.37 · 09/12/2026 · Avisos que não somem
- Os botões do Drive (Configurações › IA e prompts) mostravam "Lendo…" e depois nada: o resultado aparecia e sumia na mesma hora, porque o redesenho da tela apagava o aviso. Valia para vários avisos da plataforma. Agora o aviso fica os quase 3 segundos de sempre, mesmo com a tela se redesenhando.
- Um aviso novo substitui o anterior, em vez de ficar por cima dele.
- Agenda da Gabu validada em 09/12 (depois da v0.36.2).

## v0.36.2 · 09/12/2026
- A falha de rede com o Google voltou a aparecer na v0.36.1. Causa achada: dentro do Docker, o servidor pedia o endereço em IPv4 e IPv6 ao mesmo tempo, e um dos pedidos às vezes se perdia. Agora o servidor pede só IPv4 (a VPS não usa IPv6). No teste dentro do servidor: 30 de 30 pedidos ao Google sem falha.

## v0.36.1 · 09/12/2026
- Agenda da Gabu aparecendo como "Sem acesso" mesmo conectada: a rede do servidor às vezes não achava o endereço do Google (falha de DNS por um instante). O servidor agora tenta de novo (Agenda, renovação do acesso e envio do Gmail, este só quando o pedido nem chegou a sair, para nunca duplicar e-mail) e a VPS ganhou o DNS do Google como reserva.

## v0.36 · 09/12/2026 · Google Agenda pela conta de cada pessoa (fecha a S6)
- A "Agenda das responsáveis", no planejamento da vaga, lê as agendas pelo servidor. Cada pessoa conecta a própria Agenda em Minha área, na mesma conexão do Gmail. Ninguém precisa mais compartilhar a agenda com a Gabu.
- A plataforma só vê os compromissos (não cria nem muda nada). Compromisso particular aparece como "Ocupado".
- Correção: perfil sem permissão de ver comentários não quebra mais o Kanban da vaga.
- Gmail testado de verdade pela Gabu em 09/12: o e-mail de feedback chegou.

## v0.35 · 09/12/2026 · E-mail pelo Gmail de cada pessoa (S6)
- Minha área: "Conectar meu Gmail". A plataforma só ganha permissão para enviar; não lê a caixa de ninguém.
- O feedback de não seleção (Matriz e etapa "não selecionado") e o e-mail da rejeição saem de verdade, da caixa de quem envia, e entram no histórico do candidato.
- Na janela de feedback, trocar o modelo agora troca o assunto e a mensagem.
- Se o envio falhar, a janela continua aberta com o texto, para tentar de novo.
- Só funciona depois que o Gmail for ligado no Google da PS (passo a passo com a Gabu).

## v0.34 · 09/12/2026 · Primeiro acesso e Meu cadastro (S6)
- Minha área: sai a "Trocar senha" (a entrada é pelo login Google) e entra "Meu cadastro", com apelido, telefone e link do WhatsApp.
- No primeiro acesso, uma janela de boas-vindas pede para completar o cadastro; "Depois" não pergunta mais.
- Toda pessoa grava o próprio cadastro, mesmo sem acesso a candidatos; perfil, e-mail e ativo continuam só com a Master.
- Sai o selo "Protótipo" da plataforma do servidor.

## v0.33 · 09/12/2026 · Feedback da plataforma para todo o time (antes da S7)
- No servidor, o feedback de quem não é Master não era gravado (sumia ao recarregar). Agora qualquer pessoa com login envia o seu.
- Cada pessoa vê só os próprios feedbacks; a Master vê todos e muda a situação.
- Se o envio falhar, o texto e os prints continuam no campo.

## v0.32 · 04/12/2026 · Página de inscrição no servidor (S6)
- O servidor tem a própria página de inscrição da vaga (`/inscricao/<código>`), com as mesmas regras da do Apps Script (cliente nunca aparece; LinkedIn ou currículo; LGPD; vaga encerrada não recebe).
- A pessoa inscrita entra direto na lista de inscrições da vaga, na hora; inscrita de novo não duplica. O currículo fica guardado no banco (entra no backup) e abre na ficha, só para quem tem login.
- Abrir e encerrar inscrições vale na página na hora, sem sincronizar com o Google.
- Só entra em uso quando a plataforma tiver endereço na internet (`PUBLICO_URL`). Até lá, o link continua o do Apps Script.

## v0.31 · 04/12/2026 · Extensão do LinkedIn na plataforma do servidor (S6)
- Extensão v0.4.0: funciona com a plataforma do servidor (localhost:3000 hoje, vagas.pscontrata.com.br depois). Só age em página com a marca da plataforma.
- A tela só aceita perfis da extensão depois de carregar os dados do servidor e avisa a extensão para mandar a fila (antes, um perfil que chegasse cedo podia sumir da fila).
- Passo a passo de instalação: no servidor não precisa mais de "Permitir acesso a URLs de arquivo".

## v0.30.3 · 04/12/2026
- Aviso de versão nova: quando o servidor recebe uma versão nova, a página aberta mostra uma faixa com "Atualizar agora" (confere a cada minuto e ao voltar para a aba). Não recarrega sozinha.

## v0.30.2 · 04/12/2026
- Tela "tremendo" ao clicar (Configurações e outros lugares): com o menu da esquerda recolhido, cada redesenho abria e fechava o menu num piscar e empurrava a tela para o lado. A animação de largura do menu saiu.
- "Trazer da pasta do Drive" e "Buscar versão vigente no Drive" avisam na hora que estão lendo; o aviso do resultado não some mais se a conferência automática da abertura ainda estiver rodando.

## v0.30.1 · 04/12/2026
- Tela "tremendo" em Configurações: listas com rolagem própria (ex.: a lista de prompts) voltavam para o topo a cada clique. Agora ficam onde estavam.
- Drive: falha de rede passageira no servidor é tentada de novo (até 3 vezes) e, se continuar, aparece uma mensagem clara em vez de erro.
- "Trazer da pasta do Drive" diz quantos prompts leu da pasta, mesmo quando não há nenhum novo.

## v0.30 · 04/12/2026 · Prompts lidos do Google Drive pelo servidor (S6)
- Configurações › IA e prompts: faixa "Google Drive" com "Conectar Google Drive" (só Master, uma vez). Conectado, "Buscar versão vigente no Drive" e "Trazer da pasta do Drive" passam a funcionar no servidor, sem Apps Script e sem token na tela.
- O servidor lê só a pasta PROMPTS PS (permissão de leitura do Drive). O acesso fica cifrado no banco; a chave, só no .env do servidor.
- Ao abrir, o prompt do parecer é lido do Drive sem aviso; quem cuida das Configurações também confere a biblioteca a cada 20 dias.
- Correção no backend/apps-script/Code.gs (v0.6): uma linha da leitura da PARTE A estava quebrada.

## v0.29.2 · 03/12/2026
- IA e prompts: "Nome no Drive" abre uma caixa com todos os prompts da pasta, campo para filtrar (Enter escolhe o primeiro, Esc fecha) e "Usar o nome escrito" para um nome fora da lista. "+ Adicionar prompt" já abre com a caixa.
- Correção: o filtro de prompts ignorava o que vem entre parênteses (ex.: "LinkedIn e WhatsApp").

## v0.29.1 · 03/12/2026 · Ajustes da conferência da v0.29
- EligIA cumprimenta pelo apelido (Configurações › Usuários › Apelido); sem apelido, pelo primeiro nome.
- IA e prompts: a biblioteca começa com os prompts que existem na pasta PROMPTS PS (os nomes chutados saem se ninguém mexeu neles). "Nome no Drive" vira lista de opções (dá para escrever também); "Trazer da pasta do Drive" acrescenta os que faltarem.
- Feedbacks: a Master vê os novos num card do "Seu dia" da EligIA; clicar leva para Minha área › Feedback da plataforma.
- Backend v0.6: ação `listaPrompts` e busca pelo nome exato do prompt, aceitando títulos "Prompt Mestre de … (vX.Y)" e "Prompt · … · vX.Y". Precisa publicar nova versão do script.

## v0.29 · 03/12/2026 · EligIA, biblioteca de prompts e feedback (fecha o Lote A)
- A10.1: "Conversar com a EligIA" é a primeira opção e a que abre em toda página, com campo de conversa ("Boa tarde, … Como posso ajudar?"). Até a IA ser ligada (etapa 2), ela avisa e oferece atalhos.
- A10.2: os cards do "Seu dia" recolhem e abrem ao clicar no título (cards vazios começam recolhidos). Depois de clicar num item, aparece "← Voltar para…" no topo do painel.
- A10.3: "Abaixo do previsto": no "Meu", compara o que você fez com a sua meta (antes usava a meta somada de todas da tarefa); em ordem de data, com o dia da semana.
- A14.3: Configurações › IA e prompts vira biblioteca: lista com filtro, "+ Adicionar prompt", "Buscar versão vigente no Drive" em cada um e conferência automática a cada 20 dias.
- A15: Minha área › "Feedback da plataforma" com texto e print (anexar ou colar com Ctrl+V); resposta padrão "Recebido, vamos avaliar". A Master vê todos e marca a situação.

## v0.28.1 · 03/12/2026
- Banco de talentos: nas faixas de salário e pretensão, quem não tem o valor preenchido continua aparecendo (decisão da Gabu).

## v0.28 · 03/12/2026 · Banco de talentos, indicações e Dashboard
- A11: banco de talentos com filtros de várias escolhas: ano, vaga, cliente da vaga, cargo, empresa atual, cidade e origem (Recrutei, plataforma anterior, SAM, Indicação, Kanban de Vagas), mais faixas de salário e pretensão (de… até…). A busca livre continua. A planilha baixada segue os filtros.
- A12: as indicações aparecem no banco de talentos com a tag "Indicação" no lugar da vaga, com cargo, empresa e cidade; clicar abre a indicação.
- A13: Dashboard com filtros de classificação da vaga, tipo (Nova vaga/Reposição) e classificação do cliente (também no Pipeline). Sem situação escolhida, os totais mostram as vagas ativas; "Total de vagas" mostra todas. Gráfico "Vagas por mês de abertura" refeito em colunas com os últimos 12 meses (meses sem vaga aparecem com zero); clicar numa coluna filtra o mês.

## v0.27.1 · 03/12/2026 · Ficha com rolagem por coluna
- Na ficha do candidato, cada coluna rola sozinha dentro da janela (Perfil resumido/Carreira e Histórico/Entrevistas/Testes), com as abas fixas no topo. A posição de cada coluna fica guardada ao salvar ou trocar de aba.

## v0.27 · 02/12/2026 · Ficha do candidato (A9)
- A9.1: ficha em três colunas: dados; Perfil resumido | Carreira (LinkedIn) ou Currículo; Histórico · Entrevistas · Testes.
- A9.2: "+ Anotação" no topo, checklist logo abaixo já preenchido, anotações em lista com a mais nova em cima; cada uma abre e recolhe ao clicar, tem altura ajustável pelo canto e vira edição em "Editar". Dá para ler as anteriores enquanto escreve. O texto em andamento não se perde.
- A9.3: checklist em Configurações só com "Aparece" e "Obrigatório".
- A9.4: tipo de teste com "Outro (escrever)"; a aba "Análise de teste" da vaga lista os testes de todos os candidatos.

## v0.26 · 02/12/2026 · Lote A, parte 3
- A2: no Pipeline de vagas e no Kanban de candidatos, mover um card não leva mais a tela de volta para a primeira coluna; o card fica meio transparente enquanto é arrastado.
- A7: código da vaga curto e numa linha só ("PS 76" em vez de "#PS 000076").
- A8.9: "Vale para o atingimento de SLA?" ganhou a opção "Verificar" (conta como Sim até a Gabu decidir).
- A14.1: ao duplicar um modelo de Kanban e sair sem mudar nada, a plataforma pergunta se vai mudar algo; dá para excluir a cópia ou mantê-la.
- A14.2: Modelos de e-mail com lista em ordem alfabética, filtro por título, "+ Novo modelo" e "Excluir modelo" com confirmação.

## v0.25 · 02/12/2026 · A tela grava no servidor (fase S3)
- Aberta pelo servidor, a tela carrega tudo de `/api/carregar` (já filtrado pelo perfil de quem entrou) e grava cada alteração no banco, com versão e histórico.
- Duas pessoas no mesmo registro: campos diferentes se juntam; o mesmo campo fica com quem gravou por último e a versão anterior fica no histórico. Histórico, anotações e testes somam os itens das duas.
- A cada 8 s busca o que as colegas mudaram; se a pessoa está digitando ou com uma janela aberta, espera para redesenhar.
- Sem conexão ou com a sessão vencida, o que não foi enviado fica guardado no navegador (`psvagas_pendentes_v1`) e vai depois, mesmo se a página for recarregada.
- Rodapé mostra "Salvo no servidor às…", quem entrou e "sair". "Ver como" só para Master. Códigos de candidato únicos entre várias pessoas.
- "Dados e backup" no servidor: baixar cópia continua; restaurar e apagar ficam só pelo servidor. Lista das alterações que não entraram.
- Aberta como arquivo (file://), nada muda.
- Servidor: login com Google funcionando (projeto "PS Contrata Vagas" no Workspace da Paola); `GOOGLE_ORGANIZACAO`; cabeçalhos ajustados para a janela do Google.

## v0.24 · 02/12/2026 · Extensão LinkedIn
- A14.5: botão "Extensão LinkedIn" na linha do Pipeline de vagas, com o link da pasta da extensão no Drive e o passo a passo para instalar no Chrome.

## v0.23 · 02/12/2026 · Formulário da vaga
- A3: clicar fora de uma janela fecha; se algo foi mexido, pergunta antes "fechar sem salvar?".
- A7: sai o botão "Importar planilha de planejamento" do cadastro.
- A8.2: senioridade simplificada (Júnior, Pleno, Sênior); senioridade e tipo de contratação aceitam "Outro (escrever)".
- A8.6: trimestre de entrega automático pela data do SLA2 (meta, e real quando preenchida). O valor escolhido à mão antes fica guardado e vai na planilha.
- A8.7: comissão junto do Status do SLA2, com explicação de como funciona.
- A8.8: ao mover candidata para Contratado, a plataforma pede o fechamento (SLA2 real e observação). Campo "Observação de fechamento" no formulário.
- Correção: vaga com recrutadora fora da lista (ex.: inativa) voltou a salvar.

## v0.22 · 02/12/2026 · Cadastro de vagas
- A7: colunas da lista do cadastro com largura ajustável (arrastar a borda do título; duplo clique volta ao padrão).
- A8.1: Identificação em 4 colunas, com "Visível para", vaga sigilosa e as opções de publicação; "Unidade" sai da tela.
- A8.3: Equipe com um campo só, "Recrutadora(s) responsável(is)", até 3 pessoas marcadas.
- A8.4: Prazos em 2 linhas × 4 colunas, com caixas menores.
- A8.5: Classificação em 4 colunas.

## v0.21 · 02/12/2026 · Lote A, parte 1
- A1: com o menu recolhido, o nome do item aparece na hora ao passar o mouse.
- A4: primeiro nome em toda a plataforma, inclusive planejamento, agenda, EligIA, filtros e textos de e-mail.
- A5: "YAPP" não aparece mais na tela; vira "plataforma anterior" (os dados gravados não mudam).
- A6: listas de pessoas em ordem alfabética (filtros, seleções e recrutadoras da vaga).
- A14.4: "Fases do projeto" é o último item do menu de Configurações.

## v0.20.1 · 01/12/2026
- Pessoas aparecem só pelo primeiro nome; inicial do sobrenome apenas quando dois nomes se repetem.
- Tabela do cadastro de vagas mais compacta.

## v0.20 · 01/12/2026
- Nome oficial: Plataforma Kanban de Vagas.
- Visual claro pelo manual de marca PS, menu lateral recolhível.
- EligIA etapa 1: painel fixo com "Seu dia" (sem IA).

## v0.19 · 10/11/2026
- Desfazer/Refazer, histórico de 5 dias, versões do cronograma, cronograma em Excel, "Conferir de novo".

## v0.18 · 10/11/2026
- Modelo de cronograma revisto; EligIA fora do previsto; pontos de atenção (capacidade x agenda).

## v0.17 · 10/11/2026
- Divisória arrastável entre Previsto x real e Agenda.

## v0.16 · 10/11/2026
- Critério do SLA2 com ajuste à mão justificado; nomes das recrutadoras antigas.

## v0.15 · 10/11/2026
- Formulário não perde o que está sendo digitado; rascunho do cadastro; datas do SLA calculadas e editáveis.

## v0.14 · 05/11/2026
- Inscrições da página entram na plataforma (backend v0.5).

## v0.13 · 05/11/2026
- Hunting / Inscrições ativas como 1ª lista fixa do Kanban de candidatos.

## v0.9 a v0.12 · 21/10 a 04/11/2026
- Cadastro completo de vagas, planejamento, agenda Google, cadastro de pessoas, filtros.

## Backend
- v0.6 (03/12/2026): ação `listaPrompts`; prompt pelo nome exato. v0.5 (05/11/2026): ação `inscricoes`. v0.4 (03/11): `agenda`. v0.3: `ping`, `statusVaga`, `prompt`.

## Extensão do LinkedIn
- v0.3.2 (11/2026): carreira completa do perfil, painel de conferência, nome do sistema vindo da plataforma.
