/**
 * Receptor de inscrições da Plataforma Kanban de Vagas (v2, 10/12/2026; v1 no mesmo dia).
 *
 * Por que existe: a plataforma fica fechada na rede privada da PS, então o candidato não chega nela.
 * A página pública (GitHub Pages, trabalhe.pscontrata.com.br) manda a inscrição para cá; o servidor da
 * plataforma busca as inscrições novas a cada 5 minutos e coloca a pessoa na vaga. Nenhuma porta do
 * servidor abre para a internet.
 *
 * Onde publicar: numa conta Google da PS que NÃO seja de uma pessoa (a plataforma não pode depender de
 * ninguém). Como: ver README.md desta pasta.
 *
 * O que guarda, na conta que publicou:
 *   - planilha "Plataforma Kanban - Inscrições recebidas": aba Vagas (as vagas abertas que o servidor
 *     manda, só com o que pode ser público) e aba Inscricoes (cada candidatura recebida);
 *   - pasta "Plataforma Kanban - Currículos": o arquivo até o servidor buscar; depois vai para a lixeira;
 *   - pasta "Plataforma Kanban - Backups" (v2): a cópia diária do banco que o servidor manda, fora da VPS.
 *     Guarda os 30 últimos dias e o do dia 1 de cada um dos últimos 12 meses. Ninguém lê os backups por aqui:
 *     a API só recebe e lista nome e tamanho. Para restaurar, baixe o arquivo do Drive (README).
 *
 * Regras: o nome do cliente nunca chega aqui; só recebe inscrição de vaga que está na aba Vagas (aberta);
 * armadilha anti-robô; LinkedIn ou currículo obrigatório; aceite da LGPD; nada de segredo no código
 * (a chave do servidor fica nas Propriedades do script, gravada pelo próprio servidor no primeiro contato).
 */
const NOME_BASE = 'Plataforma Kanban - Inscrições recebidas';
const NOME_PASTA = 'Plataforma Kanban - Currículos';
const MAX_CV = 5 * 1024 * 1024;
const TIPOS_CV = {
  'application/pdf': 'pdf', 'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
};
const CAB = {
  Vagas: ['codigo', 'titulo', 'local', 'modelo', 'contratacao', 'descricao', 'atualizado_em', 'area', 'lista'],
  Inscricoes: ['id', 'recebida_em', 'codigo_vaga', 'titulo_vaga', 'nome', 'email', 'telefone', 'cidade', 'linkedin',
    'salario', 'pretensao', 'cv_id', 'cv_nome', 'cv_tipo', 'lgpd', 'importada_em']
};
const POR_LOTE = 5;              // inscrições entregues ao servidor por chamada (com o currículo junto)
const PRAZO_REGISTRO_H = 48;     // depois de configurar(), o servidor tem este prazo para gravar a chave dele
const NOME_BACKUPS = 'Plataforma Kanban - Backups';
const MAX_BACKUP = 35 * 1024 * 1024;   // o Google aceita uns 50 MB por envio; em base64 o arquivo cresce um terço
const NOME_BACKUP_OK = /^kanban_(\d{4})-(\d{2})-(\d{2})\.dump$/;
const GUARDA_DIARIOS = 30, GUARDA_MENSAIS = 12;

// ---------- Entrada ----------
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.acao === 'vaga') return json_(vagaPublica_(p.v));
  if (p.acao === 'lista') return json_(listaPublica_());
  return json_({ ok: true, servico: 'receptor de inscrições', versao: 'v2' });
}

function doPost(e) {
  let d;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return json_({ ok: false, erro: 'Pedido inválido.' }); }
  try {
    if (d && d.acao) return json_(api_(d));
    return json_(receber_(d || {}));
  } catch (err) {
    return json_({ ok: false, erro: String((err && err.message) || err) });
  }
}

// ---------- Página pública ----------
const codigo_ = v => String(v || '').replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);
const txt_ = (x, n) => String(x == null ? '' : x).trim().slice(0, n || 500);

/** Dados públicos da vaga, só se ela estiver aberta (na aba Vagas). */
function vagaPublica_(v) {
  const vg = vagaAberta_(codigo_(v));
  if (!vg) return { ok: true, aberta: false };
  return { ok: true, aberta: true, titulo: vg.titulo, local: vg.local, modelo: vg.modelo, contratacao: vg.contratacao, descricao: vg.descricao };
}
function vagaAberta_(cod) {
  if (!cod) return null;
  const v = aba_('Vagas').getDataRange().getValues(), cab = v[0];
  for (let i = 1; i < v.length; i++) {
    if (codigo_(v[i][0]) === cod) { const o = {}; cab.forEach((h, j) => o[h] = String(v[i][j])); return o; }
  }
  return null;
}

/** v2: vagas que a recrutadora marcou para aparecer na lista da página (só os campos públicos, sem descrição). */
function listaPublica_() {
  const v = aba_('Vagas').getDataRange().getValues(), cab = v[0], c = n => cab.indexOf(n), vagas = [];
  if (c('lista') < 0) return { ok: true, vagas: [] };
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][c('lista')]) !== 'sim' || !codigo_(v[i][0])) continue;
    vagas.push({ codigo: String(v[i][0]), titulo: String(v[i][c('titulo')]), area: String(v[i][c('area')] || ''),
      local: String(v[i][c('local')]), modelo: String(v[i][c('modelo')]), contratacao: String(v[i][c('contratacao')]) });
  }
  vagas.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  return { ok: true, vagas: vagas };
}

/** Candidatura vinda da página. */
function receber_(d) {
  if (d.site) return { ok: true };                                   // armadilha anti-robô: finge que deu certo
  const cod = codigo_(d.vaga), vg = vagaAberta_(cod);
  if (!vg) throw new Error('As inscrições para esta vaga foram encerradas.');
  const nome = txt_(d.nome, 200), email = txt_(d.email, 200).toLowerCase();
  const tel = txt_(d.telefone, 40).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  const li = normLi_(txt_(d.linkedin));
  if (!nome || !email || !tel) throw new Error('Preencha nome, e-mail e telefone.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('E-mail inválido.');
  if (tel.length < 10) throw new Error('Telefone com DDD, por favor.');
  if (txt_(d.linkedin) && !li) throw new Error('O link precisa ser de um perfil do LinkedIn (linkedin.com/in/...).');
  if (!li && !(d.cv && d.cv.base64)) throw new Error('Envie o link do LinkedIn, o currículo ou os dois.');
  if (d.lgpd !== true) throw new Error('É preciso aceitar o uso dos dados para o processo seletivo.');

  // mesmo e-mail na mesma vaga em 10 minutos: é clique repetido, não grava de novo
  const cache = CacheService.getScriptCache(), chave = 'i' + cod + ':' + Utilities.base64EncodeWebSafe(email).slice(0, 200);
  if (cache.get(chave)) return { ok: true };

  let cvId = '', cvNome = '', cvTipo = '';
  if (d.cv && d.cv.base64) {
    const bytes = Utilities.base64Decode(String(d.cv.base64));
    if (bytes.length > MAX_CV) throw new Error('Currículo acima de 5 MB.');
    cvNome = txt_(d.cv.nome, 150).replace(/[\\/:*?"<>|\r\n]/g, '_') || 'curriculo';
    cvTipo = tipoPeloConteudo_(bytes, cvNome);
    if (!cvTipo) throw new Error('Currículo em PDF ou Word, por favor.');
    cvId = pasta_().createFile(Utilities.newBlob(bytes, cvTipo, 'PS' + cod + ' - ' + cvNome)).getId();
  }
  const seguro = x => /^[=+\-@]/.test(String(x)) ? "'" + x : x;      // evita fórmula injetada na planilha
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    aba_('Inscricoes').appendRow([Utilities.getUuid(), new Date(), cod, vg.titulo, nome, email, tel, txt_(d.cidade, 120), li,
      txt_(d.salario, 120), txt_(d.pretensao, 120), cvId, cvNome, cvTipo, 'Sim', ''].map(seguro));
  } finally { lock.releaseLock(); }
  cache.put(chave, '1', 600);
  return { ok: true };
}

function normLi_(u) {
  const m = String(u || '').match(/linkedin\.com\/in\/([^/?#\s]+)/i);
  return m ? 'https://www.linkedin.com/in/' + m[1] + '/' : '';
}
/** Tipo do arquivo pelo conteúdo (não pelo que o navegador diz). */
function tipoPeloConteudo_(b, nome) {
  const h = i => (b[i] + 256) % 256;
  if (b.length >= 4 && h(0) === 0x25 && h(1) === 0x50 && h(2) === 0x44 && h(3) === 0x46) return 'application/pdf';
  if (b.length >= 8 && h(0) === 0xD0 && h(1) === 0xCF && h(2) === 0x11 && h(3) === 0xE0 && /\.doc$/i.test(nome)) return 'application/msword';
  if (b.length >= 4 && h(0) === 0x50 && h(1) === 0x4B && h(2) === 3 && h(3) === 4 && /\.docx$/i.test(nome)) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return '';
}

// ---------- API do servidor da plataforma (com a chave) ----------
function api_(d) {
  const props = PropertiesService.getScriptProperties();
  const chave = props.getProperty('CHAVE_SERVIDOR');
  if (d.acao === 'registrar') {                                       // primeiro contato: o servidor grava a chave dele
    if (chave) return { ok: chave === d.chave, erro: chave === d.chave ? undefined : 'chave' };
    const em = Number(props.getProperty('CONFIGURADO_EM') || 0);
    if (!em || Date.now() - em > PRAZO_REGISTRO_H * 3600e3) return { ok: false, erro: 'prazo: rode configurar() de novo' };
    if (!/^[A-Za-z0-9_-]{32,128}$/.test(String(d.chave || ''))) return { ok: false, erro: 'chave inválida' };
    props.setProperty('CHAVE_SERVIDOR', d.chave);
    return { ok: true, registrado: true };
  }
  if (!chave || d.chave !== chave) return { ok: false, erro: 'chave' };
  if (d.acao === 'ping') return { ok: true, versao: 'v2' };
  if (d.acao === 'vagas') return gravarVagas_(d.vagas);
  if (d.acao === 'novas') return novas_();
  if (d.acao === 'marcar') return marcar_(d.ids);
  if (d.acao === 'backup') return guardarBackup_(d);
  if (d.acao === 'backups') return { ok: true, arquivos: listaBackups_().map(f => ({ nome: f.getName(), tamanho: f.getSize(), em: f.getDateCreated().toISOString() })) };
  return { ok: false, erro: 'acao' };
}

/** Substitui a lista de vagas abertas (o servidor manda todas a cada 5 minutos). */
function gravarVagas_(lista) {
  if (!Array.isArray(lista) || lista.length > 500) return { ok: false, erro: 'lista inválida' };
  const agora = new Date();
  const linhas = lista.map(x => [String(x.codigo || '').replace(/[^\d.]/g, '').slice(0, 14),   // guarda como a plataforma mostra (129.1); a busca compara só os dígitos
     txt_(x.titulo, 200), txt_(x.local, 200), txt_(x.modelo, 60), txt_(x.contratacao, 60), txt_(x.descricao, 20000), agora, txt_(x.area, 60), x.lista === true ? 'sim' : ''])
    .filter(l => codigo_(l[0]) && l[1]);
  const sh = aba_('Vagas'), lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    sh.getRange(1, 1, 1, CAB.Vagas.length).setValues([CAB.Vagas]).setFontWeight('bold');   // v2 acrescentou colunas
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, CAB.Vagas.length).clearContent();
    if (linhas.length) { sh.getRange(2, 1, linhas.length, 1).setNumberFormat('@'); sh.getRange(2, 1, linhas.length, CAB.Vagas.length).setValues(linhas); }
  } finally { lock.releaseLock(); }
  return { ok: true, vagas: linhas.length };
}

/** Inscrições ainda não buscadas, com o currículo junto (em base64). */
function novas_() {
  const v = aba_('Inscricoes').getDataRange().getValues(), cab = v[0], itens = [];
  const col = n => cab.indexOf(n);
  let restam = 0;
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][col('importada_em')])) continue;
    if (itens.length >= POR_LOTE) { restam++; continue; }
    const o = {};
    cab.forEach((h, j) => { const x = v[i][j]; o[h] = x instanceof Date ? x.toISOString() : String(x).replace(/^'/, ''); });
    if (o.cv_id) {
      try { o.cv_base64 = Utilities.base64Encode(DriveApp.getFileById(o.cv_id).getBlob().getBytes()); }
      catch (e) { o.cv_erro = 'currículo não encontrado'; }
    }
    itens.push(o);
  }
  return { ok: true, itens: itens, restam: restam };
}

/** O servidor confirma o que já gravou: marca a data e manda o currículo para a lixeira (ele já está no servidor). */
function marcar_(ids) {
  if (!Array.isArray(ids) || !ids.length) return { ok: true, marcadas: 0 };
  const quer = {}; ids.slice(0, 100).forEach(x => quer[String(x)] = 1);
  const sh = aba_('Inscricoes'), v = sh.getDataRange().getValues(), cab = v[0];
  const cId = cab.indexOf('id'), cImp = cab.indexOf('importada_em'), cCv = cab.indexOf('cv_id');
  let n = 0;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    for (let i = 1; i < v.length; i++) {
      if (!quer[String(v[i][cId])] || String(v[i][cImp])) continue;
      sh.getRange(i + 1, cImp + 1).setValue(new Date()); n++;
      if (v[i][cCv]) { try { DriveApp.getFileById(String(v[i][cCv])).setTrashed(true); } catch (e) {} }
    }
  } finally { lock.releaseLock(); }
  return { ok: true, marcadas: n };
}

// ---------- Backup do banco (v2) ----------
/** Guarda a cópia do banco que o servidor manda. Mesmo nome de novo (reenvio) substitui o anterior. */
function guardarBackup_(d) {
  const nome = String(d.nome || '');
  if (!NOME_BACKUP_OK.test(nome)) return { ok: false, erro: 'nome do arquivo inválido' };
  const bytes = Utilities.base64Decode(String(d.base64 || ''));
  if (!bytes.length) return { ok: false, erro: 'arquivo vazio' };
  if (bytes.length > MAX_BACKUP) return { ok: false, erro: 'arquivo grande demais para o receptor' };
  // confere se chegou inteiro (o servidor manda o SHA-256 do arquivo)
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('');
  if (hash !== String(d.sha256 || '').toLowerCase()) return { ok: false, erro: 'o arquivo chegou diferente do enviado' };
  const pasta = pastaBackups_(), lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const it = pasta.getFilesByName(nome); while (it.hasNext()) it.next().setTrashed(true);
    const arq = pasta.createFile(Utilities.newBlob(bytes, 'application/octet-stream', nome));
    // guarda 30 diários e o do dia 1 dos últimos 12 meses; o resto vai para a lixeira do Drive (fica 30 dias lá)
    const todos = listaBackups_().sort((a, b) => a.getName() < b.getName() ? 1 : -1);
    let mensais = 0;
    todos.forEach((f, i) => {
      if (i < GUARDA_DIARIOS) return;
      if (NOME_BACKUP_OK.exec(f.getName())[3] === '01' && ++mensais <= GUARDA_MENSAIS) return;
      f.setTrashed(true);
    });
    return { ok: true, id: arq.getId(), tamanho: bytes.length, guardados: listaBackups_().length };
  } finally { lock.releaseLock(); }
}
function listaBackups_() {
  const r = [], it = pastaBackups_().getFiles();
  while (it.hasNext()) { const f = it.next(); if (NOME_BACKUP_OK.test(f.getName())) r.push(f); }
  return r;
}
function pastaBackups_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('PASTA_BACKUPS_ID');
  if (id) { try { const p = DriveApp.getFolderById(id); if (!p.isTrashed()) return p; } catch (e) {} }
  const p = DriveApp.createFolder(NOME_BACKUPS);
  props.setProperty('PASTA_BACKUPS_ID', p.getId());
  return p;
}

// ---------- Planilha e pasta ----------
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function base_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('BASE_ID');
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
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('PASTA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const p = DriveApp.createFolder(NOME_PASTA);
  props.setProperty('PASTA_ID', p.getId());
  return p;
}

/**
 * Rode UMA vez no editor, antes de implantar: autoriza, cria a planilha e a pasta e abre o prazo de 48 horas
 * para o servidor da plataforma se apresentar. Rodar de novo só reabre o prazo se ainda não houver chave.
 */
function configurar() {
  aba_('Vagas'); aba_('Inscricoes'); pasta_(); pastaBackups_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CHAVE_SERVIDOR')) props.setProperty('CONFIGURADO_EM', String(Date.now()));
  Logger.log('Planilha: ' + base_().getUrl());
  Logger.log('Currículos: ' + pasta_().getUrl());
  Logger.log('Backups: ' + pastaBackups_().getUrl());
  Logger.log(props.getProperty('CHAVE_SERVIDOR') ? 'O servidor da plataforma já está registrado.' : 'Pronto. Agora implante como App da Web (ver README).');
}

/** Se um dia precisar trocar o servidor: apaga a chave e reabre o prazo de 48 horas. */
function trocarServidor() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('CHAVE_SERVIDOR');
  props.setProperty('CONFIGURADO_EM', String(Date.now()));
  Logger.log('Chave apagada. O servidor da plataforma se registra de novo no próximo contato (até 48 horas).');
}
