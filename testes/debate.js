// Joga debates completos com talentos e jeitos de responder diferentes, e confere textos, placar e quem costuma ganhar.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
let falhas = 0, n = 0; const tagP = s => s, ok = (c, t) => { n++; if (!c && ++falhas < 15) console.log('FALHA', t); }, ruim = /undefined|NaN|null|\\[object/;
for (const d of DEBATES) for (const o of d.o) { ok(ATTR[o[1]], 'talento ' + o[0]); for (const g in o[3]) ok(GRUPOS[g], 'grupo ' + o[0]); }
const jeitos = { sorteio: o => ri(0, o.length - 1), 'melhor talento': o => { const v = x => (+(x[2].match(/ (\\d)/)?.[1] || 0)) + (/combina/.test(x[2]) ? 1.5 : /contradiz/.test(x[2]) ? -2 : 0) + (+(x[2].match(/(\\d+)%/)?.[1] || 0) / 20); return o.map((x, i) => [v(x), i]).sort((a, b) => b[0] - a[0])[0][1]; } };
function joga(pais, cargo, attr, jeito, antigo) {
  novoJogo({ pais, nome: 'Teste', g: 'f', idade: 45, e: ri(-60, 60), c: ri(-60, 60), origem: 'medico', partido: PAISES[pais].partidoRegime || PAISES[pais].partidos[0].s }); G.fila = []; for (const k in attr) G.p.attr[k] = attr[k];
  G.p.caixa = G.p.din = 9e6; G.p.infl = G.p.rel = 90; for (const f of NIVEIS) G.p.fama[f] = 80; const c = cargoDef(cargo); if (!c || !G.cal[c.cal]) return; G.t = G.cal[c.cal] - 5; candidatar(cargo); if (!G.camp) return; G.fila = [];
  const antes = G.camp.pts; abrir('debate', antigo ? { adv: 'Fulana', tema: 2 } : {}); let r, k = 0;
  while (G.fila.length && k++ < 10) { G = JSON.parse(JSON.stringify(G)); const p = G.fila[0].p, e = EV.debate, o = e.op(p), t = e.tit(p) + e.txt(p) + e.html(p) + o.map(x => x[0] + x[2]).join(); ok(!ruim.test(t), t.match(ruim) + ' em ' + e.txt(p)); ok(o.length >= 2, 'opções'); r = escolher(jeitos[jeito](o)); }
  ok(k === 4 && r.tit && !ruim.test(r.tit + r.txt + r.html()), 'fim do debate'); ok(G.camp.adv.every(a => Number.isFinite(a.fz)), 'força dos adversários'); return /venceu|Vitória/.test(r.tit) ? 1 : /perdeu/.test(r.tit) ? 3 : 2;
}
for (const [nome, cargo, attr] of [['iniciante, prefeitura', 'prefeito', { car: 3, ora: 3, art: 3, ges: 3 }], ['oratória 5, prefeitura', 'prefeito', { car: 4, ora: 5, art: 3, ges: 3 }], ['oratória 2, prefeitura', 'prefeito', { car: 3, ora: 2, art: 4, ges: 3 }], ['veterano, Presidência', 'presidente', { car: 5, ora: 5, art: 5, ges: 5 }], ['iniciante, Presidência', 'presidente', { car: 3, ora: 3, art: 3, ges: 3 }]])
  for (const j in jeitos) { const r = [0, 0, 0, 0]; for (let i = 0; i < 500; i++) r[joga('br', cargo, attr, j) || 0]++; console.log(nome + ', ' + j + ': vence ' + Math.round(r[1] / 5) + '%, no meio ' + Math.round(r[2] / 5) + '%, último ' + Math.round(r[3] / 5) + '%' + (r[0] ? ' sem debate ' + r[0] : '')); }
for (const pais in PAISES) for (const c of ['prefeito', 'presidente']) for (let i = 0; i < 6; i++) joga(pais, c, {}, 'sorteio', i > 3);
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
