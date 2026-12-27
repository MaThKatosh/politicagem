'use strict';
// A vida do partido: apoio popular, militância, presença pelo país, união interna, bandeiras e cofre.
// O estado fica em G.pt[sigla]; o tamanho (p.f) cresce quando o partido está mais forte do que o tamanho dele pede.
const PT_NOMES = { ap: 'Apoio popular', mil: 'Militância', pres: 'Presença pelo país', uni: 'União interna' };
const PT_TXT = { ap: 'Quanta gente simpatiza com o partido', mil: 'Quem trabalha de graça por ele', pres: 'Em quantas cidades ele tem gente e sede', uni: 'O quanto as alas se entendem' };
const PT_PESO = { ap: 0.4, mil: 0.25, pres: 0.25, uni: 0.1 };
// ponto de partida de alguns partidos brasileiros [militância, presença]: estimativas para o jogo
const PT_PERFIL = { PT: [75, 75], PL: [68, 75], MDB: [40, 90], PSD: [32, 88], PP: [32, 84], 'UNIÃO': [30, 82], REP: [50, 72], PSB: [42, 62], PSDB: [35, 60], PODE: [30, 50], PDT: [45, 55], PSOL: [68, 35], PCdoB: [62, 35], 'MISSÃO': [66, 10], NOVO: [58, 30], REDE: [45, 20], UP: [60, 8], PCB: [52, 8], PSTU: [52, 6], PCO: [50, 5] };
// n nome, i indicador ligado à causa, g quem se aproxima, e/c posição da causa (sem posição, serve a qualquer partido)
const BANDEIRAS = {
  seg: { n: 'Ruas seguras', i: 'seguranca', g: ['media', 'mil'], c: 45 }, saude: { n: 'Saúde que atende', i: 'saude', g: ['pobres', 'serv'] },
  edu: { n: 'Escola de qualidade', i: 'educacao', g: ['jovens', 'media'] }, emp: { n: 'Emprego e salário', i: 'emprego', g: ['trab', 'pobres'], e: -30 },
  imp: { n: 'Menos impostos', i: 'economia', g: ['emp', 'media'], e: 55 }, eti: { n: 'Combate à corrupção', i: 'integridade', g: ['media', 'relig'] },
  amb: { n: 'Meio ambiente', i: 'ambiente', g: ['jovens'], c: -35 }, igual: { n: 'Combate à pobreza', i: 'igualdade', g: ['pobres', 'trab'], e: -50 },
  campo: { n: 'Força do campo', i: 'infra', g: ['rural'], e: 30, c: 40 }, fam: { n: 'Família e fé', i: null, g: ['relig'], c: 65 }, lib: { n: 'Liberdade e direitos', i: 'liberdade', g: ['jovens', 'trab'], c: -45 },
};
const encaixe = (b, p) => { const ks = ['e', 'c'].filter(k => b[k] !== undefined); return ks.length ? clamp(1 - soma(ks.map(k => Math.abs(b[k] - p[k]))) / ks.length / 55, -1, 1) : 0.4; };
const maiorPt = () => Math.max(...PA().partidos.map(p => p.f));
const raizPt = p => 72 * Math.sqrt(p.f / maiorPt());
const forcaPt = x => soma(Object.keys(PT_PESO).map(k => x[k] * PT_PESO[k]));
function ptDe(s = G.p.partido) {
  const p = s && part(s); if (!p) return null; G.pt ??= {};
  if (!G.pt[s]) {
    const r = Math.min(1, Math.sqrt(p.f / maiorPt())), pf = G.pais === 'br' && !p.meu && PT_PERFIL[s];
    const x = p.meu ? { ap: 28 + G.p.fama.nacao * 0.2, mil: 48, pres: 8, uni: 78 } : { ap: 22 + 46 * r, mil: pf ? pf[0] : 38 + 20 * r, pres: pf ? pf[1] : 12 + 70 * r, uni: 60 };
    x.piso = { ap: x.ap, mil: x.mil, pres: x.pres }; x.ini = { ...x.piso }; x.k = forcaPt(x) - raizPt(p); x.cx = Math.round(20 + p.f * 10); x.deg = degrau(p); x.tend = 0; x.pref = null;
    x.band = Object.keys(BANDEIRAS).sort((a, b) => encaixe(BANDEIRAS[b], p) - encaixe(BANDEIRAS[a], p)).slice(0, 2); G.pt[s] = x;
  }
  return G.pt[s];
}
// quanto o partido melhorou desde que você entrou: vale até 24 pontos na disputa interna
const marcaPt = () => { const x = ptDe(); if (x) x.ent = { ap: x.ap, mil: x.mil, pres: x.pres, uni: x.uni }; };
function trabalhoPt() { const x = ptDe(); if (!x) return 0; const a = x.ent || { ...x.ini, uni: 60 }; return clamp(soma(Object.keys(PT_PESO).map(k => (x[k] - (a[k] ?? x[k])) * PT_PESO[k])) * 1.6, -10, 24); }
// quanto o partido está acima (ou abaixo) da força que o tamanho dele exige
const folgaPt = s => { const x = ptDe(s); return x ? forcaPt(x) - x.k - raizPt(part(s || G.p.partido)) : 0; };
const DEGRAUS = ['nanico', 'pequeno', 'médio', 'grande', 'o maior do país'];
function degrau(p) { if (G.partidos.every(q => q === p || q.f <= p.f)) return 4; const r = p.f / maiorPt(); return r < 0.12 ? 0 : r < 0.32 ? 1 : r < 0.65 ? 2 : 3; }
const tendPt = v => v > 1.2 ? 'crescendo rápido' : v > 0.25 ? 'crescendo' : v < -1.2 ? 'encolhendo rápido' : v < -0.25 ? 'encolhendo' : 'estável';
// cláusula de desempenho (Emenda Constitucional 97/2017): sem ela, o partido perde fundo partidário e tempo de TV
function clausula(p = meuPartido()) { if (G.pais !== 'br' || !p) return null; const a = Math.floor(G.t / 12), m = a > 2030 || (a === 2030 && G.t % 12 >= 9) ? [3, 15] : [2.5, 13]; return { pct: m[0], dep: m[1], ok: p.f >= m[0] || cadeiras('nacao', p.s) >= m[1] }; }
const rendaPt = () => { const p = meuPartido(), x = ptDe(), c = clausula(p); return Math.round((!c || c.ok ? 4 + p.f * 3 : 0) + x.mil * 0.12); };
// mexe nos números do partido; quanto mais alto o valor, mais difícil subir
function mexePt(o, quieto) {
  const x = ptDe(); if (!x) return;
  for (const k in o) { if (k === 'cx') { x.cx = Math.max(0, x.cx + o.cx); if (!quieto) CHIPS.push({ t: 'Cofre do partido', x: (o.cx > 0 ? '+' : '') + din(o.cx), bom: o.cx > 0 }); continue; }
    const v = o[k] > 0 ? o[k] * clamp((100 - x[k]) / 60, 0.15, 1.2) : o[k]; x[k] = clamp(x[k] + v); if (!quieto) chip(PT_NOMES[k] + (k === 'ap' ? ' do partido' : ''), v); }
}
// muda a fatia do eleitorado em proporção ao tamanho (m = 0.05 é 5% a mais)
function crescePt(m) { const p = meuPartido(); if (!p) return; const v = p.f * m; p.f = Math.max(0.05, p.f + v); if (Math.abs(v) >= 0.05) chip('Tamanho do partido', v); }
function tickPartido() {
  const p = meuPartido(), x = ptDe(); if (!p || G.regime === 'partido_unico') return;
  const g = G.p, ini = G.ent.nacao.ini, ch = G.chefe.nacao; let al = x.piso.ap;
  for (const b of x.band) { const B = BANDEIRAS[b]; al += encaixe(B, p) * 4 + (B.i ? clamp((G.ent.nacao.ind[B.i] - (ini[B.i] ?? 50)) * 0.2, -2, 4) * (ch?.p === p.s || ehChefe() ? 1 : 0) : 0); if (b === 'eti' && (g.susp > 25 || G.proc)) al -= 8; }
  al += clamp((pop() - 50) * (0.05 + g.hier * 0.07) * Math.min(1.2, g.fama.nacao / 50), -10, 14); if (ch && ch.p === p.s) al += clamp((ch.aprov - 46) * 0.3, -9, 9);
  al -= ((G.proc ? 8 : 0) + (G.pres ? 12 : 0) + Math.max(0, g.susp - 30) * 0.2) * (0.2 + g.hier * 0.2);
  x.ap = clamp(x.ap + (al - x.ap) * 0.03 + normal() * 0.5); x.mil = clamp(x.mil + (x.piso.mil - x.mil) * 0.02); x.pres = clamp(x.pres + (x.piso.pres - x.pres) * 0.008); x.uni = clamp(x.uni + (58 - x.uni) * 0.02 + normal() * 0.6);
  for (const k in x.piso) x.piso[k] += (x[k] - x.piso[k]) * 0.014; // o que se mantém por muito tempo vira hábito
  const v = clamp(folgaPt() * 0.0017, -0.02, 0.03), a = p.f; p.f = Math.max(0.05, p.f * (1 + v)); x.tend = v * 100; x.cx = Math.max(0, x.cx + rendaPt());
  const d = degrau(p); if (d > x.deg) { x.deg = d; mexePt({ ap: 3, mil: 3 }, true); g.infl = clamp(g.infl + 1 + g.hier); noticia(`${p.s} muda de patamar: agora é ${d === 4 ? DEGRAUS[4] : 'um partido ' + DEGRAUS[d]}.`, 1); if (d === 4 && x.ini.pres < 70) conquista('partidao'); } else if (d < x.deg && p.f < a) x.deg = d;
  for (const k in PA().cal) if (G.cal[k] - G.t === 7 && g.hier >= 3 && !G.pres && !G.exilio && !G.dit && G.regime !== 'ditadura' && NIVEIS.some(n => PA().casas[n]?.[2] === k)) abrir('pt_chapa', { k, n: PA().cal[k].n });
}
// ---------- ligações com o resto do jogo ----------
const PTG = () => { const x = G.p.partido && G.regime !== 'partido_unico' ? ptDe() : null; return x; };
const gruposPt = k => { const x = PTG(); return x ? clamp((x.ap - x.ini.ap) * 0.06, -3, 4) + (x.band.some(b => BANDEIRAS[b].g.includes(k)) ? 0.8 : 0) : 0; };
const campanhaPt = () => { const x = PTG(); return x ? clamp((x.mil - x.ini.mil) * 0.07, 0, 3) : 0; };
function leiPt(pr) { // lei sua que cumpre uma bandeira do partido
  const x = PTG(); if (!x || pr.revoga) return; const l = LEIS[pr.lei], b = x.band.find(k => { const B = BANDEIRAS[k]; return B.i ? (l.base[B.i] || 0) >= 3 : l.c >= 45; }); if (!b) return;
  mexePt({ ap: { cidade: 2.5, estado: 4, nacao: 6 }[pr.nivel], mil: 3 }); ef({ rel: 3 }); noticia(`${G.p.partido} comemora: ${l.n} cumpre a bandeira "${BANDEIRAS[b].n}".`, 1);
}
const fotoPt = k => { const s = G.p.partido; if (!s || G.regime === 'partido_unico') return null; const r = {}; for (const n of NIVEIS) if (PA().casas[n]?.[2] === k) r[n] = cadeiras(n, s); return Object.keys(r).length ? { s, f: part(s).f, r } : null; };
function planoPt(k) { const x = PTG(); if (!x?.plano || x.plano.k !== k) return; meuPartido().f *= x.plano.m; x.ult = x.plano.t; delete x.plano; }
function balancoPt(k, a, res) {
  const p = meuPartido(); if (!a || !p || p.s !== a.s) return; const x = ptDe(), l = NIVEIS.filter(n => n in a.r).map(n => [PA().casas[n][0] + (n === 'nacao' ? '' : ` (${G.ent[n].nome})`), a.r[n], cadeiras(n, p.s)]);
  let pf = null; if (G.pais === 'br' && k !== 'geral' && PA().casas.cidade?.[2] === k) { const n = Math.min(3800, Math.round(5569 * p.f / 100 * clamp((x.pres / 60) ** 1.4, 0.04, 1.6) * rnd(0.88, 1.12))); pf = [x.pref, n]; x.pref = n; }
  const d = soma(l.map(y => y[2] - y[1])) + (pf && pf[0] !== null ? (pf[1] - pf[0]) / 40 : 0); if (res?.ganhou) mexePt({ ap: 4, mil: 5 }, true); mexePt(d > 0 ? { ap: 2, mil: 4, uni: 4 } : d < 0 ? { mil: -2, uni: -5 } : {}, true);
  abrir('pt_urnas', { s: p.s, n: PA().cal[k].n, l, pf, d, cl: k === 'geral' ? clausula(p) : null, ult: x.ult || '' }); delete x.ult;
}
// tira cadeiras de um partido e passa a outro, sem mudar o total da casa
function passaCadeira(n, de, para, q) { const c = G.casas[n]; q = Math.min(q, c[de] || 0); if (!q) return 0; c[de] -= q; if (!c[de]) delete c[de]; c[para] = (c[para] || 0) + q; return q; }
const dono = id => { const x = G.chefe[id]; return x ? x.p : null; };
const alvosFusao = () => { const p = meuPartido(); return p && G.partidos.length > 3 ? G.partidos.filter(q => q !== p && !q.meu && q.f < p.f * 0.8 && dist(q, p) < 60 && dono('nacao') !== q.s && !ehChefe()) : []; };
const chFusao = s => { const q = part(s), p = meuPartido(); return clamp(18 + q.rel * 0.4 + G.p.infl * 0.3 + G.p.attr.art * 4 - dist(q, p) * 0.5 - q.f / p.f * 30, 3, 85); };
function fundir(s) {
  const p = meuPartido(), q = part(s), v = q.f * 0.75; p.f += v; chip('Tamanho do partido', v); for (const n of NIVEIS) if (G.casas[n]) passaCadeira(n, s, p.s, 9999);
  for (const x of G.pessoas) if (x.p === s) x.p = p.s; for (const n of NIVEIS) if (G.chefe[n]?.p === s) G.chefe[n].p = p.s; if (G.sucessor?.nv.p === s) G.sucessor.nv.p = p.s; if (G.camp) for (const a of G.camp.adv) if (a.p === s) a.p = esc(G.partidos.filter(y => y !== q && y !== p)).s;
  for (const c of ['coal', 'govcoal']) if (G[c]?.includes(s)) G[c] = [...new Set(G[c].map(y => y === s ? p.s : y))]; for (const k in G.gab) if (G.gab[k]?.p === s) G.gab[k].p = p.s;
  G.partidos = G.partidos.filter(y => y !== q); G.fundidos = [...(G.fundidos || []), s]; if (G.pt) delete G.pt[s];
}
const janela = () => G.pais !== 'br' || meuPartido()?.meu || (G.cal.geral - G.t >= 5 && G.cal.geral - G.t <= 7);
const alvosBancada = () => { const p = meuPartido(); return Object.keys(G.casas.nacao || {}).filter(s => s !== p.s && part(s) && G.casas.nacao[s] > 1 && dist(part(s), p) < 95); };
const chBancada = () => clamp(24 + G.p.infl * 0.45 + G.p.attr.art * 5 + folgaPt() * 0.5 - (janela() ? 0 : 28), 4, 85);

// ---------- ações ----------
const kPt = () => [0.32, 0.5, 0.75, 1, 1.1][G.p.hier];
const ctPt = (b, m = 0) => () => (b + m * meuPartido().f) * (G.p.hier >= 3 ? 1 : 0.3);
const ptCond = (h, f) => () => { const p = meuPartido(); if (!p || G.pres || G.exilio || G.regime === 'partido_unico' || G.p.hier < h) return null; return f ? f(p) : true; };
const rPt = (id, v) => rende(id, v * kPt());
const PT_ACOES = {
  pt_filiar: { h: 0, n: 'Campanha de filiação', d: 'Mesa na praça, ficha na mão e conversa com quem nunca entrou em partido.', f: () => { mexePt({ mil: rPt('pt_filiar', 6 + G.p.attr.car), ap: rPt('pt_filiar', 1.5) }); ef({ rel: 1.5, estr: 3 }); return 'A pilha de fichas cresceu. Três pessoas assinaram só para sair do sol, mas ficaram.'; } },
  pt_bairro: { h: 0, n: 'Mutirão do partido', d: 'Resolver problemas pequenos do bairro com a camisa do partido.', f: () => { mexePt({ ap: rPt('pt_bairro', 4 + G.p.attr.car * 0.8), mil: rPt('pt_bairro', 1.5) }); ef({ rel: 1, estr: 4, gr: { pobres: 1 } }); return 'Praça limpa, lâmpada trocada e muita gente perguntando quem são vocês.'; } },
  pt_curso: { h: 0, n: 'Curso de formação', d: 'Preparar militantes e futuros candidatos.', custo: ctPt(30, 2), f: () => { mexePt({ mil: rPt('pt_curso', 4), uni: rPt('pt_curso', 6) }); ef({ rel: 2 }); crescer('art', 4); return 'A turma saiu falando a mesma língua, o que em partido é quase um milagre.'; } },
  pt_diretorio: { h: 1, n: 'Abrir diretórios', d: 'Levar sede e gente do partido a mais cidades.', custo: ctPt(60, 12), f: () => { mexePt({ pres: rPt('pt_diretorio', 7 + G.p.infl * 0.05) }); ef({ rel: 1.5, estr: 2 }); return 'Mais uma placa na parede, mais um grupo de mensagens que nunca dorme.'; } },
  pt_caravana: { h: 2, n: 'Caravana pelo país', d: 'Uma semana de estrada, ouvindo gente e reunindo lideranças locais.', custo: ctPt(70, 5), f: () => { mexePt({ ap: rPt('pt_caravana', 5), pres: rPt('pt_caravana', 3.5) }); ef({ fama: 3, nivel: 'nacao', estr: 9 }); return 'Doze cidades, onze pastéis e um caderno cheio de pedidos.'; } },
  pt_alas: { h: 2, n: 'Juntar as alas', d: 'Colocar na mesma sala quem não se fala desde a última convenção.', f: () => { mexePt({ uni: rPt('pt_alas', 9 + G.p.attr.art * 2) }); ef({ rel: 2, estr: 4 }); return 'Ninguém pediu desculpa, mas todos ficaram para o café.'; } },
  pt_tv: { h: 3, n: 'Propaganda do partido', d: 'Peças na TV e nas redes sobre as bandeiras do partido.', custo: ctPt(110, 14), f: () => { const c = clausula(), k = c && !c.ok ? 0.65 : 1; mexePt({ ap: rPt('pt_tv', 9) * k }); return k < 1 ? 'Sem tempo de TV, a campanha ficou nas redes. Alcançou quem já gostava e mais alguns.' : 'O jingle grudou. Até o adversário foi visto assobiando.'; } },
  pt_vaquinha: { h: 3, n: 'Arrecadar para o partido', d: 'Doações de filiados e simpatizantes, tudo declarado.', f: () => { mexePt({ cx: Math.round(rende('pt_vaquinha', 45 + ptDe().mil * 1.2 + meuPartido().f * 5)) }); ef({ estr: 2 }); return 'Muita doação pequena, com recado carinhoso e pedido de emprego.'; } },
  pt_etica: { h: 3, n: 'Expulsar os enrolados', d: 'Comissão de ética contra filiados sob suspeita.', f: () => { mexePt({ ap: rPt('pt_etica', G.p.susp > 30 ? 1.5 : 7), uni: -7 }); ef({ integ: 2, rel: -2 }); return G.p.susp > 30 ? 'A imprensa perguntou por que a lista não tinha o seu nome.' : 'Quatro expulsos, uma ameaça de processo e muitos elogios na rua.'; } },
  pt_bancada: { h: 3, n: 'Atrair parlamentares', d: 'Convidar deputados de partidos próximos a trocar de lado.', ap: 2, cond: () => !alvosBancada().length ? 'Nenhuma bancada próxima para procurar.' : true, f: () => {
    if (!chance(chBancada())) { const q = part(esc(alvosBancada())); q.rel = clamp(q.rel - 6); return janela() ? `O convite chegou primeiro ao líder do ${q.s}, que não gostou.` : `Fora da janela partidária, trocar de partido pode custar o mandato. O convidado do ${q.s} preferiu não arriscar.`; }
    const s = esc(alvosBancada()), q = passaCadeira('nacao', s, G.p.partido, Math.max(1, Math.round(1 + G.p.infl / 35 + totalCasa('nacao') / 400 * rnd(1)))); part(s).rel = clamp(part(s).rel - 9); chip('Cadeiras no Congresso', q); crescePt(0.03); mexePt({ uni: -2 }); noticia(`${pl(q, 'parlamentar troca', 'parlamentares trocam')} o ${s} pelo ${G.p.partido}.`, 1); return `${pl(q, 'parlamentar assinou', 'parlamentares assinaram')} a ficha, com foto e discurso sobre recomeço.`; } },
  pt_fusao: { h: 4, n: 'Incorporar outro partido', d: 'Propor a um partido menor que vire parte do seu.', ap: 2, custo: ctPt(150, 10), cond: () => !alvosFusao().length ? 'Nenhum partido menor e de ideias próximas.' : true, esc: () => alvosFusao().sort((a, b) => chFusao(b.s) - chFusao(a.s)).map(q => ({ v: q.s, t: `${q.s}, ${q.n}` })), f: s => {
    const q = part(s); if (!chance(chFusao(s))) { q.rel = clamp(q.rel - 8); return `A direção do ${s} agradeceu e lembrou que tem história própria.`; }
    const n = cadeiras('nacao', s); fundir(s); mexePt({ pres: 8, uni: -14 }); if (n) chip('Cadeiras no Congresso', n); ef({ infl: 5 }); noticia(`${s} é incorporado pelo ${G.p.partido}.`, 1); return `O ${s} deixou de existir e seus quadros agora são do ${G.p.partido}. Falta decidir quem fica com qual sala.`; } },
};
const PT_RISCOS = {
  pt_filiar: { r: () => 14 - G.p.attr.car * 2, f: () => { mexePt({ ap: -3 }); ef({ estr: 4 }); return 'Descobriram fichas de gente que já morreu. O cartório ligou, e a imprensa também.'; } },
  pt_bairro: { r: () => 13 - G.p.attr.car * 2, f: () => { mexePt({ ap: -2 }); ef({ estr: 5 }); return 'Apareceram mais camisetas do partido do que vassouras. A foto virou piada.'; } },
  pt_curso: { r: () => 14 - G.p.attr.art * 2, f: () => { mexePt({ uni: -5 }); ef({ estr: 4 }); return 'O debate sobre a apostila virou briga de duas alas. Uma foi embora com o projetor.'; } },
  pt_diretorio: { r: () => 17 - G.p.attr.art * 2, f: () => { mexePt({ pres: 1, ap: -4 }); ef({ susp: 2 }); return 'O novo dirigente local alugava a legenda para quem pagasse. A sede abriu e fechou na mesma semana.'; } },
  pt_caravana: { r: () => 20 - G.p.attr.ora * 2, f: () => { mexePt({ ap: -3 }); ef({ estr: 11 }); return 'O ônibus quebrou, a chuva veio e o ato principal juntou doze pessoas, contando o motorista.'; } },
  pt_alas: { r: () => 24 - G.p.attr.art * 4, f: () => { mexePt({ uni: -7 }); ef({ estr: 7 }); return 'A reunião de paz terminou com duas notas à imprensa, uma contra a outra.'; } },
  pt_tv: { r: () => 14 - mkt(), f: () => { mexePt({ ap: -3 }); return 'A propaganda usou imagem de outro país. A internet reconheceu a praça em quatro minutos.'; } },
  pt_vaquinha: { r: () => 12 - comp('tesoureiro') * 0.06, f: () => { mexePt({ ap: -2 }); ef({ susp: 3 }); return 'Um doador deu o nome do cachorro como responsável. As contas vão ter de ser explicadas.'; } },
  pt_etica: { r: () => 22 - G.p.attr.art * 3, f: () => { mexePt({ uni: -12, ap: -1 }); ef({ rel: -5 }); return 'Os acusados tinham mais amigos na comissão do que você. O processo foi arquivado e a mágoa, não.'; } },
  pt_bancada: { so: true, r: () => 100 - chBancada() }, pt_fusao: { so: true, alvo: true, r: s => 100 - chFusao(s) },
};
for (const k in PT_ACOES) { const a = PT_ACOES[k]; ACOES[k] = { ...a, cat: 'partido', pt: true, cond: ptCond(a.h, a.cond) }; }
Object.assign(RISCOS, PT_RISCOS);
// o cofre do partido paga primeiro, se você é da executiva; o resto sai do seu caixa de campanha
const bolsoPt = () => bolso() + (G.p.hier >= 3 ? ptDe()?.cx || 0 : 0);
function pagarPt(v) { const x = ptDe(), a = G.p.hier >= 3 ? Math.min(v, x.cx) : 0; x.cx -= a; if (v > a) pagar(v - a, true); }
function trocarBandeira(k) {
  const x = ptDe(), t = x.band.includes(k); if (G.p.hier < 3 || (!t && x.band.length >= 3) || (t && x.band.length <= 1) || !gastar(1)) return null;
  if (t) { x.band = x.band.filter(b => b !== k); mexePt({ uni: -4 }); return res('Bandeira abandonada', `O partido deixou de falar em "${BANDEIRAS[k].n}". Quem entrou por causa disso notou.`); }
  const v = encaixe(BANDEIRAS[k], meuPartido()); x.band.push(k); mexePt(v < -0.2 ? { uni: -9, ap: -2 } : { ap: 2 + v * 3, uni: v > 0.3 ? 2 : -2 });
  return res('Nova bandeira', v < -0.2 ? `"${BANDEIRAS[k].n}" não combina com o que o partido sempre defendeu. A base estranhou.` : `"${BANDEIRAS[k].n}" agora está em todo material do partido.`);
}

// ---------- acontecimentos ----------
const ptEv = (h, f = () => true) => () => { const x = !G.pres && !G.exilio && PTG(); return !!x && G.p.hier >= h && f(x); };
const sg = () => G.p.partido || 'partido';
Object.assign(EV, {
  pt_escandalo: { peso: 4, cd: 24, cond: ptEv(0), tit: () => `Escândalo no ${sg()}`, txt: () => `Um parlamentar do ${sg()} aparece em vídeo contando dinheiro vivo. Os repórteres querem saber o que você acha.`, op: () => [
    ['Pedir a expulsão', () => { ef({ integ: 3, rel: G.p.hier < 3 ? -4 : 0 }); mexePt({ ap: 3, uni: -6 }); return 'Você falou primeiro e mais alto. Na rua gostaram; no corredor, nem todos.'; }], ['Esperar a investigação', () => { mexePt({ ap: -3 }); return 'Prudência, disseram uns. Enrolação, disseram os outros.'; }],
    ['Defender o colega', () => { ef({ integ: -4, rel: 5 }); mexePt({ ap: -6, uni: 5 }); return 'O partido agradeceu a lealdade. O vídeo continua rodando.'; }]] },
  pt_viral: { peso: 4, cd: 30, cond: ptEv(0), tit: () => 'A juventude do partido viralizou', txt: () => `Um vídeo gravado por jovens do ${sg()} passou de milhões de visualizações. É engraçado, exagerado e fala mal de quase todo mundo.`, op: () => [
    ['Gravar um vídeo com eles', () => { if (chance(55 + G.p.attr.car * 6)) { ef({ gr: { jovens: 4 }, fama: 3 }); mexePt({ mil: 7, ap: 3 }); return 'Você entrou na brincadeira e saiu maior. As filiações dispararam.'; } mexePt({ mil: 4, ap: -3 }); return 'A sua dança virou o meme. Pelo menos os jovens ficaram.'; }], ['Pedir um tom mais sério', () => { mexePt({ mil: -4, uni: 3 }); ef({ gr: { jovens: -2 } }); return 'O vídeo saiu do ar e metade do grupo de mensagens também.'; }]] },
  pt_fila: { peso: 5, cd: 30, cond: ptEv(1, x => x.ap > x.piso.ap + 5), tit: () => 'Muita gente quer entrar', txt: () => `O ${sg()} está na moda. Há fila de interessados, e alguns acabam de sair de outros três partidos.`, op: () => [
    ['Abrir as portas', () => { mexePt({ mil: 8, uni: -6 }); crescePt(0.05); return 'O partido inchou. Agora é preciso descobrir quem são todas essas pessoas.'; }], ['Escolher com calma', () => { mexePt({ mil: 4, uni: 3 }); crescePt(0.02); return 'Entrou menos gente, mas ninguém precisou ser expulso na semana seguinte.'; }]] },
  pt_alas_briga: { peso: 5, cd: 24, cond: ptEv(2), tit: () => 'Duas alas, um microfone', txt: () => 'A ala mais radical quer discurso duro. A ala moderada quer conversar com todo mundo. As duas pedem o seu apoio.', op: () => [
    ['Ficar com os radicais', () => { mexePt({ mil: 6, ap: -2, uni: -5 }); return 'A militância vibrou. Os moderados saíram para "tomar um ar".'; }], ['Ficar com os moderados', () => { mexePt({ ap: 4, mil: -4, uni: -4 }); return 'O eleitor comum gostou. A militância guardou as bandeiras por uma semana.'; }],
    ['Costurar um acordo', () => { if (chance(35 + G.p.attr.art * 11)) { crescer('art', 8); mexePt({ uni: 11 }); return 'O texto final não agradou a ninguém por igual. Vitória.'; } mexePt({ uni: -8 }); return 'As duas alas concordaram em uma coisa: você está enrolando.'; }]] },
  pt_racha: { peso: 12, cd: 18, cond: ptEv(3, x => x.uni < 32), tit: () => 'Ameaça de racha', txt: () => `Um grupo inteiro ameaça deixar o ${sg()} e levar parlamentares junto.`, op: () => [
    ['Dar espaço na direção', () => { ef({ infl: -4 }); mexePt({ uni: 16 }); return 'Eles ficaram, com três cadeiras na executiva e um sorriso difícil de olhar.'; }],
    ['Deixar que saiam', () => { const o = G.partidos.filter(q => q !== meuPartido()).sort((a, b) => dist(a, meuPartido()) - dist(b, meuPartido()))[0], c = cadeiras('nacao', G.p.partido), n = o && c > 3 ? passaCadeira('nacao', G.p.partido, o.s, Math.ceil(c * 0.12)) : 0; if (n) chip('Cadeiras no Congresso', -n); crescePt(-0.1); mexePt({ uni: 24, mil: -4 }); noticia(`Racha no ${sg()}: um grupo deixa o partido.`, -1); return 'A porta bateu forte. O silêncio depois foi até agradável.'; }],
    ['Fazer um apelo em público', () => { if (chance(25 + G.p.attr.ora * 9 + G.p.rel * 0.2)) { crescer('ora', 8); mexePt({ uni: 14, mil: 4 }); return 'O discurso emocionou até quem já estava de malas prontas.'; } crescePt(-0.06); mexePt({ uni: -4, ap: -3 }); return 'Ninguém ficou, e agora todo mundo sabe da briga.'; }]] },
  pt_prefeitos: { peso: 5, cd: 26, cond: ptEv(3), tit: () => 'Lideranças locais batem à porta', txt: () => `Um grupo de lideranças do interior quer entrar no ${sg()}. Trazem votos, estrutura e um deles responde a processo.`, op: () => [
    ['Aceitar todos', () => { mexePt({ pres: 9, uni: -4, ap: chance(55) ? -5 : 1 }); crescePt(0.05); return 'Foto grande, abraço apertado. O processado ficou na segunda fila, mas saiu na capa.'; }], ['Aceitar só os de ficha limpa', () => { mexePt({ pres: 5, ap: 2 }); crescePt(0.02); return 'Metade entrou. A outra metade já procura outra legenda.'; }], ['Agradecer e recusar', () => { mexePt({ mil: 4, ap: 1 }); return 'A militância aplaudiu. O tesoureiro suspirou.'; }]] },
  pt_doador: { peso: 4, cd: 30, cond: ptEv(3), tit: () => 'Um doador muito generoso', txt: () => 'Um empresário oferece uma fortuna ao partido, desde que não apareça em nenhum papel.', op: () => [
    ['Recusar', () => { ef({ integ: 2 }); mexePt({ ap: 1 }); return 'Ele levantou, ajeitou o paletó e foi visitar outro partido.'; }], ['Aceitar por fora', () => { mexePt({ cx: Math.round(260 + meuPartido().f * 25) }); ef({ prov: 8, susp: 4, integ: -4 }); return 'O cofre encheu. O recibo nunca vai existir, e isso também é uma prova.'; }, 'ilegal']] },
  pt_desafio: { peso: 6, cd: 30, cond: ptEv(4, x => !ehChefe() && (x.uni < 50 || x.ap < x.piso.ap - 4)), tit: () => 'Querem o seu lugar', txt: () => `Uma chapa rival se forma para tomar a presidência do ${sg()}.`, op: () => { const ch = clamp(20 + G.p.rel * 0.4 + ptDe().uni * 0.3 + G.p.attr.art * 4, 10, 92); return [
    ['Disputar no voto', () => { if (chance(ch)) { crescer('art', 12); ef({ infl: 4 }); mexePt({ uni: 6 }); return 'Vitória na convenção. Os derrotados pediram a palavra, e você concedeu dois minutos.'; } G.p.hier = 3; ef({ rel: -10, infl: -6, estr: 10 }); noticia(`${G.p.n} perde a presidência do ${sg()}.`, -1); return 'Você perdeu a presidência, mas continua na executiva.'; }, `chance ${pctD(ch)}`], ['Dividir o comando', () => { ef({ infl: -4 }); mexePt({ uni: 10 }); return 'Agora são duas canetas. A sua ainda é a maior.'; }]]; } },
  pt_chapa: { dado: () => ({ k: 'x', n: 'eleições' }), tit: () => `O ${sg()} prepara as eleições`, txt: p => `${p.n}: faltam sete meses. Você é da direção e ajuda a decidir como o partido vai disputar.`, op: p => { const x = ptDe() || { pres: 0, mil: 0, ap: 0 }, por = (m, t, o, y) => { const z = ptDe(); if (z) z.plano = { k: p.k, m, t }; mexePt(o); return y; }; return [
    ['Candidato em todo lugar', () => por(1 + clamp((x.pres - 45) * 0.004, -0.08, 0.16), 'A aposta em candidatos por toda parte', { pres: 4, cx: -40 }, 'Faltou gravata para tanta gente, mas a lista está completa.'), x.pres > 45 ? 'bom para quem tem presença' : 'o partido tem pouca presença'],
    ['Concentrar onde já somos fortes', () => por(1.05, 'A aposta nos redutos', { uni: -2 }, 'Menos mapa, mais voto. Quem ficou sem candidato reclamou.'), 'seguro'],
    ['Apostar em famosos', () => por(chance(60) ? 1.13 : 0.95, 'A aposta em famosos', { ap: -3, mil: -4 }, 'Um cantor, um ex-jogador e uma influenciadora. A militância pediu para falar com você.'), 'imprevisível'],
    ['Apostar na militância', () => por(1 + clamp((x.mil - 50) * 0.004, -0.06, 0.16), 'A aposta na militância', { mil: 4, uni: 3 }, 'Sem dinheiro para tudo, mas com gente em cada esquina.'), x.mil > 50 ? 'bom para quem tem militância' : 'a militância ainda é pequena']]; } },
  pt_urnas: { dado: () => ({ s: G.p.partido || 'X', n: 'Eleições', l: [['Câmara', 1, 2]], pf: [null, 12], d: 1, cl: null, ult: '' }), cena: 'urna', tit: p => `Como o ${p.s} saiu das urnas`, html: p => balancoHtml(p), txt: p => `${p.d > 0 ? 'O partido cresceu, e a festa na sede foi até tarde.' : p.d < 0 ? 'O partido encolheu, e a reunião de avaliação já tem três culpados.' : 'O partido ficou do mesmo tamanho.'}${p.ult ? ` ${p.ult} ${p.d > 0 ? 'deu certo.' : 'não rendeu o esperado.'}` : ''}${p.cl ? (p.cl.ok ? ' Passou na cláusula de desempenho e tem direito ao fundo partidário e ao tempo de TV.' : ' Não passou na cláusula de desempenho e ficou sem fundo partidário e sem tempo de TV.') : ''}`, op: p => [
    ['Agradecer a quem votou', () => { mexePt({ ap: 2 }); return 'Uma mensagem simples, sem promessa nova. Funcionou.'; }], [p.d < 0 ? 'Reanimar a militância' : 'Festejar com a militância', () => { mexePt({ mil: 4, uni: 2 }); return 'Abraço, discurso curto e muita foto. A próxima campanha começou ali.'; }]] },
});
