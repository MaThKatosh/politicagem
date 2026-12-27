'use strict';
// O fim da carreira: hora de parar, como a história lembra de você e quem continua (G.dinastia).

Object.assign(EV, {
  parar: { cena: 'noite', tit: () => 'Está na hora?', txt: () => `Você tem ${G.p.idade} anos. ${mediaFam() !== null && mediaFam() > 45 ? 'Em casa, já perguntam que planta você quer na varanda.' : 'O espelho do gabinete ficou mais sincero.'} Dá para parar hoje, com a história do jeito que está.`, op: () => [
    ['Ainda não', () => { ef({ estr: 3 }); return 'A caneta ainda pesa pouco na sua mão.'; }],
    ['Preparar alguém para continuar', () => { const l = herdeiros(); if (l.length) { const x = l[0], y = x.tipo === 'filho' ? G.fam.filhos.find(f => f.id === x.id) : elenco()[x.id]; y.laco = clamp(y.laco + 15); y.quer = true; } ef({ infl: -4, estr: -6 }); return l.length ? `${l[0].n} passou a sentar ao seu lado nas reuniões. Fala pouco e anota tudo.` : 'Você procurou em volta. Ainda não apareceu a pessoa certa.'; }, 'aproxima quem pode herdar a sua carreira'],
    ['Parar agora', () => { encerrar(); return 'Você apagou a luz do gabinete e voltou para buscar uma foto.'; }, 'encerra a carreira']] },
  heranca: { cena: 'posse', dado: () => ({ de: 'Teste Silva', g: 'm', rel: 'filho', bom: true }), tit: () => 'Um nome conhecido', txt: p => `Todos sabem de quem você ${p.rel === 'filho' ? `é ${gen('filho', 'filha')}` : 'aprendeu tudo'}. ${p.de} deixou ${p.bom ? 'saudade, e uma comparação difícil' : 'muita gente com raiva, e agora ela olha para você'}. Como você quer começar?`, op: p => [
    ['Honrar o nome', () => { ganhaFieis('cidade', p.bom ? 14 : 4); ef(p.bom ? { pop: 2, infl: 5 } : { pop: -2, infl: 5 }); return p.bom ? 'Muita gente chorou ao ouvir o sobrenome. Alguns votos vieram junto.' : 'O sobrenome abriu portas e fechou algumas caras.'; }, p.bom ? 'os eleitores antigos vêm junto' : 'traz aliados e inimigos'],
    ['Ser diferente', () => { ef({ integ: 7, gr: { jovens: 5 }, infl: -3 }); return 'Primeira frase do discurso: “Eu não sou quem veio antes.” A segunda foi melhor ainda.'; }, 'começa com mais confiança dos jovens'],
    ['Pedir desculpas pelo que ficou', () => { ef(p.bom ? { integ: 2, pop: -1 } : { integ: 9, pop: 3 }); return p.bom ? 'Ninguém entendeu bem por quê.' : 'Foi a primeira vez que alguém disse isso em voz alta.'; }, p.bom ? '' : 'conserta parte do passado']] },
});
CONQUISTAS.dinastia = ['O nome continua', 'Passar a carreira para outra pessoa.'];
function encerrar() { fimDeJogo('aposentadoria', `${G.p.n} deixou a política em ${data()}, aos ${G.p.idade} anos.`); }
function tickLegado() { if (G.fim || G.fila.length || G.camp || G.eleito || G.dit || G.guerra || G.crise || G.p.idade < 66 || G.t - (G.flags.parar ?? -99) < 48) return; G.flags.parar = G.t; abrir('parar'); }

// ---------- quem pode continuar ----------
function herdeiros() {
  const l = (G.fam?.filhos || []).filter(x => x.laco >= 20).map(x => ({ tipo: 'filho', id: x.id, n: nomeHerdeiro(x), g: x.g, v: x.v, idade: x.idade, laco: x.laco, quer: x.quer, d: x.g === 'f' ? 'Sua filha' : 'Seu filho' }));
  for (const k of ['aposta', 'assessor']) { const x = G.elenco?.[k]; if (x && x.laco >= (k === 'aposta' ? 48 : 62) && x.idade < 60) l.push({ tipo: 'elenco', id: k, n: x.n, g: x.g, v: x.v, idade: x.idade, laco: x.laco, quer: x.quer, d: k === 'aposta' ? 'Sua aposta para o futuro' : x.g === 'f' ? 'Sua assessora de sempre' : 'Seu assessor de sempre' }); }
  return l.sort((a, b) => (b.quer ? 40 : 0) + b.laco - (a.quer ? 40 : 0) - a.laco);
}
const nomeHerdeiro = x => { const s = sobrenome(); return x.n.includes(' ') || !s ? x.n : familiaAntes() ? `${s} ${x.n}` : `${x.n} ${s}`; };
const visualDe = v => ({ pele: v % 6, cab: (v >> 2) % 5, cor: (v >> 4) % 5, ocu: v % 7 === 0, bar: false, rou: (v >> 3) % 6 });

// ---------- a sua história, com o que só aconteceu nesta partida ----------
const pesoLei = x => soma(Object.values(LEIS[x.lei].base).map(Math.abs)) * { cidade: 1, estado: 1.8, nacao: 2.6 }[x.nv] * (LEIS[x.lei].minha ? 1.4 : 1);
const leisMarcantes = () => { const v = new Set(); return (G.obra || []).filter(x => !x.fim && LEIS[x.lei]).sort((a, b) => pesoLei(b) - pesoLei(a)).filter(x => !v.has(x.lei) && v.add(x.lei)).slice(0, 3); };
// como a cidade, o estado e o país estavam no começo e como ficaram; o que você governou vem primeiro
function antesDepois() {
  return NIVEIS.map(n => { const e = G.ent[n], ks = Object.keys(IND).filter(k => Number.isFinite(e.ini?.[k])), d = ks.map(k => [k, e.ind[k] - e.ini[k]]).sort((a, b) => b[1] - a[1]), md = o => soma(ks.map(k => o[k])) / ks.length; return { nv: n, nome: e.nome, a: md(e.ini), b: md(e.ind), melhor: d[0], pior: d.at(-1), meu: G.hist.some(h => cargoDef(h.id)?.tipo === 'exec' && cargoDef(h.id).nivel === n) }; });
}
function minhaHistoria() {
  const o = [], pr = G.promLog || [], bons = pr.filter(x => x.ok), maus = pr.filter(x => !x.ok), r = rv(), ls = leisMarcantes(), dc = (G.decid || []).filter(x => MARCANTES.includes(x.id)), cg = id => id ? ` como ${nomeCargo(id).toLowerCase()}` : '';
  if (pr.length) o.push(!maus.length ? `Prometeu ${pl(bons.length, 'coisa', 'coisas')} e cumpriu ${bons.length > 1 ? 'todas' : ''}, como ${cit(bons.at(-1).t)}.`.replace(' ,', ',') : !bons.length ? `Não cumpriu nenhuma das ${maus.length > 1 ? maus.length + ' promessas' : 'promessas'} que fez. A mais lembrada é ${cit(maus.at(-1).t)}.` : `Cumpriu ${pl(bons.length, 'promessa', 'promessas')} e deixou ${maus.length} pelo caminho. Entregou ${cit(bons.at(-1).t)}, e ficou devendo ${cit(maus.at(-1).t)}.`);
  if (ls.length) o.push(`${ls.length > 1 ? 'As leis que mais mudaram' : 'A lei que mais mudou'} a vida das pessoas: ${ls.map(x => `${cit(LEIS[x.lei].n)} (vale para ${LUGAR[x.nv]})`).join(', ')}.`);
  if (r && r.eu + r.ele > 0) o.push(`Enfrentou ${r.n} nas urnas ${pl(r.eu + r.ele, 'vez', 'vezes')}: levou a melhor em ${r.eu} e a pior em ${r.ele}. ${r.rel >= 70 ? 'Terminaram como aliados, para espanto geral.' : r.rel >= 45 ? 'No fim, sobrou respeito.' : 'Até hoje não se falam.'}`);
  else if (r) o.push(`${r.n} passou a carreira inteira na sua sombra, ou o contrário.`);
  if (dc.length) { const x = dc[Math.floor(dc.length / 2)]; o.push(`Muita gente ainda discute a sua escolha${cg(x.cargo)} no caso ${cit(x.tit || 'daquele dia')}: ${cit(x.tx)}.`); }
  const ad = antesDepois().filter(x => x.meu && Math.abs(x.b - x.a) >= 1.5); for (const x of ad.slice(-2)) o.push(x.b > x.a ? `${x.nome} ficou melhor do que era: ${IND[x.melhor[0]].toLowerCase()} ${verbo(x.melhor[0], 'subiu')} ${pontosDe(x.melhor[1])}.` : `${x.nome} ficou pior do que era: ${IND[x.pior[0]].toLowerCase()} ${verbo(x.pior[0], 'caiu')} ${pontosDe(-x.pior[1])}.`);
  return o;
}
// ---------- como a história lembra ----------
function epilogo() {
  const l = legado(), o = [], cr = G.crises || [], bem = cr.filter(x => x.ok), mal = cr.filter(x => !x.ok), lista = a => [...new Set(a.map(x => CRISES[x.id].n.toLowerCase()))].slice(0, 2).join(' e '), minhas = [...new Set(G.minhas || [])].filter(k => LEIS[k]);
  const alto = [...G.hist].sort((a, b) => cargoDef(b.id).grau - cargoDef(a.id).grau)[0];
  o.push(alto ? `Começou em ${G.ent.cidade.nome} e chegou ao cargo de ${nomeCargo(alto.id)}.` : 'Nunca chegou a ter um cargo, e mesmo assim muita gente sabe o nome.');
  if (bem.length) o.push(`Na hora difícil, segurou a mão de todos: ${lista(bem)}.`); if (mal.length) o.push(`Algumas feridas ficaram abertas: ${lista(mal)}.`);
  const hs = minhaHistoria(); if (minhas.length && !leisMarcantes().length) o.push(`Deixou leis que ainda valem, como “${LEIS[minhas.at(-1)].n}”.`); o.push(...hs);
  o.push(G.conq.includes('preso') ? 'Os livros têm um capítulo inteiro sobre a prisão.' : G.p.integ > 68 ? 'Quem procurou sujeira não achou quase nada.' : G.p.integ < 38 ? 'Há perguntas que nunca foram respondidas.' : 'Teve erros e acertos, como quase todo mundo.');
  const m = mediaFam(), as = G.elenco?.assessor; if (m !== null) o.push(m > 60 ? 'Em casa, a cadeira nunca ficou vazia por muito tempo.' : m < 32 ? 'A família aprendeu a viver sem esperar para o jantar.' : 'A família dividiu você com a política, quase sempre em segundo lugar.');
  if (as) o.push(as.laco > 60 ? `${as.n} guardou todas as agendas, até a última.` : as.laco < 28 ? `${as.n} não foi à despedida.` : ''); return { l, o: o.filter(Boolean) };
}

// ---------- continuar com outra pessoa no mesmo mundo ----------
const MUNDO_FICA = ['leis', 'leisMinhas', 'partidos', 'casas', 'ent', 'chefe', 'cal', 'govcoal', 'crime', 'rel', 'pactos', 'sanc', 'regime', 'solidez', 'instab', 'pessoas', 'dominio'];
function herdar(id) {
  const h = herdeiros().find(x => x.id === id); if (!G.fim || !h || G.fim.tipo === 'nuclear') return false;
  const velho = G, l = legado(), pulo = Math.max(0, 25 - h.idade), bom = pop() >= 45 && G.p.integ >= 45, tit = l.t, cargoAlto = [...G.hist].sort((a, b) => cargoDef(b.id).grau - cargoDef(a.id).grau)[0], apoio = pop();
  if (G.cargo) sairDoCargo('fim da carreira', true); G.dit = null; G.guerra = null; const eraJunta = G.regime === 'ditadura';
  const mundo = JSON.parse(JSON.stringify(Object.fromEntries(MUNDO_FICA.filter(k => velho[k] !== undefined).map(k => [k, velho[k]])))), chd = JSON.parse(JSON.stringify(velho.ent)), f0 = { ...fieis() };
  const irmaos = h.tipo === 'filho' ? (velho.fam?.filhos || []).filter(x => x.id !== id) : [];
  novoJogo({ pais: velho.pais, estado: velho.uf || velho.ent.estado.nome, cidade: velho.ent.cidade.nome, nome: h.n, g: h.g, idade: h.idade + pulo, e: clamp(velho.p.e + normal() * 18, -100, 100), c: clamp(velho.p.c + normal() * 18, -100, 100), origem: velho.p.orig, partido: null, visual: h.tipo === 'filho' && velho.p.visual ? { ...visualDe(h.v), pele: velho.p.visual.pele } : visualDe(h.v), dif: velho.dif });
  Object.assign(G, mundo); G.t = velho.t + pulo * 12 + 1; G.t0 = G.t; for (const k in G.cal) { const c = PA().cal[k], passo = (c?.p || 4) * 12; while (G.cal[k] <= G.t) G.cal[k] += passo; }
  if (eraJunta) G.flags.junta = G.t + ri(18, 40);
  for (const n of NIVEIS) { G.ent[n] = chd[n]; G.ent[n].ini = { ...G.ent[n].ind }; if (PA().casas[n] && (pulo > 3 || !G.chefe[n]) && !eraJunta) G.chefe[n] = novoChefe(n); } if (pulo > 3 && !eraJunta) montarGovernoNPC();
  for (const q of G.partidos) q.meu = false; registrarLeis(); G.serie = []; G.news = [];
  const s = velho.p.partido && part(velho.p.partido) ? velho.p.partido : PA().partidoRegime && G.regime === 'partido_unico' ? PA().partidoRegime : null; if (s) { filiar(s, true); G.p.rel = clamp(32 + velho.p.rel * 0.2); }
  for (const n of NIVEIS) G.p.fama[n] = clamp(Math.max(G.p.fama[n], velho.p.fama[n] * (h.tipo === 'filho' ? 0.42 : 0.34))); G.fieis = { cidade: f0.cidade * 0.4, estado: f0.estado * 0.35, nacao: f0.nacao * 0.3 };
  for (const k in GRUPOS) G.p.gr[k] = clamp(G.p.gr[k] + (velho.p.gr[k] - 50) * 0.15); G.p.integ = clamp(55 + (velho.p.integ - 50) * 0.25); G.p.din += Math.max(0, Math.round(velho.p.din * (h.tipo === 'filho' ? 0.4 : 0.05)));
  for (const k in G.p.attr) G.p.attr[k] = clamp(Math.round((G.p.attr[k] + velho.p.attr[k]) / 2 + normal() * 0.6), 1, 4);
  G.dinastia = [...(velho.dinastia || []), { n: velho.p.n, g: velho.p.g, visual: velho.p.visual, tit, pontos: l.pontos, cargo: cargoAlto?.id || null, de: velho.t0, ate: velho.t, rel: h.tipo === 'filho' ? 'familia' : 'escolha' }];
  if (irmaos.length) G.irmaos = irmaos.map(x => x.n); G.fila = []; conquista('dinastia'); noticia(`${G.p.n} entra na política, seguindo os passos de ${velho.p.n}.`, 1); G.serie.push(pop()); G.ap = apMax(); abrir('heranca', { de: velho.p.n, g: velho.p.g, rel: h.tipo === 'filho' ? 'filho' : 'escolha', bom: bom || apoio > 55 }); return true;
}
