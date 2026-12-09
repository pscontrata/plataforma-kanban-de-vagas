document.getElementById('ver').textContent = 'PS Contrata · v' + chrome.runtime.getManifest().version;
function mostrar() {
  chrome.storage.local.get({ vagas: [], vagasEm: 0, fila: [], nomeSistema: 'PS Vagas' }, (s) => {
    document.getElementById('vagas').textContent = s.vagas.length ? `${s.vagas.length} (de ${new Date(s.vagasEm).toLocaleString('pt-BR')})` : `nenhuma: abra o ${s.nomeSistema} uma vez`;
    document.getElementById('fila').textContent = s.fila.length ? `${s.fila.length} perfil(is): abra o ${s.nomeSistema} para entrarem` : 'vazia';
    document.getElementById('sis').textContent = `Sistema conectado: ${s.nomeSistema}`;
  });
}
document.getElementById('limpar').onclick = () => { if (confirm('Descartar os perfis da fila?')) chrome.storage.local.set({ fila: [] }, mostrar); };
mostrar();
