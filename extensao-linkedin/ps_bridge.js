// Roda só na página do sistema de vagas: recebe a lista de vagas e entrega a fila de perfis capturados.
// v0.4: também na plataforma do servidor (localhost:3000 hoje, vagas.pscontrata.com.br depois). Em endereço de servidor,
// só age se a página tiver a marca da plataforma, para nunca entregar perfis a outro site aberto no mesmo endereço.
(function () {
  const marca = document.querySelector('meta[name="ps-plataforma"]');
  if (!/ps_vagas/.test(location.href) && !(marca && marca.content === 'kanban-de-vagas')) return;
  const entregar = () => chrome.storage.local.get({ fila: [] }, ({ fila }) => { if (fila.length) window.postMessage({ type: 'PSV_ADD', itens: fila }, '*'); });
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data) return;
    if (e.data.type === 'PSV_VAGAS') chrome.storage.local.set(Object.assign({ vagas: e.data.vagas, vagasEm: Date.now() }, e.data.nome ? { nomeSistema: e.data.nome } : {}));
    if (e.data.type === 'PSV_INDICE') chrome.storage.local.set({ indice: e.data.indice });
    if (e.data.type === 'PSV_PRONTO') { window.postMessage({ type: 'PSV_PING', versao: '0.4.1' }, '*'); entregar(); }   // plataforma do servidor terminou de carregar
    if (e.data.type === 'PSV_ACK') chrome.storage.local.get({ fila: [] }, ({ fila }) => chrome.storage.local.set({ fila: fila.filter((x) => !e.data.ids.includes(x.qid)) }));
  });
  chrome.storage.onChanged.addListener((ch) => { if (ch.fila && (ch.fila.newValue || []).length) entregar(); });
  window.postMessage({ type: 'PSV_PING', versao: '0.4.1' }, '*');
  setTimeout(entregar, 500);
})();
