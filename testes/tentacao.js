// Crimes só por oportunidade: nenhum botão, propostas nas situações certas, na frequência certa, com saída honesta.
const vm = require('vm'), fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const tela = fs.readFileSync(path.join(dir, 'ui.js'), 'utf8'), ctx = vm.createContext({ tela, console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
let falhas = 0, n = 0; const ok = (c, t) => { n++; if (!c && ++falhas < 15) console.log('FALHA', t); }, ruim = /undefined|NaN|\\bnull\\b|\\[object/;
const novo = cargo => { do novoJogo({ pais: 'br', dif: 1.1, nome: 'Teste', g: 'f', idade: 45, e: 0, c: 0, origem: 'medico', partido: 'PSD' }); while (!PA().casas.cidade); G.fila = []; if (cargo) assumir(cargo); G.fila = []; };
// nenhum crime em botão
ok(!Object.values(ACOES).some(a => a.mal), 'ação ilegal na agenda'); for (const k in CRIMES) ok(!ACOES[k] && !SOMBRA[k], 'crime em botão: ' + k);
ok(!/Comprar votos|Destruir provas|'golpe', 'iniciar'|sombraAlvo|'comprar'/.test(tela), 'botão de crime na tela'); ok(!DEFESA.comprar && !GOLPE.iniciar, 'comando de crime sobrando');
for (const k in TENTA) ok(EV[k], 'oportunidade sem texto: ' + k);
// cada situação chama a sua proposta, e todas as opções funcionam
const CENARIO = { tt_obra: () => novo('prefeito'), tt_caixa: () => { novo(); G.t = G.cal.municipal - 6; candidatar('prefeito'); G.p.caixa = 0; G.p.din = 5; }, tt_votos: () => { novo(); G.t = G.cal.municipal - 6; candidatar('prefeito'); G.t = G.cal.municipal - 2; G.p.caixa = 9e5; }, tt_robos: () => { novo(); G.t = G.cal.municipal - 6; candidatar('prefeito'); G.p.caixa = 9e5; },
  tt_padaria: () => { novo('depfed'); G.p.cx2 = 400; }, tt_caixas: () => { novo('prefeito'); G.p.prov = 30; G.p.susp = 40; G.p.din = 900; }, tt_segredo: () => { novo('vereador'); G.pessoas[2].segredo = 'um diploma falso'; }, tt_queda: () => { novo('prefeito'); G.queda = { et: 0, m: 3, def: 0 }; G.p.din = 9000; },
  tt_lei: () => { for (let i = 0; i < 400; i++) { novo('depfed'); G.p.din = 9e4; const l = esc(Object.keys(LEIS)); G.projs = [{ id: 7, lei: l, nivel: 'nacao', autor: 'eu', fase: 'plenario', m: 2, bonus: {}, geral: 0 }]; if (leiAperto()) return; } }, tt_mala: () => novo('vereador'), tt_bairro: () => { novo(); G.t = G.cal.municipal - 6; candidatar('vereador'); }, tt_tregua: () => { novo('governador'); G.ent.estado.ind.seguranca = 30; },
  tt_recado: () => { novo('depfed'); G.p.rabo = 40; G.pessoas[1].rel = 5; }, tt_fuga: () => { novo(); prender(40, 'corrupção'); G.p.din = 500; }, tt_quartel: () => { novo('presidente'); G.solidez = 40; G.p.gr.mil = 80; } };
for (const k in TENTA) { ok(CENARIO[k], 'sem cenário: ' + k); if (!CENARIO[k]) continue; let sim = 0, nao = 0;
  for (let i = 0; i < 25; i++) for (let j = 0; j < 4; j++) { CENARIO[k](); G.fila = []; ok(TENTA[k].ch() > 0, 'a situação não chama ' + k); const p = EV[k].dado ? EV[k].dado() : {}; G.fila = [{ ev: k, p }]; const o = EV[k].op(p), t = EV[k].tit(p) + EV[k].txt(p) + o.map(x => x[0] + (x[2] || '')).join(); ok(!ruim.test(t), k + ': ' + t); ok(o.length >= 3 || k === 'tt_padaria', 'poucas saídas ' + k); ok(o.some(x => !/ilegal/.test(x[2] || '')), 'sem saída honesta ' + k); ok(/ilegal/.test(o[0][2]), 'crime sem aviso ' + k);
    if (j >= o.length) continue; const a = { ...tent() }, r = escolher(j); ok(r?.txt && !ruim.test(r.txt + JSON.stringify(r.chips)), k + ' resposta ' + j + ': ' + r?.txt); sim += tent().sim > a.sim; nao += tent().nao > a.nao; for (const v of [G.p.din, G.p.cx2, G.p.prov, G.p.rabo]) ok(Number.isFinite(v), 'número ' + k); G = JSON.parse(JSON.stringify(G)); if (!G.fim) { G.fila = []; avancarMes(); } }
  ok(sim && nao, 'reputação parada em ' + k); }
// calma: quem não está nessas situações quase não é procurado
{ novo(); ok(!Object.keys(TENTA).some(k => k !== 'tt_mala' && !TENTA[k].preso && TENTA[k].ch() > 1.5), 'cidadão comum assediado'); }
// frequência em um mandato inteiro, aceitando tudo ou recusando tudo
const T = {}; for (const jeito of ['aceita', 'recusa']) { let q = 0, m = 0; const v = {}; for (let i = 0; i < 40; i++) { novo('prefeito'); for (let t = 0; t < 44 && !G.fim && G.cargo; t++) { let g = 0; while (G.fila.length && g++ < 20 && !G.fim) { const it = G.fila[0], o = EV[it.ev].op(it.p); if (/^tt_/.test(it.ev)) { q++; v[it.ev] = (v[it.ev] || 0) + 1; } escolher(/^tt_/.test(it.ev) ? (jeito === 'aceita' ? 0 : 1) : ri(0, o.length - 1)); } G.pres = null; G.proc = null; avancarMes(); m++; } } T[jeito] = q / m * 12; console.log(jeito, 'tudo:', T[jeito].toFixed(1), 'propostas por ano |', JSON.stringify(v)); }
ok(T.aceita > T.recusa * 1.25, 'aceitar não atrai mais propostas'); ok(T.recusa > 0.2 && T.recusa < 1.8 && T.aceita < 4, 'frequência fora do esperado');
console.log(n, 'conferências; falhas:', falhas); process.exitCode = falhas ? 1 : 0;`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
