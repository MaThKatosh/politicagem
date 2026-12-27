// Candidaturas, campanhas, apuração, formação de governo e promoções.
const calDoCargo = c => c.cal ? G.cal[c.cal] : c.via === 'maioria' ? G.cal.geral : null;
const nivelVoto = c => c.base || c.nivel;
function fatorPartido(p) {
  const l = G.partidos.filter(x => x.f > 5), m = soma(l.map(x => x.f)) / Math.max(1, l.length); let f = clamp((p.f / m) ** 0.6, 0.08, 1.7);
  const r = PA().partidoRegime, fr = G.regime === 'democracia' ? 0 : PA().fraude || 0; if (r && fr) f *= p.s === r ? 1 + fr * 0.9 : 1 - fr * 0.45; return f;
}
// eleitor desconfia de quem pula etapas: cada degrau pulado custa votos
const experiencia = c => Math.max(0.3, 1 - Math.max(0, c.grau - Math.max(0, ...G.hist.map(h => cargoDef(h.id)?.grau || 0)) - 1) * 0.11);
function forcaJogador(c, camp = G.camp?.pts || 0) {
  const p = G.p;
  if (c.indireta) return (0.3 + p.infl / 55) * (0.6 + p.rel / 110) * (1 + camp / 200);
  const w = pesosEleicao(c, camp); let f = w.pop * w.fama * w.traj * w.partido * w.exp * w.camp;
  const r = PA().partidoRegime; if (r && G.regime !== 'democracia' && G.p.partido !== r) f *= 0.55 + p.reg / 220;
  return frear(f, c);
}
function podeCandidatar(c) {
  const p = G.p, r = [], tE = calDoCargo(c), falta = tE - G.t;
  if (c.via === 'nomeacao') return { ok: false, r: ['Cargo de nomeação: cultive influência e um governo aliado.'] };
  if (c.via === 'maioria') return { ok: false, r: ['Conquista-se liderando um partido com maioria no Parlamento.'] };
  if (c.via === 'partido') return { ok: false, r: ['Promoção interna do Partido.'] };
  if (G.dit || G.regime === 'ditadura') r.push('Não há eleições livres na ditadura.');
  if (G.pres) r.push(`Você está ${gen('preso', 'presa')}.`); if (G.exilio) r.push('Você está no exílio.');
  if (G.ineleg > G.t) r.push(`Inelegível até ${data(G.ineleg)}.`);
  const idade = p.idade + Math.floor(falta / 12); if (idade < c.idade) r.push(`Idade mínima: ${c.idade} anos.`);
  const semP = !p.partido; if (semP && (PA().indep === 'nao' || c.semIndep || (PA().indep === 'local' && c.nivel !== 'cidade'))) r.push('Exige filiação partidária.');
  if (!G.flags.semLimite) { if (c.total && (G.mandatos[c.id] || 0) >= c.total) r.push(`Limite de ${pl(c.total, 'mandato', 'mandatos')} na vida.`); if (c.cons && (G.cargo?.id === c.id || emendou(c.id, tE)) && (G.seguidos[c.id] || 0) >= c.cons) r.push(c.cons === 1 ? 'Reeleição imediata proibida.' : `Limite de ${c.cons} mandatos seguidos.`); }
  if (c.bencao && G.regime !== 'democracia' && p.reg < c.bencao) r.push(`Precisa da bênção do regime (relação ${c.bencao}+).`);
  const minRel = 12 + c.grau * 5; if (p.partido && p.hier < 4 && p.rel < minRel) r.push(`O partido nega a legenda (prestígio ${minRel}+, você tem ${Math.round(p.rel)}).`);
  if (G.camp) r.push('Você já tem uma candidatura.'); if (G.eleito) r.push('Você já foi eleito e aguarda a posse.');
  if (G.pais === 'fr' && c.chefe && (p.infl < 40 || p.fama.nacao < 35)) r.push('Faltam os 500 padrinhos: exige influência 40+ e fama nacional 35+.');
  if (falta > 10) r.push(`Registro abre em ${data(tE - 10)}.`); if (falta < 1) r.push('Prazo encerrado.');
  if (G.cargo?.id === c.id && G.cargo.fim > tE + 7) r.push('Seu mandato atual termina depois desta eleição.');
  return { ok: !r.length, r, falta };
}
function candidatar(id) {
  const c = cargoDef(id), p = G.p; let txt = '';
  if (PA().primaria && p.partido && G.cargo?.id !== id) {
    const ch = clamp(20 + p.rel * 0.45 + (pop() - 45) * 0.9 + p.infl * 0.25 + p.fama[nivelVoto(c)] * 0.25 - c.grau * 4, 6, 96);
    if (!chance(ch)) { ef({ rel: -3, fama: 3, estr: 5 }); G.uso['prim_' + id] = 1; noticia(`${p.n} perde a primária do ${p.partido} para ${nomeCargo(id)}.`, -1); return { ok: false, txt: `Você perdeu a primária (tinha cerca de ${Math.round(ch)}% de chance). O partido escolheu outro nome, mas seu rosto ficou mais conhecido.` }; }
    txt = 'Você venceu a primária do partido. ';
  }
  if (autoritario() && PA().partidoRegime && p.partido !== PA().partidoRegime && chance(clamp((c.grau * 9 + p.fama.nacao * 0.4 - p.reg * 0.8), 3, 80))) { ef({ gr: { jovens: 4, media: 3 }, reg: -4, fama: 4 }); G.flags['barrado_' + id] = calDoCargo(c); noticia(`Autoridade eleitoral barra candidatura de ${p.n}.`, -1); return { ok: false, txt: 'A autoridade eleitoral encontrou "assinaturas irregulares" e barrou sua candidatura. Todo mundo entendeu o recado.' }; }
  const n = c.grau >= 8 ? 5 : c.grau >= 5 ? 4 : 3, inc = G.chefe[c.nivel]; let ps = G.partidos.filter(q => q.s !== p.partido && q.f > 0.5).sort((a, b) => b.f * rnd(0.6, 1.4) - a.f * rnd(0.6, 1.4)).slice(0, n);
  if (PA().partidoRegime && G.regime !== 'democracia' && p.partido !== PA().partidoRegime && !ps.some(q => q.s === PA().partidoRegime)) ps[ps.length - 1] = part(PA().partidoRegime);
  const nomes = [p.n, inc?.n, rv()?.n]; const adv = ps.map(q => { let x = c.tipo === 'exec' && inc && inc.p === q.s && !inc.fimCiclo ? inc : politico(q.s, c.nivel, c.id); for (let i = 0; i < 9 && x !== inc && nomes.includes(x.n); i++) x = politico(q.s, c.nivel, c.id); if (x !== inc && nomes.includes(x.n)) x = pessoa({ p: q.s }); nomes.push(x.n); return { n: x.n, g: x.g, v: x.v, real: x.real, p: q.s, atual: x === inc, fz: 1.12 * G.dif * Math.exp(normal() * 0.24) * (0.8 + c.grau * 0.1) * fatorPartido(q) * reacaoRivais(c) * (x === inc ? 0.72 + x.aprov / 130 : 1) }; });
  G.camp = { cargo: id, cal: c.cal, pts: 0, adv, temas: [], debates: 0 }; const lp = c.indireta || G.regime === 'partido_unico' ? [] : sorteiaPromessas(c); if (emLugares()) abrir('camp_tema', { l: temasSugeridos() }); if (lp.length) abrir('promessas', { l: lp, n: 1 }); txt += rivalNaDisputa(c).trim() + ' '; txt += heranCam().trim() + ' '; txt += abreFundo(id).trim() + ' ';
  if (PA().desinc && ehExec() && G.cargo.id !== id) { sairDoCargo('desincompatibilização para disputar outro cargo'); txt += 'Como manda a lei, você deixou o cargo atual para poder concorrer. '; }
  noticia(`${p.n} lança candidatura a ${nomeCargo(id)}.`, 1); ef({ fama: 4, nivel: nivelVoto(c), estr: 4 });
  return { ok: true, txt: txt + `Candidatura a ${nomeCargo(id)} registrada. A votação é em ${data(G.cal[c.cal])}.` };
}
const corteProp = c => c.prop * G.dif * (0.95 + c.grau * 0.115) * reacaoRivais(c);
function intencao(ruido = 0) {
  const c = cargoDef(G.camp.cargo); if (emLugares()) { const x = intencaoLugares(ruido); return c.prop ? { prop: true, razao: x, chance: clamp(100 / (1 + Math.exp(-Math.log(x) * 9)), 1, 99) } : { l: x }; }
  const eu = forcaJogador(c) * Math.exp(normal() * ruido);
  if (c.prop) return { prop: true, razao: eu / corteProp(c), chance: clamp(100 / (1 + Math.exp(-Math.log(eu / corteProp(c)) * 9)), 1, 99) };
  const l = [{ eu: true, n: G.p.n, g: G.p.g, p: G.p.partido || 'IND', fz: eu }, ...G.camp.adv.map(a => ({ ...a, fz: a.fz * Math.exp(normal() * ruido) }))], s = soma(l.map(x => x.fz));
  l.forEach(x => x.pct = x.fz / s * 100); return { l: l.sort((a, b) => b.pct - a.pct) };
}
function apurar() {
  const c = cargoDef(G.camp.cargo), r = intencao(c.prop ? 0.34 : 0.09), out = { cargo: c.id, prop: !!c.prop };
  if (c.prop) { out.razao = r.razao; out.ganhou = r.razao >= 1; const el = { cidade: 3200, estado: 48000, nacao: 95000 }[c.nivel] * (G.pais === 'pt' ? 0.12 : G.pais === 'de' ? 0.5 : 1); out.corte = Math.round(el * rnd(0.92, 1.08)); out.votos = Math.round(out.corte * r.razao); return out; }
  out.l1 = r.l.map(x => ({ n: x.n, p: x.p, eu: x.eu, pct: x.pct }));
  let venc = r.l[0]; const [a, b] = r.l;
  const direto = a.pct > 50 || (c.regra4540 && (a.pct >= 45 || (a.pct >= 40 && a.pct - b.pct >= 10)));
  if (c.turnos === 2 && !direto) {
    const dentro = a.eu || b.eu; if (!dentro) out.fora = true; // os dois finalistas disputam mesmo sem você
    let va = a.pct, vb = b.pct; const pos = x => x.eu ? G.p : part(x.p) || { e: 0, c: 0 };
    for (const x of r.l.slice(2)) { const da = dist(pos(x), pos(a)) + 25, db = dist(pos(x), pos(b)) + 25; let qa = db / (da + db); const peu = (pop() - 45) / 160; qa = clamp(qa + (a.eu ? peu : b.eu ? -peu : 0), 0.08, 0.92); va += x.pct * qa * 0.9; vb += x.pct * (1 - qa) * 0.9; }
    const s = va + vb; va = va / s * 100 + normal() * 1.2; vb = 100 - va; out.l2 = [{ n: a.n, p: a.p, eu: a.eu, pct: va }, { n: b.n, p: b.p, eu: b.eu, pct: vb }].sort((x, y) => y.pct - x.pct); venc = va > vb ? a : b;
  }
  if (c.colegio) { const eu = r.l.find(x => x.eu), op = r.l.find(x => !x.eu), sh = eu.pct / (eu.pct + op.pct); const ev = Math.round(clamp(269 + (sh - 0.5) * 2600 + normal() * 26, 3, 535)); out.ev = [ev, 538 - ev, op.n]; venc = ev >= 270 ? eu : op; }
  out.ganhou = !!venc.eu; out.venc = { n: venc.n, p: venc.p }; out.vencG = venc.g; out.vencReal = venc.real; out.reeleito = venc.atual; return out;
}
function tickEleicoes() {
  if (G.camp) { G.camp.pts = Math.max(0, G.camp.pts * 0.9) + campanhaPt(); const f = G.cal[G.camp.cal] - G.t; G.camp.adv.forEach(a => a.fz *= Math.exp(0.022 + normal() * 0.05)); if (f > 0 && f <= 4 && chance(65) && !cargoDef(G.camp.cargo).indireta && G.camp.debates < 2) { G.camp.debates++; abrir('debate', {}); } }
  tickRivais(); if (G.camp && G.cal[G.camp.cal] > G.t) tickCampanha();
  for (const k in PA().cal) if (G.cal[k] === G.t) {
    G.cal[k] += PA().cal[k].p * 12;
    if (G.regime === 'ditadura' || G.dit) { noticia(`${PA().cal[k].n}: urnas não abrem neste ano.`, -1); if (G.camp?.cal === k) anulaUrnas(); continue; }
    if (G.regime === 'partido_unico') { noticia(`Abre o ${PA().cal[k].n} em ${PA().capital}.`); sortearCasa('nacao'); continue; }
    let res = null, enfrentou = false, depois = null;
    if (G.camp?.cal === k && !G.pres && !G.exilio) {
      res = apurar(); const c = cargoDef(res.cargo); G.promNova = res.ganhou ? G.camp.prom || [] : null; const camp = G.camp; G.camp = null; votoRecebido(res); enfrentou = !!camp.rv; depois = () => rivalNasUrnas(res, camp);
      if (res.ganhou) { crescer('car', 38); conquista('primeira'); if (G.hist.some(h => h.fim === 'prisão')) conquista('volta'); if (c.posse) { G.eleito = { id: c.id, em: G.t + c.posse }; if (G.cargo) G.cargo.fim = Math.max(G.cargo.fim, G.t + c.posse); } else assumir(c.id); ef({ rel: 6, infl: 5, pop: 2 }); fechaCampanha(); noticia(`${G.p.n} é ${gen('eleito', 'eleita')} ${nomeCargo(c.id)}.`, 1); }
      else { crescer('car', 10); ef({ rel: -4, estr: 8, infl: -2 }); fechaCampanha(); noticia(`${G.p.n} perde a disputa para ${nomeCargo(c.id)}.`, -1); G.camLivre = true; }
      abrir('resultado', { r: res, t: G.t }); depois();
    }
    planoPt(k); const antes = fotoPt(k); renovar(k, res); balancoPt(k, antes, res); carreiraRival(k, enfrentou);
  }
}
// atualiza casas e chefes de governo NPC ligados a um calendário
function renovar(k, res) {
  const pa = PA(), nac = pa.casas.nacao[2] === k, chefeCal = cargos().find(c => c.chefe)?.cal === k || (pa.parlamentar && k === 'geral');
  if (nac || chefeCal) {
    const inc = ehChefe() ? { p: G.p.partido, a: pop() } : G.chefe.nacao ? { p: G.chefe.nacao.p, a: G.chefe.nacao.aprov } : null;
    for (const p of G.partidos) { let m = Math.exp(normal() * 0.17); if (inc && p.s === inc.p) m *= 1 + (inc.a - 46) / 90; if (p.s === G.p.partido) m *= 1 + clamp((pop() - 48) / 100 * (G.p.fama.nacao / 60) * (G.p.hier === 4 ? 2.6 : 0.6), -0.4, 0.9); if (p.s === G.p.partido) m *= 1 + clamp(folgaPt() * 0.004, -0.12, 0.25); p.f = Math.max(0.05, p.f * m); }
    for (const p of G.partidos) { const o = pa.partidos.find(q => q.s === p.s); if (o && p.s === G.p.partido) p.f = Math.max(p.f * 0.92 + o.f * 0.08, o.f * 0.25); else if (o) p.f = Math.max(p.f * 0.8 + o.f * 0.2, o.f * 0.25, Math.min(0.4, o.f)); else p.f = Math.min(p.f, 60); }
    const s = soma(G.partidos.map(p => p.f)); G.partidos.forEach(p => p.f = p.f / s * 100);
  }
  for (const n of NIVEIS) if (pa.casas[n]?.[2] === k) sortearCasa(n);
  for (const n of NIVEIS) {
    const c = cargos().find(x => x.tipo === 'exec' && x.nivel === n); if (!c || (c.cal !== k && !(c.via === 'maioria' && k === 'geral'))) continue;
    if (c.via === 'maioria') { governoParlamentar(res); continue; }
    const eu = res && res.cargo === c.id && res.ganhou; if (eu) { if (n === 'nacao' && c.posse === 0) G.govcoal = []; continue; }
    if (ehExec() && meuCargo().id === c.id && !res) continue; // mandato meu acaba pelo relógio
    const ant = G.chefe[n]; let nv;
    if (res && res.cargo === c.id && res.venc) { nv = res.vencReal ? real({ n: res.venc.n, p: res.venc.p }, { aprov: ri(48, 60) }) : pessoa({ p: res.venc.p, n: res.venc.n, g: res.vencG, aprov: ri(48, 60) }); if (res.reeleito && comReais()) nv.fimCiclo = true; }
    else if (ant && !ant.fimCiclo && chance(ant.aprov * 0.9) && chance(60) && !(c.total === 1)) { ant.aprov = clamp(ant.aprov + 5); if (comReais()) ant.fimCiclo = true; nv = ant; } else { nv = novoChefe(n); nv.aprov = ri(48, 62); }
    if (ehExec() && meuCargo().id === c.id) G.sucessor = { nivel: n, nv }; else G.chefe[n] = nv;
    if (n === 'nacao') { montarGovernoNPC(); noticia(`${nv.n} (${nv.p || 'sem partido'}) ${nv === ant ? `é ${nv.g === 'f' ? 'reeleita' : 'reeleito'} para comandar` : 'vence e vai comandar'} ${oPais()}.`); if (G.cargo && meuCargo().tipo === 'min' && !G.govcoal.includes(G.p.partido)) { sairDoCargo('mudança de governo'); } }
    else noticia(`${nv.n} (${nv.p || 'sem partido'}) vai governar ${G.ent[n].nome}.`);
  }
  atualizarPapeis();
}
function governoParlamentar(res) {
  const p = G.p, mp = meuPartido(), tot = totalCasa('nacao'), lider = p.hier === 4 && mp, eraEu = ehChefe();
  const temMandato = !cargoDef('presidente').req || eraEu || G.cargo?.id === 'depfed' || (res && res.cargo === 'depfed' && res.ganhou);
  const rank = Object.entries(G.casas.nacao).sort((a, b) => b[1] - a[1]);
  if (lider && temMandato && !G.pres && cadeiras('nacao', mp.s) > 0) {
    const minhas = cadeiras('nacao', mp.s);
    if (minhas > tot / 2) { abrir('maioria', { n: minhas, tot }); return; }
    if (rank.slice(0, 2).some(r => r[0] === mp.s)) { abrir('coalizao', { n: minhas, tot, pos: rank.findIndex(r => r[0] === mp.s) + 1 }); return; }
  }
  governoDeOutro(rank.find(r => r[0] !== (lider ? '' : 'x') )?.[0] || rank[0][0], eraEu);
}
function governoDeOutro(s, eraEu) {
  if (eraEu) { sairDoCargo('derrota nas urnas'); abrir('fim_mandato', { id: 'presidente' }); }
  const alt = s === G.p.partido && G.p.hier === 4 ? Object.entries(G.casas.nacao).sort((a, b) => b[1] - a[1]).find(r => r[0] !== s)?.[0] || s : s;
  const fica = G.chefe.nacao?.p === alt && chance(60); if (fica) G.chefe.nacao.aprov = ri(46, 60); else G.chefe.nacao = politico(alt, 'nacao', 'presidente', { aprov: ri(46, 60) }); montarGovernoNPC(); noticia(`${G.chefe.nacao.n} (${alt}) ${fica ? 'continua à frente do governo' : 'forma o novo governo'} ${PA().do}.`);
  if (G.cargo && meuCargo().tipo === 'min' && !G.govcoal.includes(G.p.partido)) sairDoCargo('mudança de governo');
}
function opcoesCoalizao() {
  const mp = meuPartido(), tot = totalCasa('nacao'), minhas = cadeiras('nacao', mp.s), l = G.partidos.filter(q => q.s !== mp.s && cadeiras('nacao', q.s)).map(q => ({ s: q.s, n: cadeiras('nacao', q.s), a: clamp(92 - (dist(q, G.p) * 0.25 + dist(q, mp) * 0.5) + (q.rel - 45) * 0.6 + G.p.infl * 0.25 + G.p.attr.art * 4, 3, 95) })).sort((a, b) => b.a - a.a);
  const r = [], ver = set => { const n = minhas + soma(set.map(x => x.n)); if (n > tot / 2) { const ch = set.reduce((a, x) => a * (0.35 + x.a / 100 * 0.65), 1) * 100; r.push({ ps: set.map(x => x.s), n, ch }); } };
  for (let i = 0; i < l.length; i++) { ver([l[i]]); for (let j = i + 1; j < l.length; j++) { ver([l[i], l[j]]); for (let k = j + 1; k < Math.min(l.length, 6); k++) ver([l[i], l[j], l[k]]); } }
  r.sort((a, b) => b.ch - a.ch); const out = []; for (const x of r) { if (!out.some(y => y.ps.every(s => x.ps.includes(s)))) out.push(x); if (out.length === 3) break; } return out;
}
function virarChefeParlamentar(ps, como) { G.eleito = null; G.camp = null; assumir('presidente', { coal: [G.p.partido, ...ps.filter(s => s !== G.p.partido)], como }); G.cargo.fim = Math.max(G.t + 12, G.cal.geral); for (const s of ps) if (part(s)) part(s).rel = Math.max(part(s).rel, 66); G.chefe.nacao = null; abrir('posse', { id: 'presidente' }); }
const maioriaPct = () => soma(G.coal.map(s => cadeiras(meuNivel(), s))) / totalCasa(meuNivel());

// promoção interna (partido único)
function chancePromocao(c) {
  const p = G.p, at = meuCargo(), prev = cargos().filter(x => x.grau < c.grau).sort((a, b) => b.grau - a.grau)[0];
  const r = []; if (at && at.grau >= c.grau) return null; if (prev && (!at || at.id !== prev.id)) return null;
  const tempo = G.t - (G.cargo ? G.cargo.ini : G.t0); if (tempo < c.espera) r.push(`Aguarde ${mesesN(c.espera - tempo)} no posto atual.`); if (p.idade < c.idade) r.push(`Idade mínima: ${c.idade} anos.`);
  if (c.congresso && G.cal.geral - G.t > 6) r.push(`Só às vésperas do Congresso do Partido (${data(G.cal.geral)}).`); if (G.pres || G.ineleg > G.t) r.push('Você está expurgado do Partido.');
  const des = at && at.tipo === 'exec' ? soma(IND_ORDEM.map(k => G.ent[at.nivel].ind[k] - G.cargo.ini0[k])) / 11 : 0;
  const ch = clamp(p.rel * 0.45 + p.infl * 0.55 + (p.reg - 50) * 0.4 + des * 3 + p.attr.art * 3 - c.grau * 6.5 - p.susp * 0.5 - p.prov * 0.2 + 12, 2, 92); return { c, ok: !r.length, r, ch };
}
