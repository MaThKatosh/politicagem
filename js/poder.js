// Justiça, processos de queda, golpe, ditadura, guerra e crime organizado.

// ---------- justiça ----------
const DELITOS = ['corrupção passiva', 'lavagem de dinheiro', 'fraude em licitação', 'caixa dois', 'organização criminosa', 'tráfico de influência'];
function tickJustica() {
  const p = G.p, j = PA().just; if (G.fim || G.pres) return;
  if (G.dit) return;
  if (!G.proc) {
    if (G.exilio) return;
    let pr = Math.max(0, p.prov - 8) * j / 100 * 0.17 + p.susp * 0.015; if (G.cargo && grau() >= 5) pr *= 0.7; if (autoritario()) pr *= p.reg > 60 ? 0.25 : 1;
    if (G.regime === 'partido_unico' && p.prov > 25) pr += 1.2;
    if (chance(pr)) { G.proc = { fase: 1, m: ri(3, 6), def: p.defesa || 0, crime: esc(DELITOS), pol: false }; abrir('investigado'); return; }
    if (autoritario() && !ehChefe() && p.reg < 22 && p.fama.nacao > 22 && chance(3.2)) { G.proc = { fase: 1, m: 2, def: 0, crime: esc(['extremismo', 'traição à pátria', 'conspiração', 'fraude fiscal']), pol: true }; abrir('investigado'); }
    return;
  }
  const q = G.proc; if (--q.m > 0) return;
  if (q.fase === 1) { const f = q.pol ? 80 : p.prov * 1.5 + p.susp * 0.4 - q.def; if (f < 28 || (f < 45 && chance(50))) { G.proc = null; p.susp = clamp(p.susp - 15); noticia(`Investigação contra ${p.n} é arquivada.`, 1); abrir('arquivado'); return; } q.fase = 2; q.m = ri(3, 7); ef({ pop: -3, susp: 14 }); CHIPS = []; noticia(`${p.n} vira ${gen('réu', 'ré')} por ${q.crime}.`, -1); abrir('reu'); }
  else abrir('julgamento');
}
const chCondenar = () => { const q = G.proc, p = G.p; return clamp(q.pol ? 74 - p.fama.nacao * 0.1 : 14 + p.prov * 1.15 + p.susp * 0.15 - q.def * 0.9 - comp('advogado') * 0.22 - p.infl * 0.12 * (1 - PA().just / 110), 3, 96); };

// ---------- queda (impeachment, cassação, moção) ----------
function hostilidade(q) { return clamp(50 + (44 - pop()) * 1.05 + (G.p.prov - 18) * 0.35 + (G.p.susp - 25) * 0.2 - (q.rel - 48) * 0.85 - (q.s === G.p.partido ? 30 : 0) - (G.coal.includes(q.s) ? 20 : 0) - (G.queda?.def || 0) + ((G.instab - 50) * 0.12), 2, 97) / 100; }
function votosContra(nivel = meuNivel()) { let s = 0; const c = G.casas[nivel]; for (const k in c) { const q = part(k); if (q) s += c[k] * hostilidade(q); } return s / totalCasa(nivel); }
function etapasQueda() { const c = meuCargo(); if (c?.chefe) return PA().queda.etapas; if (c?.tipo === 'exec') return [[PA().casas[c.nivel][0], 2 / 3]]; return [[c?.senado ? PA().casas.senado[0] : PA().casas[meuNivel()][0], 0.5]]; }
const nomeQueda = () => meuCargo()?.chefe ? PA().queda.n : ehExec() ? 'Impeachment' : 'Processo de cassação';
function tickQueda() {
  if (!G.cargo || G.dit || meuCargo().tipo === 'min') { if (meuCargo()?.tipo === 'min' && (G.p.susp > 60 && chance(18))) { sairDoCargo('demissão após escândalo'); abrir('demitido'); } return; }
  if (G.queda) {
    if (--G.queda.m > 0) return; const et = etapasQueda()[G.queda.et], v = clamp(votosContra() + normal() * 0.035, 0, 1), passou = v >= et[1] && v > 0.5;
    abrir('voto_queda', { casa: et[0], v, q: et[1], passou, et: G.queda.et, ult: G.queda.et === etapasQueda().length - 1, nome: nomeQueda(), id: G.cargo.id });
    if (passou) { if (G.queda.et === etapasQueda().length - 1) { /* a saída acontece no evento */ } else { G.queda.et++; G.queda.m = 2; } } else { G.queda = null; G.flags.quedaT = G.t; crescer('art', 30); conquista('sobreviveu'); }
    return;
  }
  if (G.t - G.cargo.ini < 5 || G.t - (G.flags.quedaT || -99) < 14) return;
  if (ehExec()) { const v = votosContra(), meta = etapasQueda()[0][1]; let r = Math.max(0, v - meta + 0.14) * 60 + Math.max(0, 28 - pop()) * 0.35 + Math.max(0, G.p.prov - 40) * 0.08; r *= G.instab / 55; if (G.regime === 'partido_unico') r = G.p.rel < 30 || pop() < 22 ? 4 : 0; if (chance(Math.min(16, r))) iniciarQueda(); }
  else if (G.p.susp > 52 && chance((G.p.susp - 45) * 0.16)) iniciarQueda();
}
function iniciarQueda() { G.queda = { et: 0, m: 3, def: 0 }; noticia(`Aberto processo contra ${G.p.n}: ${nomeQueda().toLowerCase()}.`, -1); abrir('abre_queda', { nome: nomeQueda() }); }
const DEFESA = {
  discurso() { if (!G.queda || !gastar(1)) return null; ef({ def: rende('def1', 3 + G.p.attr.ora * 1.6), estr: 5 }); G.uso.def1 = (G.uso.def1 || 0) + 1; return res('Discurso de defesa', 'Quarenta minutos de tribuna. Até quem odeia você ficou até o fim.'); },
  negociar() { if (!G.queda || !gastar(1)) return null; ef({ def: rende('def2', 4 + G.p.infl * 0.09 + comp('articulador') * 0.05), infl: -5 }); G.uso.def2 = (G.uso.def2 || 0) + 1; return res('Negociação', 'Três ministérios prometidos para sete pessoas diferentes.'); },
  ruas() { if (!G.queda || !gastar(1)) return null; if (pop() < 38) { ef({ def: -4, estr: 8 }); return res('Chamado às ruas', 'Pouca gente apareceu. A oposição filmou os espaços vazios.'); } ef({ def: rende('def4', (pop() - 32) * 0.6), estr: 6 }); G.uso.def4 = (G.uso.def4 || 0) + 1; return res('Chamado às ruas', 'A avenida ficou tomada por gente gritando seu nome.'); },
};

// ---------- golpe ----------
const GOLPE_EIXOS = { mil: 'Quartéis', elite: 'Elite econômica', midia: 'Narrativa pública', ext: 'Apoio estrangeiro' };
function podeConspirar() {
  if (G.golpe || G.dit) return 'Já em andamento.'; if (G.pres) return 'Preso não comanda tropa.'; if (G.regime === 'partido_unico' && !G.p.partido) return 'Sem acesso à cúpula.';
  if (grau() < 4 && G.p.gr.mil < 72) return `Exige um cargo de peso ou apoio militar de 72% (você tem ${Math.round(G.p.gr.mil)}%).`; return true;
}
const chGolpe = () => { const g = G.golpe; if (!g) return 0; const b = g.mil * 0.42 + g.elite * 0.16 + g.midia * 0.16 + g.ext * 0.1 + (G.p.gr.mil - 50) * 0.22 + (ehChefe() ? 16 : grau() * 1.4); const caos = G.chefe.nacao ? (45 - G.chefe.nacao.aprov) * 0.35 : (50 - G.ent.nacao.ind.economia) * 0.12; return clamp(b + caos - G.solidez * 0.62 + 14, 1, 93); };
const GOLPE = {
  eixo(k) { const c = { mil: 0, elite: 0, midia: 30, ext: 0 }[k] * 4; if (!G.golpe || !gastar(1, c)) return null; const g = G.golpe, v = { mil: 9 + G.p.gr.mil * 0.1 + G.p.attr.art, elite: 9 + G.p.gr.emp * 0.1, midia: 10 + G.p.fama.nacao * 0.06 + G.p.attr.ora, ext: 11 + G.p.attr.art }[k] * rnd(0.7, 1.25); const w = rende('g_' + k, v); G.uso['g_' + k] = (G.uso['g_' + k] || 0) + 0.7; g[k] = clamp(g[k] + w); g.risco += { mil: 4.5, elite: 3, midia: 2, ext: 5 }[k]; chip(GOLPE_EIXOS[k], w); chip('Risco de vazamento', g.risco, false); return res('Conspiração', { mil: 'Um coronel disse sim sem dizer nada.', elite: 'Os empresários querem ordem, contratos e distância.', midia: 'Correntes, medo e a palavra "salvação" repetida mil vezes.', ext: 'Um adido cultural que não entende nada de cultura.' }[k]); },
  desistir() { if (!G.golpe || !gastar(0)) return null; const r = G.golpe.risco; G.golpe = null; if (chance(r)) ef({ prov: 12 }); return res('Conspiração', 'Você mandou queimar os papéis. Espera-se que todos tenham obedecido.'); },
  executar() { if (!G.golpe || !gastar(1)) return null; G.ap = 0; const ch = chGolpe(), ok = chance(ch); G.golpe = null; abrir(ok ? 'golpe_ok' : 'golpe_falha', { ch }); return res('O dia D', 'Blindados saíram dos quartéis às três da manhã.'); },
  delatar() { if (!G.golpe || !gastar(1)) return null; G.golpe = null; G.solidez = clamp(G.solidez + 8); ef({ integ: 14, pop: 5, fama: 14, nivel: 'nacao', gr: { mil: -14 } }); noticia(`${G.p.n} denuncia plano de golpe e entrega generais.`, 1); return res('Denúncia', 'Você entregou o plano inteiro ao tribunal. Virou herói para uns e alvo para outros.'); },
};
function tickGolpe() {
  const g = G.golpe;
  if (g) { if (chance(g.risco * (G.solidez / 100) * 0.32)) { G.golpe = null; abrir('golpe_vazou'); } return; }
  if (G.dit || G.fim || G.pres) return;
  // golpe de terceiros
  const e = G.ent.nacao.ind, ap = ehChefe() ? pop() : G.chefe.nacao?.aprov ?? 45; let r = Math.max(0, 62 - G.solidez) * 0.012 + Math.max(0, 30 - ap) * 0.02 + Math.max(0, 28 - e.economia) * 0.012; r *= (100 - G.solidez) / 60; if (G.regime === 'partido_unico') r *= 0.1; if (ehChefe()) r += Math.max(0, 34 - G.p.gr.mil) * 0.05 * (100 - G.solidez) / 60;
  if (G.t - G.t0 > 18 && G.t - (G.flags.golpeT || -99) > 60 && chance(r)) { G.flags.golpeT = G.t; abrir(ehChefe() ? 'golpe_contra' : 'golpe_outros', { gen: pessoa({ papel: 'General' }).n }); }
}
function virarDitador(como) {
  const era = ehChefe(); if (!era && G.cargo) sairDoCargo('tomada do poder', true);
  G.regime = 'ditadura'; G.camp = null; G.eleito = null; G.queda = null; G.proc = null; G.ineleg = 0; G.pres = null; G.exilio = false;
  if (era) { const h = [...G.hist].reverse().find(x => !x.ate); if (h) { h.ate = G.t; h.fim = 'autogolpe'; } const gab = G.gab; G.cargo = null; assumir('ditador', { como }); G.gab = gab; } else assumir('ditador', { como });
  G.dit = { ini: G.t, ctrl: 52 + (G.p.gr.mil - 50) * 0.4, resist: 22 + G.solidez * 0.22, culto: 10, trans: 0 }; G.solidez = clamp(G.solidez - 25);
  const n = G.ent.nacao; n.base.liberdade = Math.min(n.base.liberdade, 12); n.ind.liberdade = Math.min(n.ind.liberdade, 24); G.sanc = clamp(G.sanc + 26); for (const m in G.rel) G.rel[m] = clamp(G.rel[m] - 12);
  G.projs = []; conquista('ditador'); noticia(`${G.p.n} concentra todos os poderes ${PA().do}.`, -1);
}
const DITADOR = {
  prender_op: { n: 'Prender opositores', d: 'Cala vozes hoje, cria mártires amanhã.', f: () => { ef({ ctrl: rende('d1', 8), resist: rnd(-7, 4), gr: { jovens: -6, media: -4 }, mundo: -2 }); G.sanc += 3; G.uso.d1 = (G.uso.d1 || 0) + 1; return 'Listas prontas, portas arrombadas, silêncio no café da manhã.'; } },
  censura: { n: 'Censurar imprensa e internet', d: 'Menos notícias ruins, mais desconfiança.', f: () => { ef({ ctrl: 5, resist: rende('d2', -7), gr: { jovens: -6, media: -3 }, ind: { liberdade: -3 } }); G.uso.d2 = (G.uso.d2 || 0) + 1; return 'O jornal saiu com três receitas de bolo no lugar das reportagens.'; } },
  expurgo: { n: 'Expurgar o exército', d: 'Elimina traidores em potencial. Irrita os quartéis.', f: () => { if (chance(20)) { ef({ ctrl: -12, gr: { mil: -16 } }); return 'Um regimento se recusou a entregar o comandante. Clima péssimo.'; } ef({ ctrl: 12, gr: { mil: -7 } }); return 'Catorze generais se aposentaram na mesma manhã.'; } },
  soldo: { n: 'Aumentar soldos e privilégios', d: 'A fidelidade dos quartéis tem preço.', f: () => { ef({ ctrl: 5, gr: { mil: rende('d4', 14) }, ind: { contas: -4 }, nivel: 'nacao' }); G.uso.d4 = (G.uso.d4 || 0) + 1; return 'Carros novos na garagem do Estado-Maior.'; } },
  culto: { n: 'Culto à personalidade', d: 'Estátuas, hinos e seu rosto na nota de maior valor.', f: () => { G.dit.culto = clamp(G.dit.culto + 12); ef({ gr: { pobres: 5, rural: 5, relig: 3, jovens: -4 }, resist: -4, ind: { contas: -1.5 }, nivel: 'nacao' }); return 'As crianças agora aprendem a ler com a sua biografia.'; } },
  pao: { n: 'Pão e circo', d: 'Comida barata, feriado e um campeonato.', f: () => { ef({ gr: { pobres: rende('d6', 10), trab: rende('d6', 7) }, resist: rende('d6', -9), ind: { contas: -4 }, nivel: 'nacao' }); G.uso.d6 = (G.uso.d6 || 0) + 1; return 'Praças cheias, barrigas cheias, orçamento vazio.'; } },
  fachada: { n: 'Eleição de fachada', d: 'Um candidato, 97% dos votos. Melhora a imagem lá fora, um pouco.', f: () => { const t = ri(91, 99); G.sanc = Math.max(0, G.sanc - 7); ef({ resist: chance(35) ? 10 : -4, mundo: 2 }); noticia(`Com ${t}% dos votos, ${G.p.n} "vence" plebiscito.`); return `Resultado oficial: ${t}%. O povo falou, com a voz que lhe deram.`; } },
  cofre: { n: 'Transferir o tesouro para si', d: 'O Estado é você. A conta na Suíça também.', f: () => { ef({ din: 9000, ind: { contas: -5, integridade: -4 }, nivel: 'nacao', resist: 4, prov: 10 }); return 'Um avião com caixotes decolou à noite.'; } },
  abrir: { n: 'Convocar eleições livres', d: 'Devolve o poder ao povo em seis meses. Você pode concorrer ou negociar anistia.', perigo: 'Encerrar o regime e convocar eleições livres?', f: () => { G.dit.trans = 6; ef({ resist: -25, ctrl: -8, integ: 15, pop: 6, mundo: 8 }); G.sanc = Math.max(0, G.sanc - 20); noticia(`${G.p.n} anuncia abertura política e eleições livres.`, 1); return 'Sinos, buzinas e gente chorando na rua. Faltam seis meses.'; } },
};
function acaoDitador(k) { if (!G.dit || (k === 'abrir' && G.dit.trans) || !gastar(1)) return null; const t = DITADOR[k].f(); return res(DITADOR[k].n, t); }
function tickDitadura() {
  const d = G.dit; if (!d) return; const e = G.ent.nacao.ind;
  if (d.trans) { if (--d.trans <= 0) { redemocratizar(); return; } }
  d.resist = clamp(d.resist + (47 - pop()) * 0.07 + (42 - e.economia) * 0.05 + G.sanc * 0.025 - d.ctrl * 0.014 + 0.35 - d.culto * 0.008 + normal()); d.ctrl = clamp(d.ctrl - 1.3 + (G.p.gr.mil - 50) * 0.045); d.culto = Math.max(0, d.culto - 0.4);
  if (d.trans) return;
  if (d.resist > 60 && chance((d.resist - 55) * 0.75)) abrir('revolucao'); else if ((d.ctrl < 32 || G.p.gr.mil < 30) && chance(9)) abrir('golpe_contra', { gen: pessoa().n }); else if (chance(0.6 + d.resist * 0.012)) abrir('atentado', { por: 'a resistência' });
}
function redemocratizar() {
  G.regime = 'democracia'; G.dit = null; G.flags.poderes = false; G.flags.semLimite = false; const b = G.ent.nacao.base; b.liberdade = Math.max(b.liberdade, 68); b.integridade = clamp(b.integridade + 6); G.solidez = clamp(Math.max(G.solidez, 45) + 8); G.sanc = 0; conquista('redemocratizou');
  novosPartidos(); sairDoCargo('transição democrática'); for (const k in PA().cal) G.cal[k] = G.t + 5 + (PA().cal[k].p % 3); G.ineleg = 0; G.p.reg = 50; noticia(`Fim do regime: o povo ${PA().do} volta a votar.`, 1); abrir('redemocracia');
}
function novosPartidos() {
  if (G.pais !== 'cn' || part('PDC')) return;
  G.partidos.push({ s: 'PDC', n: 'Partido Democrático da China', e: 20, c: -35, f: 25, cor: '#1a5ab0', rel: 40 }, { s: 'PSDC', n: 'Partido Social-Democrata da China', e: -30, c: -20, f: 18, cor: '#c76a1a', rel: 40 });
}
// qualquer queda de regime autoritário pelas mãos do jogador, já no topo por via eleitoral
function abrirRegime() { G.regime = 'democracia'; const b = G.ent.nacao.base; b.liberdade = Math.max(b.liberdade, 70); b.integridade = clamp(b.integridade + 12); G.solidez = clamp(G.solidez + 12); G.sanc = 0; for (const p of G.partidos) if (p.s === PA().partidoRegime) p.f *= 0.55; novosPartidos(); if (G.cargo) G.cargo.fim = G.cal.geral + 3; conquista('redemocratizou'); noticia(`Governo ${PA().do} aprova eleições livres, imprensa livre e tribunais independentes.`, 1); }

// ---------- guerra ----------
const forcaMil = () => PAISES[G.pais].mil * (0.62 + G.ent.nacao.orc.militar * 0.076) * (G.leis.nacao.includes('servico') ? 1.08 : 1);
function iniciarGuerra(m, ataco, just) {
  G.guerra = { m, ataco, just, front: 0, moral: ataco ? (just ? 72 : 56) : 80, t: 0, baixas: 0, tat: 'defesa', fe: MUNDO[m][1] * rnd(0.88, 1.12), al: G.pactos.filter(x => x.t === 'alianca').map(x => x.m) };
  G.rel[m] = 0; if (ataco && !just) { G.sanc = clamp(G.sanc + 24); for (const k in G.rel) G.rel[k] = clamp(G.rel[k] - 14); } noticia(`${PA().nome} e ${MUNDO[m][0]} estão em guerra.`, -1); if (ehChefe()) { ef({ gr: { mil: 8, relig: 3, jovens: ataco ? -9 : 3, media: ataco ? -2 : 5 } }); }
}
const TATICAS = { ofensiva: ['Ofensiva total', 'Avança rápido, custa vidas e moral.', 12, 3], cerco: ['Cerco e artilharia', 'Pressão constante, imagem ruim lá fora.', 6, 1.6], ciber: ['Drones e guerra cibernética', 'Menos baixas, efeito moderado.', 4, 0.6], defesa: ['Segurar posições', 'Economiza forças e recupera moral.', -1, 0.7] };
function tickGuerra() {
  const g = G.guerra; if (!g || !ehChefe()) { G.guerra = null; return; } g.t++;
  const eu = forcaMil() * (0.55 + g.moral / 180) + soma(g.al.map(a => MUNDO[a][1])) * 0.22, r = Math.log(eu / g.fe) * 15, t = TATICAS[g.tat];
  const d = r + t[2] * (0.6 + g.moral / 200) * 0.55 + normal() * 6; g.front = clamp(g.front + d, -100, 100); g.baixas += Math.round(t[3] * g.fe * rnd(14, 40)); g.moral = clamp(g.moral - t[3] * 1.5 + (g.tat === 'defesa' ? 3 : 0) + (d > 5 ? 3 : d < -5 ? -4 : 0) - g.t * 0.05);
  if (g.tat === 'cerco') for (const k in G.rel) G.rel[k] = clamp(G.rel[k] - 0.6);
  const gr = g.moral < 40 ? -1.6 : d > 5 ? 0.8 : -0.5; for (const k in GRUPOS) addGr(k, gr, true); if (g.t % 3 === 0) noticia(d > 4 ? `Tropas ${PA().do} avançam sobre ${comArt(g.m)}.` : d < -4 ? `Recuo na frente contra ${comArt(g.m)}.` : `Frente parada na guerra contra ${comArt(g.m)}.`, d > 4 ? 1 : d < -4 ? -1 : 0);
  if (g.front >= 100) abrir('vitoria', { m: g.m }); else if (g.front <= -100) abrir('derrota', { m: g.m });
}
const GUERRA = {
  tatica(t) { if (G.guerra) G.guerra.tat = t; return null; },
  paz() { const g = G.guerra; if (!g || !gastar(1)) return null; const ch = clamp(38 + g.front * 0.35 + g.t * 1.4 + G.p.attr.art * 3, 6, 92); if (!chance(ch)) return res('Negociação de paz', 'Eles saíram da mesa antes do café.'); const m = g.m; G.guerra = null; G.rel[m] = 28; conquista('paz'); if (g.front > 35) ef({ pop: 4, gr: { mil: 5 }, ind: { contas: 4 }, nivel: 'nacao' }); else if (g.front < -35) ef({ pop: -7, gr: { mil: -10 }, ind: { contas: -5 }, nivel: 'nacao' }); else ef({ pop: 2, gr: { jovens: 5, mil: -3 }, mundo: 4 }); noticia(`Paz assinada entre ${PA().nome} e ${MUNDO[m][0]}.`, 1); return res('Acordo de paz', 'Assinaturas, bandeiras e um silêncio estranho no front.'); },
  discurso() { if (!G.guerra || !gastar(1)) return null; const v = rende('gdisc', 6 + G.p.attr.ora * 2); G.uso.gdisc = (G.uso.gdisc || 0) + 1; G.guerra.moral = clamp(G.guerra.moral + v); chip('Moral das tropas', v); return res('Discurso à nação', 'O país parou para ouvir. Os soldados também.'); },
  nuclear() { const g = G.guerra; if (!g || !PA().nuc || !gastar(1)) return null; if (MUNDO[g.m][2] || soma(Object.keys(G.rel).filter(k => MUNDO[k][2]).map(() => 1)) && chance(38)) { fimDeJogo('nuclear', `${G.p.n} apertou o botão. A resposta levou dezoito minutos. Não haverá historiadores para julgar ${gen('o', 'a')} ${gen('último governante', 'última governante')} ${PA().do}.`); return res('Botão vermelho', 'O céu ficou claro no meio da noite.'); } const m = g.m; g.front = 100; G.sanc = 100; for (const k in G.rel) G.rel[k] = 0; ef({ pop: -26, integ: -60, base: { economia: -14, ambiente: -14 }, nivel: 'nacao' }); G.solidez = clamp(G.solidez - 30); noticia(`Ataque nuclear contra ${comArt(m)}. O mundo rompe com o governo ${PA().do}.`, -1); abrir('vitoria', { m }); return res('Botão vermelho', 'A guerra acabou. Quase tudo acabou.'); },
};

// ---------- crime organizado ----------
const SOMBRA = {
  combater: { n: 'Operação contra a facção', d: 'Reduz o poder dela. Eles sabem onde você mora.', cond: () => ehExec() || meuCargo()?.tipo === 'min' ? true : 'Exige comando de governo.', f: f => { const v = 5 + G.p.attr.ges * 1.5 + G.ent[meuNivel()].orc.seguranca; f.poder = clamp(f.poder - v); f.rel = clamp(f.rel - 28, -100, 100); if (G.p.rabo > 15) ef({ prov: 5 }); ef({ base: { seguranca: 1.6 }, gr: { media: 4, mil: 5, relig: 3 }, estr: 6 }); if (chance(16)) { ef({ gr: { pobres: -7, jovens: -6 } }); return `Operação contra o ${nomeFac(f.n)} terminou com mortos inocentes. Há protestos no bairro.`; } return `Chefes do ${nomeFac(f.n)} foram presos ao amanhecer.`; } },
  denunciar: { n: 'Denunciar a facção publicamente', d: 'Coragem rende respeito e inimigos.', f: f => { f.rel = clamp(f.rel - 32, -100, 100); ef({ integ: 6, fama: 5, pop: 1.5, rabo: -4 }); return `Você disse o nome do ${nomeFac(f.n)} ao microfone. A plateia prendeu a respiração.`; } },
  romper: { n: 'Romper relações', d: 'Dívidas com o crime não prescrevem.', cond: () => G.p.rabo > 0 ? true : 'Você não tem laços.', f: f => { f.rel = clamp(f.rel - 60, -100, 100); ef({ rabo: -22, integ: 3 }); return 'Do outro lado da linha, só respiração. Depois, nada.'; } },
};
function acaoSombra(k, i, arg) { const a = SOMBRA[k], f = G.crime.fac[i]; if (!f || livre() !== true || (a.cond && a.cond() !== true) || !gastar(1)) return null; const t = a.f(f, arg); return res(a.n, t); }
function tickCrime() {
  if (G.fim) return;
  for (const f of G.crime.fac) {
    const seg = G.ent.nacao.ind.seguranca; f.poder = clamp(f.poder + (52 - seg) * 0.006 + ((PA().crime.find(c => c[0] === f.n)?.[1] ?? 50) - f.poder) * 0.008 + normal() * 0.5, 3, 98); if (f.rel < 0) f.rel += 0.9; 
    if (!G.fila.length && f.rel < -45 && chance(-f.rel / 100 * f.poder / 100 * (G.pres ? 3 : 2.2))) { abrir('atentado', { por: `o ${nomeFac(f.n)}` }); f.rel += 30; }
    else if (!G.fila.length && f.rel > 20 && G.p.rabo > 15 && !G.pres && chance(5)) abrir('crime_cobra', { i: G.crime.fac.indexOf(f) });
  }
  const s = G.ent.nacao.ind; s.seguranca = clamp(s.seguranca - soma(G.crime.fac.map(f => f.poder)) * 0.0004);
}
