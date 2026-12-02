# PS Vagas: requisitos de segurança, acesso e base de dados

Registrado em 03/11/2026 a pedido da Gabu. Vale como **condição para liberar o sistema para o time** (Fase 4). Nada do que está aqui é opcional: se um item não estiver pronto, o time não usa com dados reais.

## Objetivo

O sistema não pode vazar informação (candidatos, clientes, salários, faturamento), não pode virar porta de entrada para alguém de fora na conta Google da empresa, e a base de dados não pode se perder nem duplicar quando juntarmos a base antiga (YAPP, Recrutei, planilhas).

## Como está hoje (protótipo) e por que o time ainda não deve usar

| Ponto | Situação hoje | Risco |
|---|---|---|
| Onde ficam os dados | No navegador do computador da Gabu (armazenamento local do Chrome), sem criptografia própria | Quem usar aquele computador e aquele Chrome vê tudo; limpar o navegador apaga (por isso existe o backup .json) |
| Login | Só simulação ("Ver como"); não há senha de verdade | Serve para testar perfis, não protege nada |
| Ligação com o Google | Um código de acesso (token) fica dentro do arquivo do protótipo | Quem tiver o arquivo consegue abrir/fechar inscrições de vagas e ler o prompt; não acessa candidatos |
| Página pública de inscrição | No ar; só recebe inscrição, não mostra dados de ninguém nem o nome do cliente | É a única porta aberta para fora; já tem validação, limite de arquivo e armadilha anti-robô |
| Extensão do LinkedIn | Lê só o perfil aberto, guarda a fila no próprio Chrome, entrega no sistema aberto no mesmo computador | Baixo; só o LinkedIn e o arquivo do sistema são acessados |
| IA (Gemini) | Chave gratuita no navegador | No plano gratuito o Google pode usar o conteúdo para treinar: **não usar com dados pessoais** até trocar |

## Requisitos para a versão do time (Fase 4)

1. **Login com o botão "Entrar com o Google"** usando a conta @pscontrata.com.br (decidido em 03/11). O sistema não guarda senhas próprias: não havendo senha guardada, não há senha para vazar. Só entram e-mails cadastrados na aba Usuários.
   - **Gabu, como administradora da ferramenta, destrava o acesso a qualquer momento**, sem depender de ninguém: reativar a pessoa, trocar o e-mail vinculado ou encerrar as sessões para ela se conectar de novo pelo Google.
   - **Senha da conta Google esquecida** (fora da ferramenta): sem celular de recuperação. O e-mail de recuperação de cada conta será o da Gabu (gabriela@pscontrata.com.br), trocável depois. Fica condicionado a confirmar que o Google Workspace da PS permite a recuperação pelo próprio usuário; se não permitir, só a Paola (administradora do Workspace) redefine.
   - **Verificação em 2 etapas:** não obrigatória agora (depende da Paola). Cada pessoa pode ligar por conta própria. Risco aceito e registrado.
2. **Aba Usuários no sistema** (Master): ativar/desativar pessoa, perfil de acesso, último acesso, encerrar sessões. Saída de alguém da empresa: acesso desligado no mesmo dia.
3. **Permissões checadas no servidor**, não na tela. Regra decidida em 03/11: recrutadoras veem **tudo** das vagas abertas, **inclusive financeiro** (faturamento e comissão). Ficam de fora só as vagas marcadas como **restritas** (sigilo). Olhar o código da página não revela o que o perfil não pode ver.
4. **Base no Drive da empresa**, num Drive compartilhado com acesso só da conta administradora; o time usa o sistema, não abre a planilha. Google cuida da criptografia em trânsito e em repouso.
5. **Backup automático**: cópia diária da base numa pasta restrita (guarda 30 diárias + 12 mensais), histórico de versões ligado e teste de restauração uma vez por mês.
6. **Registro de auditoria**: quem viu, alterou, excluiu ou baixou o quê e quando; aviso para a Gabu quando alguém baixar muita coisa de uma vez.
7. **Fim do token no arquivo**: a extensão e o sistema passam a falar com o servidor usando o login da pessoa; o token atual é trocado.
8. **IA pelo servidor**, em plano que não use os dados para treino (Gemini da conta Workspace ou API paga), sem chave no navegador.
9. **LGPD**: consentimento na inscrição (já existe), finalidade só recrutamento, prazo de guarda (proposta: anonimizar quem ficar 2 anos sem contato), canal para pedido de exclusão, e capturar só o necessário (a extensão já não pega aniversário).
10. **Teste antes de liberar**: tentar entrar sem login, com conta de fora, com perfil sem permissão, abrir vaga restrita por link direto, e confirmar que tudo é barrado.

## Base de dados: não perder e não duplicar

- **Uma base só**, na conta da empresa, alimentada pelo sistema, pela extensão e pela página de inscrição.
- **Junção com a base antiga** (YAPP, Recrutei, planilhas, indicações) por importação controlada: prévia antes de gravar, chave de identificação pelo LinkedIn, e-mail e telefone, e lista de possíveis duplicados para revisão humana. O formato de importação da YAPP já está registrado no projeto.
- **Capacidade**: a planilha do Google aceita até 10 milhões de células; 34 mil pessoas com ~30 colunas ocupam cerca de 1 milhão. Se crescer além disso, migramos para um banco do Google Cloud (pode ter custo; decidir quando chegar perto).
- **Vagas abertas na YAPP** (ex.: Engenheiro de Planejamento): trazidas uma a uma quando a Gabu pedir, já para a base limpa, com hunt, inscrições e kanban.

## Decisões pendentes da Gabu

- ~~Login pela conta Google~~: decidido (sim).
- Confirmar com a Paola se a recuperação de senha pelo próprio usuário está ligada no Google Admin (só uma checagem).
- Quem é Master no sistema além da Gabu (Paola?) e quem é Financeiro (recrutadoras já veem o financeiro).
- Prazo de guarda dos dados de candidatos.
