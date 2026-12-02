// Captura LinkedIn · botão dentro do perfil + painel para escolher a vaga e conferir os dados.
(function () {
  if (window.__psxPainel) return; window.__psxPainel = true;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ehPerfil = () => /^\/in\/[^/]+\/?$/.test(location.pathname);
  let host, root, dados = null, estado = 'fechado', prog = {}, nomeSis = 'PS Vagas', aviso = '';

  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}
  .tab{position:fixed;right:0;top:38%;z-index:2147483000;background:#0C3664;color:#fff;border:0;border-radius:10px 0 0 10px;padding:12px 9px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:.04em}
  .tab:hover{background:#006DC7}
  .tab .plus{font-size:20px;line-height:1}
  .tab .v{writing-mode:vertical-rl;transform:rotate(180deg)}
  .pn{position:fixed;top:0;right:0;bottom:0;width:440px;max-width:100vw;z-index:2147483001;background:#F9F8F4;color:#24272B;box-shadow:-8px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;font-size:13px}
  .hd{background:#0C3664;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}
  .hd b{font-size:14px;letter-spacing:.03em}.hd span{opacity:.75;font-size:11.5px}.hd .x{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}
  .bd{padding:12px 14px 90px;overflow-y:auto;flex:1}
  .ft{position:absolute;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #E3E0D6;padding:10px 14px;display:flex;gap:8px;align-items:center}
  label{display:block;font-size:10.5px;font-weight:700;color:#5B5F66;text-transform:uppercase;letter-spacing:.05em;margin:9px 0 3px}
  input,select,textarea{width:100%;border:1px solid #D5D1C4;border-radius:6px;padding:7px 8px;font-size:13px;background:#fff;color:#24272B}
  textarea{resize:vertical}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.full{grid-column:1/-1}
  .btn{border:1px solid #C9C4B5;background:#fff;border-radius:6px;padding:8px 12px;font-size:13px;cursor:pointer;color:#24272B}
  .pri{background:#006DC7;border-color:#006DC7;color:#fff;font-weight:700;flex:1}.pri:disabled{opacity:.5;cursor:default}
  .av{border-radius:6px;padding:8px 10px;margin:8px 0;font-size:12.5px;line-height:1.45}
  .av.info{background:#E8F1FA;color:#0C3664}.av.ok{background:#E3F2E8;color:#1E6B3A}.av.erro{background:#FBE3E1;color:#A12A1F}.av.ps{background:#FFF4D6;color:#6B4E00;border:1px solid #E7C873}
  .sec{margin-top:14px;border-top:1px solid #E3E0D6;padding-top:10px}
  .sec h4{margin:0 0 6px;font-size:12px;color:#0C3664;text-transform:uppercase;letter-spacing:.06em;display:flex;align-items:center;gap:6px}
  .sec h4 i{font-style:normal;background:#E8E4D8;color:#5B5F66;border-radius:9px;padding:0 7px;font-size:10.5px}
  .xp{background:#fff;border:1px solid #E3E0D6;border-left:3px solid #006DC7;border-radius:6px;padding:7px 9px;margin-bottom:6px}
  .xp.at{border-left-color:#A68A56}
  .xp b{display:block;font-size:13px}.xp .m{color:#5B5F66;font-size:12px}.xp .d{color:#5B5F66;font-size:11.5px;white-space:pre-wrap;margin-top:4px;max-height:5.2em;overflow:hidden}
  .xp .d.open{max-height:none}.xp .mais{background:none;border:0;color:#006DC7;font-size:11.5px;padding:2px 0;cursor:pointer}
  .chips{display:flex;flex-wrap:wrap;gap:5px}.chip{background:#fff;border:1px solid #D5D1C4;border-radius:12px;padding:2px 9px;font-size:11.5px}
  .pg{list-style:none;padding:0;margin:8px 0}.pg li{padding:4px 0;display:flex;gap:8px;align-items:center}
  .pg .s{width:16px;text-align:center}.mini{font-size:11.5px;color:#5B5F66}
  .vazio{color:#8A8D93;font-size:12px;font-style:italic}
  `;
  const ROT = { topo: 'Topo do perfil e "Sobre"', experiencias: 'Experiência completa', formacao: 'Formação acadêmica', certificacoes: 'Licenças e certificados', idiomas: 'Idiomas', competencias: 'Competências', contato: 'Dados de contato (telefone, e-mail)' };

  function montar() {
    if (host) return;
    host = document.createElement('div'); host.id = 'psx-host';
    root = host.attachShadow({ mode: 'open' });
    document.documentElement.appendChild(host);
    render();
  }
  function store(keys) { return new Promise((r) => chrome.storage.local.get(keys, r)); }
  function set(o) { return new Promise((r) => chrome.storage.local.set(o, r)); }

  async function render() { try { await desenhar(); } catch (e) { console.error('[Captura LinkedIn]', e); if (root) root.innerHTML = `<style>${CSS}</style><div class="pn"><div class="hd"><b>Captura LinkedIn</b><button class="x" onclick="this.getRootNode().host.remove()">×</button></div><div class="bd"><div class="av erro">Algo deu errado ao montar o painel: ${esc(e.message || e)}. Recarregue a página (F5) e tente de novo; se repetir, mande um print para a Gabu.</div></div></div>`; } }
  async function desenhar() {
    if (estado === 'pronto' && !dados) estado = 'fechado';
    if (!root) return;
    const st = await store(['vagas', 'vagasEm', 'ultimaVaga', 'indice', 'fila', 'nomeSistema']);
    nomeSis = st.nomeSistema || 'PS Vagas';
    let h = `<style>${CSS}</style>`;
    if (estado === 'fechado') {
      h += ehPerfil() ? `<button class="tab" title="Enviar este perfil para uma vaga do ${esc(nomeSis)}"><span class="plus">+</span><span class="v">${esc(nomeSis)}</span></button>` : '';
      root.innerHTML = h; const t = root.querySelector('.tab'); if (t) t.onclick = abrir; return;
    }
    h += `<div class="pn"><div class="hd"><div><b>${esc(nomeSis.toUpperCase())}</b><br><span>LinkedIn → Hunting da vaga</span></div><button class="x" title="Fechar">×</button></div><div class="bd">`;
    if (estado === 'lendo') {
      h += `<div class="av info">Lendo o perfil inteiro. Leva de 10 a 25 segundos; pode continuar olhando a página.</div><ul class="pg">${Object.keys(ROT).map((k) => {
        const p = prog[k] || {}; const s = p.s === 'ok' ? '✅' : p.s === 'erro' ? '⚠️' : p.s === 'sem' ? '–' : p.s === 'lendo' ? '⏳' : '·';
        return `<li><span class="s">${s}</span><span>${ROT[k]}${p.n != null ? ` <span class="mini">(${p.n})</span>` : ''}${p.s === 'sem' ? ' <span class="mini">não visível para você</span>' : ''}</span></li>`; }).join('')}</ul>`;
    } else if (estado === 'erro') {
      h += `<div class="av erro">${esc(dados && dados.erro || 'Não consegui ler este perfil.')}</div><button class="btn" id="reler">Tentar de novo</button>`;
    } else if (dados) {
      const vagas = st.vagas || [];
      const k = (dados.linkedin || '').toLowerCase().replace(/https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
      const hits = (st.indice || {})[k] || [];
      const fila = (st.fila || []).length;
      h += hits.length ? `<div class="av ps"><b>Já está na PS:</b><br>${hits.slice(0, 5).map(esc).join('<br>')}</div>` : '';
      h += `<label>Vaga</label>${vagas.length ? `<select id="vaga">${vagas.map((v) => `<option value="${esc(v.id)}" ${v.id === st.ultimaVaga ? 'selected' : ''}>${esc(v.titulo)} · ${esc(v.codigo)} · ${esc(v.cliente)}</option>`).join('')}</select>` : `<div class="av erro">Nenhuma vaga carregada. Abra o ${esc(nomeSis)} uma vez neste Chrome e volte aqui.</div>`}
      ${st.vagasEm ? `<div class="mini">Lista de vagas de ${new Date(st.vagasEm).toLocaleString('pt-BR')}</div>` : ''}
      <div class="g">
       <div class="full"><label>Nome *</label><input id="nome" value="${esc(dados.nome)}"></div>
       <div><label>Cargo atual</label><input id="cargo" value="${esc(dados.cargo)}"></div>
       <div><label>Empresa atual</label><input id="empresa" value="${esc(dados.empresa)}"></div>
       <div><label>Telefone</label><input id="telefone" value="${esc(dados.telefone)}" placeholder="não visível"></div>
       <div><label>E-mail</label><input id="email" value="${esc(dados.email)}" placeholder="não visível"></div>
       <div class="full"><label>Cidade</label><input id="cidade" value="${esc(dados.cidade)}"></div>
       <div class="full"><label>LinkedIn *</label><input id="linkedin" value="${esc(dados.linkedin)}"></div>
       <div class="full"><label>Título do perfil</label><input id="headline" value="${esc(dados.headline)}"></div>
      </div>
      <div class="sec"><h4>Experiência <i>${dados.experiencias.length}</i></h4>${dados.experiencias.map((e, i) => `<div class="xp ${e.atual ? 'at' : ''}"><b>${esc(e.cargo)}</b><div class="m">${esc([e.empresa, e.tipo].filter(Boolean).join(' · '))}</div><div class="m">${esc(e.periodo)}${e.duracao ? ' · ' + esc(e.duracao) : ''}${e.local ? ' · ' + esc(e.local) : ''}</div>${e.descricao ? `<div class="d" id="d${i}">${esc(e.descricao)}</div>${e.descricao.length > 160 ? `<button class="mais" data-d="d${i}">ver tudo</button>` : ''}` : ''}</div>`).join('') || '<div class="vazio">Nenhuma experiência encontrada (o texto bruto vai junto para conferência).</div>'}</div>
      <div class="sec"><h4>Formação <i>${dados.formacao.length}</i></h4>${dados.formacao.map((f) => `<div class="xp"><b>${esc(f.escola)}</b><div class="m">${esc([f.curso, f.periodo].filter(Boolean).join(' · '))}</div></div>`).join('') || '<div class="vazio">Nada informado.</div>'}</div>
      ${dados.certificacoes.length ? `<div class="sec"><h4>Licenças e certificados <i>${dados.certificacoes.length}</i></h4>${dados.certificacoes.map((c) => `<div class="m">• ${esc([c.nome, c.emissor, c.data].filter(Boolean).join(' · '))}</div>`).join('')}</div>` : ''}
      ${dados.idiomas.length ? `<div class="sec"><h4>Idiomas</h4><div class="chips">${dados.idiomas.map((i) => `<span class="chip">${esc(i.idioma)}${i.nivel ? ' · ' + esc(i.nivel) : ''}</span>`).join('')}</div></div>` : ''}
      ${dados.competencias.length ? `<div class="sec"><h4>Competências <i>${dados.competencias.length}</i></h4><div class="chips">${dados.competencias.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div></div>` : ''}
      ${dados.sobre ? `<div class="sec"><h4>Sobre</h4><div class="xp"><div class="d" id="dsobre">${esc(dados.sobre)}</div>${dados.sobre.length > 160 ? '<button class="mais" data-d="dsobre">ver tudo</button>' : ''}</div></div>` : ''}
      ${dados.sites && dados.sites.length ? `<div class="sec"><h4>Sites</h4>${dados.sites.map((s) => `<div class="m">${esc(s)}</div>`).join('')}</div>` : ''}
      <div class="sec"><label style="margin-top:0">Observação para o Hunting</label><textarea id="obs" rows="2" placeholder="Ex.: perfil indicado por…, abordar sobre…">${esc(dados.obs || '')}</textarea></div>
      <div id="msg">${aviso}</div><div class="mini" style="margin-top:6px">${fila ? `${fila} perfil(is) aguardando o ${esc(nomeSis)} abrir para entrar.` : ''}</div>`;
    }
    h += `</div>${estado === 'pronto' ? `<div class="ft"><button class="btn" id="reler" title="Ler o perfil de novo">↻</button><button class="pri" id="add" ${(st.vagas || []).length ? '' : 'disabled'}>Adicionar à vaga</button></div>` : ''}</div>`;
    root.innerHTML = h;
    const q = (s) => root.querySelector(s);
    q('.x') && (q('.x').onclick = () => { estado = 'fechado'; render(); });
    q('#reler') && (q('#reler').onclick = capturar);
    q('#add') && (q('#add').onclick = adicionar);
    q('#vaga') && (q('#vaga').onchange = (e) => set({ ultimaVaga: e.target.value }));
    root.querySelectorAll('.mais').forEach((b) => (b.onclick = () => { root.getElementById(b.dataset.d).classList.toggle('open'); b.textContent = b.textContent === 'ver tudo' ? 'ver menos' : 'ver tudo'; }));
  }
  function abrir() { if (dados && dados.linkedin && (dados.slugs || [dados.slug]).includes(PSX.slug()) && estado !== 'erro') { estado = 'pronto'; render(); } else capturar(); }
  async function capturar() {
    estado = 'lendo'; prog = {}; aviso = ''; render();
    try {
      const slugLido = PSX.slug();
      dados = await PSX.capturar((k, s, n) => { prog[k] = { s, n }; render(); });
      dados.slug = slugLido; dados.slugs = [slugLido, PSX.slug()]; // o LinkedIn às vezes troca o endereço (código → nome) durante a leitura
      if (!dados.nome) throw new Error('Não achei o nome da pessoa. Role até o topo do perfil e tente de novo.');
      estado = 'pronto';
    } catch (e) { dados = { erro: e.message || String(e) }; estado = 'erro'; }
    render();
  }
  async function adicionar() {
    const q = (s) => root.querySelector(s); const msg = (t, c) => { aviso = `<div class="av ${c}">${t}</div>`; q('#msg').innerHTML = aviso; };
    const it = Object.assign({}, dados);
    ['nome', 'cargo', 'empresa', 'telefone', 'email', 'cidade', 'linkedin', 'headline'].forEach((k) => (it[k] = q('#' + k).value.trim()));
    it.obs = q('#obs').value.trim(); it.vagaId = q('#vaga') && q('#vaga').value;
    if (!it.vagaId) return msg('Escolha a vaga.', 'erro');
    if (!it.nome || !it.linkedin) return msg('Nome e LinkedIn são obrigatórios.', 'erro');
    // texto bruto só vai quando a leitura estruturada não achou nada (economiza espaço)
    const brutos = {}; Object.entries(it.brutos || {}).forEach(([k, v]) => { if (!(it[k] || []).length && v && v.length > 40) brutos[k] = v.slice(0, 6000); }); it.brutos = brutos;
    it.perfil = PSX.resumo(it); it.qid = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const { fila = [] } = await store(['fila']);
    if (fila.some((x) => x.vagaId === it.vagaId && x.linkedin === it.linkedin)) return msg('Este perfil já está na fila desta vaga.', 'erro');
    const v = q('#vaga').selectedOptions[0].textContent;
    fila.push(it); await set({ fila, ultimaVaga: it.vagaId });
    msg(`Enviado para <b>${esc(v)}</b>. Se o ${esc(nomeSis)} estiver aberto, já entrou no Hunting; se não, entra quando você abrir.`, 'ok');
  }

  // LinkedIn troca de página sem recarregar: acompanha o endereço
  let ultimo = '';
  setInterval(() => {
    if (location.href === ultimo) return; ultimo = location.href;
    if (!host) montar();
    // trocou de pessoa (compara o identificador do perfil já decodificado: nomes com acento quebravam a comparação)
    if (dados && dados.slug && PSX.slug() && !(dados.slugs || [dados.slug]).includes(PSX.slug()) && estado !== 'lendo') { dados = null; if (estado === 'pronto') estado = 'fechado'; }
    if (!ehPerfil() && estado !== 'lendo') estado = 'fechado';
    render();
  }, 800);
  chrome.storage.onChanged.addListener((ch) => { if (estado === 'pronto' && (ch.vagas || ch.indice || ch.fila)) { const keep = {}; ['nome', 'cargo', 'empresa', 'telefone', 'email', 'cidade', 'linkedin', 'headline', 'obs'].forEach((k) => { const e = root.querySelector('#' + k); if (e) keep[k] = e.value; }); if (dados) Object.assign(dados, keep); render(); } });
})();
