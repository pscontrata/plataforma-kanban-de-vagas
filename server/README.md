# Servidor da Plataforma Kanban de Vagas

API, login e banco de dados. Plano completo em [`docs/plano-versao-servidor.md`](../docs/plano-versao-servidor.md).

## Rodar neste computador
Precisa de Node.js 24 ou mais novo e PostgreSQL 17.

1. Copie `.env.example` para `.env` e preencha `DATABASE_URL` (o `.env` nunca vai para o GitHub).
2. `npm install`
3. `npm run dev` e abra http://127.0.0.1:3000

`npm test` roda os testes. `GET /api/saude` diz se o servidor e o banco estão ok e qual versão da tela está no ar.

`npm test` usa um banco só de teste (`DATABASE_URL_TESTE` no `.env`), zerado a cada rodada. `npm run migrar` aplica as mudanças de estrutura do banco (o servidor também aplica ao iniciar).

## API (fase S1)
Coleções: `vagas`, `candidatos`, `indicacoes`, `usuarios`.

| Pedido | O que faz |
|---|---|
| `GET /api/{coleção}` | lista os registros não excluídos (`?vagaId=` em candidatos) |
| `GET /api/{coleção}/{id}` | um registro: `{ id, versao, dados, atualizadoEm, atualizadoPor, excluido }` |
| `PUT /api/{coleção}/{id}` | grava `{ dados, versao }`; `versao` é a que a tela tinha (0 = novo). Se outra pessoa gravou antes: **409** com o que está no banco, nada é sobrescrito |
| `DELETE /api/{coleção}/{id}?versao=N` | marca como excluído (o registro e o histórico ficam) |
| `GET /api/{coleção}/{id}/historico` | todas as alterações: quem, quando, antes e depois |
| `GET /api/mudancas?desde=N` | o que mudou depois do ponto N, para a tela mostrar o que as colegas alteraram |
| `GET /api/configuracoes`, `PUT /api/configuracoes/{chave}` | blocos de configuração, com a mesma regra de versão |
| `GET/POST /api/auditoria` | registro de auditoria (só acrescenta) |

## Login e permissões (fase S2)
- Página `/entrar`. "Entrar com Google" (precisa de `GOOGLE_CLIENT_ID`): só contas do domínio `DOMINIO_PERMITIDO` e só quem está em Usuários e não está suspensa. Com `AMBIENTE=local` e `LOGIN_LOCAL=1`, dá para entrar só com o e-mail, para testar.
- Sessão por cookie (`kv_sessao`, só o hash fica no banco), vale 14 dias e renova com o uso. Suspender a pessoa derruba a sessão na hora.
- Todo pedido que grava precisa do cabeçalho `X-Kanban: 1` (proteção contra pedido forjado por outro site).
- Sem login, nenhum dado responde (401). `GET /api/eu` diz quem é e o que pode.
- Permissões (`src/permissoes.js`), iguais às da tela e configuráveis em Configurações (bloco `perfis`):
  - vaga restrita: só Master, quem pode ver restritas e as recrutadoras da vaga (responsável e apoio); os candidatos dela seguem a vaga;
  - faturamento e comissão só para quem tem "financeiro"; salário e anotações conforme o perfil. Quem não recebe um campo também não consegue apagá-lo ao gravar;
  - Configurações e integrações só para quem acessa Configurações; recrutadora não cria pessoa nem muda o próprio perfil.
- "Ver como" (cabeçalho `X-Ver-Como: id`): só Master; a alteração fica registrada como "gabu (como bela)".
- `LOGIN_SOMENTE` (lista de e-mails, separados por vírgula): enquanto o acesso não é liberado para o time, só essas pessoas entram; quem não está na lista perde a sessão. Não muda o cadastro. Vazio = todos os cadastrados e ativos.
- Primeira pessoa: `npm run usuario -- --email nome@pscontrata.com.br --nome "Nome" --perfil Master --id gabu`.
- Google: a PS é domínio secundário de um Google Workspace. O `hd` do token é aceito se for `DOMINIO_PERMITIDO` ou um dos domínios em `GOOGLE_ORGANIZACAO`; o e-mail sempre precisa terminar em `@DOMINIO_PERMITIDO`. A página `/entrar` envia `Cross-Origin-Opener-Policy: same-origin-allow-popups`, sem o que a janela do Google fica em branco.

## A tela ligada ao servidor (fase S3)
- `GET /api/carregar`: tudo de uma vez (vagas, candidatos, indicações, usuários, configurações e, para quem acessa Configurações, auditoria), já filtrado pelo perfil, com o `cursor` do histórico.
- A tela (módulo `app/src/v0.25_servidor.js`) só entra no modo servidor quando aberta por http(s) e `/api/saude` responde com banco. Grava só o que mudou, com a versão; em conflito, junta campo a campo. Busca `/api/mudancas` a cada 8 s.
- Importar um backup da tela: `npm run importar -- "arquivo.json" --simular` (mostra o que faria) e depois sem `--simular`. Não sobrescreve o que já existe; pessoas existentes mantêm e-mail, perfil e situação do banco.

## Estrutura
```
server/
  src/index.js    inicia o servidor
  src/app.js      monta a API e serve a tela (app/dist)
  src/rotas.js    pedidos da API
  src/registros.js gravação com versão e histórico
  src/migrar.js   aplica migracoes/NNN_*.sql em ordem, uma vez cada
  src/config.js   configuração lida do ambiente (.env)
  migracoes/      estrutura do banco, sempre por script
  test/           testes automáticos (node --test)
```
A tela continua sendo montada por `app/build.py` em `app/dist/`; o servidor só a entrega.
