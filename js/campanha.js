'use strict';
// A campanha: um tema, sete lugares para conquistar e um adversário que se move. Tudo fica em G.camp (l = lugares, tema, mov, ali).
// g grupos que moram ali; o que = o que o lugar tem de especial
const LUGARES = {
  peri: { n: 'Periferia', g: { pobres: 1 }, em: 'na periferia' },
  fab: { n: 'Fábricas e terminais', g: { trab: 1 }, em: 'nas fábricas e terminais' },
  media: { n: 'Bairros de classe média', g: { media: 0.65, serv: 0.2, mil: 0.15 }, em: 'nos bairros de classe média' },
  com: { n: 'Comércio e empresas', g: { emp: 1 }, em: 'no comércio', o: 'cada visita rende doações' },
  univ: { n: 'Escolas e universidades', g: { jovens: 1 }, em: 'nas universidades', o: 'os voluntários ajudam em todo lugar' },
  igr: { n: 'Igrejas e templos', g: { relig: 1 }, em: 'nas igrejas', o: 'quem apoia não muda fácil' },
  campo: { n: 'Interior e campo', g: { rural: 1 }, em: 'no interior' },
};
const FORCA_LUGAR = 1.85; // quanto cada ponto conquistado vira voto
const PESO_LUGAR = { peri: 19, fab: 18, media: 26, com: 8, univ: 12, igr: 11, campo: 10 };
const nomeLugar = k => k === 'campo' && G.camp && nivelVoto(cargoDef(G.camp.cargo)) === 'cidade' ? 'Zona rural' : LUGARES[k].n;
// i indicador ligado ao tema; l reação de cada lugar (-1 esfria, 0 tanto faz, 1 agrada, 2 é o assunto do lugar)
const TEMAS = {
  saude: { n: 'Saúde sem fila', i: 'saude', l: { peri: 2, fab: 1, com: -1, igr: 1, campo: 1 } },
  seg: { n: 'Ruas seguras', i: 'seguranca', c: 40, l: { media: 2, com: 2, fab: 1, univ: -1, igr: 1, campo: 1 } },
  emp: { n: 'Emprego e salário', i: 'emprego', e: -25, l: { fab: 2, peri: 1, univ: 1, com: 1, campo: -1 } },
  edu: { n: 'Escola que ensina', i: 'educacao', l: { univ: 2, peri: 1, media: 1, com: -1 } },
  eti: { n: 'Acabar com a mamata', i: 'integridade', l: { media: 2, univ: 1, igr: 1 } },
  imp: { n: 'Menos impostos', i: 'economia', e: 55, l: { com: 2, campo: 2, media: 1, peri: -1, univ: -1 } },
  fam: { n: 'Família e fé', c: 65, l: { igr: 2, campo: 2, peri: 1, univ: -1 } },
  pob: { n: 'Comida na mesa', i: 'igualdade', e: -45, l: { peri: 2, fab: 1, univ: 1, igr: 1, media: -1, com: -1 } },
  amb: { n: 'Um lugar mais verde', i: 'ambiente', c: -35, l: { univ: 2, media: 1, fab: -1, campo: -1 } },
  obra: { n: 'Obras e transporte', i: 'infra', l: { fab: 2, peri: 1, com: 1, campo: 1, igr: -1 } },
};
const emLugares = () => !!G.camp && !cargoDef(G.camp.cargo).indireta;
function pesoLugar(k) { const v = x => PESO_LUGAR[x] * (x === 'campo' && nivelVoto(cargoDef(G.camp.cargo)) === 'cidade' ? 0.4 : 1); return v(k) / soma(Object.keys(LUGARES).map(v)); }
const simpatia = k => { const g = LUGARES[k].g; return soma(Object.keys(g).map(x => G.p.gr[x] * g[x])); };
// quanto o partido do adversário combina com cada lugar
function casaDe(a) { const q = part(a.p) || { e: 0, c: 0 }, d = k => soma(Object.entries(LUGARES[k].g).map(([g, v]) => v * dist(q, { e: GRUPOS[g][2], c: GRUPOS[g][3] }))), ks = Object.keys(LUGARES), m = soma(ks.map(d)) / ks.length; return Object.fromEntries(ks.map(k => [k, Math.round(clamp(Math.exp((m - d(k)) / 95), 0.55, 1.8) * 100) / 100])); }
// p = o que você construiu ali (0 a 100); r = o que o adversário construiu; k = cansaço de visitas seguidas
function lugares() { const c = G.camp; if (!c.l) { c.l = {}; for (const k in LUGARES) c.l[k] = { p: 0, r: ri(0, 14), k: 0 }; } return c.l; }
const chefeAdv = () => G.camp.adv.find(a => a.rv) || [...G.camp.adv].sort((a, b) => b.fz - a.fz)[0];
const campMedia = () => G.camp ? G.camp.pts + (emLugares() ? soma(Object.keys(LUGARES).map(k => pesoLugar(k) * lugares()[k].p)) * FORCA_LUGAR : 0) : 0;

// ---------- a pesquisa: soma do que acontece em cada lugar ----------
function porLugar(ruido = 0) {
  const c = cargoDef(G.camp.cargo), l = lugares(), ch = chefeAdv(), nEu = Math.exp(normal() * ruido), adv = G.camp.adv.map(a => ({ a, z: a.fz * Math.exp(normal() * ruido), casa: a.casa && a.casaP === a.p ? a.casa : (a.casaP = a.p, a.casa = casaDe(a)) })), pp = pop();
  return Object.keys(LUGARES).map(k => {
    const eu = forcaJogador(c, G.camp.pts + l[k].p * FORCA_LUGAR) * clamp(Math.exp((simpatia(k) - pp) / 34), 0.55, 1.7) * nEu, w = pesoLugar(k);
    if (c.prop) return { k, w, razao: eu / corteProp(c) / (1 + l[k].r / 240) };
    const x = [{ eu: true, n: G.p.n, z: eu }, ...adv.map(o => ({ n: o.a.n, a: o.a, z: o.z * o.casa[k] * (o.a === ch ? 1 + l[k].r / 190 : 1) }))], s = soma(x.map(y => y.z)); x.forEach(y => y.pct = y.z / s * 100); return { k, w, x };
  });
}
function intencaoLugares(ruido) {
  const c = cargoDef(G.camp.cargo), t = porLugar(ruido); if (c.prop) return soma(t.map(o => o.w * o.razao));
  return [{ eu: true, n: G.p.n, g: G.p.g, p: G.p.partido || 'IND' }, ...G.camp.adv].map((o, i) => { const pct = soma(t.map(y => y.w * y.x[i].pct)); return { ...o, pct, fz: pct }; }).sort((a, b) => b.pct - a.pct);
}
// como está cada lugar, em palavras
function quadro() {
  const c = cargoDef(G.camp.cargo), l = lugares(), t = TEMAS[G.camp.tema];
  return porLugar().map(o => {
    let v, quem = ''; if (c.prop) v = o.razao; else { const eu = o.x[0], m = o.x.slice(1).sort((a, b) => b.pct - a.pct)[0]; v = eu.pct / Math.max(1, m.pct); quem = m.n; o.pct = eu.pct; }
    const s = v > 1.35 ? ['é seu', 'bom'] : v > 1.06 ? ['na frente', 'bom'] : v > 0.9 ? ['disputado', ''] : v > 0.6 ? ['atrás', 'ruim'] : ['muito atrás', 'ruim'], a = t ? t.l[o.k] || 0 : 0;
    return { k: o.k, n: nomeLugar(o.k), w: o.w, tam: o.w > 0.16 ? 'muita gente' : o.w > 0.095 ? 'gente média' : 'pouca gente', v, s, quem, pct: o.pct, p: l[o.k].p, tema: a, movido: G.camp.mov?.k === o.k && G.camp.mov.t === G.t, cheio: l[o.k].p > 72 };
  });
}
const TEMA_REAGE = { '-1': 'não liga para o seu tema', 0: '', 1: 'gosta do seu tema', 2: 'adora o seu tema' };

// ---------- tema ----------
// o tema convence mais quando combina com o que você já fez e defende
function credito(k) {
  const t = TEMAS[k], p = G.p, x = PTG(); let v = 1; const pq = [];
  if (t.i) { const n = (G.minhas || []).filter(id => LEIS[id] && (LEIS[id].base[t.i] || 0) >= 3).length; if (n) { v += Math.min(0.24, n * 0.09); pq.push('você tem lei sobre isso'); } }
  if (t.i && x?.band.some(b => BANDEIRAS[b].i === t.i) || k === 'fam' && x?.band.includes('fam')) { v += 0.08; pq.push('é bandeira do partido'); }
  const d = Math.max(t.e === undefined ? 0 : Math.abs(t.e - p.e) - 45, t.c === undefined ? 0 : Math.abs(t.c - p.c) - 45); if (d > 0) { v -= Math.min(0.28, d / 190); if (d > 25) pq.push('não combina com as suas ideias'); }
  if (t.i && ehExec()) { const m = G.ent[meuNivel()].ind[t.i] - G.cargo.ini0[t.i]; if (m > 3) { v += 0.1; pq.push('melhorou no seu governo'); } else if (m < -3) { v -= 0.12; pq.push('piorou no seu governo'); } }
  if (k === 'eti' && (p.susp > 28 || G.proc)) { v -= 0.3; pq.push('você está sob suspeita'); }
  return { v: clamp(v, 0.6, 1.35), t: v > 1.07 ? 'soa verdadeiro' : v < 0.9 ? 'soa falso' : 'soa normal', pq: pq[0] || '' };
}
// três temas que combinam com você e mais dois para arriscar
const temasSugeridos = () => { const l = baralha(Object.keys(TEMAS)).sort((a, b) => credito(b).v - credito(a).v); return [...l.slice(0, 3), ...baralha(l.slice(3)).slice(0, 2)]; };
const temaDica = k => { const l = TEMAS[k].l, c = credito(k), f = x => Object.keys(l).filter(x).sort((a, b) => l[b] - l[a]).slice(0, 2).map(y => nomeLugar(y).toLowerCase()).join(' e '); return `Forte: ${f(y => l[y] === 2)}. ${Object.values(l).includes(-1) ? `Fraco: ${f(y => l[y] < 0)}. ` : ''}Na sua boca, ${c.t}${c.pq ? ` (${c.pq})` : ''}.`; };
function escolherTema(k) {
  const troca = G.camp.tema && G.camp.tema !== k; G.camp.tema = k; if (!troca) return `Está nos cartazes: “${TEMAS[k].n}”. Agora é levar o tema aos lugares certos.`;
  G.camp.trocas = (G.camp.trocas || 0) + 1; for (const x in lugares()) G.camp.l[x].p *= 0.85; ef({ integ: -1 }); return 'Cartazes novos, discurso novo. Os adversários perguntaram o que houve com o antigo.';
}
// ---------- conquistar lugares ----------
function noLugar(k, v, quieto) { const x = lugares()[k]; if (!x) return; const d = v > 0 ? v * clamp((112 - x.p) / 90, 0.12, 1.2) : v; x.p = clamp(x.p + d); if (!quieto) chip(nomeLugar(k), d); }
const encanto = k => { const t = G.camp.tema, a = t ? TEMAS[t].l[k] || 0 : 0; return (t ? [0.68, 0.95, 1.22, 1.5][a + 1] * (a > 0 ? credito(t).v : 1) : 0.85) * clamp(1 + (simpatia(k) - 50) / 120, 0.75, 1.3); };
function visitar(k, v) {
  const x = lugares()[k], p0 = x.p; noLugar(k, v * encanto(k) / (1 + x.k * 0.5)); const g = x.p - p0; x.k += 1; x.r = Math.max(0, x.r - v * 0.35);
  if (k === 'com') ef({ caixa: Math.max(2, Math.round(cargoDef(G.camp.cargo).custo * 0.02)) }); if (k === 'univ') for (const y in LUGARES) if (y !== k) noLugar(y, 1, true);
  if (!G.fila.length && G.camp.sit !== G.t && chance(38)) { const l = Object.keys(EV).filter(e => EV[e].lugar === k && !(G.camp.sits || []).includes(e)); if (l.length) { const e = esc(l); G.camp.sit = G.t; (G.camp.sits ??= []).push(e); abrir(e, { r: `${nomeLugar(k)}: apoio +${num(g, 0)}.` }); } }
}
const listaLugares = () => emLugares() ? quadro().map(o => ({ v: o.k, t: `${o.n} · ${o.s[0]}${o.tema ? ', ' + TEMA_REAGE[o.tema] : ''}` })) : [{ v: '', t: 'Falar com quem vota nesta eleição' }];
const aliadosCamp = () => emLugares() ? G.partidos.filter(q => q.s !== G.p.partido && q.f > 0.4 && !(G.camp.ali || []).includes(q.s) && (cargoDef(G.camp.cargo).prop || !G.camp.adv.some(a => a.p === q.s))) : [];
const fortesDe = s => { const h = casaDe({ p: s }); return Object.keys(h).sort((a, b) => h[b] - h[a]).slice(0, 2); };
const chAlianca = s => clamp(34 + part(s).rel * 0.5 + G.p.infl * 0.25 + G.p.attr.art * 5 - dist(part(s), G.p) * 0.32, 8, 92);
const deLug = (id, f, velho) => { const a = ACOES[id], v0 = a.f; a.f = x => emLugares() ? f(x, v0) : v0(x); if (velho) a.esc = listaLugares; a.lug = !!velho; };
ACOES.c_porta.n = 'Visitar um lugar'; ACOES.c_porta.d = 'Conversa de porta em porta, de graça. Escolha onde.'; ACOES.c_comicio.d = 'Rende mais que uma visita e custa dinheiro. Escolha onde.'; ACOES.c_tv.d = 'Chega a todos os lugares de uma vez, um pouco em cada.'; ACOES.c_redes.d = 'Forte entre os jovens, bom na classe média, fraco no resto.'; ACOES.c_alianca.d = 'Um partido abre portas nos lugares onde é forte.';
deLug('c_porta', k => { visitar(k, { cidade: 14, estado: 12, nacao: 11 }[alvoNivel()] + G.p.attr.car * 0.7); ef({ fama: 1.5 * famaK(), nivel: alvoNivel(), estr: 4 }); return `Dia inteiro ${LUGARES[k].em}. ${esc(['Onze cafés e um caderno cheio de pedidos.', 'Uma senhora prometeu o voto da família inteira. São nove.', 'Um cachorro não gostou do seu programa. O dono gostou.'])}`; }, true);
deLug('c_comicio', k => { visitar(k, 18 + G.p.attr.ora * 2.4); ef({ fama: 3 * famaK(), nivel: alvoNivel(), estr: 5 }); return `Palco montado ${LUGARES[k].em}. A sua frase final virou refrão.`; }, true);
deLug('c_tv', () => { const v = 9 + comp('marketing') * 0.045; for (const k in LUGARES) noLugar(k, rende('c_tv', v * ({ peri: 1.15, campo: 1.2, univ: 0.5 }[k] || 1) * (0.5 + encanto(k) * 0.5)), true); chip('Todos os lugares', rende('c_tv', v)); ef({ fama: 4 * famaK(), nivel: alvoNivel() }); return 'O filme com trilha emocionante passou no intervalo da novela.'; });
deLug('c_redes', () => { const v = 13 + comp('marketing') * 0.08; noLugar('univ', rende('c_redes', v * encanto('univ'))); noLugar('media', rende('c_redes', v * 0.5 * encanto('media'))); for (const k of ['peri', 'fab', 'com']) noLugar(k, rende('c_redes', v * 0.18), true); ef({ gr: { jovens: 1.5 } }); return 'Seu vídeo dançando com pastel na mão passou de um milhão de visualizações.'; });
ACOES.c_alianca.cond = () => !G.camp ? null : emLugares() && !aliadosCamp().length ? 'Todos os partidos já escolheram um lado.' : true;
ACOES.c_alianca.esc = () => emLugares() ? aliadosCamp().sort((a, b) => chAlianca(b.s) * Math.sqrt(b.f) - chAlianca(a.s) * Math.sqrt(a.f)).slice(0, 8).map(q => ({ v: q.s, t: `${q.s} · forte ${fortesDe(q.s).map(k => LUGARES[k].em).join(' e ')}` })) : [{ v: '', t: 'Procurar outros partidos' }];
{ const v0 = ACOES.c_alianca.f; ACOES.c_alianca.f = s => { if (!emLugares()) return v0(s); const q = part(s); (G.camp.ali ??= []).push(s); for (const k of fortesDe(s)) noLugar(k, clamp(6 + Math.sqrt(q.f) * 4, 7, 21)); q.rel = clamp(q.rel + 9); ef({ infl: -3 }); return `O ${s} fechou com você. Já avisou quais cargos espera depois.`; }; }
{ const x = RISCOS.c_alianca, r0 = x.r, f0 = x.f; x.alvo = true; x.r = s => s && part(s) && G.camp ? 100 - chAlianca(s) : r0(); x.f = s => { if (!s || !part(s)) return f0(s); const q = part(s); q.rel = clamp(q.rel - 3); ef({ infl: -2, estr: 3 }); return `O ${s} ouviu a proposta, elogiou o café e marcou outra conversa para depois da eleição.`; }; }
for (const [id, t] of [['c_porta', 5], ['c_comicio', 8]]) { const x = RISCOS[id], f0 = x.f; x.f = k => { if (!k || !emLugares()) return f0(k); noLugar(k, -t); lugares()[k].k += 1; ef({ estr: 6 }); return id === 'c_porta' ? `Quarenta campainhas, trinta e oito silêncios. O clima ${LUGARES[k].em} esfriou.` : `Choveu, o som falhou, e a foto da praça vazia ${LUGARES[k].em} rodou a internet.`; }; }
{ const x = RISCOS.c_tv, f0 = x.f; x.f = a => { if (!emLugares()) return f0(a); for (const k in LUGARES) noLugar(k, 3, true); ef({ fama: 2 * famaK(), nivel: alvoNivel(), pop: -1 }); return 'A cena em que você abraça a árvore virou meme. Todos viram a propaganda, pelo motivo errado.'; }; }

// ---------- o adversário se move ----------
function tickCampanha() {
  if (!emLugares()) return; const c = G.camp, l = lugares(), a = chefeAdv(); for (const k in l) { l[k].p *= k === 'igr' ? 0.98 : 0.94; l[k].r *= 0.86; l[k].k *= 0.4; if (l[k].k < 0.1) l[k].k = 0; }
  if (!a) return; const ks = Object.keys(LUGARES), h = casaDe(a), esperto = chance(porDif([25, 55, 85])), k = esperto ? ks.sort((x, y) => pesoLugar(y) * (l[y].p + 12) * h[y] - pesoLugar(x) * (l[x].p + 12) * h[x])[0] : esc(ks);
  l[k].r = clamp(l[k].r + porDif([15, 22, 28])); c.mov = { n: a.n, p: a.p, k, t: G.t };
  if (l[k].p > 22 && (c.inv || 0) < 2 && c.invT !== G.t - 1 && chance(45) && !G.fila.length) { c.inv = (c.inv || 0) + 1; c.invT = G.t; abrir('camp_invade', { n: a.n, k }); }
}
const melhorVago = f => Object.keys(LUGARES).filter(k => k !== f).sort((a, b) => pesoLugar(b) * encanto(b) * (110 - lugares()[b].p) - pesoLugar(a) * encanto(a) * (110 - lugares()[a].p))[0];
const agrada = o => { const f = x => Object.keys(o).filter(x).map(k => LUGARES[k].n.toLowerCase()).join(', '), a = f(k => o[k] > 0), b = f(k => o[k] < 0); return [a && `agrada: ${a}`, b && `incomoda: ${b}`].filter(Boolean).join('; '); };
// situação que aparece em uma visita: [rótulo, lugares, efeitos, resposta]
const sitCamp = (lugar, tit, txt, ops) => ({ lugar, tit: () => tit, txt: p => `${p?.r ? p.r + ' ' : ''}${txt}`, op: () => ops.map(([r, l, e, t]) => [r, () => { if (emLugares()) for (const k in l) noLugar(k, l[k] * 0.75); ef(e); return t; }, agrada(l)]) });
const comCamp = f => { if (emLugares()) f(); };
Object.assign(EV, {
  camp_tema: { cena: 'debate', dado: () => ({ l: ['saude', 'seg', 'emp', 'edu', 'eti'] }), tit: () => 'Qual será o assunto da sua campanha?', txt: () => 'Cada lugar se importa com uma coisa. O tema faz as suas visitas renderem mais onde ele é forte.', op: p => p.l.map(k => [TEMAS[k].n, () => { if (!G.camp) return 'A campanha já terminou.'; return escolherTema(k); }, G.camp ? temaDica(k) : '']) },
  camp_invade: { cena: 'protesto', dado: () => ({ n: 'O adversário', k: 'peri' }), tit: p => `${p.n} está no seu território`, txt: p => `A equipe avisa: ${p.n} passou a semana ${LUGARES[p.k].em}, onde você vinha crescendo.`, op: p => {
    const v = G.camp ? melhorVago(p.k) : 'media', ch = clamp(32 + G.p.attr.ora * 9);
    return [['Voltar lá e defender o que é seu', () => { comCamp(() => { lugares()[p.k].r *= 0.35; noLugar(p.k, 6); }); ef({ estr: 7 }); return 'Você voltou às mesmas ruas, lembrou os nomes das pessoas, e elas notaram.'; }, 'segura o lugar; cansa'],
      [`Aproveitar e ir ${LUGARES[v].em.replace(/^n/, 'para ').replace('para as', 'às').replace('para os', 'aos').replace('para a', 'à').replace('para o', 'ao')}`, () => { comCamp(() => { noLugar(v, 17); noLugar(p.k, -7); }); return 'Enquanto um lado olhava para lá, você apareceu do outro.'; }, `agrada: ${LUGARES[v].n.toLowerCase()}; perde espaço: ${LUGARES[p.k].n.toLowerCase()}`],
      ['Chamar para um debate na rua', () => { if (chance(ch)) { comCamp(() => { lugares()[p.k].r *= 0.2; noLugar(p.k, 12); }); ef({ fama: 3, nivel: alvoNivel() }); return 'Foi ali mesmo, em cima de um caixote. Quem assistiu saiu repetindo a sua frase.'; } comCamp(() => noLugar(p.k, -12)); ef({ estr: 5 }); return 'O caixote do outro lado era mais alto, e o microfone também.'; }, `chance de dar certo: ${ch}%`]]; } },
  cv_peri1: sitCamp('peri', 'A mãe da rua sem saída', 'Uma mãe segura a sua mão e não solta: a filha espera um exame há onze meses. Todos olham para você.', [['Prometer cobrar o posto amanhã cedo', { peri: 12 }, { estr: 5 }, 'Você cobrou. O exame saiu na sexta, e a rua inteira sabe.'], ['Usar o caso no próximo discurso', { media: 9, peri: -7 }, { fama: 3 }, 'O discurso emocionou quem não conhecia a mãe.'], ['Explicar como funciona a fila', { peri: -3 }, { integ: 2 }, 'Ela agradeceu a sinceridade. A mão continuou segurando.']]),
  cv_peri2: sitCamp('peri', 'O dono do campinho', 'O campinho do bairro vira estacionamento de loja no mês que vem. As crianças fizeram um cartaz.', [['Jogar bola e defender o campinho', { peri: 13, com: -8 }, { gr: { jovens: 1 } }, 'Três a dois para as crianças. O lojista não foi à partida.'], ['Propor horário dividido', { peri: 4, com: 4 }, {}, 'Carro até as cinco, bola depois das cinco. O gol fica sem rede.'], ['Dizer que negócio traz emprego', { com: 9, media: 2, peri: -10 }, {}, 'O argumento era bom. O cartaz era melhor.']]),
  cv_fab1: sitCamp('fab', 'Troca de turno', 'Às cinco da manhã, no portão da fábrica, perguntam se você já acordou nesse horário para trabalhar.', [['Contar a verdade sobre a sua vida', { fab: 8 }, { integ: 2 }, 'A verdade era menos heroica do que o jingle. Gostaram mais dela.'], ['Defender menos horas de trabalho', { fab: 13, com: -9 }, {}, 'O portão inteiro aplaudiu. O escritório, no andar de cima, fechou a persiana.'], ['Prometer atrair mais empresas', { fab: 4, com: 7 }, {}, 'Mais vagas, disse você. E mais salário, completou alguém.']]),
  cv_fab2: sitCamp('fab', 'O ônibus das seis', 'O ônibus chega com quarenta minutos de atraso e lotado. Alguém grita: “Entra aí, candidato!”', [['Entrar e ir até o fim da linha', { fab: 12, peri: 5 }, { estr: 6 }, 'Uma hora e vinte em pé. Você desceu com três propostas e um botão a menos.'], ['Gravar um vídeo na plataforma', { univ: 7, media: 4, fab: -5 }, { fama: 2 }, 'O vídeo rodou. O ônibus foi embora sem você.'], ['Prometer uma linha nova', { fab: 7 }, { integ: -1 }, 'Anotaram a data da promessa. Anotaram mesmo.']]),
  cv_media1: sitCamp('media', 'Reunião de condomínio', 'O salão de festas está cheio. Querem mais polícia, menos imposto e que o vizinho do 71 pare de tocar bateria.', [['Falar de segurança', { media: 11, univ: -4 }, {}, 'Palmas firmes. O vizinho do 71 aplaudiu fora do ritmo.'], ['Falar de escola e posto bons para todos', { media: 4, peri: 7 }, {}, 'Metade concordou. A outra metade perguntou quem paga.'], ['Mostrar para onde vai cada imposto', { media: 8 }, { integ: 2 }, 'Você levou um gráfico. Eles pediram cópia.']]),
  cv_media2: sitCamp('media', 'O café do jornalista', 'Em uma padaria cara, um colunista pergunta qual foi o seu maior erro na política.', [['Contar um erro de verdade', { media: 11 }, { integ: 3 }, 'A coluna saiu com o título “Alguém que erra em voz alta”.'], ['Dizer que é perfeccionista', { media: -6 }, {}, 'Ele escreveu a resposta inteira, sem comentar. Doeu mais.'], ['Falar dos erros do adversário', { media: -3, fab: 6 }, { fama: 3 }, 'Rendeu manchete, só não a que você queria.']]),
  cv_com1: sitCamp('com', 'Almoço com empresários', 'No cafezinho, perguntam se você vai mexer nos impostos. O cheque já está sobre a mesa.', [['Prometer não aumentar', { com: 12, peri: -6 }, { caixa: 20 }, 'O cheque era de verdade. A promessa também vai precisar ser.'], ['Prometer menos papelada', { com: 8 }, {}, 'Um deles tirou da pasta quarenta e dois carimbos. Todos necessários.'], ['Dizer que cada um pagará o justo', { com: -9, fab: 8, peri: 5 }, { integ: 2 }, 'O cheque voltou para o paletó. O garçom apertou a sua mão.']]),
  cv_com2: sitCamp('com', 'A rua das lojas', 'Lojistas reclamam dos ambulantes. Os ambulantes reclamam dos lojistas. Você está no meio da calçada.', [['Ficar com os lojistas', { com: 11, peri: -8 }, {}, 'Calçada livre e vitrine com o seu adesivo.'], ['Ficar com os ambulantes', { peri: 10, com: -9 }, {}, 'Você ganhou um guarda-chuva, uma capinha de celular e muitos votos.'], ['Propor uma feira na praça', { com: 4, peri: 4 }, { infl: 1 }, 'Os dois lados desconfiaram ao mesmo tempo. É um começo de acordo.']]),
  cv_univ1: sitCamp('univ', 'O auditório quer resposta', 'Estudantes perguntam sobre passagem, clima e se você sabe quanto custa o almoço deles.', [['Defender passagem de graça para estudante', { univ: 13, com: -5, media: -3 }, {}, 'Aplausos, cartazes e um samba improvisado com o seu nome.'], ['Admitir que não sabe e perguntar', { univ: 9 }, { integ: 2 }, 'Custa caro. Agora você sabe, e eles sabem que você sabe.'], ['Falar de esforço e mérito', { univ: -8, media: 6, com: 4 }, {}, 'Vaia educada, com argumentos e bibliografia.']]),
  cv_univ2: sitCamp('univ', 'O meme', 'Um aluno mostra um meme cruel com a sua cara. A turma inteira espera a sua reação.', [['Rir e compartilhar', { univ: 12, igr: -3 }, { fama: 3 }, 'Quem sabe rir de si perde menos tempo se explicando.'], ['Pedir respeito', { univ: -6, igr: 6 }, {}, 'Fizeram outro meme, agora com o pedido.'], ['Contratar o autor', { univ: 8 }, { caixa: -4 }, 'O melhor investimento da campanha tem dezenove anos e dorme até meio-dia.']]),
  cv_igr1: sitCamp('igr', 'Depois do culto', 'O líder religioso oferece o microfone e pede uma palavra sobre costumes.', [['Defender os valores da comunidade', { igr: 13, univ: -9 }, {}, 'Um “amém” que se ouviu do estacionamento.'], ['Falar de ajuda a quem precisa', { igr: 8, peri: 4 }, {}, 'Falou de pão, de teto e de visita. Ninguém discordou.'], ['Dizer que fé e política não se misturam', { igr: -9, univ: 8 }, { integ: 2 }, 'O microfone foi recolhido com delicadeza e rapidez.']]),
  cv_igr2: sitCamp('igr', 'A obra social', 'A igreja alimenta trezentas pessoas por dia, e o gás vai acabar na quinta-feira.', [['Pagar o gás do próprio bolso', { igr: 9, peri: 6 }, { din: -6, prov: 1 }, 'O gás chegou, e o advogado da campanha também, pálido.'], ['Passar o dia servindo comida', { igr: 11, peri: 5 }, { estr: 6 }, 'Trezentos pratos. Você derrubou só um.'], ['Prometer um convênio, se vencer', { igr: 5 }, {}, 'Agradeceram. Até lá, seguem com lenha.']]),
  cv_campo1: sitCamp('campo', 'A estrada de terra', 'O carro atolou. Um produtor puxou você com o trator e quer conversar sobre a estrada.', [['Prometer asfalto', { campo: 12, media: -3 }, {}, 'Ele riu: é o quarto candidato que ele desatola.'], ['Perguntar o que ele faria', { campo: 9 }, { integ: 1 }, 'Cascalho, bueiro e meia dúzia de ideias melhores do que as do seu programa.'], ['Falar de preservar a mata', { univ: 8, campo: -9 }, {}, 'Ele devolveu a corda, sem o trator.']]),
  cv_campo2: sitCamp('campo', 'A festa do interior', 'No rodeio, chamam você ao palco entre duas duplas sertanejas.', [['Cantar com a dupla', { campo: 12, univ: -4 }, { fama: 3 }, 'Desafinou no refrão, acertou no chapéu.'], ['Falar trinta segundos sobre a safra', { campo: 8 }, {}, 'Curto, certo e com aplauso no fim. Raro nos três quesitos.'], ['Só acenar da arquibancada', { campo: 2 }, { estr: -4 }, 'O telão mostrou você comendo pamonha. Funcionou melhor que discurso.']]),
});
