// Ajuda dos testes: banco de teste zerado, pessoas de exemplo e login local.
import { criarBanco } from '../src/banco.js';
import { migrar } from '../src/migrar.js';
import { montarApp } from '../src/app.js';

export const URL_TESTE = process.env.DATABASE_URL_TESTE;
export const pular = { skip: URL_TESTE ? false : 'sem DATABASE_URL_TESTE' };

export const PESSOAS = {
  gabu: { nome: 'Gabriela', email: 'gabu.teste@pscontrata.com.br', perfil: 'Master' },
  bela: { nome: 'Isabela', email: 'bela.teste@pscontrata.com.br', perfil: 'Recrutador' },
  mari: { nome: 'Mariana', email: 'mari.teste@pscontrata.com.br', perfil: 'Recrutador' },
  fin: { nome: 'Financeiro', email: 'fin.teste@pscontrata.com.br', perfil: 'Financeiro' },
  mkt: { nome: 'Marketing', email: 'mkt.teste@pscontrata.com.br', perfil: 'Marketing' },
  saiu: { nome: 'Ex-colega', email: 'saiu.teste@pscontrata.com.br', perfil: 'Recrutador', ativo: false },
};

export async function preparar(opcoesApp = {}) {
  process.env.LOGIN_LOCAL = '1';
  const banco = criarBanco(URL_TESTE);
  await banco.query('drop schema public cascade; create schema public;');
  await migrar(banco);
  for (const [id, d] of Object.entries(PESSOAS))
    await banco.query('insert into usuarios (id, email, dados) values ($1,$2,$3)', [id, d.email, { id, ativo: true, ...d }]);
  const app = await montarApp({ banco, ...opcoesApp });
  const cookies = {};
  for (const id of Object.keys(PESSOAS)) {
    const r = await app.inject({ method: 'POST', url: '/api/entrar/local', headers: { 'x-kanban': '1' }, payload: { email: PESSOAS[id].email } });
    const c = r.cookies.find(x => x.name === 'kv_sessao');
    if (c) cookies[id] = c.value;
  }
  // pedido como uma pessoa: como('bela').put('/api/vagas/v1', {...})
  const como = (id, extra = {}) => {
    const headers = { 'x-kanban': '1', ...(extra.headers || {}) };
    const cookiesReq = cookies[id] ? { kv_sessao: cookies[id] } : {};
    return {
      get: url => app.inject({ method: 'GET', url, headers, cookies: cookiesReq }),
      put: (url, payload) => app.inject({ method: 'PUT', url, payload, headers, cookies: cookiesReq }),
      post: (url, payload) => app.inject({ method: 'POST', url, payload, headers, cookies: cookiesReq }),
      del: url => app.inject({ method: 'DELETE', url, headers, cookies: cookiesReq }),
    };
  };
  return { banco, app, cookies, como };
}
