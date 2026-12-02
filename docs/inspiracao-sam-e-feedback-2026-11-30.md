# Plataforma Kanban de Vagas: inspiração na SAM (nova YAPP) + feedback do time (30/11 e 01/12/2026)

**Nome oficial (01/12/2026):** a plataforma se chama **Plataforma Kanban de Vagas**, não "PS Vagas" (nome provisório usado até aqui).

Fonte: navegação na app.justsam.ai (conta da Marília, 30/11/2026, telas Início, Vagas, vaga Analista Financeiro Sênior, Candidatos, perfil, Hunting, Shortlist, Dashboard, Automações, Banco de Talentos, CRM, Testes, chat do Sam) + reunião "FEEDBACK SOBRE A NOVA PLATAFORMA SAM/YAPP" (Gemini, 30/11, 13:54) + feedback da Gabu em 01/12.

**Correção (01/12):** a reunião de 30/11 foi conduzida pela **Bela**. O Gemini atribuiu as falas à Marília Gabriela porque usaram só o microfone dela.

## O que a SAM faz bem (copiar a ideia)
1. **IA como camada, não como tela.** Painel do Sam fixo à direita em todas as páginas, com saudação de contexto ("Quem vamos abordar?" no Hunting, "Que número você quer ver?" no Dashboard) e 2 ou 3 atalhos da página (Abrir perfil, Aplicar tag, Meu raio-x do dia, Vagas atrasadas). Resposta = texto curto + card clicável ("Seu dia" com itens que abrem a vaga) + próximos passos em chips. Pergunta de esclarecimento vem com respostas em chips. Rodapé fixo: "O Sam orienta a decisão. A decisão é sua." Polegar em cada resposta.
2. **Início orientado a ação.** Saudação + barra de comando + 3 indicadores que são filas de trabalho (Shortlists para avaliar, Testes a corrigir, Processos parados), cada um com link. Agenda do dia e respostas de candidatos embaixo.
3. **Duas profundidades da vaga.** Clique no card abre resumo em modal (SLA, responsáveis, próximas entregas, anexos, atividade/checklist); "Gestão da vaga" abre a vaga inteira com abas Vaga · Hunting · Candidatos · Kanban · Análise de testes · Shortlist.
4. **Lista de candidatos para triagem rápida.** Segmentos com contagem (Destaques, Candidaturas, Selecionados, Incompletos), coluna Match ordenável, resumo de 3 linhas por IA, 👍/👎 na linha, estrela, filtros com contagem por valor.
5. **Perfil com navegação em sequência.** "1 de 12" com anterior/próximo e 👍/👎 no topo (tria sem fechar), busca dentro do perfil, botão copiar ao lado de e-mail e telefone, tempo calculado por experiência, descrições recolhíveis, abas Form/Testes · Linha do tempo · Histórico.
6. **Cadastro com IA visível.** Seções com índice lateral, "Gerar com o Sam" na descrição, ícone marcando campos que a IA preenche.
7. **Visual.** Menu lateral só com ícones + dica, uma cor de destaque (roxo), muito respiro, Ctrl+K em tudo, alternância Kanban/Lista, código da vaga no card, "12d aberta", contagem de candidatos.
8. Outros: Banco com views salvas e "Acionar o Sam"; Dashboard com comparação ao período anterior, funil com % de conversão e Exportar; Automações em tabela simples (gatilho, ação, vagas, status); CRM com campanhas e sequências; Testes em lista + detalhe com "Criar com o Sam".

## Feedback da Gabu (01/12)
- **Quer a EligIA funcionando como o Sam:** IA dentro do sistema que entende, busca e responde (como o Gemini dentro do Drive). Prioridade.
- SAM é fluida, fácil, muito leve; as páginas carregam rápido (a YAPP antiga era pesada). Leveza é requisito.
- **Menu lateral recolhível:** escrito quando expandido (como o nosso: Cadastro de vagas, Pipeline etc.), só ícones quando recolhido, com o nome ao passar o mouse.
- **Cor:** tirar o azul escuro/forte atual; usar tom mais claro, dentro da identidade da PS, com menos contraste.
- **Formas:** o cadastro de vagas atual é "quadradão"; quer cantos arredondados, visual fluido, levemente translúcido ("vitrificado") só se não pesar o carregamento.
- Gosta dos dois sistemas; vai trazer mais feedbacks com o tempo.

## Não copiar da SAM: visibilidade de vagas
Na SAM atualizada cada recrutadora vê só as próprias vagas (Bela não vê as da Mari, e vice-versa; nem as antigas de outras pessoas). O time não gosta: há vagas parecidas e elas trocam candidatos. **Regra da Plataforma Kanban de Vagas (mantida):** toda vaga é visível para todo o time, exceto vaga marcada como sigilosa, que fica só para quem a coordenação escolher.

## O que o time não gostou na SAM (evitar)
- Form de entrevista abre outra página e esconde o currículo; precisa ver currículo + form (+ roteiro) juntos.
- Perfil abre em página pequena; antes expandia no próprio card em modo leitura, editar só ao clicar.
- Extensão lista vagas antigas/encerradas primeiro; deveria trazer abertas e recentes no topo.
- Histórico ordenado do mais antigo para o mais novo.
- Editar e-mail e telefone ficou lento (abrir perfil, editar, telefone sem +55 automático). Querem campo rápido no card para colar.
- No Hunting o resumo da IA é ruído; útil seria e-mail e telefone rápidos.
- Não dá para selecionar/copiar empresa e tempo nos campos; o parecer é montado copiando "Empresa (tempo):".
- Enviar teste individual escondido nos três pontinhos.
- Só vê as próprias vagas (ver seção acima).
- Elogiado: velocidade e fluidez, lugar de tags, estrela (usar como "talento destaque" independente da vaga).

## Princípio para a Plataforma Kanban de Vagas
Leve na aparência e rápido no gesto: copiar o visual limpo e a IA contextual da SAM, sem trocar os atalhos do dia a dia (colar, copiar, ver lado a lado) por telas novas.

## Diretriz visual (manual de marca PS, Drive › Prompt Identidade visual PS › Prompt Claude › CLAUDE.md)
- Cores oficiais: azul-marinho #0C3664, azul #006DC7, grafite #24272B, dourado #A68A56 (só acabamento), off-white #F9F8F4. Fonte Obvia. Cantos levemente arredondados (estilo Apple), espaçamento generoso. O próprio manual já pede cantos arredondados.
- Proposta: fundo off-white; menu lateral claro (branco ou off-white) em vez de marinho; #006DC7 como única cor de destaque (botões, links, item ativo); item ativo e realces num tom bem claro derivado do #006DC7 (ex.: #E8F1FB; tom derivado, não oficial); marinho só no logo e em títulos; texto em grafite.
- Cantos 10 a 12 px em cards e campos, 8 px em botões; sombra suave no lugar de bordas duras; translucidez (blur) só no topo e no painel da EligIA, nunca em listas longas.

## Pontos levantados para a Plataforma Kanban de Vagas (prioridade sugerida)
1. EligIA como painel fixo e contextual (ver plano abaixo).
2. Tela de entrevista dividida: currículo/carreira | form do parecer | roteiro recolhível. Form já nasce com o esqueleto do parecer (idade, cidade, "Empresa (tempo):" por experiência, vindo da extensão).
3. Campos rápidos de e-mail e telefone no card (colar, normaliza +55 sozinho), texto sempre selecionável, botões copiar.
4. Início = filas de trabalho (pareceres pendentes, vagas com SLA em risco, candidatos parados, testes a corrigir).
5. Triagem em sequência (1 de N, 👍/👎, atalhos de teclado) na lista Hunting / Inscrições ativas; base para o painel de pré-seleção (Fase 8).
6. Estrela = talento destaque no banco único (Fase 6).
7. Ordenação padrão "mais recente primeiro" em tudo, inclusive na extensão (abertas no topo).
8. Visual: menu recolhível, cores claras, cantos arredondados, Ctrl+K global, modal de resumo da vaga antes da vaga inteira.

## Plano: EligIA como o Sam
Como funciona por baixo: a EligIA recebe a pergunta + o contexto da tela (página, vaga aberta, candidato aberto, filtros, quem pergunta) e tem uma lista de **ferramentas**, que são funções da própria plataforma no Apps Script (buscar vagas, montar o dia, buscar pessoas, ler ficha, listar parados, gerar parecer...). O Gemini (Vertex AI, pago por uso, sem treino com os dados) decide qual ferramenta chamar, o servidor executa com as permissões de quem perguntou (vaga sigilosa continua escondida), e a EligIA responde em texto curto + cards clicáveis + chips de próximo passo. Ações que mudam dados (mover, aplicar tag, enviar teste) voltam como proposta com botão "Confirmar"; a decisão é da recrutadora.

Etapas:
1. **Painel + "Seu dia" sem IA** (junto com a Fase 4): painel fixo, filas do dia calculadas por consulta, chips por página. Custo zero, já entrega a sensação.
2. **Perguntas com ferramentas só de leitura:** "quais vagas estão paradas", "quem da Alfa Holding está sem retorno", "resumo desta vaga". Liga o Vertex.
3. **Busca no banco de talentos por significado** (já desenhada na Fase 4: filtro rápido + leitura dos ~100 melhores).
4. **Ações com confirmação** e geração de parecer/briefing dentro da tela de entrevista.
5. Feedback 👍/👎 por resposta gravado em Eventos para ajustar o prompt.

O comportamento da EligIA no chat (tom, "orienta, a decisão é sua", formato de resposta, limites) entra no Prompt Mestre de EligIA, no módulo desta plataforma (hoje chamado "módulo PS Vagas"), quando a etapa 2 for implementada.

## Riscos observados
- Primeira carga da SAM demorou 20 s ou mais ("Organizando suas prioridades", Kanban vazio); depois fluiu.
- O "Seu dia" do Sam trouxe shortlists "há 252 dias": dado legado polui prioridade da IA. Na Plataforma Kanban de Vagas, marcar vagas importadas da YAPP como histórico e fora das filas.
- Translucidez e animações pesam em computador fraco: usar pouco e testar no notebook das meninas.
