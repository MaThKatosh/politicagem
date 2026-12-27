'use strict';
// O eleitor cobra: promessas de campanha, dedicação ao mandato e adversários que reagem ao seu tamanho.
// G.camp.prom guarda as promessas da campanha; G.prom, as do mandato em curso; G.trab, a dedicação (0 a 100); G.quebra, a fama de quem não cumpre.
const NIVEL_DIF = () => G.dif < 1 ? 0 : G.dif > 1.2 ? 2 : 1; // Tranquila, Normal, Implacável
const porDif = l => l[NIVEL_DIF()];

// ---------- promessas ----------
const PROM_IND = { saude: 'Melhorar a saúde', educacao: 'Melhorar a educação', seguranca: 'Deixar as ruas mais seguras', emprego: 'Gerar mais empregos', infra: 'Fazer obras e melhorar as ruas', igualdade: 'Diminuir a pobreza', ambiente: 'Cuidar do meio ambiente', integridade: 'Combater a corrupção' };
const confianca = () => 1 / (1 + (G.quebra || 0) * 0.35);
function sorteiaPromessas(c, ja = []) {
  const l = [], tem = k => ja.some(x => x.k === k), poe = x => { if (!tem(x.k)) l.push(x); }, sorte = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const leis = sorte(Object.keys(LEIS).filter(k => { const x = LEIS[k]; return x.nv.includes(c.nivel) && !x.abuso && !x.anistia && !x.q && !x.constituinte && !(x.minha && !minhaEm(k, x.nv[0])) && (!x.pais || x.pais === G.pais) && !G.leis[c.nivel].includes(k) && dist(x, G.p) < 80; }));
  if (leis[0]) poe({ k: 'lei', lei: leis[0], nv: c.nivel, pts: 15, t: veioDe(leis[0], c.nivel) ? `Levar para ${LUGAR[c.nivel]}: ${LEIS[leis[0]].n}` : `Aprovar: ${LEIS[leis[0]].n}` });
  if (c.tipo === 'exec') {
    const i = sorte(Object.keys(PROM_IND)); poe({ k: 'ind_' + i[0], ind: i[0], nv: c.nivel, alvo: 3, pts: 9, t: PROM_IND[i[0]] }); poe({ k: 'ind_' + i[1], ind: i[1], nv: c.nivel, alvo: 7, pts: 17, t: `${PROM_IND[i[1]]}, e muito` });
    poe({ k: 'imposto', nv: c.nivel, pts: 11, t: 'Não aumentar impostos' });
  } else { poe({ k: 'autor', pts: 9, t: 'Aprovar pelo menos uma lei minha' }); poe({ k: 'presente', pts: 7, t: 'Trabalhar todos os meses do mandato' }); poe({ k: 'limpo', pts: 7, t: 'Ficar longe de escândalos' }); }
  return l.slice(0, 4);
}
const gruposDe = x => x.ind ? Object.keys(GRUPOS).filter(g => GRUPOS[g][4].includes(x.ind)).slice(0, 3) : x.lei ? Object.keys(LEIS[x.lei].gr).filter(g => LEIS[x.lei].gr[g] > 3).slice(0, 3) : x.k === 'imposto' ? ['emp', 'media'] : ['media', 'pobres'];
const reage = (x, v) => { const r = {}; for (const g of gruposDe(x)) r[g] = v; return r; };
// começa a valer na posse
function ativarPromessas(id) {
  const l = G.promNova; G.promNova = null; G.trab = 60; if (!l?.length) { if (G.prom && G.prom.cargo !== id) G.prom = null; return; } const c = cargoDef(id);
  for (const x of l) { if (x.ind) x.ini = G.ent[x.nv].ind[x.ind]; if (x.k === 'imposto') x.ini = G.ent[x.nv].imp; if (x.k === 'autor') x.ini = G.minhasLeis; x.furou = false; }
  G.prom = { cargo: id, l, juiz: Math.max(G.t + 15, G.t + Math.min(c.mandato || 48, 72) - (c.posse || 0) - 9) };
}
function statusPromessa(x) {
  if (x.ind) { const v = G.ent[x.nv].ind[x.ind] - x.ini; return { ok: v >= x.alvo, t: v >= x.alvo ? 'cumprida' : `${v < 0 ? 'piorou' : 'melhorou'} ${num(Math.abs(v), 1)}, falta chegar a ${x.alvo}` }; }
  if (x.lei) { const ok = G.leis[x.nv].includes(x.lei); return { ok, t: ok ? 'cumprida' : G.projs.some(p => p.lei === x.lei && p.autor === 'eu') ? 'em votação' : 'falta aprovar' }; }
  if (x.k === 'autor') { const ok = G.minhasLeis > x.ini; return { ok, t: ok ? 'cumprida' : 'falta aprovar' }; }
  if (x.k === 'presente') { const ok = (G.trab ?? 60) >= 50; return { ok, t: ok ? 'cumprindo' : 'estão notando a sua ausência' }; }
  return { ok: !x.furou, t: x.furou ? 'quebrada' : 'cumprindo' };
}
// acerto de contas: no fim do mandato ou quando você larga o cargo por outro
// quem governa também é julgado pelo que mudou desde a posse: cidade melhor rende apoio próprio e diminui, sem zerar, o castigo
const parteFeita = x => x.ind ? clamp((G.ent[x.nv].ind[x.ind] - x.ini) / x.alvo, 0, 1) : 0;
function julgarPromessas(largou) {
  const p = G.prom; G.prom = null; const b = G.cargo && !G.cargo.bal ? balanco() : null; if (!p && !b) return; const c = p ? cargoDef(p.cargo) : meuCargo(), k = (largou ? 0.6 : 1) * (1 - clamp((b?.m || 0) / 14, 0, 0.55)); CHIPS = [];
  const l = (p?.l || []).map(x => { const ok = statusPromessa(x).ok, f = ok ? 1 : parteFeita(x); return { t: x.t, ok, f: f >= 0.5 && !ok ? f : 0, x }; });
  for (const y of l) if (y.ok) { ganhaFieis(c.nivel, 6); entregar(gruposDe(y.x), 10); ef({ gr: reage(y.x, 5) }); G.quebra = Math.max(0, (G.quebra || 0) - 0.5); G.ultCumpriu = y.t; }
    else { const z = k * (1 - y.f); ganhaFieis(c.nivel, y.f * 4 - 8 * z); ef({ gr: reage(y.x, y.f * 2 - 6 * z * porDif([0.6, 1, 1.3])) }); G.quebra = Math.min(5, (G.quebra || 0) + z); if (!y.f) G.ultQuebra = y.t; }
  const bons = l.filter(y => y.ok).length, quase = l.filter(y => y.f).length, maus = l.length - bons - quase; ef({ integ: bons * 2 - maus * 3 * k - quase * k });
  let bal = null; if (b) {
    G.cargo.bal = true; G.balB = { id: G.cargo.id, ind: { ...G.ent[b.nv].ind } }; const m = b.m; bal = { m, bom: b.l.filter(x => x[1] >= 2).slice(0, 3), mau: b.l.filter(x => x[1] <= -2).slice(-2).reverse(), nv: b.nv }; G.ultBal = { m, melhor: b.melhor, nv: b.nv, cargo: G.cargo.id, t: G.t };
    ganhaFieis(b.nv, m > 0 ? Math.min(24, m * 2.6) : Math.max(-14, m * 2)); const g = {}; for (const x in GRUPOS) { const d = soma(GRUPOS[x][4].map(i => b.l.find(y => y[0] === i)?.[1] || 0)) / 3; g[x] = clamp(d * 0.45, -4, 5); } ef({ gr: g }); if (m > 3) for (const x of bal.bom) entregar(gruposDe({ ind: x[0] }), 6);
  }
  CHIPS = []; (G.promLog ??= []).push(...l.map(y => ({ t: y.t, ok: y.ok, f: y.f, em: G.t, cargo: p.cargo }))); const forte = l.filter(y => !y.f).at(-1); if (forte) lembrar('eco_promessa', 22, 90, { t: forte.t, ok: forte.ok, cargo: p.cargo }, 2);
  if (!l.length && Math.abs(bal.m) < 2) return; abrir('cobranca', { l: l.map(y => ({ t: y.t, ok: y.ok, f: y.f })), bons, maus, quase, largou: !!largou, cargo: c.id, bal });
}
// a frase do acerto de contas mostra os dois lados
function fraseBalanco(p) {
  if (!p.l) return 'O eleitor conferiu a lista.';
  const b = p.bal, sobe = b?.bom.map(x => `${IND[x[0]].toLowerCase()} ${verbo(x[0], 'subiu')} ${pontosDe(x[1])}`).slice(0, 2).join(' e '), cai = b?.mau.map(x => `${IND[x[0]].toLowerCase()} ${verbo(x[0], 'caiu')} ${pontosDe(-x[1])}`).slice(0, 2).join(' e '), q = p.l.find(x => !x.ok && !x.f);
  const a = !p.l.length ? '' : !p.maus && !p.quase ? 'Tudo cumprido. O jornal precisou de um dia inteiro para acreditar.' : q && sobe ? `Você não entregou ${cit(q.t)}, mas ${sobe}.` : !p.bons && !p.quase ? 'Nada do que você prometeu saiu do papel. A lista está em todos os jornais.' : [p.bons && pl(p.bons, 'promessa cumprida', 'promessas cumpridas'), p.quase && pl(p.quase, 'quase cumprida', 'quase cumpridas'), p.maus && pl(p.maus, 'quebrada', 'quebradas')].filter(Boolean).join(', ') + '.';
  const c = !b ? '' : q && sobe ? (cai ? `Por outro lado, ${cai}.` : '') : [sobe && `Desde a sua posse, ${sobe}.`, cai && `${sobe ? 'Mas' : 'Desde a sua posse,'} ${cai}.`].filter(Boolean).join(' ') || 'No resto, pouca coisa mudou desde a sua posse.'; return `${a} ${c}`.trim();
}

// ---------- dedicação ----------
const trabTxt = v => v >= 70 ? 'Você é visto trabalhando' : v >= 45 ? 'Ninguém reclama da sua presença' : v >= 25 ? 'Começam a perguntar por você' : 'Dizem que o gabinete vive vazio';
function tickTrabalho() { // roda antes de as ações do mês serem repostas
  if (!G.cargo || G.pres || G.exilio) { G.folga = 0; return; }
  const u = clamp(((G.apIni ?? apMax()) - G.ap - (G.folga || 0) * 0.5) / 3, 0, 1); G.folga = 0; G.trab = clamp((G.trab ?? 60) + (u * 88 - (G.trab ?? 60)) * 0.12);
  if (G.trab < 25 && !(G.vistos.ausente > G.t)) { G.vistos.ausente = G.t + 7; ef({ integ: -3 }); CHIPS = []; noticia(`${nomeCargo(G.cargo.id)} ausente: ${G.p.n} quase não é ${gen('visto', 'vista')} no trabalho.`, -1); }
}
// quem tem mandato e não trabalha perde apoio
const gruposTrab = () => { if (!G.cargo || G.dit || G.pres) return 0; const v = G.trab ?? 60; return v < 45 ? -(45 - v) * porDif([0.25, 0.45, 0.6]) : v > 70 ? 1.5 : 0; };
function tickPromessas() {
  if (!G.prom && ehExec() && !G.cargo.bal && !G.dit && !G.pres && !G.exilio && meuCargo().mandato && G.t >= juizDoMandato()) { julgarPromessas(); return; }
  const p = G.prom; if (!p || !G.cargo) return; for (const x of p.l) { if (x.k === 'imposto' && G.ent[x.nv].imp > x.ini + 0.01) x.furou = true; if (x.k === 'limpo' && (G.p.susp > 30 || G.proc)) x.furou = true; }
  if (G.t >= p.juiz && !G.pres && !G.exilio && !G.dit) julgarPromessas();
}

// ---------- adversários ----------
// partidos escolhem nomes mais fortes contra quem já é conhecido e querido
const reacaoRivais = c => 1 + porDif([0.3, 1.3, 1.7]) * (clamp((G.p.fama[nivelVoto(c)] - 40) / 60) * 0.35 + clamp((pop() - 50) / 25, 0, 1) * 0.35);
// ninguém domina sozinho: vantagem muito grande rende cada vez menos
const frear = (f, c) => { const m = porDif([2.9, 1.75, 1.6]) * (0.8 + c.grau * 0.1); return f > m ? m * (f / m) ** porDif([0.7, 0.42, 0.36]) : f; };
function tickRivais() {
  const c = G.camp && cargoDef(G.camp.cargo); if (!c || c.prop || c.indireta || !G.camp.adv.length) return; const f = G.cal[G.camp.cal] - G.t; if (f <= 0) return;
  const l = intencao(0).l, eu = l.find(x => x.eu), seg = l.find(x => !x.eu), a = G.camp.adv.find(x => x.n === seg.n), van = eu.pct - seg.pct;
  if (a && van > 6) a.fz *= 1 + clamp(van * 0.0035, 0, 0.09) * porDif([0.3, 1, 1.4]);
  if (van > 0 && f <= 7 && (G.camp.atq || 0) < porDif([1, 2, 3]) && chance(porDif([12, 24, 34])) && !G.fila.length) { G.camp.atq = (G.camp.atq || 0) + 1; abrir('camp_ataque', { n: seg.n, p: seg.p, m: motivoAtaque() }); }
}
const melhorou = () => clamp((G.ultBal && G.t - G.ultBal.t < 40 ? G.ultBal.m : balanco()?.m) || 0, -8, 15); // o que o eleitor viu mudar
const motivoAtaque = () => (G.quebra || 0) >= 1 && G.ultQuebra ? 'promessa' : G.cargo && (G.trab ?? 60) < 42 ? 'ausente' : G.proc || G.p.susp > 25 ? 'suspeita' : 'boato';
const ATAQUES = { promessa: () => `Na TV: “Prometeu e não cumpriu”. Embaixo, a sua frase: ${cit(G.ultQuebra || 'Tudo vai mudar')}.`, ausente: () => 'Na TV, a sua cadeira vazia, filmada durante trinta segundos, sem narração.', suspeita: () => 'Na TV, manchetes policiais com o seu nome e uma música de suspense.', boato: () => 'Um áudio montado, com uma voz parecida com a sua, corre pelos grupos de mensagem.' };

const mostrarMelhora = p => { const b = p.bal; if (!b?.bom.length || b.m < 1) return []; const ch = clamp(48 + b.m * 4 + G.p.attr.ges * 3 - (b.mau.length ? 10 : 0), 15, 92); return [['Mostrar o que melhorou', () => { if (chance(ch)) { ef({ pop: 2.5 }); ganhaFieis((cargoDef(p.cargo)?.nivel || alvoNivel()), 4); return `Antes e depois, lado a lado. ${IND[b.bom[0][0]]} falou por você.`; } ef({ pop: -1.5, integ: -1 }); return 'Disseram que você mudou de assunto. Era verdade, mas o assunto era bom.'; }, `chance ${pctD(ch)}`]]; };
Object.assign(EV, {
  promessas: { cena: 'plenario', dado: () => ({ l: sorteiaPromessas(G.camp ? cargoDef(G.camp.cargo) : cargos().find(c => c.via === 'voto') || cargos()[0]), n: 1 }), tit: p => p.n > 1 ? 'Mais alguma promessa?' : 'O que você promete?',
    txt: () => `Promessa dá força à campanha agora, mas o eleitor anota e cobra antes da próxima eleição.${(G.quebra || 0) >= 1 ? ' Como você já deixou de cumprir, ele acredita menos.' : ''}`,
    op: p => [...p.l.map(x => { const v = Math.round(x.pts * confianca()); return [x.t, () => { ef({ camp: v, gr: reage(x, 2) }); if (G.camp) { (G.camp.prom ??= []).push(x); if (p.n < 2) { const l = sorteiaPromessas(cargoDef(G.camp.cargo), G.camp.prom); if (l.length) G.fila.unshift({ ev: 'promessas', p: { l, n: 2 } }); } } return `Está gravado e assinado: ${x.t.toLowerCase()}.`; }, `campanha +${v}${x.alvo > 5 || x.lei ? ', difícil' : ''}`]; }), [p.n > 1 ? 'Já está bom' : 'Não prometer nada', () => p.n > 1 ? 'Promessa feita, promessa anotada.' : 'Você pediu voto sem prometer. Estranharam, mas ninguém vai poder cobrar.']] },
  cobranca: { dado: () => ({ l: [{ t: 'Melhorar a saúde', ok: true }, { t: 'Não aumentar impostos', ok: false }], bons: 1, maus: 1, largou: false, cargo: G.cargo?.id || cargos()[0].id }), tit: p => !p.l?.length ? 'O balanço do seu mandato' : p.largou ? 'Você saiu, e as promessas ficaram' : 'O eleitor conferiu as suas promessas', html: p => promessasHtml(p.l) + balancoMandatoHtml(p.bal),
    txt: p => fraseBalanco(p),
    op: p => !p.l?.length ? [...mostrarMelhora(p), ['Dizer que ainda falta muito', () => { ef({ integ: 3, fama: -1 }); return 'Ninguém esperava ouvir isso de quem governa.'; }, 'mostra honestidade, sem festa'], ['Prometer mais no próximo', () => { ganhaFieis((cargoDef(p.cargo)?.nivel || alvoNivel()), 3); G.quebra = Math.min(5, (G.quebra || 0) + 0.3); return 'Aplaudiram. E anotaram.'; }, 'conquista eleitores fiéis, mas eles vão cobrar']] : !p.maus ? [['Mostrar a lista na rua', () => { ef({ pop: 2.5, camp: 10 }); return 'Papel na mão, item por item. Poucos políticos podem fazer isso.'; }], ['Agradecer à equipe', () => { ef({ infl: 4, integ: 1 }); return 'Quem trabalhou com você vai querer trabalhar de novo.'; }]] : [...mostrarMelhora(p),
      ['Pedir desculpas e explicar', () => { ef({ integ: 2, pop: -1 }); G.quebra = Math.max(0, (G.quebra || 0) - 0.4); return 'Não resolveu, mas ouviram até o fim.'; }, 'sem risco'],
      ['Culpar quem veio antes', () => { if (chance(30 + G.p.attr.ora * 7)) { ef({ pop: 1 }); return 'Colou. A herança era mesmo pesada, ou pareceu.'; } ef({ pop: -3, integ: -2 }); return 'Um repórter lembrou há quantos anos você está no cargo.'; }, `chance ${pctD(30 + G.p.attr.ora * 7)}`]] },
  camp_ataque: { cena: 'debate', dado: () => ({ n: 'Fulano', p: G.partidos[0].s, m: motivoAtaque() }), tit: p => `${p.n} parte para o ataque`, txt: p => `Você está na frente, e a campanha de ${p.n} resolveu mudar isso. ${ATAQUES[p.m]()}${melhorou() > 3 ? ' Só que as ruas melhoraram, e o eleitor sabe disso.' : ''}`, op: p => {
    const tr = G.trab ?? 60, a = clamp({ promessa: 20, ausente: 15, suspeita: 22, boato: 45 }[p.m] + G.p.attr.art * 5 + (G.p.integ - 50) * 0.4 + (tr > 65 ? 8 : 0) + melhorou() * 1.8, 10, 88), b = clamp(24 + G.p.attr.ora * 9, 10, 85), dur = porDif([0.6, 1, 1.25]);
    return [['Responder com o que você já fez', () => { if (chance(a)) { ef({ camp: 5 }); crescer('art', 6); return 'Você mostrou números, fotos e gente agradecendo. O ataque virou propaganda sua.'; } ef({ camp: -11 * dur, pop: -1.5 }); return 'A resposta foi longa demais. O vídeo do ataque tinha quinze segundos.'; }, `chance ${pctD(a)}`],
      ['Devolver na mesma moeda', () => { const r = G.camp?.adv.find(x => x.n === p.n); if (chance(b)) { if (r) r.fz *= 0.9; ef({ integ: -1 }); crescer('ora', 6); return `${p.n} passou a semana se defendendo.`; } ef({ camp: -14 * dur, estr: 6 }); return 'A briga cansou o eleitor, e quem estava na frente tinha mais a perder.'; }, `chance ${pctD(b)}`],
      ['Ignorar', () => { ef({ camp: -7 * dur }); return 'Silêncio também é resposta, só que cada um entendeu de um jeito.'; }, 'perde um pouco, sem surpresa']]; } },
});
