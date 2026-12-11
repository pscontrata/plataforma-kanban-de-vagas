/**
 * PS Vagas · Backend (v0.5) · começa pela página pública de inscrição.
 *
 * Este projeto Apps Script É o PS Vagas: hoje ele publica a página de inscrição; na Fase 3 o
 * sistema inteiro passa a morar aqui, lendo e gravando a MESMA planilha-base.
 * Assim, toda inscrição já nasce dentro da base do PS Vagas, sem planilha paralela.
 *
 * Planilha-base: "PS Vagas - Base de dados" (criada sozinha na 1ª execução), abas:
 *   - Vagas:  controle das vagas publicadas (código, título, local, modelo, contratação,
 *             descrição, inscrições abertas Sim/Não). Opcional: sem linha, vale o que vem no link.
 *   - Matriz: cada inscrição recebida (o PS Vagas importa daqui para a aba Matriz da vaga).
 * Currículos: pasta "PS Vagas - Currículos" no Drive de quem publicou.
 *
 * Regra fixa: o nome do cliente NUNCA aparece na página pública.
 * Publicar como App da Web: Executar como "Eu", acesso "Qualquer pessoa".
 */
const NOME_BASE = 'PS Vagas - Base de dados';
const NOME_PASTA = 'PS Vagas - Currículos';
const MAX_CV_MB = 5;
const TIPOS_CV = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const CAB = {
  Vagas: ['codigo_vaga', 'titulo', 'local', 'modelo_trabalho', 'tipo_contratacao', 'descricao', 'inscricoes_abertas'],
  Matriz: ['id', 'data_inscricao', 'codigo_vaga', 'titulo_vaga', 'nome', 'email', 'telefone', 'cidade', 'linkedin',
    'salario_atual', 'pretensao', 'curriculo_url', 'origem', 'status_matriz', 'consentimento_lgpd', 'importado_ps_vagas']
};

function doGet(e) {
  if (e && e.parameter && e.parameter.acao) return api_(e.parameter);   // chamadas do sistema PS Vagas (com token)
  const p = Object.assign({}, (e && e.parameter) || {});
  delete p.c; delete p.cliente;                                   // cliente nunca vai para a página
  const vg = vagaDaBase_(p.v);
  if (vg) { p.t = vg.titulo || p.t; p.l = vg.local || p.l; p.m = vg.modelo_trabalho || p.m; p.k = vg.tipo_contratacao || p.k; p.d = vg.descricao || p.d; }
  const t = HtmlService.createTemplateFromFile('Inscricao');
  t.p = p;
  t.fechada = !!(vg && /^n/i.test(String(vg.inscricoes_abertas || '')));
  return t.evaluate().setTitle('PS Contrata · ' + (p.t || 'Vaga')).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function enviar(d) {
  if (d.site) return { ok: true };                               // armadilha anti-robô
  const txt = x => String(x || '').trim().slice(0, 500);
  const cod = txt(d.vaga).replace(/\D/g, '').padStart(6, '0');
  const vg = vagaDaBase_(cod);
  if (vg && /^n/i.test(String(vg.inscricoes_abertas || ''))) throw new Error('As inscrições para esta vaga foram encerradas.');
  const nome = txt(d.nome), email = txt(d.email).toLowerCase();
  const tel = txt(d.telefone).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const li = normLi_(txt(d.linkedin));
  if (!nome || !email || !tel) throw new Error('Preencha nome, e-mail e telefone.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('E-mail inválido.');
  if (tel.length < 10) throw new Error('Telefone com DDD, por favor.');
  if (d.linkedin && !li) throw new Error('O link precisa ser de um perfil do LinkedIn (linkedin.com/in/...).');
  if (!li && !d.cv) throw new Error('Envie o link do LinkedIn, o currículo ou os dois.');
  if (!d.lgpd) throw new Error('É preciso aceitar o uso dos dados para o processo seletivo.');

  let linkCv = '';
  if (d.cv) {
    if (TIPOS_CV.indexOf(d.cv.tipo) < 0) throw new Error('Currículo em PDF ou Word, por favor.');
    const bytes = Utilities.base64Decode(d.cv.base64);
    if (bytes.length > MAX_CV_MB * 1024 * 1024) throw new Error('Currículo acima de ' + MAX_CV_MB + ' MB.');
    linkCv = pasta_().createFile(Utilities.newBlob(bytes, d.cv.tipo, 'PS' + cod + ' - ' + nome + ' - ' + txt(d.cv.nome))).getUrl();
  }
  const seguro = x => /^[=+\-@]/.test(String(x)) ? "'" + x : x;  // evita fórmula injetada
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    aba_('Matriz').appendRow([Utilities.getUuid(), new Date(), 'PS' + cod, txt(d.titulo), nome, email, tel, txt(d.cidade), li,
      txt(d.salario), txt(d.pretensao), linkCv, 'Página de inscrição', 'Candidato', 'Sim', 'Não'].map(seguro));
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function normLi_(u) {
  const m = String(u || '').match(/linkedin\.com\/in\/([^/?#\s]+)/i);
  return m ? 'https://www.linkedin.com/in/' + m[1] + '/' : '';
}
function vagaDaBase_(cod) {
  if (!cod) return null;
  const c = 'PS' + String(cod).replace(/\D/g, '').padStart(6, '0');
  const v = aba_('Vagas').getDataRange().getValues(), cab = v[0];
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][0]).replace(/\s|#/g, '').toUpperCase() === c) { const o = {}; cab.forEach((h, j) => o[h] = v[i][j]); return o; }
  }
  return null;
}
function base_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('BASE_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  const ss = SpreadsheetApp.create(NOME_BASE);
  props.setProperty('BASE_ID', ss.getId());
  return ss;
}
function aba_(nome) {
  const ss = base_();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    const primeira = ss.getSheets()[0];
    sh = (ss.getSheets().length === 1 && primeira.getLastRow() === 0 && !CAB[primeira.getName()]) ? primeira.setName(nome) : ss.insertSheet(nome);
    sh.appendRow(CAB[nome]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, CAB[nome].length).setFontWeight('bold');
  }
  return sh;
}
function pasta_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PASTA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const p = DriveApp.createFolder(NOME_PASTA);
  props.setProperty('PASTA_ID', p.getId());
  return p;
}
/** Rode uma vez no editor: autoriza e cria a base (abas Vagas e Matriz) e a pasta de currículos. */
function configurar() {
  aba_('Vagas'); aba_('Matriz');
  Logger.log('Base: ' + base_().getUrl());
  Logger.log('Currículos: ' + pasta_().getUrl());
}

// ===================== API do sistema PS Vagas (v0.3) =====================
// Só responde com o token certo. O token fica nas Propriedades do script (TOKEN_PS) e no PS Vagas.
const TOKEN_PADRAO = ''; // sem token no código: defina TOKEN_PS em Configurações do projeto › Propriedades do script
const PASTA_PROMPTS = '1KlDvOlKOA0A1XpvE2CwmAUdNdaWMS-TZ';
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function api_(q) {
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN_PS') || TOKEN_PADRAO;
  // v0.48: sem TOKEN_PS definido (ou curto demais), a API fica fechada para todos. Antes, propriedade apagada = token vazio aceito.
  if (!token || String(token).length < 20 || q.token !== token) return json_({ ok: false, erro: 'token' });
  try {
    if (q.acao === 'ping') return json_({ ok: true, versao: 'v0.6' });
    if (q.acao === 'statusVaga') return json_(statusVaga_(q));
    if (q.acao === 'listaPrompts') return json_(listaPrompts_());
    if (q.acao === 'prompt') return json_(promptVigente_(q.nome || 'Briefing de Candidato'));
    if (q.acao === 'agenda') return json_(agenda_(q));
    if (q.acao === 'inscricoes') return json_(inscricoes_(q));
    return json_({ ok: false, erro: 'acao' });
  } catch (err) { return json_({ ok: false, erro: String(err && err.message || err) }); }
}
/** Abre ou fecha as inscrições de uma vaga (linha na aba Vagas da base). */
function statusVaga_(q) {
  const cod = 'PS' + String(q.codigo || '').replace(/\D/g, '').padStart(6, '0');
  const sh = aba_('Vagas'), v = sh.getDataRange().getValues();
  const linha = [cod, q.titulo || '', q.local || '', q.modelo || '', q.contratacao || '', q.descricao || '', q.aberta === 'Sim' ? 'Sim' : 'Não'];
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    for (let i = 1; i < v.length; i++) {
      if (String(v[i][0]).replace(/\s|#/g, '').toUpperCase() === cod) { sh.getRange(i + 1, 1, 1, linha.length).setValues([linha]); return { ok: true, codigo: cod, aberta: linha[6] }; }
    }
    sh.appendRow(linha);
  } finally { lock.releaseLock(); }
  return { ok: true, codigo: cod, aberta: linha[6] };
}
/** Nome e versão de um prompt pelo título do documento. Aceita "Prompt Mestre de X - PS Contrata (v1.2)" e "Prompt · X · v1.2". */
function infoPrompt_(t) {
  let m = t.match(/^Prompt Mestre de (.+?) - PS Contrata \(v(\d+)\.(\d+)\)/i);
  if (!m) m = t.match(/^Prompt · (.+?) · v(\d+)\.(\d+)/i);
  if (!m || /OBSOLETO/i.test(t)) return null;
  return { nome: m[1].trim(), n: +m[2] * 1000 + +m[3], versao: 'v' + m[2] + '.' + m[3] };
}
const chave_ = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Versão mais alta de cada prompt da pasta PROMPTS PS (só documentos Google, sem [OBSOLETO]). */
function promptsDaPasta_() {
  const it = DriveApp.getFolderById(PASTA_PROMPTS).getFiles(), melhor = {};
  while (it.hasNext()) {
    const f = it.next();
    if (f.getMimeType() !== MimeType.GOOGLE_DOCS) continue;
    const i = infoPrompt_(f.getName()); if (!i) continue;
    const k = chave_(i.nome);
    if (!melhor[k] || i.n > melhor[k].n) melhor[k] = { nome: i.nome, n: i.n, versao: i.versao, id: f.getId(), titulo: f.getName() };
  }
  return melhor;
}
/** Lista de prompts disponíveis na pasta (nome e versão vigente). */
function listaPrompts_() {
  const m = promptsDaPasta_();
  return { ok: true, prompts: Object.keys(m).map(k => ({ nome: m[k].nome, versao: m[k].versao })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) };
}
/** Lê a versão vigente (maior número, sem [OBSOLETO]) de um prompt da pasta PROMPTS PS e devolve só a PARTE A (ou o texto todo, se não houver partes). */
function promptVigente_(nome) {
  const melhor = promptsDaPasta_()[chave_(nome)];
  if (!melhor) return { ok: false, erro: 'prompt não encontrado' };
  const tx = DocumentApp.openById(melhor.id).getBody().getText();
  const ini = tx.search(/PARTE A\s*[—–-]/i), fim = tx.search(/PARTE B\s*[—–-]/i);
  let parteA = ini >= 0 ? tx.slice(ini, fim > ini ? fim : undefined) : tx;
  parteA = parteA.replace(/^PARTE A[^\n]*\n/i, '').replace(/_{5,}\s*$/, '').trim();
  return { ok: true, versao: melhor.versao, docId: melhor.id, nome: melhor.titulo, texto: parteA };
}
/** Inscrições recebidas pela página (aba Matriz). Só leitura: o PS Vagas não altera a base. Filtra por código da vaga se vier. */
function inscricoes_(q) {
  const v = aba_('Matriz').getDataRange().getValues(), cab = v[0], itens = [];
  const cod = q.codigo ? 'PS' + String(q.codigo).replace(/\D/g, '').padStart(6, '0') : '';
  for (let i = 1; i < v.length; i++) {
    const o = {};
    cab.forEach((h, j) => { const x = v[i][j]; o[h] = x instanceof Date ? Utilities.formatDate(x, 'America/Sao_Paulo', "yyyy-MM-dd'T'HH:mm:ss") : String(x); });
    if (cod && o.codigo_vaga !== cod) continue;
    itens.push(o);
  }
  return { ok: true, itens: itens };
}
/** Agenda Google das recrutadoras (só e-mails @pscontrata.com.br cujas agendas estão compartilhadas com quem publicou). */
function agenda_(q) {
  const emails = String(q.emails || '').split(',').map(e => e.trim().toLowerCase()).filter(e => /^[\w.+-]+@pscontrata\.com\.br$/.test(e)).slice(0, 8);
  const de = new Date(q.de), ate = new Date(q.ate);
  if (isNaN(de) || isNaN(ate) || ate - de > 62 * 864e5) return { ok: false, erro: 'período inválido' };
  const eventos = [], semAcesso = [];
  emails.forEach(em => {
    const cal = CalendarApp.getCalendarById(em);
    if (!cal) { semAcesso.push(em); return; }
    cal.getEvents(de, ate).forEach(ev => {
      const dia = ev.isAllDayEvent();
      const fmt = d => Utilities.formatDate(d, 'America/Sao_Paulo', dia ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss");
      eventos.push({ email: em, titulo: ev.getTitle() || 'Ocupado', inicio: fmt(dia ? ev.getAllDayStartDate() : ev.getStartTime()), fim: fmt(dia ? ev.getAllDayEndDate() : ev.getEndTime()), diaTodo: dia });
    });
  });
  return { ok: true, eventos, semAcesso };
}
/** Rode uma vez no editor depois de atualizar o código: autoriza a leitura dos Docs de prompt e das agendas. */
function autorizar() {
  Logger.log(JSON.stringify(promptVigente_('Briefing de Candidato')).slice(0, 200));
  const hoje = new Date(), fim = new Date(hoje.getTime() + 7 * 864e5);
  Logger.log(JSON.stringify(agenda_({ emails: Session.getActiveUser().getEmail(), de: hoje.toISOString(), ate: fim.toISOString() })).slice(0, 200));
}
