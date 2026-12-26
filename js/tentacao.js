// Crimes só por oportunidade: ninguém comete um crime apertando um botão. Alguém aparece com a proposta quando a situação pede.
// CRIMES: r = chance de dar errado em %; f = o que rende; ruim = o que acontece quando dá errado; so = a própria função já sorteia.
const CRIMES = {
  c_difamar: { r: () => 28,
    f: () => { const a = [...G.camp.adv].sort((x, y) => y.fz - x.fz)[0]; a.fz *= 0.86; ef({ integ: -3, prov: 2 }); return `${a.n} passou a semana se explicando em vez de fazer campanha.`; },
    ruim: () => { const a = [...G.camp.adv].sort((x, y) => y.fz - x.fz)[0]; ef({ pop: -4, integ: -9, susp: 9 }); return `Descobriram que os robôs contra ${a.n} eram pagos por você. O tiro saiu pela culatra.`; } },
  c_compra: { r: () => 12,
    f: () => { ef({ camp: rende('c_compra', 30), prov: 9, integ: -4 }); return 'Os envelopes foram entregues. Ninguém viu nada, por enquanto.'; },
    ruim: () => { ef({ camp: rende('c_compra', 30), prov: 9, integ: -4, susp: 14 }); return 'Um eleitor filmou a entrega. O vídeo está circulando.'; } },
  dossie: { r: a => a[0] === 'v' ? 8 : 22,
    f: a => { const x = pes(a.slice(1)); x.segredo = null; if (a[0] === 'v') { x.poder = clamp(x.poder - 35); x.rel = 0; ef({ infl: 4, fama: 2 }); noticia(`Escândalo atinge ${x.n}.`); return `O escândalo derrubou ${x.n}. Todos fingem não saber quem vazou.`; } x.rel = 55; x.leal = 10; ef({ infl: 8 + x.poder * 0.08, integ: -5, cx2: Math.round(x.poder * kE() * 0.5) }); return `${x.n} vai colaborar. Sorrindo, com ódio.`; },
    ruim: a => { const x = pes(a.slice(1)); x.segredo = null; x.rel = 0; if (a[0] === 'v') { x.poder = clamp(x.poder - 20); ef({ susp: 6, integ: -5 }); return `O escândalo atingiu ${x.n}, mas o jornalista contou de quem veio o envelope.`; } ef({ prov: 10, susp: 10, integ: -8 }); return `${x.n} gravou a conversa. Agora quem tem um segredo é você.`; } },
  caixa2: { r: () => 9,
    f: () => { const v = rende('caixa2', Math.max(55 * kE(), G.camp ? custoCamp(0.22) : 0)) * rnd(0.8, 1.3); ef({ cx2: Math.round(v), prov: 8, integ: -2 }); G.flags.divida = (G.flags.divida || 0) + 1; return 'Uma mochila, um estacionamento, nenhum recibo.'; },
    ruim: () => { ef({ prov: 10, susp: 8, integ: -4 }); return 'A mochila foi apreendida no caminho. O motorista ainda não falou, mas tem família.'; } },
  desvio: { r: () => 10,
    f: () => { const v = Math.round(rnd(0.8, 1.2) * 110 * ESCALA[meuNivel()] * (ehExec() ? 3 : 1)); ef({ din: v, prov: 16, integ: -5, ...(ehExec() ? { ind: { contas: -1.2, integridade: -1.2 } } : {}) }); return esc(['A ponte custou o preço de três. Uma delas é sua.', 'A empresa vencedora da licitação foi aberta na semana passada.', 'O consultor contratado é primo do seu motorista.']); },
    ruim: () => { ef({ prov: 13, susp: 10, integ: -5 }); return 'Uma auditoria barrou o pagamento na última assinatura. A sua era a primeira.'; } },
  lavar: { r: () => 9 - comp('tesoureiro') * 0.05,
    f: () => { const v = G.p.cx2; ef({ cx2: -v, din: Math.round(v * 0.65), prov: 3 + comp('tesoureiro') * -0.02 }); return 'O dinheiro saiu cheirando a pão quente.'; },
    ruim: () => { const v = G.p.cx2; ef({ cx2: -v, din: Math.round(v * 0.3), prov: 7, susp: 6 }); return 'O banco estranhou uma padaria vender dez mil pães por dia e bloqueou metade da conta.'; } },
  provas: { r: () => 16 + (G.proc ? 12 : 0) - comp('tesoureiro') * 0.08,
    f: () => { ef({ prov: -rende('provas', 13), integ: -2 }); return 'Papel picado, disco rígido no rio.'; },
    ruim: () => { ef({ prov: 12, susp: 14 }); return 'O caseiro fotografou a fogueira. Agora há mais uma prova.'; } },
  fugir: { r: () => 100 - chFuga(), so: true, f: () => { if (chance(chFuga())) { G.pres = null; G.exilio = true; G.ineleg = G.t + 240; conquista('fuga'); noticia(`${G.p.n} foge da prisão e aparece no exterior.`, -1); return 'Três horas de estrada de terra, um avião pequeno e um país que não extradita.'; } if (G.pres) G.pres.fim += 18; ef({ saude: -12 }); return 'A lanterna do guarda te encontrou. Dezoito meses a mais.'; } },
  fac_verba: { r: () => 0, so: true, f: f => { const v = Math.round(f.poder * 2.2 * kE() * rnd(0.8, 1.3)); f.rel = clamp(f.rel + 25, -100, 100); ef({ cx2: v, rabo: 14, prov: 6 }); conquista('pacto'); return `O emissário do ${nomeFac(f.n)} deixou a mala e um recado: "a gente conversa depois".`; } },
  fac_votos: { r: () => 0, so: true, f: f => { f.rel = clamp(f.rel + 10, -100, 100); ef({ camp: rende('sv', 14 + f.poder * 0.18), rabo: 11, prov: 5 }); G.uso.sv = (G.uso.sv || 0) + 1; return 'Nos bairros controlados, só seu cartaz ficou na parede.'; } },
  fac_tregua: { r: () => 0, so: true, f: f => { f.rel = clamp(f.rel + 30, -100, 100); f.poder = clamp(f.poder + 9); ef({ ind: { seguranca: 5, integridade: -4 }, rabo: 16, prov: 7 }); conquista('pacto'); return 'Os números da violência despencaram. Ninguém pergunta por quê.'; } },
  fac_recado: { r: () => 22, so: true, f: ([f, id]) => { const x = pes(id); if (chance(22)) { ef({ prov: 20, susp: 25, integ: -20 }); x.rel = 0; return `O recado foi rastreado até você. ${x.n} deu entrevista coletiva.`; } x.poder = clamp(x.poder - 30); x.rel = clamp(x.rel - 10); ef({ rabo: 10, prov: 7, infl: 5 }); return `${x.n} anunciou que vai "se dedicar à família".`; } },
};

const riscoCrime = (k, a) => { const c = CRIMES[k]; return clamp(c.so ? c.r(a) : c.r(a) + Math.min(12, (G.uso[k] || 0) * 6), 0, 95); };
const tent = () => G.tent ??= { sim: 0, nao: 0 };
// quem aceita recebe mais propostas; quem recusa é deixado em paz
const fatorTent = () => clamp(1 + (tent().sim - tent().nao) * 0.14, 0.35, 1.7);
function famaBastidor() {
  const { sim, nao } = tent(), d = sim - nao; if (!sim && !nao) return '';
  return `<p class="peq">Nos bastidores, dizem que ${d > 2 ? 'você sempre aceita conversar. As propostas chegam mais' : d < -2 ? 'nem adianta oferecer. As propostas estão rareando' : 'ainda não sabem qual é o seu preço'}.</p>`;
}
function comete(k, a, custo = 0, camp = false) {
  if (custo) pagar(custo, camp); const c = CRIMES[k], mal = !c.so && chance(riscoCrime(k, a)); tent().sim++; G.uso[k] = (G.uso[k] || 0) + 1; return (mal ? c.ruim : c.f)(a);
}
const avisoCrime = (k, a) => { const r = Math.round(riscoCrime(k, a)); return `ilegal${r ? `, risco ${nomeRisco(r)} (${r}%)` : ', deixa provas'}`; };
const aceita = (t, k, a, custo, camp) => [t, () => comete(k, a, custo, camp), avisoCrime(k, a)];
const recusa = (t, e, txt) => [t, () => { tent().nao++; ef(e); return txt; }];
const entrega = (t, e, txt, ruim) => [t, () => { tent().nao += 2; if (ruim && chance(ruim[0])) { ef(ruim[1]); return ruim[2]; } ef(e); return txt; }, ruim ? `pode falhar (${ruim[0]}%)` : ''];
const cc = f => G.camp ? custoCamp(f) : Math.round(50 * ESCALA[meuNivel()] * f * 5), ponteiro = () => G.camp && [...G.camp.adv].sort((x, y) => y.fz - x.fz)[0];
const facForte = () => G.crime.fac.reduce((m, f, i, l) => f.poder > l[m].poder ? i : m, 0), facDe = p => G.crime.fac[p.i] || G.crime.fac[0];
const comSegredo = () => G.pessoas.find(x => x.segredo), alvoDe = p => pes(p.id) || G.pessoas[0], desafeto = () => [...G.pessoas].sort((a, b) => a.rel - b.rel)[0];
const mesesVoto = () => G.camp ? G.cal[G.camp.cal] - G.t : 99, custoLei = p => 35 * ESCALA[p.nivel || meuNivel()], custoQueda = () => 40 * ESCALA[meuNivel()];
const leiAperto = () => G.projs.find(x => x.autor === 'eu' && !x.tt && x.fase === 'plenario' && x.nivel === meuNivel() && votosEsperados(x) < 0.52 && votosEsperados(x) > 0.33);

// ch = chance por mês, em %; cd = meses até poder voltar; solta = não depende da sua fama nos bastidores
const TENTA = {
  tt_obra: { cd: 16, ch: () => (ehExec() || ehLeg()) && !G.dit ? 2.5 + PA().corr * 0.06 : 0 },
  tt_caixa: { cd: 9, ch: () => G.camp && mesesVoto() > 1 ? (bolso() < custoCamp(0.35) ? 22 : 7) : 0 },
  tt_votos: { cd: 9, ch: () => G.camp && !cargoDef(G.camp.cargo).indireta && mesesVoto() <= 3 && bolso() >= custoCamp(0.08) ? 22 : 0 },
  tt_robos: { cd: 9, ch: () => ponteiro() && !cargoDef(G.camp.cargo).prop && !cargoDef(G.camp.cargo).indireta && mesesVoto() <= 6 && bolso() >= custoCamp(0.04) ? 14 : 0 },
  tt_padaria: { cd: 8, solta: 1, ch: () => G.p.cx2 > 30 ? 22 : 0 },
  tt_caixas: { cd: 9, solta: 1, ch: () => G.p.prov > 12 && (G.proc && !G.proc.pol || G.p.susp > 22) && G.p.din >= 10 + 3 * kE() ? 24 : 0 },
  tt_segredo: { cd: 8, solta: 1, ch: () => comSegredo() ? 35 : 0 },
  tt_queda: { cd: 12, solta: 1, ch: () => G.queda && G.p.cx2 + G.p.din >= custoQueda() ? 45 : 0 },
  tt_lei: { cd: 7, ch: () => { const l = leiAperto(); return l && G.p.cx2 + G.p.din >= custoLei(l) ? 40 : 0; } },
  tt_mala: { cd: 28, ch: () => !G.dit ? 0.6 + G.crime.fac[facForte()].poder * 0.025 : 0 },
  tt_bairro: { cd: 12, ch: () => G.camp && !cargoDef(G.camp.cargo).indireta && mesesVoto() <= 7 ? 9 : 0 },
  tt_tregua: { cd: 34, ch: () => ehExec() && G.ent[meuNivel()].ind.seguranca < 50 ? 4 : 0 },
  tt_recado: { cd: 18, solta: 1, ch: () => G.p.rabo >= 20 && desafeto()?.rel < 45 ? 9 : 0 },
  tt_fuga: { cd: 9, solta: 1, preso: 1, ch: () => G.p.din >= 60 ? 9 : 0 },
  tt_quartel: { cd: 22, ch: () => podeConspirar() !== true ? 0 : (100 - G.solidez) * 0.03 + Math.max(0, G.p.gr.mil - 52) * 0.1 + (ehChefe() ? (G.queda ? 8 : 0) + Math.max(0, 32 - pop()) * 0.15 : 0) },
};
function tickTentacao() {
  if (G.fim || G.fila.length > 1 || G.exilio) return;
  for (const [k] of Object.keys(TENTA).map(k => [k, rnd(1)]).sort((a, b) => a[1] - b[1])) {
    const t = TENTA[k]; if (!!t.preso !== !!G.pres || G.vistos[k] > G.t) continue; const c = t.ch(); if (!c || !chance(c * (t.solta ? 1 : fatorTent()))) continue;
    G.vistos[k] = G.t + t.cd; abrir(k, EV[k].dado ? EV[k].dado() : {}); return;
  }
}

Object.assign(EV, {
  tt_obra: { cena: 'cafe', dado: () => ({ v: ri(0, 1) }), tit: p => ehLeg() ? 'Uma emenda com sobra' : p.v ? 'O arroz mais caro da cidade' : 'A ponte que custa três',
    txt: p => ehLeg() ? ['Você conseguiu dinheiro público para uma obra. O dono da construtora puxa a cadeira e diz que a planilha “tem folga”.', 'Uma entidade que nunca abriu as portas quer receber a sua emenda. O presidente dela promete devolver metade.'][p.v || 0] : ['A licitação da ponte tem uma vencedora combinada. O secretário explica, olhando para o café, que a sua parte já está na conta.', 'Um fornecedor de merenda quer dobrar o preço do arroz. Metade da diferença seria sua.'][p.v || 0],
    op: () => [aceita('Pegar a sua parte', 'desvio'), recusa('Dizer não e trocar a empresa', { integ: 3, infl: -1 }, 'Atrasou dois meses. Saiu pelo preço certo, o que assustou todo mundo.'), entrega('Entregar tudo ao Ministério Público', { integ: 4, fama: 3, infl: -4, gr: { media: 4, emp: -4 } }, 'Três pessoas presas antes do almoço. Uma delas tinha a sua foto na parede.', [25, { infl: -7, integ: 3, estr: 6 }, 'O caso sumiu numa gaveta. Seus colegas lembram quem foi que falou.'])] },
  tt_caixa: { cena: 'noite', tit: () => 'Dinheiro sem recibo', txt: () => `${G.camp && bolso() < custoCamp(0.35) ? 'A campanha está sem dinheiro e a gráfica parou de atender. ' : ''}Um empresário marca um encontro no estacionamento de um shopping. Ele quer ajudar, mas prefere que o nome dele não apareça.`,
    op: () => [aceita('Levar a mochila', 'caixa2'), recusa('Só com recibo', { integ: 2 }, 'Ele riu, achando que era piada. Depois foi embora com a mochila.'), recusa('Pedir ajuda pequena a muita gente', { caixa: cc(0.03), integ: 1, estr: 5 }, 'Vieram doações de vinte, trinta reais. Cansou, mas dá para dormir.')] },
  tt_votos: { cena: 'rua', tit: () => 'O homem que tem votos', txt: () => `Um cabo eleitoral diz controlar quatro ruas inteiras. Ele tem uma lista de nomes, um preço por cabeça e pede ${din(cc(0.08))}.`,
    op: () => [...(!G.camp || bolso() >= cc(0.08) ? [aceita(`Pagar ${din(cc(0.08))}`, 'c_compra', undefined, cc(0.08), true)] : []), recusa('Visitar as quatro ruas você mesmo', { camp: 3, estr: 7 }, 'Metade da lista não existia. A outra metade gostou da visita.'), entrega('Avisar a Justiça Eleitoral', { integ: 3, fama: 2, camp: 1 }, 'Ele foi preso com a lista no bolso. Dois adversários ficaram muito calados.')] },
  tt_robos: { cena: 'cafe', tit: () => 'O marqueteiro tem uma ideia', txt: () => `Ele mostra um painel com dez mil perfis falsos prontos para falar mal de ${ponteiro()?.n || 'quem está na frente'}. ${cit('Em três dias ninguém lembra das propostas.')} Custa ${din(cc(0.04))}.`,
    op: () => [...(ponteiro() && bolso() >= cc(0.04) ? [aceita(`Ligar os robôs (${din(cc(0.04))})`, 'c_difamar', undefined, cc(0.04), true)] : []), recusa('Criticar às claras, com o seu nome', { camp: 2, estr: 3 }, 'Rendeu menos, mas ninguém vai precisar explicar nada depois.'), recusa('Demitir o marqueteiro', { integ: 3, camp: -3 }, 'Ele já trabalha para outro candidato. Levou os robôs.')] },
  tt_padaria: { cena: 'cafe', tit: () => 'Uma padaria que vende muito pão', txt: () => `Você tem ${din(G.p.cx2)} que não pode explicar. Um contador amigo de um amigo tem uma padaria com ótimo movimento, pelo menos no papel.`,
    op: () => [...(G.p.cx2 > 0 ? [aceita('Passar o dinheiro pela padaria', 'lavar')] : []), recusa('Deixar guardado', {}, 'O dinheiro continua no mesmo lugar, e a preocupação também.'), ['Doar tudo sem dizer de onde veio', () => { tent().nao++; ef({ cx2: -G.p.cx2, integ: 3, estr: -6 }); return 'Um hospital recebeu a maior doação anônima da história. O diretor chorou.'; }]] },
  tt_caixas: { cena: 'gabinete', tit: () => 'As caixas do depósito', txt: () => `A polícia está perto. Seu assessor pergunta, em voz baixa, o que fazer com as caixas do depósito. Há um triturador, e um sítio com espaço para fogueira.`,
    op: () => [aceita(`Destruir tudo (${din(10 + 3 * kE())})`, 'provas', undefined, 10 + 3 * kE()), recusa('Não mexer em nada', { estr: 5 }, 'As caixas ficaram onde estavam. O assessor não dormiu, nem você.'), ['Entregar as caixas à polícia', () => { tent().nao += 2; ef({ prov: 6, integ: 8, susp: -14 }); if (G.proc) G.proc.def += 14; return 'Seu advogado quase desmaiou. O juiz anotou a colaboração.'; }, 'pesa a favor no julgamento']] },
  tt_segredo: { cena: 'gabinete', dado: () => ({ id: (comSegredo() || G.pessoas[0]).id }), tit: () => 'Um envelope na sua mesa', txt: p => { const x = alvoDe(p); return `O detetive encontrou algo sobre ${x.n}: ${x.segredo || 'um segredo antigo'}. Só vocês dois sabem.`; },
    op: p => { const id = alvoDe(p).id, x = alvoDe(p); return [['Chantagear em silêncio', () => comete('dossie', 'c' + id), avisoCrime('dossie', 'c' + id)], ['Vazar para a imprensa', () => comete('dossie', 'v' + id), `risco ${nomeRisco(riscoCrime('dossie', 'v' + id))} (${Math.round(riscoCrime('dossie', 'v' + id))}%)`], ['Entregar à polícia', () => { tent().nao++; x.segredo = null; x.poder = clamp(x.poder - 18); x.rel = clamp(x.rel - 25); ef({ integ: 4, infl: -1 }); return `${x.n} vai ter de se explicar. E já sabe quem levou o envelope.`; }], ['Guardar na gaveta', () => 'Fica para outro dia. Envelope não estraga.']]; } },
  tt_queda: { cena: 'noite', tit: () => 'Votos à venda', txt: () => `Um operador conhecido oferece resolver o seu processo. Ele tem uma planilha com nomes, preços e um espaço para a sua assinatura. São ${din(custoQueda())}.`,
    op: () => [...(G.p.cx2 + G.p.din >= custoQueda() ? [['Pagar', () => { tent().sim++; const c = custoQueda(), a = Math.min(c, G.p.cx2); G.p.cx2 -= a; G.p.din -= c - a; ef({ def: 24, prov: 14, integ: -6 }); return 'Malas entraram cheias e saíram vazias. Os indecisos se decidiram.'; }, 'ilegal, deixa provas']] : []), recusa('Conversar um por um, sem dinheiro', { def: 6, estr: 7 }, 'Quarenta cafés em três dias. Alguns ouviram até o fim.'), entrega('Denunciar o operador na tribuna', { def: 9, integ: 7, infl: -5 }, 'O plenário ficou em silêncio. Metade dele estava na planilha.', [35, { def: -8, infl: -6 }, 'Eles votam o seu destino, e não gostaram do discurso.'])] },
  tt_lei: { cena: 'plenario', dado: () => ({ pr: leiAperto()?.id }), tit: () => 'Faltam poucos votos', txt: p => { const x = G.projs.find(y => y.id === p.pr); return `${x ? cit(LEIS[x.lei].n) : 'O seu projeto'} está por um fio. Um colega oferece um grupo de votos por ${din(custoLei(x || {}))}, em dinheiro vivo.`; },
    op: p => { const x = G.projs.find(y => y.id === p.pr), c = custoLei(x || {}); if (x) x.tt = 1; return [...(x && G.p.cx2 + G.p.din >= c ? [['Comprar os votos', () => { tent().sim++; const a = Math.min(c, G.p.cx2); G.p.cx2 -= a; G.p.din -= c - a; x.geral += 19; ef({ prov: 11, integ: -4 }); return `Alguns votos mudaram de lado e de preço. Previsão agora: ${pctD(votosEsperados(x) * 100)}.`; }, 'ilegal, deixa provas']] : []), ['Ceder um trecho da lei', () => { tent().nao++; if (x) x.geral += 6; ef({ infl: -2 }); return 'O texto ficou pior e mais perto de passar. Bem-vindo à política.'.replace('Bem-vindo', gen('Bem-vindo', 'Bem-vinda')); }, 'ajuda um pouco'], recusa('Ganhar ou perder limpo', { integ: 3 }, 'O colega deu de ombros. Há outros projetos na fila dele.')]; } },
  tt_mala: { cena: 'noite', dado: () => ({ i: facForte() }), tit: () => 'Um emissário', txt: p => `Um homem bem-vestido se apresenta como empresário do transporte. Na segunda frase, você entende que ele fala pelo ${nomeFac(facDe(p).n)}. Quer ajudar a sua carreira.`,
    op: p => [aceita('Aceitar o dinheiro', 'fac_verba', facDe(p)), recusa('Levantar e ir embora', { integ: 2, estr: 5 }, 'Ele terminou o café sozinho. O carro dele ficou na sua rua até tarde.'), ['Contar tudo à polícia', () => { tent().nao += 2; const f = facDe(p); f.rel = clamp(f.rel - 30, -100, 100); f.poder = clamp(f.poder - 4); ef({ integ: 4, fama: 3, gr: { mil: 2, media: 2 }, estr: 9 }); return 'Você passou a andar com escolta. Dorme pior, e de consciência limpa.'; }, 'eles vão lembrar']] },
  tt_bairro: { cena: 'noite', dado: () => ({ i: facForte() }), tit: () => 'O dono do bairro', txt: p => `Sua equipe foi parada na entrada de um bairro. Só entra campanha com a permissão do ${nomeFac(facDe(p).n)}, e eles querem falar com você.`,
    op: p => [aceita('Fechar o acordo', 'fac_votos', facDe(p)), recusa('Fazer campanha em outro lugar', { camp: -3 }, 'Vinte mil eleitores não vão ver o seu cartaz. Nem o seu medo.'), ['Denunciar ao vivo, da entrada do bairro', () => { tent().nao += 2; const f = facDe(p); f.rel = clamp(f.rel - 34, -100, 100); ef({ camp: 4, fama: 3, integ: 3, estr: 9 }); return 'O vídeo passou em todos os jornais. Dois carros seguiram o seu até a rodovia.'; }, 'eles vão lembrar']] },
  tt_tregua: { cena: 'gabinete', dado: () => ({ i: facForte() }), tit: () => 'A paz tem um preço', txt: p => `A violência não dá trégua, e um advogado traz um recado do ${nomeFac(facDe(p).n)}: os crimes caem amanhã, se a polícia parar de entrar em certas ruas.`,
    op: p => [aceita('Aceitar o pacto', 'fac_tregua', facDe(p)), recusa('Recusar e reforçar a polícia', { ind: { seguranca: 1.5, contas: -1 }, gr: { mil: 4 }, estr: 5 }, 'Foi uma semana difícil. A seguinte foi um pouco menos.'), ['Prender o advogado', () => { tent().nao += 2; const f = facDe(p); f.rel = clamp(f.rel - 40, -100, 100); f.poder = clamp(f.poder - 6); ef({ integ: 4, fama: 3, gr: { media: 3, mil: 3 }, estr: 9 }); return 'Ele saiu algemado do seu gabinete, sorrindo.'; }, 'eles vão lembrar']] },
  tt_recado: { cena: 'noite', dado: () => ({ i: facForte(), id: desafeto()?.id }), tit: () => 'Um favor que ninguém pediu', txt: p => `Um contato do ${nomeFac(facDe(p).n)} soube que ${alvoDe(p).n} anda atrapalhando você. ${cit('Podemos conversar com essa pessoa.')} Do jeito deles.`,
    op: p => [aceita('Não dizer nada, e deixar acontecer', 'fac_recado', [facDe(p), alvoDe(p).id]), recusa('Mandar que não encostem em ninguém', { integ: 2, estr: 4 }, 'Ele deu de ombros. O favor continua anotado em algum lugar.'), [`Avisar ${alvoDe(p).n} do perigo`, () => { tent().nao++; const x = alvoDe(p); x.rel = clamp(x.rel + 28); facDe(p).rel = clamp(facDe(p).rel - 22, -100, 100); ef({ integ: 5, rabo: -5 }); return `${x.n} não agradeceu. Mas nunca mais falou mal de você.`; }]] },
  tt_fuga: { cena: 'cela', tit: () => 'A porta do fundo', txt: () => `Um guarda para em frente à sua cela e fala sem mexer a boca: na troca de turno, por ${din(60)}, a porta do fundo fica aberta por quatro minutos.`,
    op: () => [...(G.p.din >= 60 ? [[`Pagar e correr`, () => { G.p.din -= 60; tent().sim++; return CRIMES.fugir.f(); }, `ilegal, dá errado ${Math.round(riscoCrime('fugir'))}%`]] : []), recusa('Ficar e cumprir a pena', { integ: 3, estr: 3 }, 'A porta ficou aberta por quatro minutos. Você contou todos.'), ['Contar ao diretor', () => { tent().nao++; if (G.pres) G.pres.fim -= 3; ef({ integ: 5, saude: -4 }); return 'Três meses a menos de pena e alguns olhares no pátio.'; }, 'reduz a pena']] },
  tt_quartel: { cena: 'tanque', tit: () => ehChefe() ? 'Um decreto sem data' : 'Um convite para uma fazenda', txt: () => ehChefe() ? 'O ministro da Defesa fecha a porta e põe um papel na mesa. O decreto fecha o Congresso e suspende eleições. Falta a sua assinatura.' : 'Um general da reserva chama você para um churrasco. São seis oficiais, nenhum celular, e uma pergunta: até onde você iria para salvar o país?',
    op: () => [['Ouvir o plano até o fim', () => { tent().sim++; if (podeConspirar() !== true) return 'A conversa morreu antes da sobremesa.'; G.golpe = { mil: 8 + Math.max(0, G.p.gr.mil - 45) * 0.5, elite: 5, midia: 5, ext: 0, risco: 4, ini: G.t }; ef({ estr: 8 }); return 'A partir daqui não há volta simples. O plano está na aba Sombras.'; }, 'ilegal, é golpe'], recusa('Fingir que não entendeu', { estr: 5 }, 'Mudaram de assunto. Ninguém mudou de ideia.'), entrega('Denunciar os generais', { integ: 6, fama: 5, pop: 1, gr: { mil: -10, media: 4 } }, 'Seis mandados de prisão ao amanhecer. O país soube o que quase aconteceu.', [25, { gr: { mil: -10 }, estr: 9, susp: 4 }, 'Eles negaram tudo e pediram provas. Você só tinha a lembrança do churrasco.'])] },
});
