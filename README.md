# Plataforma Kanban de Vagas · PS Contrata

Sistema de gestão de vagas e candidatos da PS Contrata, substituto da plataforma anterior. Hoje é um **protótipo que grava no navegador** (arquivo único em HTML), com uma **extensão do Chrome** que captura perfis do LinkedIn e um **backend no Google Apps Script** (página pública de inscrição e API).

Versão atual: **v0.24** (02/12/2026). Histórico completo em [`docs/registro-do-prototipo.md`](docs/registro-do-prototipo.md) e resumo em [`CHANGELOG.md`](CHANGELOG.md).

> Repositório **público** desde 02/12/2026 (decisão da Gabu). Nunca entra aqui: credencial (token, chave, senha) nem dado real de candidato, cliente ou faturamento. Os exemplos do protótipo são fictícios. O histórico antigo, que tinha dados reais, ficou no arquivo privado `pscontrata/plataforma-kanban-de-vagas-privado`.

## Estrutura

```
app/                      Plataforma (protótipo)
  src/legado_v0.19.html   tudo o que foi feito até a v0.19, consolidado num arquivo
  src/v0.20_plataforma.*  módulo da v0.20: nome novo, visual claro, menu recolhível, painel da EligIA
  src/v0.21_lote_a.*      módulo da v0.21: Lote A parte 1 (dica do menu, primeiro nome, sem "YAPP", ordem alfabética)
  src/v0.22_cadastro.*    módulo da v0.22: colunas ajustáveis e formulário da vaga compacto
  src/v0.23_formulario.*  módulo da v0.23: trimestre automático, fechamento da vaga, clicar fora fecha a janela
  src/v0.24_extensao.*    módulo da v0.24: botão "Extensão LinkedIn" no Pipeline com passo a passo
  build.py                monta o arquivo final
  dist/ps_vagas_prototipo.html   arquivo pronto para abrir no Chrome
backend/apps-script/      Code.gs (API e página de inscrição) + Inscricao.html
extensao-linkedin/        extensão "Captura LinkedIn · PS Contrata" v0.3.2
docs/                     plano, decisões, segurança, backlog, formato de importação
```

## Usar a plataforma

1. Baixe `app/dist/ps_vagas_prototipo.html` e abra no Chrome.
2. Os dados ficam no navegador daquele computador (Configurações › Dados e backup para baixar e restaurar).
3. Em Configurações › Integrações, cole o token do sistema (ele não fica no código; ver Segurança).

O nome do arquivo precisa conter `ps_vagas`: é assim que a extensão do LinkedIn encontra a plataforma.

## Mudar a plataforma

1. Crie um módulo novo em `app/src/` (ex.: `v0.21_lote_a.js` e `.css`) e acrescente o nome na lista `MODULOS` do `build.py`. Atualize `VERSAO`.
2. Rode `python3 build.py` dentro de `app/`. Ele para com erro se alguma troca esperada não achar o texto.
3. Abra `dist/ps_vagas_prototipo.html` no Chrome e teste.
4. Registre o que mudou em `CHANGELOG.md` e em `docs/registro-do-prototipo.md`.
5. Commit com a versão na mensagem e tag (`git tag v0.21`).

## Backend (Apps Script)

Projeto "PS Vagas - Link para inscrever" na conta gabriela@pscontrata.com.br. Para publicar uma mudança:

1. No editor do Apps Script, cole o `Code.gs` e o `Inscricao.html` deste repositório.
2. **Antes de publicar**, confira em Configurações do projeto › Propriedades do script que existe `TOKEN_PS` com o token (o código daqui não tem o token).
3. Implantar › Gerenciar implantações › lápis › Versão: Nova versão › Implantar (o link continua o mesmo).
4. Se apareceu permissão nova, rode a função `autorizar` no editor e aceite.

Ações da API (`?acao=...&token=...`): `ping`, `statusVaga`, `prompt`, `agenda`, `inscricoes`.

## Extensão do LinkedIn

Instalação: `chrome://extensions` › Modo do desenvolvedor › Carregar sem compactação › pasta `extensao-linkedin`. Passo a passo completo no `LEIA-ME.txt` da pasta e no POP "Projeto IA PS".

## Segurança

- **Nenhum segredo no repositório.** O token da API foi tirado do código: no backend ele vem das Propriedades do script (`TOKEN_PS`); na plataforma, de Configurações › Integrações. Recomendado **trocar o token** antes da Fase 4, porque o antigo circulou em arquivos.
- Chaves de IA (Gemini, Vertex, Claude) nunca entram no código nem no navegador na versão publicada: passam pelo servidor.
- Requisitos completos: [`docs/requisitos-de-seguranca-e-base-de-dados.md`](docs/requisitos-de-seguranca-e-base-de-dados.md).

## Próximos passos

- **Lote A** (ajustes da revisão de 01/12): [`docs/backlog-revisao-2026-12-01.md`](docs/backlog-revisao-2026-12-01.md).
- **Fase 4** (versão publicada para o time, login @pscontrata, base no Google, API de entrada e saída): [`docs/fase-4-plano-e-decisoes.md`](docs/fase-4-plano-e-decisoes.md).
- Na Fase 4 o código do Apps Script passa a ser sincronizado com este repositório (ferramenta `clasp`), para o GitHub ser a fonte única do código.
