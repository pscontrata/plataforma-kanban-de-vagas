// Captura LinkedIn · leitura do perfil aberto (layout novo do LinkedIn, nov/2026, com reserva para o antigo).
// Só lê o que a pessoa logada já pode ver; abre as páginas "ver tudo" do próprio perfil num quadro invisível.
var PSX = (function () {
  const T = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const RD = /^(((jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\.? de )|((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w* ))?\d{4}\s*[-–—]/i;
  const CORTE = /^(Mais perfis para você|Quem seus visitantes também viram|Pessoas que talvez você conheça|Você talvez goste|Idioma do perfil|More profiles for you|People also viewed|People you may know|Profile language)/i;
  const LOCAL = /(,|Brasil|Brazil|Região|Remoto|Híbrido|Presencial|Remote|Hybrid|On-site|Area)/i;
  const TIPOS = /^(Tempo integral|Meio período|Autônomo|Freelance|Estágio|Temporário|Terceirizado|Aprendiz|Trainee|Contrato|Full-time|Part-time|Self-employed|Contract|Internship|Apprenticeship|Seasonal)$/i;
  const ehLocal = (l) => l.length < 80 && !/[.;:]$/.test(l) && (/(Brasil|Brazil|Região|Area|Remoto|Híbrido|Presencial|Remote|Hybrid|On-site|Estados Unidos|United States|Portugal)/i.test(l) || /^[A-ZÀ-Ú][^,.]{1,40},\s*[A-ZÀ-Ú][^.]{1,40}$/.test(l));
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const slug = () => { const m = location.pathname.match(/^\/in\/([^/]+)/); return m ? decodeURIComponent(m[1]) : ''; };
  const urlPerfil = () => 'https://www.linkedin.com/in/' + encodeURIComponent(slug()) + '/';

  // ---------- topo do perfil ----------
  function lerTopo(doc) {
    doc = doc || document;
    const top = doc.querySelector('[id$="Topcard"]') || (doc.querySelector('main h1') || {}).closest?.('section');
    if (!top) return {};
    const nome = T((top.querySelector('h1,h2') || {}).innerText).replace(/\s*·\s*\d.*$/, '').replace(/\s*\(.*?\)\s*$/, '');
    const ps = [...top.querySelectorAll('p, .text-body-medium, .text-body-small')].map((p) => T(p.innerText))
      .filter((t) => t && t !== '·' && !/^(Dados de contato|Informações de contato|Contact info)$/i.test(t) && !/^·?\s*\d+º/.test(t) && !/^(Ele|Ela|Elu|He|She|They)\//i.test(t) && !/seguidores|followers|conexões|connections|seguido por|followed by|em comum|mutual|^https?:|\.\w{2,}\/\S/i.test(t));
    const uniq = [...new Set(ps)];
    const headline = uniq[0] || '';
    const cidade = uniq.find((t, i) => i > 0 && LOCAL.test(t) && !/ e mais \d| and \d+ more/i.test(t)) || '';
    let empresa = uniq.find((t, i) => i > 0 && t !== cidade) || '';
    empresa = empresa.replace(/\s+e mais \d+ (empresas?|instituições?).*$/i, '').replace(/\s+and \d+ more.*$/i, '').split(' · ')[0];
    return { nome, headline, empresaTopo: empresa, cidade };
  }
  function lerSobre(doc) {
    doc = doc || document;
    const c = doc.querySelector('[id$="About"]') || [...doc.querySelectorAll('section')].find((s) => /^(Sobre|About)$/i.test(T((s.querySelector('h2') || {}).innerText)));
    if (!c) return '';
    return c.innerText.split('\n').map(T).filter(Boolean).filter((l, i) => !(i === 0 && /^(Sobre|About)$/i.test(l))).filter((l) => !/^(… ?mais|…see more|ver mais|see more)$/i.test(l)).join('\n');
  }

  // ---------- páginas "ver tudo" num quadro invisível ----------
  const TITULOS = { experience: /(^|\n)(Experiência|Experience)\n/, education: /(^|\n)(Formação acadêmica|Education)\n/, certifications: /(^|\n)(Licenças e certificados|Licenses & certifications)\n/, languages: /(^|\n)(Idiomas|Languages)\n/, skills: /(^|\n)(Competências|Skills)\n/ };
  async function abrirDetalhe(sec, onTick) {
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:-6000px;top:0;width:1200px;height:1000px;border:0;visibility:hidden';
    f.src = urlPerfil() + 'details/' + sec + '/';
    document.body.appendChild(f);
    let last = '', est = 0; const t0 = Date.now();
    while (Date.now() - t0 < 18000) {
      await espera(400);
      let txt = '';
      try { const m = f.contentDocument && f.contentDocument.querySelector('main'); txt = m ? m.innerText : ''; } catch (e) { break; }
      const pronto = txt && (TITULOS[sec] ? TITULOS[sec].test(txt) : txt.length > 20);
      if (pronto && txt === last) { if (++est >= 3) break; } else est = 0;
      last = txt; onTick && onTick();
    }
    return f;
  }
  const FORA = 'dialog,[role="dialog"],aside,footer,nav,header';
  function blocos(doc) {
    const main = doc.querySelector('main'); if (!main) return [];
    const corte = [...main.querySelectorAll('h1,h2,h3,p,span')].find((e) => CORTE.test(T(e.innerText)) && T(e.innerText).length < 60 && !e.closest(FORA));
    const ps = [...main.querySelectorAll('p')].filter((p) => !p.closest(FORA) && (!corte || (p.compareDocumentPosition(corte) & Node.DOCUMENT_POSITION_FOLLOWING)));
    const grupos = []; let ult = null;
    ps.forEach((p) => {
      const t = T(p.innerText); if (!t) return;
      const a = p.closest('a'); const k = a && main.contains(a) ? a : null;
      if (k) { if (!ult || ult.el !== k) { ult = { el: k, linhas: [] }; grupos.push(ult); } ult.linhas.push(t); }
      else if (ult) ult.linhas.push(t); // descrição solta: vai para o item anterior
      else grupos.push({ el: p, linhas: [t] });
    });
    return grupos.filter((g) => !/serão exibid|will (be displayed|appear)|Nenhuma novidade|Nothing to see|Quando você adicionar/i.test(g.linhas.join(' ')));
  }
  function periodo(t) {
    const [per, dur] = t.split(' · ').map(T);
    const [ini, fim] = per.split(/\s*[-–—]\s*/).map(T);
    return { periodo: per, duracao: dur || '', inicio: ini || '', fim: fim || '', atual: /momento|present|atual/i.test(fim || '') };
  }
  function linhasDe(el) { return (el ? el.innerText : '').split('\n').map(T).filter(Boolean); }

  function lerExperiencias(doc) {
    const out = [];
    const main = doc.querySelector('main'); if (!main) return out;
    const datas = [...main.querySelectorAll('p')].filter((p) => !p.closest(FORA) && RD.test(T(p.innerText)));
    datas.forEach((p) => {
      const cab = [...p.parentElement.querySelectorAll('p')].map((x) => T(x.innerText)).filter(Boolean);
      const iD = cab.findIndex((x) => RD.test(x)); const antes = cab.slice(0, iD), depois = cab.slice(iD + 1);
      const e = Object.assign({ cargo: '', empresa: '', tipo: '', local: '', descricao: '' }, periodo(cab[iD]));
      if (antes.length >= 2) { e.cargo = antes[0]; const [emp, tp] = antes[1].split(' · ').map(T); e.empresa = emp; if (tp && TIPOS.test(tp)) e.tipo = tp; }
      else {
        e.cargo = antes[0] || '';
        // cargo dentro de uma empresa com vários cargos: o cabeçalho do grupo vem antes da lista
        const li = p.closest('li'); let anc = li && li.parentElement;
        while (anc && anc !== main.parentElement) {
          const c = [...anc.querySelectorAll('p')].filter((x) => !x.closest('li') && (x.compareDocumentPosition(li) & Node.DOCUMENT_POSITION_FOLLOWING)).map((x) => T(x.innerText)).filter(Boolean);
          if (c.length) { e.empresa = c[0].split(' · ')[0]; const tp = (c[1] || '').split(' · ')[0]; if (TIPOS.test(tp)) e.tipo = tp; if (c[2] && LOCAL.test(c[2])) e.local = c[2]; break; }
          anc = anc.parentElement;
        }
      }
      // local e descrição: o que vem depois do cabeçalho, no mesmo bloco
      const umaData = (el) => el && [...el.querySelectorAll('p')].filter((x) => RD.test(T(x.innerText))).length === 1;
      const li0 = p.closest('li'); const a0 = p.closest('a');
      const blk = umaData(li0) ? li0 : (a0 && umaData(a0.parentElement) ? a0.parentElement : (p.parentElement.parentElement && p.parentElement.parentElement.parentElement));
      let resto = depois.slice();
      if (blk && [...blk.querySelectorAll('p')].filter((x) => RD.test(T(x.innerText))).length === 1) {
        const usadas = new Set(cab); resto = resto.concat(linhasDe(blk).filter((l) => !usadas.has(l)));
      }
      resto = [...new Set(resto)].filter((l) => !/^(O momento|Present|… ?mais|see more|ver mais)$/i.test(l));
      const iL = resto.findIndex((l) => ehLocal(l));
      if (iL >= 0 && iL < 2) { e.local = e.local || resto[iL]; resto.splice(iL, 1); }
      e.descricao = resto.join('\n');
      if (e.cargo || e.empresa) out.push(e);
    });
    return out;
  }
  function lerFormacao(doc) {
    return blocos(doc).filter((b) => !/^(Formação acadêmica|Education)$/i.test(b.linhas[0])).map((b) => {
      const l = b.linhas, per = l.find((x) => /\d{4}/.test(x) && x.length < 40) || '';
      return { escola: l[0], curso: l[1] && l[1] !== per ? l[1] : '', periodo: per, descricao: l.slice(2).filter((x) => x !== per).join('\n') };
    }).filter((x) => x.escola && !/Nenhuma novidade|Nothing to see/i.test(x.escola));
  }
  function lerCertificados(doc) {
    return blocos(doc).map((b) => ({ nome: b.linhas[0], emissor: b.linhas[1] && !/^(Emitido|Issued)/i.test(b.linhas[1]) ? b.linhas[1] : '', data: (b.linhas.find((x) => /^(Emitido|Issued)/i.test(x)) || '').replace(/^(Emitido em|Issued)\s*/i, '') }))
      .filter((x) => x.nome && !/^(Licenças e certificados|Licenses|Nenhuma novidade|Quando você|Nothing)/i.test(x.nome));
  }
  function lerIdiomas(doc) {
    return blocos(doc).map((b) => ({ idioma: b.linhas[0], nivel: b.linhas[1] || '' }))
      .filter((x) => x.idioma && !/^(Idiomas|Languages|Nenhuma novidade|Quando você|Nothing)/i.test(x.idioma));
  }
  function lerCompetencias(doc) {
    const fora = /^(Competências|Skills|Todos|All|Conhecimento do setor|Competências interpessoais|Ferramentas e tecnologias|Industry Knowledge|Interpersonal Skills|Tools & Technologies|Nenhuma novidade|Quando você)/i;
    return [...new Set(blocos(doc).map((b) => b.linhas[0]).filter((x) => x && !fora.test(x) && x.length < 70 && !/endoss|endorse|experiências|experiences|empresas|companies/i.test(x)))].slice(0, 40);
  }

  // ---------- dados de contato (abre a janela do próprio LinkedIn e fecha) ----------
  async function lerContato() {
    const a = document.querySelector('a[href*="overlay/contact-info"]');
    if (!a) return { telefone: '', email: '', sites: [], visivel: false };
    a.click();
    let d = null; const t0 = Date.now();
    while (Date.now() - t0 < 8000) {
      await espera(300);
      d = [...document.querySelectorAll('dialog,[role="dialog"]')].find((x) => /Dados de contato|Informações de contato|Contact info/i.test(x.innerText) && x.innerText.length > 30);
      if (d) { await espera(500); break; }
    }
    const tx = d ? d.innerText : '';
    const ls = tx.split('\n').map(T).filter(Boolean);
    const bloco = (rot) => { const i = ls.findIndex((l) => rot.test(l)); if (i < 0) return []; const out = []; for (let k = i + 1; k < ls.length && !/^(Telefone|Phone|E-mail|Email|Site|Sites|Website|Websites|Aniversário|Birthday|Endereço|Address|Mensagem instantânea|IM|Conectado|Connected|Seu perfil|Perfil de|.*'s Profile)$/i.test(ls[k]); k++) out.push(ls[k]); return out; };
    const mail = (tx.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [''])[0];
    const fone = bloco(/^(Telefone|Phone)$/i).join(' ').replace(/\s*\((Celular|Residencial|Trabalho|Mobile|Home|Work)\)/i, '') || ((tx.match(/(\+?\d{2}\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}/) || [''])[0]);
    const sites = bloco(/^(Sites?|Websites?)$/i).filter((x) => x.length > 2 && !/notifica/i.test(x));
    const fechar = d && d.querySelector('button[aria-label*="Fechar" i],button[aria-label*="Dismiss" i],button[aria-label*="Close" i]');
    if (fechar) fechar.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return { telefone: T(fone), email: mail, sites, visivel: !!d };
  }

  // ---------- tudo junto ----------
  async function capturar(progresso) {
    const passo = progresso || (() => {});
    if (!slug()) throw new Error('Abra o perfil de uma pessoa (endereço com /in/).');
    passo('topo', 'lendo');
    let topo = lerTopo(document);
    if (!topo.nome) { // layout antigo
      const h1 = document.querySelector('main h1');
      topo = { nome: T(h1 && h1.innerText), headline: T((document.querySelector('main .text-body-medium') || {}).innerText), empresaTopo: '', cidade: T((document.querySelector('main .text-body-small.inline') || {}).innerText) };
    }
    const sobre = lerSobre(document);
    passo('topo', 'ok');
    const secoes = [['experience', lerExperiencias, 'experiencias'], ['education', lerFormacao, 'formacao'], ['certifications', lerCertificados, 'certificacoes'], ['languages', lerIdiomas, 'idiomas'], ['skills', lerCompetencias, 'competencias']];
    const res = { brutos: {} };
    // duas páginas por vez: mais leve para o computador do que abrir as cinco juntas
    const fila = secoes.slice();
    const trabalhador = async () => { while (fila.length) { const [sec, fn, k] = fila.shift(); await lerSecao(sec, fn, k); } };
    const lerSecao = async (sec, fn, k) => {
      passo(k, 'lendo');
      let f = null;
      try { f = await abrirDetalhe(sec); const doc = f.contentDocument; res[k] = fn(doc); res.brutos[k] = (doc.querySelector('main') || {}).innerText || ''; passo(k, 'ok', res[k].length); }
      catch (e) { res[k] = []; passo(k, 'erro'); }
      finally { if (f) { f.src = 'about:blank'; f.remove(); } }
    };
    await Promise.all([trabalhador(), trabalhador()]);
    passo('contato', 'lendo');
    let contato = { telefone: '', email: '', sites: [] };
    try { contato = await lerContato(); passo('contato', contato.visivel ? 'ok' : 'sem'); } catch (e) { passo('contato', 'erro'); }
    const atual = res.experiencias.find((e) => e.atual) || res.experiencias[0] || {};
    return {
      nome: topo.nome, headline: topo.headline, cargo: atual.cargo || topo.headline, empresa: atual.empresa || topo.empresaTopo, cidade: topo.cidade,
      telefone: contato.telefone, email: contato.email, sites: contato.sites, linkedin: urlPerfil(), sobre,
      experiencias: res.experiencias, formacao: res.formacao, certificacoes: res.certificacoes, idiomas: res.idiomas, competencias: res.competencias,
      brutos: res.brutos, capturadoEm: new Date().toISOString(), versaoExtensao: '0.3.1',
    };
  }
  function resumo(p) {
    const L = [];
    if (p.headline) L.push(p.headline);
    (p.experiencias || []).forEach((e) => L.push('• ' + [e.cargo, e.empresa, e.periodo + (e.duracao ? ' (' + e.duracao + ')' : '')].filter(Boolean).join(' | ')));
    if ((p.formacao || []).length) { L.push('Formação:'); p.formacao.forEach((f) => L.push('• ' + [f.curso, f.escola, f.periodo].filter(Boolean).join(' | '))); }
    if ((p.idiomas || []).length) L.push('Idiomas: ' + p.idiomas.map((i) => i.idioma + (i.nivel ? ' (' + i.nivel + ')' : '')).join(', '));
    return L.join('\n');
  }
  return { capturar, resumo, lerTopo, lerExperiencias, lerFormacao, lerCertificados, lerIdiomas, lerCompetencias, lerContato, slug, urlPerfil };
})();
