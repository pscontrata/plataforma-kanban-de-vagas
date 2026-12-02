#!/usr/bin/env python3
"""Monta o arquivo único da Plataforma Kanban de Vagas (protótipo que grava no navegador).

Uso (na pasta app/):  python3 build.py
Entrada: src/legado_v0.19.html (versão consolidada até a v0.19) + os módulos de src/ listados em MODULOS.
Saída:   dist/ps_vagas_prototipo.html

O nome do arquivo final precisa conter "ps_vagas": é por ele que a extensão do LinkedIn (v0.3.2)
reconhece a plataforma aberta no Chrome.
"""
import pathlib, sys

AQUI = pathlib.Path(__file__).resolve().parent
VERSAO = 'v0.20.1'
# Módulos aplicados por cima da base, em ordem (cada um tem um .js e, se precisar, um .css com o mesmo nome).
MODULOS = ['v0.20_plataforma']

s = (AQUI / 'src' / 'legado_v0.19.html').read_text(encoding='utf-8')

def troca(antigo, novo, vezes=1):
    global s
    n = s.count(antigo)
    if n != vezes:
        sys.exit(f'build: esperava {vezes} ocorrência(s) de {antigo[:60]!r}, achei {n}')
    s = s.replace(antigo, novo)

troca('<title>PS Vagas · protótipo</title>', '<title>Plataforma Kanban de Vagas</title>')
troca("APP_VERSAO='v0.19'", f"APP_VERSAO='{VERSAO}'")
troca("recrutadorasTxt=v=>[uNome(v.recrutador),...(v.apoio||[]).filter(x=>x!==v.recrutador).map(uNome)].join(' / ');",
      "recrutadorasTxt=v=>[nomePessoa(v.recrutador),...(v.apoio||[]).filter(x=>x!==v.recrutador).map(nomePessoa)].join(' / ');")
s = s.replace('PS Vagas', 'Plataforma Kanban de Vagas')   # nome oficial desde 01/12/2026

css = ''.join((AQUI / 'src' / f'{m}.css').read_text(encoding='utf-8') for m in MODULOS if (AQUI / 'src' / f'{m}.css').exists())
js = '\n'.join((AQUI / 'src' / f'{m}.js').read_text(encoding='utf-8') for m in MODULOS)
s = s.replace('</style>', css + '</style>', 1)   # só o primeiro bloco de estilo (o da casca)
marca = '// Partida: carrega o que estava gravado'
troca(marca, js + '\n' + marca)

saida = AQUI / 'dist' / 'ps_vagas_prototipo.html'
saida.parent.mkdir(exist_ok=True)
saida.write_text(s, encoding='utf-8')
print(f'ok: {saida.relative_to(AQUI)} ({len(s)//1024} KB, {VERSAO})')
