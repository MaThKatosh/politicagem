// O que acontece combina com a conduta, e nenhum nome se repete entre os arquivos do jogo.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(process.argv[2] || path.join(__dirname, '..'), 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => path.join(dir, f + '.js')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
src += `
const telaResultado = () => '', telaVotacao = () => '', telaParlamento = () => '', barraVoto = () => '', balancoHtml = () => '';
let falhas = 0, n = 0; const ok = (c, t, v = '') => { n++; if (!c) falhas++; console.log((c ? 'certo  ' : 'FALHA  ') + t + (v !== '' ? ': ' + v : '')); };
const teste = (t, f) => { try { f(); } catch (e) { ok(false, t, 'erro ' + e.message); } };
const jogo = (cargo, o = {}) => { novoJogo({ pais: 'br', estado: 'Paraná', nome: 'Teste', g: 'f', idade: 40, e: 0, c: 0, origem: 'medico', partido: 'PSD', ...o }); G.fila = []; G.p.estr = 10; G.p.din = 500; if (cargo) assumir(cargo); G.fila = []; };
const ate = (alvo, f) => { let k = 0; while (G.t < alvo && k++ < 300 && !G.fim) { G.fila = []; G.p.saude = 90; G.p.idade = 40; G.p.estr = 10; G.p.susp = 0; G.p.prov = 0; if (f) f(); avancarMes(); } G.fila = []; };

const bom = () => { G.p.integ = 92; G.p.susp = G.p.prov = G.p.rabo = 0; G.quebra = 0; }, ruim = () => { G.p.integ = 12; G.p.susp = 55; G.p.prov = 45; G.p.rabo = 30; };
const roda = f => { const q = {}; for (let v = 0; v < 14; v++) { jogo('prefeito'); for (let m = 0; m < 48; m++) { f(); G.fila = []; G.t++; sortearEvento(); for (const x of G.fila) q[x.ev] = (q[x.ev] || 0) + 1; } } return q; };
teste('conduta', () => { const h = roda(bom), c = roda(ruim), t = o => Object.values(o).reduce((a, b) => a + b, 0), ks = [...new Set([...Object.keys(h), ...Object.keys(c)])], s = ks.reduce((a, k) => a + Math.min((h[k] || 0) / t(h), (c[k] || 0) / t(c)), 0); ok(s < 0.86, 'honesto e corrupto vivem coisas diferentes', Math.round(s * 100) + '% em comum');
  ok(!h.jornalista && !h.ct_porta && !h.ct_documentos, 'honesto não recebe cobrança de quem tem culpa'); ok(!c.ct_premio && !c.ct_aula, 'corrupto não recebe prêmio de honestidade'); });
teste('versões', () => { for (let i = 0; i < 400; i++) for (const id of ['audio', 'mala', 'aliado', 'fakenews', 'celebridade', 'br_cpi']) { if (!i || i % 40 === 0) jogo('prefeito'); i % 2 ? bom() : ruim(); const p = i % 5 ? EV[id].dado?.() || {} : {}, t = EV[id].tit(p) + EV[id].txt(p), l = EV[id].op(p); if (/undefined|NaN|null/.test(t) || l.length < 2) { ok(false, id, t); return; } const r = l[i % l.length][1](); if (typeof r !== 'string' || /undefined|NaN/.test(r)) { ok(false, id + ' opção', r); return; } } ok(true, 'versões honesta e corrupta, e saves antigos sem dados'); });
teste('áudio', () => { let f = 0, q = 0; jogo('prefeito'); for (let i = 0; i < 300; i++) { bom(); if (EV.audio.dado().f) f++; ruim(); if (EV.audio.dado().f) q++; } ok(f > 240 && q < 60, 'áudio falso é para quem é honesto', f + ' x ' + q); });
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx);
const donos = {}; for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^(?:const|let|function|async function) ([\w$]+)/gm)) (donos[m[1]] ??= new Set()).add(f);
const rep = Object.entries(donos).filter(x => x[1].size > 1).map(x => x[0] + ' em ' + [...x[1]].join(' e ')); console.log(rep.length ? 'FALHA  nomes repetidos: ' + rep.join('; ') : 'certo  nenhum nome repetido entre os arquivos'); if (rep.length) process.exitCode = 1;
