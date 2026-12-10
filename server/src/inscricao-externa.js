// Inscrições pela página pública (v0.44, 10/12/2026).
// A plataforma fica fechada na rede privada, então o candidato se inscreve numa página do GitHub Pages
// (pagina-inscricao/) que entrega a candidatura ao receptor do Apps Script (backend/receptor-inscricoes/).
// A cada 5 minutos este servidor:
//   1. manda ao receptor a lista de vagas abertas, só com o que pode ser público (nunca o cliente);
//   2. busca as inscrições novas, com o currículo, e coloca cada pessoa na vaga (mesma gravação da página do servidor);
//   3. confirma ao receptor o que gravou (lá o currículo vai para a lixeira).
// Tudo sai deste servidor: nenhuma porta abre para a internet.
//
// Chave: no primeiro contato o servidor gera uma chave aleatória e grava no receptor (que só aceita isso nas
// 48 horas depois de configurar()). Aqui ela fica cifrada na tabela integracoes, que nunca vai para a tela.
// O endereço do receptor é colado pela Master em Configurações › Integrações; não depende de ninguém mexer no servidor.
//
// GET  /api/inscricao-externa            situação (Master)
// POST /api/inscricao-externa            { url } grava o endereço do receptor e já conecta (Master)
// POST /api/inscricao-externa/rodar      busca agora (Master)
//
// Backup fora da VPS (v0.46): o backup diário (deploy/backup.sh) chama src/enviar-backup.js, que usa enviarBackup()
// para mandar o arquivo ao mesmo receptor. Ele guarda numa pasta do Drive da conta da PS que publicou o receptor.
import crypto from 'node:crypto';
import { config } from './config.js';
import { cifrar, decifrar } from './drive.js';
import { aberta, entrarNaVaga, validar } from './inscricao.js';

const NOME = 'receptor-inscricoes';
const NOME_BACKUP = 'backup-externo';
const URL_VALIDA = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+\/|macros\/)s\/[\w-]{20,200}\/exec$/;
const MAX_LOTES = 20;   // por rodada: 20 lotes de 5 inscrições

const ehMaster = ctx => ctx.real.perfil === 'Master' && ctx.real.id === ctx.usuario.id;   // "Ver como" não mexe aqui
const erroPublico = (status, msg) => Object.assign(new Error(msg), { statusCode: status, publico: true });

export function criarReceptor({ banco, buscar = fetch, log = console }) {
  let situacao = { url: '', ligado: false };   // o que /api/saude precisa saber, sem ir ao banco

  async function ler() {
    const r = await banco.query('select dados, segredo from integracoes where nome = $1', [NOME]);
    return r.rows[0] || { dados: {}, segredo: null };
  }
  async function lerBackup() {
    const r = await banco.query('select dados from integracoes where nome = $1', [NOME_BACKUP]);
    return r.rows[0]?.dados || {};
  }
  async function salvar(dados, segredo, quem = 'servidor') {
    await banco.query(`insert into integracoes (nome, dados, segredo, atualizado_por) values ($1, $2, $3, $4)
      on conflict (nome) do update set dados = excluded.dados, segredo = excluded.segredo, atualizado_em = now(), atualizado_por = excluded.atualizado_por`,
      [NOME, dados, segredo, quem]);
    situacao = { url: dados.url || '', ligado: !!(dados.url && segredo) };
  }
  async function chamar(url, corpo) {
    const r = await buscar(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corpo),
      redirect: 'follow', signal: AbortSignal.timeout(90_000) });
    if (!r.ok) throw new Error(`o receptor respondeu ${r.status}`);
    const j = await r.json().catch(() => null);
    if (!j) throw new Error('o receptor não respondeu em JSON (o endereço está certo e implantado para "Qualquer pessoa"?)');
    return j;
  }

  // Vagas abertas, só com os campos públicos (as mesmas regras da página do servidor)
  async function vagasAbertas() {
    const r = await banco.query('select dados from vagas where excluido_em is null');
    const lista = [];
    for (const { dados: v } of r.rows) {
      if (!v || v.codigo == null || !(await aberta(banco, v))) continue;
      const pub = v.pub || {};
      lista.push({ codigo: String(v.codigo), titulo: v.titulo || '', local: pub.local ? v.local || '' : '', modelo: pub.modelo ? v.modeloTrabalho || '' : '',
        contratacao: pub.contratacao ? v.tipoContratacao || '' : '', descricao: v.descricao || '',
        // v0.46: só aparece na lista da página quem a recrutadora marcou; a área ajuda o candidato a filtrar
        lista: !!pub.lista, area: pub.lista ? v.segmento || '' : '' });
    }
    return lista;
  }
  // vaga pelo código só com dígitos (o receptor guarda assim: 129.1 vira 1291)
  async function vagaPorDigitos(cod) {
    const n = String(cod || '').replace(/\D/g, '').replace(/^0+/, '');
    if (!n) return null;
    const r = await banco.query(`select id, dados from vagas where excluido_em is null
      and ltrim(regexp_replace(coalesce(dados->>'codigo',''), '\\D', '', 'g'), '0') = $1 order by criado_em limit 1`, [n]);
    return r.rows[0] || null;
  }

  // Uma inscrição vinda do receptor: guarda em "inscricoes" e a pessoa entra na vaga. Devolve true se pode marcar como buscada.
  async function gravarUma(it) {
    const externoId = String(it.id || '');
    if (!externoId) return false;
    const ja = await banco.query(`select 1 from inscricoes where dados->>'externoId' = $1 limit 1`, [externoId]);
    if (ja.rows.length) return true;                                   // já gravada numa rodada anterior
    const v = await vagaPorDigitos(it.codigo_vaga);
    const base = { nome: it.nome, email: it.email, telefone: it.telefone, cidade: it.cidade, linkedin: it.linkedin,
      salario: it.salario, pretensao: it.pretensao, lgpd: true };
    let insc, aviso = '';
    try { insc = validar({ ...base, cv: it.cv_base64 ? { nome: it.cv_nome, base64: it.cv_base64 } : null }); }
    catch (e) {
      try { insc = validar(base); aviso = 'currículo recusado: ' + e.message; }   // sem o currículo ainda é uma inscrição válida
      catch (e2) { insc = null; aviso = e2.message; }
    }
    const id = crypto.randomUUID();
    const extra = { externoId, recebidaEm: it.recebida_em || null, origem: 'Página pública de inscrição', codigoVaga: v ? v.dados.codigo : it.codigo_vaga,
      tituloVaga: v ? v.dados.titulo : it.titulo_vaga, lgpd: true, ...(aviso ? { aviso } : {}), ...(it.cv_erro ? { avisoCv: it.cv_erro } : {}) };
    if (!insc || !v) {
      // nada se perde: fica guardada sem entrar na vaga (vaga apagada ou dados que não passam na validação)
      await banco.query('insert into inscricoes (id, vaga_id, dados) values ($1,$2,$3)',
        [id, v ? v.id : '', { ...base, ...extra, aviso: aviso || 'vaga não encontrada' }]);
      log.warn({ inscricao: id, vaga: it.codigo_vaga }, 'inscrição externa guardada sem entrar na vaga');
      return true;
    }
    const { cv, ...dados } = insc;
    await banco.query('insert into inscricoes (id, vaga_id, dados, curriculo, curriculo_tipo, curriculo_nome) values ($1,$2,$3,$4,$5,$6)',
      [id, v.id, { ...dados, ...extra }, cv?.buf ?? null, cv?.tipo ?? null, cv?.nome ?? null]);
    const candId = await entrarNaVaga(banco, v.id, insc, id);
    if (candId) await banco.query('update inscricoes set candidato_id = $2 where id = $1', [id, candId]);
    log.info({ inscricao: id, vaga: v.id }, 'inscrição externa recebida');
    return true;
  }

  let rodando = null;
  async function rodar() {
    if (rodando) return rodando;
    rodando = (async () => {
      const reg = await ler(), dados = { ...(reg.dados || {}) };
      if (!dados.url) { situacao = { url: '', ligado: false }; return { ligado: false }; }
      let segredo = reg.segredo, chave;
      try {
        if (!segredo) {
          chave = crypto.randomBytes(32).toString('base64url');
          const j = await chamar(dados.url, { acao: 'registrar', chave });
          if (!j.ok) throw new Error(j.erro === 'chave' ? 'o receptor já tem a chave de outro servidor (rode trocarServidor() no Apps Script)'
            : j.erro && /prazo/.test(j.erro) ? 'o prazo para conectar acabou: rode configurar() de novo no Apps Script' : 'o receptor recusou a conexão: ' + (j.erro || '?'));
          segredo = cifrar(chave); dados.registradoEm = new Date().toISOString();
          await salvar(dados, segredo);
        } else chave = decifrar(segredo);

        const vagas = await vagasAbertas();
        const jv = await chamar(dados.url, { acao: 'vagas', chave, vagas });
        if (!jv.ok) throw new Error(jv.erro === 'chave' ? 'a chave não confere com a do receptor' : 'vagas: ' + (jv.erro || '?'));
        let recebidas = 0;
        for (let lote = 0; lote < MAX_LOTES; lote++) {
          const jn = await chamar(dados.url, { acao: 'novas', chave });
          if (!jn.ok) throw new Error('novas: ' + (jn.erro || '?'));
          const prontas = [];
          for (const it of jn.itens || []) { if (await gravarUma(it)) prontas.push(it.id); }
          if (prontas.length) await chamar(dados.url, { acao: 'marcar', chave, ids: prontas });
          recebidas += prontas.length;
          if (!jn.restam || !(jn.itens || []).length) break;
        }
        Object.assign(dados, { ultimaVez: new Date().toISOString(), ultimoErro: null, vagasAbertas: vagas.length,
          recebidasTotal: (dados.recebidasTotal || 0) + recebidas, ultimasRecebidas: recebidas });
        await salvar(dados, segredo);
        return { ligado: true, vagas: vagas.length, recebidas };
      } catch (e) {
        log.warn({ err: e.message }, 'receptor de inscrições');
        Object.assign(dados, { ultimoErro: String(e.message || e).slice(0, 300), ultimoErroEm: new Date().toISOString() });
        await salvar(dados, segredo);
        return { ligado: !!segredo, erro: dados.ultimoErro };
      }
    })();
    try { return await rodando; } finally { rodando = null; }
  }

  // Manda o arquivo de backup do banco ao receptor (pasta do Drive da conta da PS). Grava o resultado para a tela.
  async function enviarBackup(nome, buf) {
    // a situação fica num registro próprio: a busca de inscrições (a cada 5 min, outro processo) não apaga
    const reg = await ler(), dados = reg.dados || {}, antes = await lerBackup();
    const registrar = b => banco.query(`insert into integracoes (nome, dados, atualizado_por) values ($1, $2, 'servidor')
      on conflict (nome) do update set dados = excluded.dados, atualizado_em = now(), atualizado_por = excluded.atualizado_por`, [NOME_BACKUP, { ...antes, ...b }]);
    try {
      if (!dados.url || !reg.segredo) throw new Error('o receptor não está conectado (Configurações › Integrações)');
      const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
      const j = await chamar(dados.url, { acao: 'backup', chave: decifrar(reg.segredo), nome, sha256, base64: buf.toString('base64') });
      if (!j.ok) throw new Error(j.erro === 'acao' ? 'o receptor está numa versão antiga: publique a versão nova do Apps Script (README do receptor)'
        : j.erro === 'chave' ? 'a chave não confere com a do receptor' : String(j.erro || '?'));
      await registrar({ ultimo: nome, em: new Date().toISOString(), tamanho: buf.length, guardados: j.guardados ?? null, erro: null, erroEm: null });
      return { ok: true, guardados: j.guardados };
    } catch (e) {
      const erro = String(e.message || e).slice(0, 300);
      await registrar({ erro, erroEm: new Date().toISOString() });
      return { ok: false, erro };
    }
  }

  async function iniciar() { try { const r = await ler(); situacao = { url: r.dados?.url || '', ligado: !!(r.dados?.url && r.segredo) }; } catch {} }

  async function rotas(api) {
    const exigeMaster = req => { if (!ehMaster(req.ctx)) throw erroPublico(403, 'Só a Master mexe no receptor de inscrições.'); };
    const mostrar = async () => {
      const r = await ler(), d = r.dados || {}, bk = await lerBackup();
      return { url: d.url || '', pagina: config.paginaInscricao, conectado: !!r.segredo, registradoEm: d.registradoEm || null,
        ultimaVez: d.ultimaVez || null, ultimoErro: d.ultimoErro || null, ultimoErroEm: d.ultimoErroEm || null,
        vagasAbertas: d.vagasAbertas ?? null, recebidasTotal: d.recebidasTotal || 0, backup: bk.ultimo || bk.erro ? bk : null };
    };
    api.get('/api/inscricao-externa', async req => { exigeMaster(req); return mostrar(); });
    api.post('/api/inscricao-externa', async req => {
      exigeMaster(req);
      const url = String(req.body?.url || '').trim();
      if (url && !URL_VALIDA.test(url)) throw erroPublico(400, 'Cole o endereço do App da Web do Apps Script (começa com https://script.google.com/ e termina em /exec).');
      const r = await ler(), d = { ...(r.dados || {}) };
      const trocou = url !== (d.url || '');
      d.url = url;
      if (trocou) { delete d.registradoEm; delete d.ultimoErro; delete d.ultimaVez; }
      await salvar(d, trocou ? null : r.segredo, req.ctx.real.id);   // receptor novo: chave nova
      if (url) await rodar();
      return mostrar();
    });
    api.post('/api/inscricao-externa/rodar', async req => { exigeMaster(req); await rodar(); return mostrar(); });
  }

  return { rodar, rotas, iniciar, enviarBackup, get situacao() { return situacao; } };
}
