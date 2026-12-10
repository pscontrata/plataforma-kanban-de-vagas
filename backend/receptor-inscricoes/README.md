# Receptor de inscrições (Apps Script)

Recebe as candidaturas da página pública (`pagina-inscricao/`, em trabalhe.pscontrata.com.br) e guarda até o servidor da plataforma buscar, a cada 5 minutos. A plataforma continua fechada na rede privada: quem chama é sempre o servidor, nunca o contrário.

## Em qual conta publicar
Numa conta Google da PS que **não seja de uma pessoa** (ex.: uma conta de vagas ou de RH que continua existindo se alguém sair). O receptor roda "como" essa conta: a planilha das inscrições e a pasta dos currículos ficam no Drive dela. Se a conta for desativada, as inscrições param.

## Publicar (uma vez, uns 10 minutos)
1. Entre em https://script.google.com com a conta escolhida › **Novo projeto**. Nome: `Receptor de inscrições · Plataforma Kanban`.
2. Apague o que vier no editor e cole o conteúdo de `Code.gs` desta pasta. Salve.
3. No alto, escolha a função **configurar** e clique em **Executar**. O Google pede autorização (planilhas e Drive): autorize com a mesma conta. No registro aparece "Pronto. Agora implante como App da Web".
4. **Implantar › Nova implantação › tipo App da Web**:
   - Descrição: `v1`
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   Clique em Implantar e copie o **URL do app da Web** (termina em `/exec`).
5. Na plataforma, como Master: **Configurações › Integrações e API › Página pública de inscrição (nova)**, cole o endereço e clique em **Salvar e conectar**. Tem que aparecer "Funcionando".

O passo 5 precisa acontecer em até 48 horas depois do passo 3: é a janela em que o receptor aceita a chave do servidor. Passou do prazo, rode `configurar` de novo.

## O endereço da página (DNS)
Na Hostinger, no DNS de pscontrata.com.br, um registro:

| Tipo | Nome | Aponta para |
|---|---|---|
| CNAME | trabalhe | pscontrata.github.io |

O GitHub Pages coloca o HTTPS sozinho depois que o registro propaga (minutos a algumas horas).

## Depois de publicar
- **Mudou o código do receptor:** Implantar › Gerenciar implantações › editar (lápis) › Versão: **Nova versão**. O endereço continua o mesmo.
- **Trocar o servidor da plataforma** (VPS nova): rode `trocarServidor` e, em até 48 horas, clique em "Salvar e conectar" na plataforma nova.
- **Planilha e currículos:** "Plataforma Kanban - Inscrições recebidas" e "Plataforma Kanban - Currículos", no Drive da conta. O currículo vai para a lixeira depois que o servidor guarda (o servidor tem a cópia no backup diário). A planilha fica como registro de tudo o que chegou.
- **Segurança:** a chave do servidor fica nas Propriedades do script (`CHAVE_SERVIDOR`), gravada pelo próprio servidor. Ninguém precisa copiar chave nem senha.
