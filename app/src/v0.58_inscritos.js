// ===================== v0.58: contador de inscritos da vaga (11/12/2026) =====================
// O número "inscritos" da vaga só subia com a busca do Apps Script antigo. As inscrições que chegam pelo
// servidor (página pública, v0.44) aparecem em "Inscrições da vaga", mas o número ficava parado.
// Agora o número mostrado é o maior entre o que está gravado na vaga (vagas trazidas da plataforma anterior
// têm só o número, sem as pessoas) e quantas inscrições a vaga tem de verdade. Nada é gravado: o valor
// gravado só é trocado durante o desenho da tela e volta em seguida.
function nInscritos58(v){
  const reais=CANDS.filter(c=>c.vagaId===v.id&&c.origem==='matriz').length;
  return Math.max(+v.inscritos||0,reais);
}
function comInscritos58(fn){
  return function(){
    const antes=VAGAS.map(v=>[v,v.inscritos]);
    try{VAGAS.forEach(v=>{v.inscritos=nInscritos58(v);});return fn.apply(this,arguments);}
    finally{antes.forEach(([v,n])=>{v.inscritos=n;});}
  };
}
vPipeline=comInscritos58(vPipeline);
csvVagas=comInscritos58(csvVagas);
