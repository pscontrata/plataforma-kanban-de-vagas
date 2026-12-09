# Versão servidor: plano por fases

Decidido com a Gabu em 02/12/2026. A plataforma deixa de gravar no navegador e passa a ter servidor (back-end), tela (front-end) e banco de dados, com o código no GitHub (público, sem dados reais nem credenciais) e o sistema rodando numa VPS Ubuntu. Substitui o caminho do Apps Script descrito em `fase-4-plano-e-decisoes.md`; as regras de lá continuam valendo (dois endereços, backup diário, voltar versão, login @pscontrata).

## Decisões
| Ponto | Decisão | Motivo |
|---|---|---|
| Tela | A tela atual continua; passa a gravar no servidor. Reorganizada aos poucos depois. | Tudo o que a Gabu já aprovou fica; é o caminho mais rápido para Bela e Mari usarem. |
| Servidor | Node.js 26 (LTS) com Fastify | Mesma linguagem da tela (JavaScript): um código só para manter. |
| Banco | PostgreSQL 17 (suporte até 2029) | Gratuito, robusto, aguenta o banco de talentos (Recrutei, plataforma anterior, SAM) e busca por texto. |
| Login | Conta Google @pscontrata.com.br, só quem está em Usuários | Ninguém cria senha; sair da PS = tirar da lista. |
| Na VPS | Ubuntu 24.04 LTS, Docker Compose (banco + servidor + Caddy) | Instala igual em qualquer VPS; Caddy coloca o cadeado (HTTPS) sozinho. |
| Endereço | Subdomínio da PS, ex.: `vagas.pscontrata.com.br` e `teste.vagas.pscontrata.com.br` | Precisa de um registro no DNS da PS (passo a passo na fase S4). |
| VPS | Ainda não contratada: indicação na fase S4 | Tamanho sugerido: 2 vCPU, 4 GB de memória, 80 GB de disco, data center no Brasil (LGPD). |
| Segredos | Só no `.env` da VPS e nos Secrets do GitHub | Nada de credencial no repositório. |

## Como os dados ficam guardados
- Cada vaga, candidato, indicação, usuário e configuração é um registro com número de versão. Duas pessoas mexendo ao mesmo tempo: quem salva por último é avisada, e nada do que ela digitou se perde.
- Toda alteração gera uma linha de histórico (quem, quando, antes e depois). Nada é apagado de verdade: excluir marca como excluído. Atende "nunca perde histórico".
- Vaga sigilosa e salário são filtrados no servidor: quem não pode ver não recebe o dado.
- Guarda dos dados de candidatos: 20 anos (decisão da Gabu).

## Fases
Cada fase termina com algo que a Gabu vê funcionando e aprova antes da próxima.

**Andamento:** S0 pronta (02/12). S1 pronta (02/12): 8 tabelas, API com versão e histórico, 10 testes automáticos. S2 pronta (02/12): login com sessão, permissões no servidor, página de entrada e "Entrar com Google" funcionando. S3 quase pronta (02/12): a tela (v0.25) grava no servidor, recebe as mudanças das colegas e junta edições simultâneas; 28 testes. Falta importar o backup da Gabu no banco deste computador. S4 começada (02/12): VPS Ubuntu 24.04 acessível pela rede ZeroTier da PS, só por chave; sistema atualizado, fuso de São Paulo, firewall (SSH só pela rede privada), proteção contra tentativas repetidas, Docker instalado. Banco e plataforma no ar no VPS (Docker Compose, `deploy/`), backup diário às 02:30 (30 diários + 12 mensais). Decisão da Gabu (02/12): todo o time acessa pela rede ZeroTier; nada aberto para a internet. Falta: endereço `vagas.pscontrata.com.br` com HTTPS dentro da rede privada (precisa de acesso ao DNS na Hostinger; até lá, acesso pelo atalho SSH em `localhost:3000`), Feito depois: dados da Gabu importados no VPS (02/12) e cópia diária dos backups para o Google Drive da Gabu (tarefa no computador dela, guarda 30).

**S5 (pronta em 02/12, testada de ponta a ponta):** testes no GitHub a cada envio (`.github/workflows/testes.yml`: tela montada em dia, testes do servidor com PostgreSQL, imagem monta). O VPS se atualiza sozinho (`deploy/atualizar.sh`, a cada 5 min): busca o repositório público sem senha, só aplica versão com os testes aprovados, faz backup antes e volta para a anterior se a nova não responder. O GitHub não tem nenhuma chave de acesso ao VPS.

**Login Google (feito em 02/12):** a PS é domínio secundário do Google Workspace da Paola, então o projeto fica na organização dela. Projeto "PS Contrata Vagas" no Google Cloud, público Interno, cliente Web "PS Contrata Vagas" com as origens `http://localhost:3000` e `https://vagas.pscontrata.com.br`. O servidor aceita o hd do Google como `DOMINIO_PERMITIDO` ou `GOOGLE_ORGANIZACAO`, mas o e-mail precisa ser @pscontrata.com.br e estar em Usuários. Mexer no Google exige a conta admin da Paola. Se o endereço final mudar, é preciso adicionar a nova origem no cliente.

**S0 · Preparação** (este computador)
- Instalar Node.js e PostgreSQL neste computador (o Windows vai pedir permissão).
- Organizar o repositório: `app/` (tela, como já é), `server/` (servidor), `deploy/` (VPS). O protótipo atual continua funcionando como está.
- Entrega: servidor de teste rodando aqui, mostrando a tela atual.

**S1 · Banco de dados e servidor**
- Tabelas, migrações (mudança de estrutura sempre por script), API para ler e gravar cada tipo de registro, histórico de alterações.
- Testes automáticos do servidor.
- Entrega: a API grava e devolve vagas e candidatos; histórico registrado.

**S2 · Login e permissões**
- Entrar com Google (@pscontrata), lista de Usuários, perfis (Master, Recrutador…) aplicados no servidor; "Ver como" só para Master.
- Entrega: cada pessoa entra com a própria conta e só vê o que pode.

**S3 · Tela atual ligada ao servidor**
- A tela grava no servidor em vez do navegador: salva só o que mudou, mostra o que as colegas alteraram, avisa conflito sem perder o que está sendo digitado. Rascunho local continua como proteção.
- Importar os dados de hoje (backup .json do navegador da Gabu) para o banco.
- Entrega: Gabu usa a plataforma pelo servidor, aqui no computador, com os dados dela.

**S4 · VPS e endereço**
- Contratar a VPS (comparação de provedores com preço do dia). Segurança: acesso só por chave, sem login de root, firewall, bloqueio de tentativas, atualizações automáticas.
- Docker Compose com banco, servidor e Caddy; registro no DNS da PS; HTTPS.
- Backup diário do banco (30 diárias + 12 mensais), com cópia fora da VPS; teste de restauração.
- Entrega: plataforma no ar em `vagas.pscontrata.com.br`, com backup funcionando.

**S5 · Publicação pelo GitHub**
- A cada envio ao GitHub: testes automáticos. Publicação no endereço de teste e, com aprovação da Gabu, na produção. Voltar para a versão anterior em um clique.
- Entrega: versão nova vai ao ar sem ninguém entrar na VPS.

**S6 · Integrações**
- Extensão do LinkedIn gravando direto no servidor; página de inscrição (sai do Apps Script); Primeiro acesso / Meu cadastro com Drive, Agenda e Gmail; envio de e-mail pelo Gmail da PS.
- Entrega: captura e inscrição chegando sozinhas na vaga.
- Feito (v0.31, 04/12): extensão do LinkedIn gravando na plataforma do servidor.
- Feito (v0.32, 04/12): página de inscrição no servidor. Entra em uso quando houver endereço público com HTTPS (S4) e `PUBLICO_URL`.
- Feito (v0.34, 09/12): Primeiro acesso / Meu cadastro (dados da pessoa). Agenda e Gmail entram com o envio de e-mail.
- Feito (v0.35, 09/12): e-mail pelo Gmail de cada pessoa. Entra em uso quando a Gmail API for ativada no projeto do Google Cloud.
- Feito (v0.36, 09/12): Google Agenda pela conta de cada pessoa (sai do Apps Script). Gmail validado pela Gabu em 09/12. S6 concluída; falta só ativar a Calendar API no Google Cloud.
- Lembrete (04/12, pedido da Gabu): conferir com ela, na tela dela, os botões "Trazer da pasta do Drive" e "Buscar versão vigente no Drive" (Configurações › IA e prompts). O servidor respondeu todas as leituras com sucesso e a biblioteca já tem os prompts da pasta; a v0.30.2 passou a avisar "Lendo no Google Drive…" e a mostrar sempre o resultado. Falta ela confirmar que vê os avisos.

**S7 · Time usando**
- Liberar Bela e Mari; campo "Feedback da plataforma" (A15) para elas registrarem o que querem mudar.
- Feito (v0.33, 09/12): o feedback de quem não é Master passou a gravar no servidor; cada pessoa vê só os seus.

**Depois** (ordem a combinar): banco de talentos com Recrutei, plataforma anterior e SAM, e a busca; IA da EligIA (Vertex ou Claude); API de entrada e saída para outros sistemas; integração com o financeiro/comercial (Fase 10).

## E o Lote A?
Os itens pequenos que faltam (Kanban que não volta ao início, modelos de e-mail, código da vaga) podem entrar já, porque a tela continua a mesma. Os maiores (ficha do candidato, filtros do banco de talentos, EligIA conversando) ficam para depois da S3, para serem feitos uma vez só, já com dados no servidor.
