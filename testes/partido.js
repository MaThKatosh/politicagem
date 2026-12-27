// Mede o crescimento do partido com e sem trabalho e confere cadeiras, fusões, bandeiras e textos.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
const telaResultado = () => '', telaVotacao = () => '', telaParlamento = () => '', barraVoto = () => '', balancoHtml = () => '';
let falhas = 0, n = 0; const ok = (c, t) => { n++; if (!c && ++falhas < 15) console.log('FALHA', t); }, ruim = /undefined|NaN|null|\\[object/;
const casasOk = q => { for (const v of NIVEIS) if (PA().casas[v]) { const c = G.casas[v]; ok(soma(Object.values(c)) === totalCasa(v) && Object.values(c).every(x => x > 0) && Object.keys(c).every(part), 'casa ' + v + ' ' + q); } ok(G.partidos.every(p => Number.isFinite(p.f) && p.f > 0), 'tamanho ' + q); const x = ptDe(); if (x) for (const k in PT_NOMES) ok(x[k] >= 0 && x[k] <= 100, k + ' ' + q); };
function novo(pais, sig, hier) { novoJogo({ pais, nome: 'Teste', g: 'f', idade: 30, e: part0(pais, sig).e, c: part0(pais, sig).c, origem: 'medico', partido: sig }); G.fila = []; G.p.hier = hier; G.p.rel = 80; }
const part0 = (pais, s) => PAISES[pais].partidos.find(p => p.s === s);
function vive(anos, acoes, q) { let max = 0;
  for (let m = 0; m < anos * 12 && !G.fim; m++) { let k = 0; while (G.fila.length && k++ < 30) { const it = G.fila[0], e = EV[it.ev], o = e.op(it.p); if (it.ev.startsWith('pt_')) { const t = e.tit(it.p) + e.txt(it.p) + o.map(x => x[0] + (x[2] || '')).join(); ok(!ruim.test(t), it.ev + ': ' + t); } const r = escolher(ri(0, o.length - 1)); if (r?.txt) ok(!ruim.test(r.txt), it.ev + ': ' + r.txt); if (!G.p.partido) return max; }
    if (G.fim || G.pres || G.exilio) break; G.p.estr = 20; G.p.saude = 90; if (acoes) for (let i = 0; i < acoes; i++) { const l = Object.keys(PT_ACOES).filter(a => estadoAcao(a)?.ok && !ACOES[a].esc).sort((a, b) => (G.uso[a] || 0) - (G.uso[b] || 0) + rnd(-0.3, 0.3)); if (l[0]) { const r = agir(l[0]); ok(!ruim.test(r.txt + JSON.stringify(r.chips)), l[0] + ' ' + r.txt); } }
    avancarMes(); casasOk(q); if (meuPartido()) max = Math.max(max, meuPartido().f); } return max; }
const md = l => l.sort((a, b) => a - b)[l.length >> 1];
for (const [sig, hier] of [['MISSÃO', 0], ['MISSÃO', 3], ['PSB', 3], ['PT', 4]]) for (const a of [0, 1, 2]) { const f4 = [], f8 = [], f0 = part0('br', sig).f, cad = []; for (let i = 0; i < 14; i++) { novo('br', sig, hier); vive(4, a, sig); if (meuPartido()?.s !== sig) continue; f4.push(meuPartido().f); vive(4, a, sig); if (meuPartido()?.s === sig) { f8.push(meuPartido().f); cad.push(cadeiras('nacao', sig)); } }
  console.log(sig + ' posto ' + hier + ', ' + a + ' ações por mês: ' + f0 + '% -> 4 anos ' + md(f4).toFixed(1) + '%, 8 anos ' + md(f8).toFixed(1) + '%, deputados ' + md(cad)); }
for (const pais in PAISES) if (!PAISES[pais].partidoRegime) for (let i = 0; i < 4; i++) { novo(pais, esc(PAISES[pais].partidos).s, 4); vive(3, 2, pais);
  for (let j = 0; j < 4 && G.p.partido; j++) { const l = alvosFusao(); if (!l.length) break; const s = l[0].s; fundir(s); ok(!part(s) && !JSON.stringify([G.pessoas, G.chefe, G.coal, G.govcoal, G.casas]).includes('"' + s + '"'), 'sobrou ' + s); casasOk('fusão ' + pais); atualizarSave(); ok(!part(s), 'voltou ' + s); }
  G = JSON.parse(JSON.stringify(G)); vive(6, 1, pais + ' depois da fusão'); }
novo('br', 'MISSÃO', 4); for (const k in BANDEIRAS) { G.ap = 9; const x = ptDe(), t = x.band.includes(k), q = x.band.length, r = trocarBandeira(k); ok(x.band.length >= 1 && x.band.length <= 3 && (r ? x.band.includes(k) !== t : x.band.length === q), 'bandeira ' + k); }
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
