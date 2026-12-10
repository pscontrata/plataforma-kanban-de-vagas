# Instruções para o Claude · Plataforma Kanban de Vagas

Leia isto antes de qualquer mudança. Responda sempre em português do Brasil.

## O projeto
Sistema de gestão de vagas e candidatos da PS Contrata (substituto da plataforma anterior). Dona do produto: Gabriela (Gabu), coordenação de recrutamento. Usuárias principais: as headhunters do time.
- `app/`: protótipo em arquivo único que grava no navegador. Fonte em `app/src/`, montagem com `python3 app/build.py`, resultado em `app/dist/ps_vagas_prototipo.html`.
- `backend/apps-script/`: Google Apps Script antigo (página de inscrição e API com token), mantido para os links velhos.
- `backend/receptor-inscricoes/` e `pagina-inscricao/`: página pública de inscrição (GitHub Pages) e o receptor que guarda as candidaturas até o servidor buscar (v0.44).
- `extensao-linkedin/`: extensão do Chrome que captura perfis do LinkedIn.
- `docs/`: plano da Fase 4, segurança, backlog, registro de todas as versões. O que fazer a seguir está em `docs/backlog-revisao-2026-12-01.md` (Lote A) e `docs/fase-4-plano-e-decisoes.md`.

## Como trabalhar
- Toda mudança na plataforma vira um módulo novo em `app/src/` (ex.: `v0.21_lote_a.js` + `.css`), incluído na lista `MODULOS` do `build.py`, com `VERSAO` atualizada. Não edite `legado_v0.19.html` sem necessidade.
- Depois de montar, teste abrindo `dist/ps_vagas_prototipo.html` (Playwright ou navegador): sem erro no console e o fluxo mexido funcionando.
- Registre a versão em `CHANGELOG.md` e em `docs/registro-do-prototipo.md`, faça commit com a versão na mensagem e crie a tag (`git tag v0.21`). Só envie para o GitHub (push) com confirmação da Gabu.
- A cada versão, atualize Configurações › Fases do projeto (feito, em andamento, falta e próximos passos) no módulo de fases mais recente (hoje `app/src/v0.42_fases.js`), com a data.
- O arquivo final precisa ter `ps_vagas` no nome: é assim que a extensão encontra a plataforma.
- As chaves internas de armazenamento (`psvagas_...`) não mudam: mudar apaga os dados das usuárias.

## Regras que não podem ser quebradas
- Nada apaga o que a pessoa está digitando; nada apaga dado sem perguntar; mudança de Kanban ou pipeline nunca perde histórico.
- O repositório é público. Nenhum dado real no código nem nos documentos: candidatos (nome, LinkedIn, telefone, e-mail, comentários), clientes e números de faturamento ou comissão. Exemplos sempre fictícios. Antes de cada push, conferir o que vai junto.
- Nenhum segredo no repositório (token, chaves de IA, senhas). Token do backend fica em Propriedades do script (`TOKEN_PS`); na plataforma, em Configurações › Integrações.
- Toda vaga é visível para o time todo, exceto vaga sigilosa.
- Pessoas aparecem só pelo primeiro nome (inicial do sobrenome só quando o nome se repete). Listas em ordem alfabética.
- A palavra "YAPP" não aparece na tela: usar "plataforma anterior".
- Visual: manual de marca PS (fundo #F9F8F4, destaque #006DC7, marinho #0C3664 só no logo e títulos, grafite #24272B, cantos arredondados, leveza acima de efeito).

## Estilo das respostas para a Gabu
Direto, sem preâmbulo; prosa para explicar, tabela para comparar, lista só quando enumerável. Nunca usar travessão (—). Fechar decisões com recomendação e motivo. Dizer o nível de certeza e o que precisa ser validado.
