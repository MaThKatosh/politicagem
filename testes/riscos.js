// Provoca cada tropeço das ações em situações variadas e confere textos, números e a frequência prometida no cartão.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
let falhas = 0, n = 0; const vistos = new Set(), ok = (c, t) => { n++; if (!c && ++falhas < 15) console.log('FALHA', t); };
const numeros = (o, c = 'G') => { for (const k in o) { const v = o[k]; if (typeof v === 'number') { if (!Number.isFinite(v)) ok(false, c + '.' + k); } else if (v && typeof v === 'object') numeros(v, c + '.' + k); } };
for (const k in RISCOS) ok(ACOES[k], 'risco sem ação: ' + k); for (const k of SEGURAS) ok(ACOES[k] && !RISCOS[k], 'segura: ' + k);
for (const pais of ['br', 'us', 'pt', 'cn', 'ru']) for (const cargo of [null, 'leg', 'prefeito', 'governador', 'ministro', 'presidente']) for (const camp of [false, true]) for (const fama of [5, 80]) {
  novoJogo({ pais, nome: 'Teste', g: 'f', idade: 45, e: 0, c: 0, origem: 'medico', partido: PAISES[pais].partidoRegime || PAISES[pais].partidos[0].s });
  if (cargo === 'leg') { const c = cargos().find(x => x.tipo === 'leg'); if (c) assumir(c.id); } else if (cargo && cargoDef(cargo)) assumir(cargo, { pasta: 'economia' }); G.fila = [];
  G.casos = [{ id: 'c1', n: 'Luz na rua', g: 'media', p: 2, f: 0, ini: G.t, ate: G.t + 5, r: 'Luz acesa.' }];
  if (camp) { const c = cargos().find(x => !x.prop && x.via === 'voto'); if (c) G.camp = { cargo: c.id, cal: c.cal, pts: 0, adv: [{ n: 'Rival', p: PA().partidos[0].s, fz: 1 }], temas: [], debates: 0 }; }
  for (const f of NIVEIS) G.p.fama[f] = fama; G.p.din = 9e6; G.p.mand = 9e6; G.p.cx2 = 50; G.p.prov = 20; G.p.infl = fama; criarRival(); G.rival.rel = ri(5, 80); if (G.p.partido) G.p.hier = fama > 50 ? 4 : ri(0, 3); G.pessoas[0].rel = 70; G.pessoas[1].segredo = 'x'; const ini = JSON.stringify(G);
  for (const k in ACOES) { const poe = () => { if (NOVAS[k]) G.cam = { k: NOVAS[k][0], n: 50, ini: 0, al: 'Ana' }; if (k === 'marca') { G.marca = { id: 'fila', nv: meuNivel(), n: 50, cap: 1, ini: G.t, cargo: G.cargo?.id }; } }; poe(); const e = estadoAcao(k); if (!e?.ok || ['renunciar', 'dissolver', 'bomba'].includes(k)) continue; const args = ACOES[k].esc ? ACOES[k].esc().slice(0, 3).map(o => o.v) : [undefined];
    if (RISCOS[k]) for (const arg of args) { const r = riscoDe(k, arg); ok(r >= 0 && r <= 100, k + ' risco ' + r); if (RISCOS[k].so) continue;
      for (let i = 0; i < 6; i++) { CHIPS = []; const t = RISCOS[k].f(arg); vistos.add(k); ok(typeof t === 'string' && t.length > 20 && !/undefined|NaN|null|\\[object/.test(t + JSON.stringify(CHIPS)), k + ': ' + t); numeros(G); if (G.news[0]) ok(!/undefined|NaN/.test(G.news[0].x), 'notícia'); G = JSON.parse(ini); poe(); } }
    for (const arg of args) { const r = agir(k, arg); ok(r && !/undefined|NaN/.test(r.tit + r.txt), 'agir ' + k); numeros(G); G = JSON.parse(ini); poe(); } G = JSON.parse(ini); } }
const falta = Object.keys(RISCOS).filter(k => !RISCOS[k].so && !vistos.has(k)); ok(!falta.length, 'tropeços não testados: ' + falta);
novoJogo({ pais: 'br', nome: 'Teste', g: 'f', idade: 30, e: 0, c: 0, origem: 'medico', partido: 'PT' }); G.fila = []; const ini = JSON.stringify(G);
for (const fama of [10, 40, 80]) { let ruins = 0, r; for (let i = 0; i < 4000; i++) { G = JSON.parse(ini); G.p.fama.cidade = fama; r = riscoDe('protesto'); G.ap = 4; if (agir('protesto').mal) ruins++; } console.log('protesto com fama', fama, '- risco', Math.round(r) + '%', 'aconteceu', (ruins / 40).toFixed(1) + '%'); ok(Math.abs(ruins / 40 - r) < 3, 'frequência do protesto'); }
G = JSON.parse(ini); console.log('começo de carreira:', Object.keys(RISCOS).filter(k => estadoAcao(k)?.ok && !RISCOS[k].alvo).map(k => k + ' ' + Math.round(riscoDe(k)) + '%').join(', '));
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
