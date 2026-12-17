// Quem vê e quem grava o quê. As mesmas regras da tela, agora aplicadas no servidor:
// quem não pode ver um dado nem recebe esse dado.

// Perfis de fábrica (iguais aos da tela). Se Configurações › Usuários e permissões tiver perfis gravados, valem os gravados.
export const PERFIS_PADRAO = {
  Master: { pipeline: true, candidatos: true, verSalario: true, verComentarios: true, banco: true, dashboard: true, config: true, todasVagas: true, financeiro: true, indicacoes: true },
  Recrutador: { pipeline: true, candidatos: true, verSalario: true, verComentarios: true, banco: true, dashboard: true, config: false, todasVagas: false, financeiro: false, indicacoes: true },
  Financeiro: { pipeline: true, candidatos: false, verSalario: false, verComentarios: false, banco: false, dashboard: true, config: false, todasVagas: false, financeiro: true, indicacoes: false },
  Marketing: { pipeline: true, candidatos: false, verSalario: false, verComentarios: false, banco: false, dashboard: false, config: false, todasVagas: false, financeiro: false, indicacoes: false },
  Comercial: { pipeline: true, candidatos: false, verSalario: false, verComentarios: false, banco: false, dashboard: true, config: false, todasVagas: false, financeiro: false, indicacoes: true },
};

// Campos escondidos de quem não tem a permissão (o servidor nem envia)
export const CAMPOS_FINANCEIROS = ['faturamento', 'cobranca', 'percentual', 'cancelCobrar', 'comissaoPagar', 'obsComissao'];
export const CAMPOS_SALARIO = ['salario', 'pretensao'];
export const CAMPOS_COMENTARIOS = ['anot'];
// Campos de usuário que só quem acessa Configurações muda
export const CAMPOS_USUARIO_PROTEGIDOS = ['perfil', 'email', 'ativo'];

export function permissoesDe(usuario, perfisGravados) {
  const perfis = perfisGravados && typeof perfisGravados === 'object' ? perfisGravados : PERFIS_PADRAO;
  const p = perfis[usuario.perfil] || PERFIS_PADRAO[usuario.perfil] || {};
  const base = Object.fromEntries(Object.keys(PERFIS_PADRAO.Master).map(k => [k, false]));
  const perms = { ...base, ...p };
  if (usuario.perfil === 'Master') for (const k of Object.keys(perms)) perms[k] = true;   // Master vê tudo, sempre
  return perms;
}

// Vaga restrita: só Master, quem pode ver vagas restritas e as recrutadoras da vaga (responsável e apoio)
export function podeVerVaga(vaga, usuario, perms) {
  if (!vaga) return false;
  if (vaga.visibilidade !== 'restrita') return true;
  if (perms.todasVagas || usuario.perfil === 'Master') return true;
  return vaga.recrutador === usuario.id || (Array.isArray(vaga.apoio) && vaga.apoio.includes(usuario.id));
}

const sem = (dados, campos) => { const d = { ...dados }; for (const c of campos) delete d[c]; return d; };

// O que a pessoa recebe
export function ocultar(colecao, dados, perms) {
  if (!dados) return dados;
  if (colecao === 'vagas' && !perms.financeiro) return sem(dados, CAMPOS_FINANCEIROS);
  if (colecao === 'candidatos') {
    let d = dados;
    if (!perms.verSalario) d = sem(d, CAMPOS_SALARIO);
    if (!perms.verComentarios) d = sem(d, CAMPOS_COMENTARIOS);
    return d;
  }
  return dados;
}

// Ao gravar: o que a pessoa não podia ver continua como estava no banco (ela não recebeu, então não pode apagar)
export function preservar(colecao, novo, atual, perms) {
  if (!atual) return novo;
  const manter = [];
  if (colecao === 'vagas' && !perms.financeiro) manter.push(...CAMPOS_FINANCEIROS);
  if (colecao === 'candidatos') { if (!perms.verSalario) manter.push(...CAMPOS_SALARIO); if (!perms.verComentarios) manter.push(...CAMPOS_COMENTARIOS); }
  if (colecao === 'usuarios' && !perms.config) manter.push(...CAMPOS_USUARIO_PROTEGIDOS);
  const d = { ...novo };
  for (const c of manter) { if (c in atual) d[c] = atual[c]; else delete d[c]; }
  return d;
}

// Quem pode ler e gravar cada coleção
export const REGRAS = {
  vagas: { ler: p => p.pipeline, gravar: p => p.candidatos || p.financeiro || p.config },
  candidatos: { ler: p => p.candidatos, gravar: p => p.candidatos },
  indicacoes: { ler: p => p.indicacoes, gravar: p => p.indicacoes },
  // monitoramento pós-admissão: recrutadoras fazem os contatos; o financeiro atualiza a coluna dele
  monitoramentos: { ler: p => p.candidatos || p.financeiro, gravar: p => p.candidatos || p.financeiro },
  usuarios: { ler: () => true, gravar: p => p.config || p.candidatos },   // recrutadoras ajustam a jornada no planejamento
};
