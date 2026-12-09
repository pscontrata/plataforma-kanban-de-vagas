// v0.38.2 · Passo a passo da extensão do LinkedIn refeito (F1, pedido da Gabu em 09/12).
// - Os nomes dos botões mudam conforme o idioma do Chrome: "Modo de programador"/"Carregar expandida" (português de
//   Portugal, o do Chrome da PS) e "Modo do desenvolvedor"/"Carregar sem compactação" (português do Brasil). Citamos os dois.
// - Prints de um Chrome de teste limpo (só a extensão PS), com o ponto a clicar marcado. Ficam em src/img e o build embute.
// - Pasta sugerida fixa: Documentos\pscontrata\extensao-linkedin.
// - A janela mostra se a extensão está conectada nesta página (a extensão se anuncia com PSV_PING e a versão) e avisa
//   quando a versão é antiga demais para a plataforma do servidor (antes da 0.4 ela não entra no endereço do servidor).
const EXT_VERSAO_ATUAL='0.4.1';
const extCompara=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return 0;};
function extSituacao(){
  const v=S.extVersao;
  if(!v)return `<div class="note extSit"><b>Extensão não encontrada neste Chrome.</b> Siga os passos abaixo. Se você já instalou, recarregue a plataforma (F5).</div>`;
  if(extCompara(v,EXT_VERSAO_ATUAL)<0)return `<div class="note extSit extVelha"><b>Extensão antiga conectada (v${esc(v)}).</b> Baixe a v${EXT_VERSAO_ATUAL} e substitua os arquivos da pasta (passos 1 e 2), depois clique na seta circular da extensão em <code>chrome://extensions</code> e recarregue a plataforma.</div>`;
  return `<div class="note extSit extOk"><b>Extensão conectada (v${esc(v)}).</b> Está tudo certo neste computador.</div>`;}
abrirInstalarExtensao=function(){
  S.modal=()=>`<div class="ov"><div class="mod extMod"><div class="modh">${IC.li}<h2>Extensão LinkedIn: como instalar</h2><button class="x" onclick="fechar()">×</button></div>
  <div class="modb extPasso">
   ${extSituacao()}
   <p>Com a extensão, você abre o perfil da pessoa no LinkedIn, clica na aba azul <b>+</b> na lateral direita e ela entra na vaga escolhida, com a carreira completa. Instala uma vez por computador e leva uns 2 minutos.</p>
   <ol>
    <li><a class="btn pri" href="${LINK_EXTENSAO}" target="_blank" rel="noopener">Abrir a pasta da extensão no Drive</a><br>Baixe o arquivo <b>captura_linkedin_ps_v${EXT_VERSAO_ATUAL}.zip</b>. Os outros arquivos da pasta são de versões antigas: não precisa baixar.</li>
    <li>Em <b>Documentos</b>, crie a pasta <b>pscontrata</b> e, dentro dela, a pasta <b>extensao-linkedin</b>. Abra o .zip baixado e extraia os arquivos dentro de <b>Documentos › pscontrata › extensao-linkedin</b>.<br><span class="mini">Dentro dessa pasta precisa aparecer o arquivo <b>manifest.json</b>. Não apague a pasta depois: o Chrome usa a extensão direto dela.</span></li>
    <li>No Chrome, abra o endereço <code>chrome://extensions</code> <button class="btn sm" onclick="navigator.clipboard.writeText('chrome://extensions').then(()=>toast('Endereço copiado: cole na barra do Chrome'))">Copiar endereço</button><br><span class="mini">O Chrome não deixa abrir esse endereço por um link: cole na barra de endereço e tecle Enter.</span></li>
    <li>Ligue a chave do canto superior direito. O nome muda com o idioma do Chrome: <b>Modo de programador</b> ou <b>Modo do desenvolvedor</b>.
     <img class="extImg" src="__IMG:ext_1_modo.jpg__" alt="Página de extensões do Chrome com a chave Modo de programador marcada no canto superior direito"></li>
    <li>Se aparecer uma <b>Captura LinkedIn · PS Contrata</b> antiga, clique em <b>Remover</b> nela. Extensões de outras empresas não atrapalham.</li>
    <li>Clique no botão do canto superior esquerdo, logo abaixo de "Extensões": <b>Carregar expandida</b> ou <b>Carregar sem compactação</b>.
     <img class="extImg" src="__IMG:ext_2_carregar.jpg__" alt="Botão Carregar expandida marcado, abaixo do título Extensões"></li>
    <li>Na janela que abre, entre em <b>Documentos › pscontrata</b>, clique uma vez na pasta <b>extensao-linkedin</b> e clique em <b>Selecionar pasta</b>.<br><span class="mini">Não escolha nenhum arquivo: o Chrome quer a pasta inteira.</span></li>
    <li>A extensão aparece na lista com a versão <b>${EXT_VERSAO_ATUAL}</b>, assim:
     <img class="extImg" src="__IMG:ext_3_pronta.jpg__" alt="Cartão da extensão Captura LinkedIn PS Contrata versão ${EXT_VERSAO_ATUAL} na lista de extensões"></li>
    ${SRV.ativo?'':'<li>Em <b>Detalhes</b> da extensão, ligue <b>Permitir acesso a URLs de arquivo</b>.</li>'}
    <li>Recarregue a plataforma (F5) e abra esta janela de novo: no topo deve aparecer <b>Extensão conectada</b>.</li>
   </ol>
   <div class="note">Deu erro no passo 7? Tire um print da mensagem e mande para a Gabu. O erro mais comum é escolher a pasta errada (a de cima ou a de baixo): a pasta certa é a que tem o <b>manifest.json</b> dentro.</div>
   <div class="note">A extensão lê só o que você já vê no LinkedIn. Telefone e e-mail só vêm quando a pessoa deixou visíveis para você.</div>
  </div>
  <div class="modf"><button class="btn" onclick="fechar()">Fechar</button></div></div></div>`;
  render();};
// Se a extensão se anunciar com a janela aberta, a situação no topo se atualiza sozinha.
window.addEventListener('message',e=>{
  if(e.source!==window||!e.data||e.data.type!=='PSV_PING')return;
  setTimeout(()=>{if(document.querySelector('.extMod'))render();},0);});
