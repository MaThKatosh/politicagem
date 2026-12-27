'use strict';
// O rival fixo: nasce com a sua carreira, cresce junto, disputa eleições contra você e pode virar aliado. É sempre um personagem inventado.
const rv = () => G.rival || null;
const vRv = (r, m, f) => r.g === 'f' ? f : m;
function criarRival(herda) {
  const mp = meuPartido(), eu = mp || G.p, l = G.regime === 'partido_unico' ? [] : G.partidos.filter(q => q !== mp && q.f > 1 && dist(q, eu) > 35);
  const q = l.length ? esc(l.sort((a, b) => dist(b, eu) - dist(a, eu)).slice(0, 5)) : G.regime === 'partido_unico' ? mp : esc(G.partidos.filter(x => x !== mp)) || mp;
  const x = pessoa({ p: q ? q.s : null, idade: clamp(G.p.idade + ri(-4, 6), 25, 60) });
  return G.rival = { n: x.n, g: x.g, v: x.v, p: x.p, idade: x.idade, forca: herda || 40, rel: herda ? 32 : 24, cargo: null, eu: 0, ele: 0, desde: G.t };
}
const cargoRival = r => { const c = r.cargo && cargoDef(r.cargo); return c ? (r.g === 'f' ? c.n[1] : c.n[0]) : 'sem cargo'; };
const climaRival = r => r.rel >= 70 ? 'trégua: vocês se ajudam' : r.rel >= 45 ? 'respeito, com distância' : r.rel >= 20 ? 'disputa aberta' : 'guerra declarada';
function mexeRival(o) { const r = rv(); if (!r) return; if (o.rel) { r.rel = clamp(r.rel + o.rel); chip(`Relação com ${r.n}`, o.rel); } if (o.forca) { r.forca = clamp(r.forca + o.forca, 5, 98); chip(`Força de ${r.n}`, o.forca, o.forca < 0); } }
function tickRival() {
  if (G.fim) return; let r = rv(); if (!r) { if (!G.pres && !G.exilio && !G.fila.length && G.t - G.t0 >= 2) { criarRival(); abrir('rival_surge'); } return; }
  if (r.p && !part(r.p)) r.p = esc(G.partidos.filter(q => q.s !== G.p.partido) || G.partidos)?.s || null;
  r.forca = clamp(r.forca + (34 + grau() * 6 + porDif([-6, 0, 7]) - r.forca) * 0.03 + normal() * 0.8, 5, 98); r.rel = clamp(r.rel + (28 - r.rel) * 0.004);
  if ((G.t - r.desde) % 12 === 0 && G.t > r.desde) { r.idade++; if (r.idade > 74) { const a = r.n, ele = [r.eu, r.ele]; criarRival(clamp(r.forca * 0.8)); noticia(`${a} se aposenta e aponta ${G.rival.n} (${G.rival.p || 'sem partido'}) para continuar a disputa com você.`); [G.rival.eu, G.rival.ele] = ele; } }
}
// entra na sua disputa como um dos nomes fortes, ou apoia você se houver trégua
function rivalNaDisputa(c) {
  const r = rv(); if (!r || !G.camp || c.indireta || r.p === G.p.partido || !part(r.p)) return '';
  if (r.rel >= 70 && chance(65)) { G.camp.pts = clamp(G.camp.pts + 14, 0, 160); G.camp.apoioRv = true; return ` ${r.n} desistiu de concorrer e anunciou apoio a você.`; }
  if (c.prop) { G.camp.rv = true; return ` ${r.n} também vai disputar uma vaga.`; }
  const l = G.camp.adv; if (!l.length) return ''; let a = l.find(x => x.n === r.n); if (!a) { const m = Math.max(...l.map(x => x.fz)); a = l.find(x => x.p === r.p && !x.atual) || [...l].filter(x => !x.atual).sort((x, y) => x.fz - y.fz)[0]; if (!a) return ''; Object.assign(a, { n: r.n, g: r.g, v: r.v, p: r.p, real: false, fz: m * (0.7 + r.forca / 220) }); }
  a.rv = true; G.camp.rv = true; return ` ${r.n} entrou na disputa contra você.`;
}
// depois da apuração: conta quem levou a melhor
function rivalNasUrnas(res, camp) {
  const r = rv(); if (!r || !camp.rv) return; const c = cargoDef(res.cargo); let venceu, dele = false;
  if (res.prop) { const v = Math.round((res.corte || 1000) * clamp(0.62 + r.forca / 110 + normal() * 0.2, 0.3, 2)); venceu = (res.votos || 0) >= v; dele = v >= (res.corte || 1000); if (dele) r.cargo = c.id; }
  else { const pos = n => (res.l2 || res.l1).find(n)?.pct ?? res.l1.find(n)?.pct ?? 0; venceu = res.ganhou || pos(x => x.eu) > pos(x => x.n === r.n); dele = !res.ganhou && res.venc?.n === r.n; if (dele) r.cargo = c.id; }
  if (venceu) { r.eu++; r.forca = clamp(r.forca - 6, 5, 98); } else { r.ele++; r.forca = clamp(r.forca + 5, 5, 98); }
  abrir('rival_urnas', { v: venceu, d: dele, g: !!res.ganhou, c: c.id });
}
// a carreira dele segue mesmo quando vocês não se enfrentam
function carreiraRival(k, enfrentou) {
  const r = rv(); if (!r || enfrentou) return; const at = r.cargo ? cargoDef(r.cargo)?.grau || 0 : 0, l = cargos().filter(c => c.cal === k && c.tipo === 'leg' && c.via === 'voto' && c.grau <= Math.max(grau(), at) + 1).sort((a, b) => b.grau - a.grau);
  if (l[0] && l[0].grau >= at && chance(clamp(r.forca + 5, 20, 85))) { const novo = r.cargo !== l[0].id; r.cargo = l[0].id; r.forca = clamp(r.forca + 3, 5, 98); if (novo) noticia(`${r.n}, seu rival, é ${vRv(r, 'eleito', 'eleita')} ${cargoRival(r)}.`.replace('seu rival', vRv(r, 'seu rival', 'sua rival'))); }
  else if (r.cargo && cargoDef(r.cargo)?.cal === k) { r.cargo = null; r.forca = clamp(r.forca - 4, 5, 98); }
}
// ---------- ações ----------
const rvCond = f => () => { const r = rv(); return !r || G.pres || G.exilio ? null : f ? f(r) : true; };
Object.assign(ACOES, {
  rv_atacar: { cat: 'rival', n: 'Bater de frente', d: 'Cobrar o rival em público. Enfraquece, e piora a relação.', cond: rvCond(), f: () => { mexeRival({ forca: -rende('rv_atacar', 5 + G.p.attr.ora), rel: -10 }); ef({ fama: 3 * famaK(), nivel: alvoNivel(), estr: 3 }); return 'Pergunta simples, resposta enrolada. O vídeo fez o resto.'; } },
  rv_tregua: { cat: 'rival', n: 'Propor trégua', d: 'Um café longe das câmeras. Com boa relação, o rival pode até apoiar você.', cond: rvCond(r => r.rel >= 90 ? 'Vocês já se dão muito bem.' : true), f: () => { mexeRival({ rel: rende('rv_tregua', 8 + G.p.attr.art * 2) }); return 'Duas horas de conversa e nenhum print vazado. É um começo.'; } },
  rv_investigar: { cat: 'rival', n: 'Vasculhar o passado', d: 'Pagar alguém para procurar podres. Pode enfraquecer muito o rival.', custo: () => 14 * kE(), cond: rvCond(), f: () => { mexeRival({ forca: -rende('rv_investigar', 11), rel: -14 }); ef({ integ: -1 }); return 'Uma empresa no nome da sogra. Saiu no jornal de domingo.'; } },
});
Object.assign(RISCOS, {
  rv_atacar: { r: () => clamp(12 + (rv().forca - G.p.infl) * 0.35 - G.p.attr.ora * 2, 5, 55), f: () => { mexeRival({ forca: 4, rel: -8 }); ef({ pop: -1.5, estr: 6 }); return 'A resposta veio pronta, curta e melhor do que a sua pergunta.'; } },
  rv_tregua: { r: () => clamp(34 - rv().rel * 0.3 - G.p.attr.art * 3, 4, 45), f: () => { mexeRival({ rel: -5 }); ef({ infl: -2, rel: -2 }); return 'A foto do café vazou. A sua base quer saber o que você estava negociando.'; } },
  rv_investigar: { r: () => 24, f: () => { mexeRival({ rel: -20, forca: 3 }); ef({ susp: 6, integ: -4 }); return 'O investigador foi descoberto e entregou quem pagou. O rival virou vítima.'; } },
});
// ---------- acontecimentos ----------
const cR = f => () => { const r = rv(); return !!r && !G.pres && !G.exilio && (!f || f(r)); };
const dR = () => { if (!rv()) criarRival(); return {}; };
const semR = { n: 'Seu rival', g: 'm', p: '', forca: 40, rel: 25, eu: 0, ele: 0 }, R = () => rv() || semR;
Object.assign(EV, {
  rival_surge: { dado: dR, tit: () => `${vRv(R(), 'Um rival', 'Uma rival')} para a vida toda`, html: () => cartaRival(), txt: () => `${R().n}${R().p ? `, do ${R().p},` : ''} também está começando na política, na mesma cidade e com a mesma pressa. Vocês discordam de quase tudo.`, op: () => [
    ['Desejar boa sorte', () => { mexeRival({ rel: 10 }); return `${R().n} agradeceu, sem tirar os olhos de você.`; }], ['Avisar que a vaga é sua', () => { mexeRival({ rel: -8 }); ef({ fama: 2 }); return 'Os dois riram. Nenhum dos dois achou graça.'; }]] },
  rival_provoca: { peso: 6, cd: 16, dado: dR, cond: cR(r => r.rel < 60), tit: () => `${R().n} fala de você`, txt: () => (G.quebra || 0) >= 1 && G.ultQuebra ? `Em entrevista, ${R().n} leu em voz alta uma promessa sua: ${cit(G.ultQuebra)}. Depois ficou em silêncio por dez segundos.` : G.cargo && (G.trab ?? 60) < 42 ? `${R().n} visitou o seu gabinete com uma câmera. A cadeira estava vazia.` : melhorou() > 4 ? `${R().n} admitiu que as coisas melhoraram com você, mas disse que “qualquer um faria”.` : G.minhasLeis ? `${R().n} disse que as suas leis são "bonitas no papel" e que faria melhor.` : `${R().n} disse que você é "um rosto simpático sem nenhuma ideia".`, op: () => [
    ['Responder com fatos', () => { if (chance(40 + (G.trab ?? 60) * 0.3 + G.p.attr.ora * 4 - (G.quebra || 0) * 10 + Math.max(0, melhorou()) * 1.5)) { mexeRival({ forca: -5 }); ganhaFieis(alvoNivel(), 3); return 'Você respondeu com números, e a entrevista seguinte foi sobre outra coisa.'; } ef({ pop: -1.5 }); mexeRival({ forca: 3 }); return 'Os números eram bons, mas ninguém aguentou ouvir até o fim.'; }], ['Responder na mesma altura', () => { mexeRival({ rel: -10 }); ef({ fama: 3, gr: { jovens: 1, media: -1 }, estr: 4 }); return 'A internet escolheu lados e fez camisetas.'; }], ['Convidar para uma conversa', () => { mexeRival({ rel: 9 }); return 'Convite aceito, com um dia inteiro de atraso proposital.'; }]] },
  rival_acordo: { peso: 5, cd: 24, dado: dR, cond: cR(r => r.rel > 32 && grau() > 0), tit: () => 'Uma proposta inesperada', txt: () => `${R().n} procura você em segredo: há uma obra importante para a região, e ela só sai se os dois assinarem juntos.`, op: () => [
    ['Assinar juntos', () => { mexeRival({ rel: 14, forca: 4 }); ef({ pop: 1.5, integ: 2, rel: -2 }); ganhaFieis(alvoNivel(), 4); return 'Dois adversários e uma placa. O povo gostou mais do que os partidos.'; }], ['Fazer sozinho e levar o crédito', () => { mexeRival({ rel: -18 }); ef({ infl: -2, fama: 3 }); if (chance(50)) { ganhaFieis(alvoNivel(), 5); return 'Você conseguiu as assinaturas por outro caminho. O rival soube pelo jornal.'; } return 'Sem a outra assinatura, a obra parou. Todos sabem por quê.'; }], ['Recusar', () => { mexeRival({ rel: -4 }); return 'A obra ficou para depois. A culpa ficou para os dois.'; }]] },
  rival_escandalo: { peso: 4, cd: 40, dado: dR, cond: cR(r => r.forca > 35), tit: () => `${R().n} em apuros`, txt: () => `Uma reportagem acusa ${R().n} de usar dinheiro de campanha em uma viagem. Os microfones se viram para você.`, op: () => [
    ['Pedir investigação', () => { mexeRival({ forca: -11, rel: -10 }); return 'Tom sério, frase curta. A viagem durou mais no jornal do que na praia.'; }], ['Dizer que todos merecem defesa', () => { mexeRival({ rel: 20, forca: -4 }); ef({ integ: 3 }); return `${R().n} ligou à noite. Não agradeceu, mas ligou.`; }], ['Fazer piada', () => { mexeRival({ forca: -7, rel: -20 }); ef({ gr: { jovens: 3 } }); return 'A piada foi ótima. O troco também vai ser.'; }]] },
  rival_ameaca: { peso: 5, cd: 40, dado: dR, cond: cR(r => r.rel < 40 && G.p.prov > 18), tit: () => 'Um envelope sem remetente', txt: () => `Cópias de documentos que comprometem você. O bilhete, com a letra de ${R().n}, pede que você desista da próxima eleição.`, op: () => [
    ['Ignorar a ameaça', () => { if (chance(45)) { mexeRival({ forca: -3 }); return 'Era blefe. Os documentos estavam incompletos.'; } ef({ susp: 15, prov: 4 }); return 'Não era blefe.'; }, 'risco alto'], ['Denunciar a chantagem', () => { ef({ susp: 7, integ: 2 }); mexeRival({ forca: -12, rel: -20 }); return 'Os dois saíram arranhados. O rival, um pouco mais.'; }], ['Negociar', () => { ef({ infl: -8, estr: 8 }); mexeRival({ rel: 8, forca: 6 }); return 'O envelope voltou para a gaveta. A gaveta não é sua.'; }]] },
  rival_urnas: { dado: () => { dR(); return { v: true, d: false, g: true, c: cargos()[0].id }; }, tit: p => p.v ? `Você passou à frente de ${R().n}` : `${R().n} passou à sua frente`, html: () => cartaRival(), txt: p => `${p.v ? 'Desta vez, mais gente escolheu você.' : 'Desta vez, mais gente escolheu o outro lado.'} ${p.d ? `${R().n} também sai com um mandato.` : p.g ? '' : 'A disputa entre vocês continua na próxima.'}`.trim(), op: p => [
    [p.v ? 'Ligar e elogiar a campanha' : 'Ligar e dar os parabéns', () => { mexeRival({ rel: 10 }); ef({ integ: 1 }); return 'Trinta segundos de conversa e um respeito que ninguém esperava.'; }], [p.v ? 'Comemorar em cima do rival' : 'Prometer o troco', () => { mexeRival({ rel: -12 }); ef({ fama: 2 }); return p.v ? 'A foto do seu sorriso foi parar na parede do comitê rival, com dardos.' : 'A frase saiu melhor do que o resultado.'; }]] },
  rival_mao: { peso: 6, cd: 60, dado: dR, cond: cR(r => r.rel >= 70 && r.p !== G.p.partido && part(r.p)), tit: () => 'O inimigo de ontem', txt: () => `${R().n} propõe encerrar anos de briga e caminhar com você. Muita gente dos dois lados não vai entender.`, op: () => [
    ['Apertar a mão em público', () => { mexeRival({ rel: 15 }); part(R().p).rel = clamp(part(R().p).rel + 14); ef({ infl: 8, integ: 1, rel: -4 }); return 'A foto do ano. Metade emocionada, metade furiosa.'; }], ['Continuar em campos opostos', () => { mexeRival({ rel: -14 }); ef({ rel: 4 }); return 'Respeito, sim. Palanque junto, não.'; }]] },
});
