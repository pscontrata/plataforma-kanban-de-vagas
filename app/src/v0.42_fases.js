// ===================== v0.42: Fases do projeto atualizadas (10/12/2026) =====================
// Configurações › Fases do projeto: o que foi feito (com a versão), o que está em andamento, o que falta
// e os próximos passos. Atualizar este quadro a cada versão nova (regra do CLAUDE.md desde a v0.42).
// Repositório público: nada de nome de cliente nem de candidato aqui.
const FASES_ATUALIZADO42='11/12/2026';
FASES.splice(0,FASES.length,
 ['Fase 1','Protótipo clicável',
  'Pipeline, vaga, hunting, inscrições, Kanban, ficha, testes, relatório da vaga, dashboard, configurações e perfis, gravando no navegador. Depois: status do hunting no card em todas as etapas do Kanban, separando desistência do candidato (tag vermelha, sem retorno) de reprovação da PS (rejeição com retorno) (v0.45).',
  'Feito (v0.9, 21/10)','b-sim'],
 ['Fase 2','Captura de candidatos',
  '<b>Feito:</b> extensão do LinkedIn gravando direto na vaga do servidor (v0.31; versão 0.4.1 e passo a passo novo na v0.38.2, instalação validada em 09/12); página de inscrição no servidor (v0.32); subaba "Inscrições da vaga", antes do Kanban, com o Kanban só com o Hunting (v0.43); subaba "Hunting" de volta, em lista editável na linha, com mini dash (total, passados para o Kanban, sem resposta, declinaram) e card achatado na lista Hunting do Kanban (v0.55, 11/12); hunting entregue direto pela sessão de hunting (Claude), por token gerado pela Master em Integrações, com rodada, procedência e conversão por rodada na subaba Hunting (v0.60, 11/12); desfazer lote, revistos e as duas taxas (v0.61, 11/12); hunting chega como "Hunting LinkedIn" e a subaba ganha "Selecionados" (v0.62, 12/12); Master troca o código da vaga para manter o da plataforma anterior (v0.63, 12/12; na v0.65 passou para o Cadastro da vaga, também na vaga nova); hunting sem token dentro do ZeroTier, em qualquer máquina do time (v0.64, 12/12); vagas importadas da plataforma anterior voltam a abrir (v0.66, 12/12); parecer gerado de novo na plataforma, pelo Gemini com a chave do servidor (v0.68, 14/12), com o prompt de Pareceres de Candidatos (v0.69, 15/12); parecer salvo aparece na aba Entrevistas, junto das anotações, como "Parecer emitido por Fulana" com data e hora (v0.70, 15/12); Painel de vagas ordenado pelo código, do maior para o menor (v0.71, 15/12); resumo no Cadastro de vagas (total, em aberto, SLA2 em andamento e em atraso, canceladas/paralisadas, perdidas), com o ano vigente no filtro (v0.72, 15/12); a Master exclui vaga pelo Cadastro da vaga, confirmando com o código (v0.73, 15/12); faturamento na Identificação da vaga, com calculadora de salário + bônus e % que o cliente paga (v0.74, 16/12); subaba Clientes no Cadastro de vagas, com resumo, ficha do cliente e troca do nome em todas as vagas (v0.75, 16/12); nome de cliente sempre em caixa alta, com os nomes repetidos unificados (v0.76, 16/12); Clientes separam nova vaga e reposição nos quadros e na tabela (v0.77, 16/12); lista de clientes com colunas Novas e Reposição (v0.78, 16/12); fechamento da vaga ao ir para Contratado e seção 5 Controle e monitoramento com datas de contato por garantia (v0.79, 16/12); retorno manual ao candidato por WhatsApp ou telefone, na rejeição e na ficha (v0.80, 16/12); motivo da saída opcional quando a pessoa sai na garantia (v0.81, 16/12); seções do cadastro da vaga recolhíveis (v0.82, 16/12); resumo de Clientes clicável e observação sempre visível no monitoramento (v0.83, 16/12); monitoramento pós-admissão como planilha, com a base desde 2020 (v0.84, 16/12); monitoramento com filtros em lista, ano vigente, cabeçalho e barra fixos, colunas ajustáveis e atualização na tabela (v0.85, 16/12); Cancelado, Perdido e Paralisado no status do cadastro (v0.86, 17/12); fim da garantia no monitoramento (v0.87, 17/12); data prevista editável, duplicados e excluir no monitoramento (v0.88, 18/12); resumo executivo no Dashboard, metas anuais e vagas para entrar (v0.89, 18/12); Master sempre vê o financeiro (v0.90, 18/12); concluídas por data de conclusão no Cadastro de vagas (v0.91, 31/12); filtro de pessoas em Carga e Resultado por headhunter, com as inativas do ano (v0.92, 31/12); coluna Publicada no Cadastro de vagas (v0.93, 31/12); prompts lidos do Google Drive pelo servidor (v0.30).'+
  '; página pública de inscrição para candidatos de fora da PS, em trabalhe.pscontrata.com.br, com o servidor buscando as inscrições a cada 5 minutos (v0.44); contador de inscritos da vaga contando também as inscrições do servidor (v0.58, 11/12).'+
  ' No ar desde 10/12, testada de ponta a ponta (receptor na conta pscontrata-meet); visual da arte de vaga da PS na v0.45; lista de vagas abertas com filtro por área e cargo na v0.46, com o botão Vagas publicadas no Pipeline (v0.47.1).'+
  '<br><b>Falta:</b> definir qual prompt o botão "Gerar parecer" usa.',
  'Funcionando','b-sim'],
 ['Fase 3','Cadastro e planejamento das vagas',
  '<b>Feito:</b> cadastro e formulário da vaga revisados (v0.22 e v0.23: prazos, SLA, comissão junto do SLA2, trimestre automático, fechamento ao contratar); cronograma da vaga a partir do modelo e previsto x real.'+
  '<br><b>Falta:</b> revisão do planejamento pelas meninas; capacidade das recrutadoras com o Google Agenda; dashboards de planejamento e de gestão (desenhar juntas).',
  'Em parte','b-duv'],
 ['Fase 4','Plataforma no ar para o time',
  'Mudança de 02/12: saiu do Apps Script e foi para servidor próprio (VPS), com o código no GitHub.'+
  '<br><b>Feito:</b> banco de dados com histórico de toda alteração (nada se apaga de verdade); login com a conta Google @pscontrata e perfis checados no servidor; a tela grava no servidor e junta o que as colegas mudam (v0.25); backup diário na VPS, com cópia no Drive da conta da PS que publicou o receptor, sem passar por computador de ninguém (v0.46); endereço https://vagas.pscontrata.com.br na rede privada (v0.38); versão nova entra sozinha, só com os testes aprovados; Gmail, Agenda e Meu cadastro de cada pessoa (v0.34 a v0.36); feedback da plataforma (v0.33), com status coloridos, "Fica para outro momento" e filtro (v0.57, 11/12); subaba "Relatório final" da vaga, com a página A4 de fechamento ou encerramento para o cliente, preenchida com os números da plataforma e baixada em PDF (v0.59 e v0.59.1, 11/12); retorno agendado ao candidato e tags de rejeição no card (v0.39 a v0.41); vagas abertas do SAM importadas com o Kanban, as rejeitadas e as fichas de entrevista (10/12).'+
  '<br><b>Em andamento:</b> Bela e Mari rodando uma vaga inteira cada, a partir de 10/12.'+
  '<br><b>Revisão de segurança (v0.48, 10/12):</b> login, permissões, sessões, portas da VPS e repositório público conferidos e em ordem; o registro do servidor não guarda mais o código que o Google devolve ao conectar Gmail ou Drive; o Apps Script antigo passa a recusar pedidos sem chave.'+
  '<br><b>Chave do Apps Script antigo trocada pela Gabu em 10/12:</b> a chave velha não abre mais nada; os links antigos de inscrição continuam funcionando.',
  'No ar · time testando','b-duv'],
 ['Fase 5','Monitoramento e controle financeiro',
  'Contatos D0 a D180 por garantia, motivos de saída, reposição; visão do financeiro (cobrança, pagamento, comissão). Substitui a planilha "Controle Geral e Monitoramento de Vagas". Desenhar com calma com o time.',
  'Planejada','b-neu'],
 ['Fase 6','Banco único da PS',
  '<b>Feito:</b> tela do banco de talentos com filtros de várias escolhas e origem (Recrutei, plataforma anterior, SAM, Indicação, Kanban de Vagas) e indicações no banco (v0.28).'+
  '<br><b>Falta:</b> importar para o servidor a Recrutei, a plataforma anterior e o histórico do SAM, sem duplicar pessoas (LinkedIn, e-mail, telefone); busca rodando no servidor.',
  'Tela pronta, falta a base','b-neu'],
 ['Fase 7','EligIA dentro do sistema',
  '<b>Feito:</b> painel fixo com "Seu dia" e conversa (v0.20 e v0.29, ainda sem IA); biblioteca de prompts com a versão vigente do Drive (v0.29 e v0.30); busca rápida no servidor, sem IA e sem custo (v0.49, 10/12): termos separados por vírgula, com sinônimos, no nome, cargo, carreira do LinkedIn, competências, cidade, comentários e indicações, em Pesquisa (EligIA), em lista, e no painel da EligIA. A conversa busca com qualquer texto e responde contagens ("quantas pessoas tem em hunting na vaga X?") (v0.50, 11/12). Filtros de várias escolhas na lista, lista também no painel e pergunta continuada ("De qual vaga?" → "tagpro"); Gemini gratuito pronto para ligar: entende perguntas livres e devolve só a intenção, sem nunca receber dado de candidato (v0.51). Responde "quem foi contratado na vaga X" (com os comentários das entrevistas quando a etapa está vazia), lembra a vaga da conversa e rola até a resposta (v0.52). Acha a vaga certa entre títulos parecidos (Gerente de RH × Gerente Societário) e, na dúvida, mostra as vagas para escolher (v0.53). Gemini gratuito ligado em 11/12 pela Gabu, com contador de perguntas do dia no topo da EligIA e guia da plataforma para dúvidas de uso (v0.54). Responde quem é Master sem passar pelo Google, tenta de novo quando o Google está ocupado e ganhou o botão "Não ajudou", que guarda a pergunta no Feedback da plataforma (v0.56).'+
  '<br><b>Falta:</b> se quiser, a IA paga (Gemini pelo Google Cloud) para parecer e a IA ler os primeiros resultados da busca e explicar por que cada pessoa serve. A busca fica completa quando a Fase 6 trouxer Recrutei, plataforma anterior e SAM.',
  'Em andamento','b-duv'],
 ['Fase 8','Painel de pré-seleção da 1ª lista',
  'Botão na vaga que abre um painel com todas as pessoas de Hunting e Inscrições para filtrar por headline, palavras-chave, tempo de experiência, senioridade, empresa e outros critérios, e mandar as escolhidas em lote para a próxima lista. Como e quando: a definir com o time.',
  'Ideia (em aberto)','b-neu'],
 ['Fase 9','Central de testes e integração com plataformas',
  'Aba Testes no menu com todos os testes, pessoas e resultados. Teste externo enviado pela plataforma integrada (ex.: Vora, DISC), com o resultado voltando sozinho para o card; teste de outra plataforma com resultado, parecer e arquivo, como hoje. Depende de a plataforma ter API. Validar primeiro com a Vora.',
  'Ideia (em aberto)','b-neu'],
 ['Fase 10','Integração com o financeiro e o comercial',
  '"Vagas para entrar": o app de contratos do financeiro sabe antes quando a proposta é enviada e assinada, e a vaga já nasce na plataforma.',
  'Ideia (em aberto)','b-neu'],
 ['Fase 11','API para outros sistemas',
  'Entrada e saída de dados com token e permissão, para Claude, ChatGPT e outros sistemas lerem e escreverem na plataforma.',
  'Planejada','b-neu']);

// Próximos passos, em ordem. O primeiro é o que está sendo feito ou o próximo a começar.
const PROXIMOS42=[
 ['Ajustes do teste da Bela e da Mari (semana de 14/12)','O que elas trouxerem depois de rodar uma vaga inteira. Inclui decidir como o card de quem desistiu aparece no Kanban (hoje: junto dos rejeitados, com a tag vermelha).'],
 ['Fase 6: banco único','Recrutei, plataforma anterior e SAM no servidor, sem duplicar. Combinado com a Gabu: depois do retorno da Bela e da Mari.']];
// Ficou para depois: pontos pequenos já conhecidos, sem data.
const DEPOIS42=[
 'Acesso pelo celular: por enquanto o ZeroTier gratuito (até 10 aparelhos: computadores, tablet da Paola e o celular da Gabu). Quando faltar aparelho, trocar o ZeroTier pelo Cloudflare Access (gratuito até 50 pessoas, nada instalado nos aparelhos; exige passar o DNS do pscontrata.com.br para a Cloudflare, copiando os registros do e-mail). Decisão da Gabu, 11/12. Na mesma troca, abrir só a entrada do hunting (/api/hunting) pelo Cloudflare Tunnel; até lá, a sessão de hunting roda numa máquina que está no ZeroTier (hoje a máquina virtual).',
 'Com duas abas da plataforma abertas, a extensão do LinkedIn pode criar a mesma pessoa duas vezes (a confirmar no uso).',
 'Vagas antigas sem SLA real aparecem como atrasadas.'];

cFases=function(){
  const fases=FASES.map(([f,t,d,s,b])=>`<div class="ann"><div class="h"><b style="color:var(--navy);font-size:13px">${f} · ${t}</b><span class="sp"></span><span class="badge ${b}">${s}</span></div><div>${d}</div></div>`).join('');
  const prox=PROXIMOS42.map(([t,d],i)=>`<li><b>${t}</b>${i===0?' <span class="badge b-duv">próximo</span>':''}<br><span class="muted">${d}</span></li>`).join('');
  const dep=DEPOIS42.map(t=>`<li>${t}</li>`).join('');
  return `<div class="panel"><h2>Fases do projeto</h2><div class="muted" style="margin:-4px 0 10px">Atualizado em ${FASES_ATUALIZADO42} (${APP_VERSAO}). Cada versão nova atualiza este quadro.</div>
  <div class="ann"><div class="h"><b style="color:var(--navy);font-size:13px">Próximos passos</b></div><ol class="fases42">${prox}</ol></div>
  ${fases}
  <div class="ann"><div class="h"><b style="color:var(--navy);font-size:13px">Ficou para depois</b></div><ul class="fases42">${dep}</ul></div></div>`;
};
