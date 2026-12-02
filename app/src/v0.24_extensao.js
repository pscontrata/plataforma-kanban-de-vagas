// ===================== v0.24: botão "Extensão LinkedIn" no Pipeline de vagas (A14.5) =====================
// O arquivo da extensão fica no Drive compartilhado, pasta "04 Extensão LinkedIn". O link é da pasta,
// para continuar valendo quando sair uma versão nova da extensão.
const LINK_EXTENSAO='https://drive.google.com/drive/folders/1eK4J8ztjs4sSwZ5Xgzn7ZZrc6BZAxm88';
function abrirInstalarExtensao(){
  S.modal=()=>`<div class="ov"><div class="mod"><div class="modh">${IC.li}<h2>Extensão LinkedIn: como instalar</h2><button class="x" onclick="fechar()">×</button></div>
  <div class="modb extPasso">
   <p>Com a extensão, você abre o perfil da pessoa no LinkedIn, clica na aba azul <b>+</b> na lateral direita e ela entra na vaga escolhida, com a carreira completa. Instala uma vez por computador, leva uns 2 minutos.</p>
   <ol>
    <li><a class="btn pri" href="${LINK_EXTENSAO}" target="_blank" rel="noopener">Abrir a pasta da extensão no Drive</a><br>Baixe o arquivo <b>.zip</b> mais novo (ex.: captura_linkedin_ps_v0.3.2.zip).</li>
    <li>Descompacte numa pasta fixa, por exemplo <b>Documentos\\PS Contrata\\extensao-linkedin</b>. Não apague essa pasta depois.</li>
    <li>No Chrome, abra o endereço <code>chrome://extensions</code> <button class="btn sm" onclick="navigator.clipboard.writeText('chrome://extensions').then(()=>toast('Endereço copiado: cole na barra do Chrome'))">Copiar endereço</button><br><span class="mini">O Chrome não deixa abrir esse endereço por um link: copie e cole na barra de endereço.</span></li>
    <li>Ligue <b>Modo do desenvolvedor</b> (canto superior direito).</li>
    <li>Se aparecer uma versão antiga da extensão PS, clique em <b>Remover</b> nela.</li>
    <li>Clique em <b>Carregar sem compactação</b> e escolha a pasta do passo 2.</li>
    <li>Em <b>Detalhes</b> da extensão, ligue <b>Permitir acesso a URLs de arquivo</b>.</li>
    <li>Abra a plataforma uma vez: isso leva a lista de vagas para a extensão. Pronto.</li>
   </ol>
   <div class="note">A extensão lê só o que você já vê no LinkedIn. Telefone e e-mail só vêm quando a pessoa deixou visíveis para você.</div>
  </div>
  <div class="modf"><button class="btn" onclick="fechar()">Fechar</button></div></div></div>`;
  render();}
function botaoExtensao(){if(S.view!=='pipeline')return;
  const h1=[...document.querySelectorAll('#ct .row h1')].find(h=>h.textContent.trim()==='Pipeline de vagas');
  const row=h1&&h1.parentNode;if(!row||row.querySelector('.btnExt'))return;
  const b=document.createElement('button');b.className='btn btnExt';b.type='button';b.innerHTML=`${IC.li} Extensão LinkedIn`;
  b.title='Como instalar a extensão do Chrome que traz perfis do LinkedIn para a vaga';b.onclick=abrirInstalarExtensao;row.appendChild(b);}
const _renderV24=render;
render=function(){_renderV24();botaoExtensao();};
