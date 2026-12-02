# Servidor da Plataforma Kanban de Vagas

API, login e banco de dados. Plano completo em [`docs/plano-versao-servidor.md`](../docs/plano-versao-servidor.md).

## Rodar neste computador
Precisa de Node.js 24 ou mais novo e PostgreSQL 17.

1. Copie `.env.example` para `.env` e preencha `DATABASE_URL` (o `.env` nunca vai para o GitHub).
2. `npm install`
3. `npm run dev` e abra http://127.0.0.1:3000

`npm test` roda os testes. `GET /api/saude` diz se o servidor e o banco estão ok e qual versão da tela está no ar.

## Estrutura
```
server/
  src/index.js    inicia o servidor
  src/app.js      monta a API e serve a tela (app/dist)
  src/config.js   configuração lida do ambiente (.env)
  test/           testes automáticos (node --test)
```
A tela continua sendo montada por `app/build.py` em `app/dist/`; o servidor só a entrega.
