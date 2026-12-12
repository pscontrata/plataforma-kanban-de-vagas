// ===================== v0.66: vaga importada da plataforma anterior não abria (12/12/2026) =====================
// A importação da plataforma anterior gravou candidatos com uma fonte que a tela não conhece. O selo do card
// (badgeFonte) procurava essa fonte na lista FONTE, não achava e a vaga travava ao abrir o Kanban.
// Correção só na tela, sem mexer nos dados: fonte desconhecida é lida como se não tivesse fonte
// (hunting, inscrição ou indicação, pelo mesmo critério de sempre: origem, observação e histórico).
(function(){
  const _f=fonteC;
  fonteC=function(c){const f=_f(c);return FONTE[f]?f:_f(Object.assign({},c,{fonte:''}));};
})();
