#!/usr/bin/env python3
"""Monta o arquivo único da Plataforma Kanban de Vagas (protótipo que grava no navegador).

Uso (na pasta app/):  python3 build.py
Entrada: src/legado_v0.19.html (versão consolidada até a v0.19) + os módulos de src/ listados em MODULOS.
Saída:   dist/ps_vagas_prototipo.html

O nome do arquivo final precisa conter "ps_vagas": é por ele que a extensão do LinkedIn (v0.3.2)
reconhece a plataforma aberta no Chrome.
"""
import pathlib, sys
import urllib.parse

AQUI = pathlib.Path(__file__).resolve().parent
VERSAO = 'v0.93'
# Módulos aplicados por cima da base, em ordem (cada um tem um .js e, se precisar, um .css com o mesmo nome).
MODULOS = ['v0.20_plataforma', 'v0.21_lote_a', 'v0.22_cadastro', 'v0.23_formulario', 'v0.24_extensao', 'v0.25_servidor', 'v0.26_lote_a3', 'v0.27_ficha', 'v0.28_banco_dash', 'v0.29_eligia_prompts', 'v0.29_1_ajustes', 'v0.29_2_prompts', 'v0.30_drive', 'v0.30_1_rolagem', 'v0.30_2_menu', 'v0.30_3_versao', 'v0.31_extensao_servidor', 'v0.32_inscricao', 'v0.33_feedback', 'v0.34_meu_cadastro', 'v0.35_gmail', 'v0.36_agenda', 'v0.36_1_comentarios', 'v0.37_avisos', 'v0.38_1_campos', 'v0.38_2_extensao', 'v0.39_retorno_agendado', 'v0.40_retorno_tags', 'v0.41_historico_retorno', 'v0.42_fases', 'v0.43_inscricoes', 'v0.44_inscricao_publica', 'v0.45_status_card', 'v0.46_lista_backup', 'v0.47_1_vagas_publicadas', 'v0.49_busca', 'v0.50_eligia_lista', 'v0.51_eligia_gemini', 'v0.52_eligia_quem', 'v0.53_vaga_certa', 'v0.54_eligia_contador', 'v0.55_hunting_aba', 'v0.56_eligia_ajustes', 'v0.57_feedback_filtro', 'v0.58_inscritos', 'v0.59_relatorio_final', 'v0.60_hunting_claude', 'v0.61_hunting_ajustes', 'v0.62_hunting_selecionados', 'v0.63_codigo_vaga', 'v0.64_hunting_rede', 'v0.65_codigo_cadastro', 'v0.66_fonte_desconhecida', 'v0.68_parecer_servidor', 'v0.69_prompt_pareceres', 'v0.70_parecer_na_ficha', 'v0.71_vagas_por_codigo', 'v0.72_cadastro_resumo', 'v0.73_excluir_vaga', 'v0.74_faturamento_identificacao', 'v0.75_clientes', 'v0.76_cliente_caixa_alta', 'v0.77_clientes_reposicao', 'v0.78_lista_clientes_tipo', 'v0.79_fechamento_monitoramento', 'v0.80_retorno_manual', 'v0.81_motivo_saida', 'v0.82_secoes_recolhiveis', 'v0.83_clientes_filtro_resumo', 'v0.84_monitoramento', 'v0.85_monitoramento_planilha', 'v0.86_status_encerramento', 'v0.87_fim_garantia', 'v0.88_monitoramento_editar', 'v0.89_resumo_executivo', 'v0.90_perfil_financeiro', 'v0.91_concluidas_periodo', 'v0.92_filtro_headhunters', 'v0.93_coluna_publicada']

s = (AQUI / 'src' / 'legado_v0.19.html').read_text(encoding='utf-8')

def troca(antigo, novo, vezes=1):
    global s
    n = s.count(antigo)
    if n != vezes:
        sys.exit(f'build: esperava {vezes} ocorrência(s) de {antigo[:60]!r}, achei {n}')
    s = s.replace(antigo, novo)

troca('<title>PS Vagas · protótipo</title>', '<title>Plataforma Kanban de Vagas</title>')
troca("APP_VERSAO='v0.19'", f"APP_VERSAO='{VERSAO}'")
# v0.21 (A4 e A6): recrutadoras da vaga pelo primeiro nome e em ordem alfabética
troca("recrutadorasTxt=v=>[uNome(v.recrutador),...(v.apoio||[]).filter(x=>x!==v.recrutador).map(uNome)].join(' / ');",
      "recrutadorasTxt=v=>[v.recrutador,...(v.apoio||[]).filter(x=>x!==v.recrutador)].filter(Boolean).map(nomePessoa).sort((a,b)=>a.localeCompare(b,'pt',{sensitivity:'base'})).join(' / ');")
# v0.21 (A4): nome de exibição curto em toda a plataforma. O nome completo continua gravado e aparece em Configurações › Usuários.
troca("const uNome=id=>{const u=USERS.find(x=>x.id===id);return u?u.nome:(id||'–');};",
      "const uNome=id=>{const u=USERS.find(x=>x.id===id);if(!u)return id||'–';try{return nomePessoa(id);}catch(e){return u.nome;}};")
troca("const apelido=id=>{if(id===ELIGIA)return 'EligIA';",
      "const apelido=id=>{if(id===ELIGIA)return 'EligIA';if(USERS.some(x=>x.id===id)){try{return nomePessoa(id);}catch(e){}}")
# v0.26 (A7): código da vaga curto e numa linha só ("PS 76" em vez de "#PS 000076"); o espaço não quebra
troca("const cod=v=>'#PS '+String(v.codigo).padStart(6,'0')+(v.codigoProvisorio?' (provisório)':'');",
      "const cod=v=>'PS\\u00a0'+(Number(v.codigo)||v.codigo)+(v.codigoProvisorio?' (provisório)':'');")
# v0.42: código com ".1" (129.1 e 130.1, vindos do SAM) não entra na conta do próximo código de vaga
troca("const codigo=Math.max(...VAGAS.map(v=>v.codigo))+1;", "const codigo=Math.floor(Math.max(0,...VAGAS.map(v=>+v.codigo||0)))+1;", 2)
troca("const codigo=Math.max(...VAGAS.map(x=>x.codigo))+1;", "const codigo=Math.floor(Math.max(0,...VAGAS.map(x=>+x.codigo||0)))+1;")
# v0.46: a vaga escolhe se aparece na lista de vagas da página pública (começa em Não)
troca("${F('Publicar tipo de contratação?',yn('pubContr',v.pub.contratacao))}",
      "${F('Publicar tipo de contratação?',yn('pubContr',v.pub.contratacao))}${F('Aparece na lista de vagas da página?',yn('pubLista',v.pub.lista))}")
troca("contratacao:g('pubContr')==='1'}};", "contratacao:g('pubContr')==='1',lista:g('pubLista')==='1'}};")
s = s.replace('<head>', '<head><meta name="ps-plataforma" content="kanban-de-vagas">', 1)   # v0.31: a extensão do LinkedIn reconhece a plataforma no servidor
# v0.47: ícone PS na aba do navegador (o mesmo da página de inscrição), embutido para o arquivo seguir único
FAVICON = (AQUI.parent / 'pagina-inscricao' / 'favicon.svg').read_text(encoding='utf-8').strip()
s = s.replace('<head>', '<head><link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + urllib.parse.quote(FAVICON) + '">', 1)
s = s.replace('PS Vagas', 'Plataforma Kanban de Vagas')   # nome oficial desde 01/12/2026

css = ''.join((AQUI / 'src' / f'{m}.css').read_text(encoding='utf-8') for m in MODULOS if (AQUI / 'src' / f'{m}.css').exists())
js = '\n'.join((AQUI / 'src' / f'{m}.js').read_text(encoding='utf-8') for m in MODULOS)
# v0.43: o card "Inscrições para avaliar" da EligIA abre a subaba de inscrições da vaga
_k = "'Inscrições para avaliar',f.novos.map(x=>`<button class=\"it\" onclick=\"${abrirEli(x.v.id,'kanban')}\">"
if js.count(_k) != 2:   # o card está na v0.20 e na v0.29
    sys.exit('build: card de inscrições da EligIA não encontrado')
js = js.replace(_k, _k.replace("'kanban'", "'insc'"))
s = s.replace('</style>', css + '</style>', 1)   # só o primeiro bloco de estilo (o da casca)
# v0.38.2: imagens de src/img entram no arquivo único como data URI (marcador __IMG:nome.jpg__ no JS)
import base64, re
def _img(m):
    f = AQUI / 'src' / 'img' / m.group(1)
    if not f.exists():
        sys.exit(f'build: imagem não encontrada: {f.name}')
    tipo = 'jpeg' if f.suffix.lower() in ('.jpg', '.jpeg') else f.suffix.lower().lstrip('.')
    return f'data:image/{tipo};base64,' + base64.b64encode(f.read_bytes()).decode()
js = re.sub(r'__IMG:([\w.\-]+)__', _img, js)
marca = '// Partida: carrega o que estava gravado'
troca(marca, js + '\n' + marca)

saida = AQUI / 'dist' / 'ps_vagas_prototipo.html'
saida.parent.mkdir(exist_ok=True)
saida.write_text(s, encoding='utf-8')
print(f'ok: {saida.relative_to(AQUI)} ({len(s)//1024} KB, {VERSAO})')
