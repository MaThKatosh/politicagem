// Confere os políticos reais: partidos válidos, cargos certos no começo e nas eleições, nos 27 estados.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
let falhas = 0, n = 0; const ok = (c, t) => { n++; if (!c && ++falhas < 15) console.log('FALHA', t); }, siglas = PAISES.br.partidos.map(p => p.s);
const novo = (pais, estado, cidade, partido) => novoJogo({ pais, estado, cidade, nome: 'Teste Silva', g: 'f', idade: 40, e: 0, c: 0, origem: 'advogado', partido });
ok(Object.values(DEPUTADOS).join('|').split('|').length === 513, '513 deputados');
const sigla = (x, d) => { const p = x.replace('!', '').split('/')[1]; ok(p === '' || siglas.includes(p), d + ': ' + x); };
for (const [d, t] of Object.entries({ DEPUTADOS, SENADORES, GOVERNADORES, RIVAIS_GOV, PREFEITOS })) for (const k in t) t[k].split('|').forEach(x => sigla(x, d));
for (const p of siglas) ok(DIRIGENTES[p], 'dirigente ' + p); for (const m of MINISTROS) ok(siglas.includes(m[1]), m[0]);
for (const est in UFS) { const [uf, , , , , cid] = UFS[est]; if (uf !== 'DF') ok(PREFEITOS[cid[0]], 'capital ' + cid[0]);
  for (const partido of ['PT', 'PL', 'PCO', 'MDB']) { novo('br', est, cid[0], partido);
    ok(G.chefe.nacao.n === 'Lula', 'presidente'); ok(GOVERNADORES[uf].startsWith(G.chefe.estado.n + '/'), 'governo ' + uf); if (uf !== 'DF') ok(G.chefe.cidade.real, 'prefeitura ' + uf);
    ok(soma(Object.values(G.casas.nacao)) === 513, 'soma da Câmara'); ok(G.pessoas.filter(x => x.real).length >= 9, 'gente real ' + uf); ok(new Set(G.pessoas.map(x => x.n)).size === G.pessoas.length, 'nome repetido ' + uf);
    for (const id of cargos().filter(c => !c.prop && c.via === 'voto').map(c => c.id)) { G.camp = null; G.uso = {}; G.p.idade = 50; G.p.caixa = G.p.din = 9e6; G.p.infl = G.p.rel = 90; G.t = G.cal[cargoDef(id).cal] - 7; candidatar(id);
      if (!G.camp) { ok(false, 'candidatura a ' + id + ' ' + uf); continue; } const a = G.camp.adv; ok(new Set(a.map(x => x.n)).size === a.length, 'adversário repetido ' + id); if (id === 'presidente') ok(a.every(x => x.real), 'adversário inventado: ' + a.filter(x => !x.real).map(x => x.p)); ok(!a.some(x => x.n === 'Lula'), 'terceiro mandato seguido'); a.forEach(x => ok(!/undefined|NaN/.test(retrato(x)), 'retrato ' + x.n)); }
    G.camp = null; assumir(uf === 'DF' ? 'governador' : 'prefeito'); candidatosPasta().forEach(x => ok(x.n, 'pasta')); } }
for (const pais in PAISES) if (pais !== 'br') { novo(pais, undefined, undefined, PAISES[pais].partidoRegime || PAISES[pais].partidos[0].s); const R = REAIS[pais], nomes = Object.entries(R).flatMap(([k, t]) => k === 'lider' ? [t.split('/')[0]] : t.split('|'));
  ok(G.chefe.nacao.n === R.lider.split('/')[0] && G.chefe.nacao.real, 'líder de ' + pais); ok(PAISES[pais].partidos.some(p => p.s === G.chefe.nacao.p), 'partido do líder ' + pais); ok(new Set(nomes).size === nomes.length, 'nome repetido em ' + pais);
  for (const k in R) if (k !== 'lider') ok(PAISES[pais].partidos.some(p => p.s === k), pais + ' sem o partido ' + k); if (pais !== 'cn') for (const p of PAISES[pais].partidos) ok(R[p.s], pais + ': sem políticos no ' + p.s);
  ok(G.pessoas.filter(x => x.real).every(x => nomes.includes(x.n)) && G.pessoas.filter(x => x.real).length >= 3, 'gente de ' + pais); ok(new Set(G.pessoas.map(x => x.n)).size === G.pessoas.length, 'pessoa repetida ' + pais);
  ok(LIDERES[pais].l[0].replace('+', '').split(' ').pop() === R.lider.split('/')[0].replace('!', '').split(' ').pop(), 'mundo e país discordam: ' + pais); }
ok(Object.keys(LIDERES).length === 197 && Object.keys(MUNDO).length === 197, 'são ' + Object.keys(MUNDO).length + ' países');
for (const k in LIDERES) { const l = LIDERES[k]; ok(MUNDO[k][0] && Number.isFinite(MUNDO[k][1]) && l.l[0] && ['', 'o', 'a', 'os', 'as'].includes(l.art), 'país ' + k); ok(new Set(l.l).size === l.l.length, 'líder repetido ' + k); }
for (const p in PAISES) for (const v of PAISES[p].vizinhos) ok(LIDERES[v], 'vizinho ' + v);
novo('br', 'Bahia', 'Salvador', 'PT'); G.t += 13; for (let i = 0; i < 240; i++) tickMundo(); ok(Object.keys(G.lid).length > 60 && !G.lid.ru && !G.lid.br, 'trocas de governo'); for (const k in LIDERES) if (k !== 'br') for (const e of ['telefonema', 'cupula', 'vizinho', 'invasao', 'vitoria']) ok(!/undefined|NaN|\\+/.test(apresenta(k) + EV[e].txt({ m: k, a: 1 }) + EV[e].tit({ m: k })), e + ' ' + k);
for (const [pais, id, sig] of [['br', 'vereador', 'MISSÃO'], ['br', 'vereador', 'PCO'], ['br', 'depest', 'UP'], ['br', 'depfed', 'PSTU'], ['us', 'depfed', 'GRN'], ['de', 'depfed', 'FDP'], ['gb', 'vereador', 'SNP']]) for (let i = 0; i < 25; i++) {
  novo(pais, undefined, undefined, sig); if (!cargoDef(id)) continue; assumir(id); const nv = meuNivel(), tot = () => soma(Object.values(G.casas[nv])), t0 = totalCasa(nv), conf = q => { ok(cadeiras(nv, G.p.partido) >= 1, 'sem cadeira ' + q + ' ' + pais + ' ' + id + ' ' + G.p.partido); ok(tot() === t0 && Object.values(G.casas[nv]).every(x => x > 0), 'soma da casa ' + q + ' ' + tot()); };
  conf('na posse'); sortearCasa(nv); conf('na renovação'); const outro = PAISES[pais].partidos.find(p => p.s !== sig).s, tinha = cadeiras(nv, outro), meu = cadeiras(nv, sig); filiar(outro, true); conf('na troca'); ok(cadeiras(nv, outro) === tinha + 1 && cadeiras(nv, sig) === meu - 1, 'a cadeira muda de partido');
  filiar(sig, true); const c = G.casas[nv], q = c[sig]; delete c[sig]; const g = Object.keys(c)[0]; c[g] += q; atualizarSave(); conf('no save antigo'); }
ok(STF.length === 10 && STJ.length === 30 && new Set([...STF, ...STJ]).size === 40, 'tribunais');
for (const [c, t, l] of [['presidente', 'STF', STF], ['senador', 'STF', STF], ['depfed', 'STF', STF], ['governador', 'STJ', STJ], ['prefeito', 'TJ'], ['vereador', null], [null, null]]) for (let i = 0; i < 20; i++) { novo('br', 'Bahia', 'Salvador', 'PT'); ok(G.pessoas.filter(x => x.toga && !x.p).length === 3, 'três togados'); if (c) assumir(c); G.proc = { fase: 2, m: 3, def: 0, crime: 'corrupção' };
  const tx = EV.julgamento.txt() + EV.reu.txt() + EV.investigado.txt(); ok(G.proc.foro.t === t && (l ? l.includes(G.proc.foro.r) && tx.split(G.proc.foro.r).length === 4 : !G.proc.foro.r), 'foro de ' + c); ok(!/undefined|null/.test(tx), 'texto ' + tx); if (!i) console.log(c, '->', EV.julgamento.txt()); }
for (const est in UFS) { const uf = UFS[est][0]; ok(FACCOES[uf] && new Set(FACCOES[uf].map(f => f[0])).size === FACCOES[uf].length, 'facções ' + uf); novo('br', est, UFS[est][5][0], 'PT'); ok(G.crime.fac.map(f => f.n).join() === FACCOES[uf].map(f => f[0]).join(), 'facções no jogo ' + uf);
  G.crime.fac.forEach((f, i) => { ok(!/undefined/.test(EV.cobranca.txt({ i }) + EV.crimebairro.txt({ f: f.n })), 'texto ' + f.n); }); if (uf === 'RJ') G.crime.fac.forEach((f, i) => console.log(EV.crimebairro.txt({ f: f.n }))); }
novo('us'); G.proc = { fase: 2, m: 3, def: 0, crime: 'corrupção' }; ok(foro() === null && EV.julgamento.txt().startsWith('O tribunal vai'), 'foro só no Brasil');
novo('br', 'São Paulo', 'São Paulo', 'PT'); console.log(G.pessoas.map(x => x.n + ' [' + x.papel + ', ' + (x.p || '-') + ']').join('; '));
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
