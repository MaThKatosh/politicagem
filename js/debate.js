'use strict';
// Debate de campanha: seis rodadas, placar com nota da plateia e adversários que respondem, atacam e disputam entre si.
// Pergunta: { q, o: [[resposta, talento usado, posição { e, c }, grupos que reagem]], pais, nivel }
// posição: e = economia (+ direita), c = costumes (+ conservador). Responder contra o que você defende tira nota.
const DEBATES = [
  { q: 'Violência: qual é a sua proposta?', o: [['Mais polícia e penas duras', 'ora', { c: 55 }, { mil: 5, media: 4, relig: 2, jovens: -4 }], ['Investir em escola e emprego', 'car', { c: -45 }, { jovens: 5, pobres: 4, mil: -4 }], ['Inteligência contra o dinheiro do crime', 'ges', {}, { media: 5, emp: 1 }]] },
  { q: 'Falta dinheiro. O que você corta?', o: [['Privilégios e cargos', 'ora', { e: 15 }, { media: 6, serv: -7 }], ['Nada: vou cobrar mais dos ricos', 'car', { e: -60 }, { trab: 6, pobres: 5, emp: -9 }], ['Subsídios e gastos que não funcionam', 'ges', { e: 45 }, { emp: 8, pobres: -7 }]] },
  { q: 'Aborto e costumes: qual é a sua posição?', o: [['Defender os valores tradicionais', 'ora', { c: 70 }, { relig: 9, rural: 4, jovens: -7 }], ['Defender a liberdade de escolha', 'car', { c: -70 }, { jovens: 9, relig: -9 }], ['Dizer que quem decide é o Legislativo', 'art', {}, { media: 1, jovens: -1 }]] },
  { q: 'A saúde pública está lotada. E agora?', o: [['Contratar gente e abrir unidades', 'car', { e: -45 }, { pobres: 7, serv: 5, emp: -3 }], ['Fazer parceria com hospitais privados', 'art', { e: 45 }, { emp: 6, media: 4, serv: -5 }], ['Organizar a fila e usar telemedicina', 'ges', {}, { jovens: 4, media: 3 }]] },
  { q: 'Como fazer a economia crescer?', o: [['Menos imposto e menos burocracia', 'ora', { e: 60 }, { emp: 9, media: 3, serv: -4 }], ['Obra pública e aumento de salário', 'car', { e: -50 }, { trab: 9, pobres: 4, emp: -4 }], ['Crédito para o campo e pequenas empresas', 'ges', { e: 5 }, { rural: 8, media: 3 }]] },
  { q: 'A escola pública ensina mal. O que você faz?', o: [['Pagar melhor o professor', 'car', { e: -40 }, { serv: 7, jovens: 3, emp: -2 }], ['Cobrar metas e premiar quem melhora', 'ges', { e: 40 }, { emp: 4, media: 5, serv: -5 }], ['Mais disciplina, com escolas cívico-militares', 'ora', { c: 55 }, { mil: 5, relig: 4, jovens: -4 }]] },
  { q: 'Produzir mais ou proteger a floresta?', o: [['Fiscalização dura contra o desmatamento', 'ora', { c: -35 }, { jovens: 7, rural: -7 }], ['Liberar a produção e simplificar licenças', 'car', { e: 50 }, { rural: 8, emp: 4, jovens: -6 }], ['Pagar para quem mantém a mata em pé', 'art', { e: 0 }, { rural: 2, jovens: 3 }]] },
  { q: 'Você vai privatizar estatais?', o: [['Sim, quase todas', 'ora', { e: 70 }, { emp: 9, media: 2, trab: -5, serv: -6 }], ['Não, são patrimônio do povo', 'car', { e: -65 }, { trab: 6, serv: 7, emp: -7 }], ['Caso a caso, olhando os números', 'ges', { e: 10 }, { media: 4 }]] },
  { q: 'O transporte está caro e lotado. Qual é o plano?', nivel: 'cidade', o: [['Tarifa zero, paga pela prefeitura', 'car', { e: -60 }, { pobres: 7, jovens: 6, emp: -4 }], ['Nova licitação e mais concorrência', 'ges', { e: 40 }, { media: 5, emp: 3 }], ['Corredor de ônibus e integração', 'art', {}, { trab: 5, media: -1 }]] },
  { q: 'Falta vaga em creche. Como você resolve?', nivel: 'cidade', o: [['Construir creches da prefeitura', 'car', { e: -35 }, { pobres: 6, trab: 4 }], ['Pagar vaga em creche particular', 'art', { e: 35 }, { emp: 3, media: 4, serv: -4 }], ['Abrir as escolas que têm sala vazia', 'ges', {}, { media: 3, pobres: 2 }]] },
  { pais: 'br', q: 'Você é a favor do fim da escala 6x1?', o: [['Sim, sem corte no salário', 'car', { e: -60 }, { trab: 9, jovens: 5, emp: -8 }], ['Não, isso fecha pequenas empresas', 'ora', { e: 55 }, { emp: 8, trab: -7 }], ['Mudança aos poucos, negociada por setor', 'art', {}, { media: 4, trab: 1 }]] },
  { pais: 'br', q: 'PCC, Comando Vermelho e milícias dominam bairros. O que você faz?', o: [['Operações e ocupação permanente', 'ora', { c: 50 }, { mil: 6, media: 4, jovens: -4 }], ['Seguir o dinheiro e asfixiar os negócios', 'ges', {}, { media: 5, emp: 1 }], ['Levar escola, saúde e renda para o bairro', 'car', { c: -45 }, { pobres: 6, jovens: 4, mil: -4 }]] },
  { pais: 'br', q: 'O que fazer com as emendas parlamentares?', o: [['Cortar pela metade', 'ora', { e: 10 }, { media: 6, serv: 1 }], ['Manter, com nome e valor públicos', 'ges', {}, { media: 4 }], ['Defender: é dinheiro que chega à cidade pequena', 'art', {}, { rural: 5, media: -4 }]] },
  { pais: 'br', q: 'As apostas on-line endividam famílias. Qual é a sua posição?', o: [['Proibir', 'ora', { c: 40 }, { relig: 7, pobres: 2, jovens: -4 }], ['Cobrar mais imposto e cortar a propaganda', 'ges', { e: -25 }, { media: 5, emp: -3 }], ['Cada um cuida do seu dinheiro', 'car', { e: 50 }, { jovens: 4, emp: 3, relig: -5 }]] },
  { pais: 'br', q: 'O Bolsa Família deve mudar?', o: [['Aumentar o valor', 'car', { e: -55 }, { pobres: 8, emp: -5, media: -2 }], ['Exigir curso ou trabalho', 'ora', { e: 50 }, { media: 5, emp: 4, pobres: -6 }], ['Manter e fechar as portas para a fraude', 'ges', {}, { media: 3, pobres: 1 }]] },
  { pais: 'br', q: 'O STF passou dos limites?', o: [['Sim, e precisa de freio', 'ora', { c: 50 }, { relig: 4, mil: 4, media: -1, jovens: -3 }], ['Não, ele protegeu a democracia', 'car', { c: -45 }, { jovens: 4, serv: 3, mil: -4, relig: -2 }], ['Mandato fixo para ministro, sem briga', 'art', {}, { media: 4 }]] },
];
const RODADAS = ['o mediador pergunta', 'confronto direto', 'o mediador pergunta', 'você pergunta', 'o mediador pergunta', 'considerações finais'];
const nota1 = v => num(v, 1);
const talentoTxt = k => `${ATTR[k][0]} ${G.p.attr[k]}`;
// o que o adversário joga na sua cara depende do que está acontecendo na sua carreira
const ACUSACOES = {
  processo: [() => `Você responde por ${G.proc.crime}. Por que alguém confiaria a chave do cofre a você?`, 'art'],
  suspeita: [() => 'Seu nome não sai das páginas policiais. O que você tem a esconder?', 'art'],
  governo: [() => `Você já governa, e as pessoas não estão satisfeitas. Vai prometer tudo de novo?`, 'ges'],
  mandato: [() => 'Você já tem um cargo. O que fez nele, além de aparecer em foto?', 'ges'],
  novato: [() => 'Você nunca administrou nada. Isto aqui não é estágio.', 'car'],
  volta: [() => 'Você já teve a sua chance. Por que daria certo agora?', 'car'],
};
function acusacao() {
  if (G.proc) return 'processo'; if (G.p.susp > 28) return 'suspeita'; if (ehExec()) return pop() < 50 ? 'governo' : 'mandato';
  return G.cargo ? 'mandato' : G.hist.length ? 'volta' : 'novato';
}
// monta o debate na primeira vez que ele aparece (vale também para saves antigos, que só guardavam um nome e um tema)
function debate(p) {
  if (p.mesa) return p;
  const nv = G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel(), gr = G.camp ? cargoDef(G.camp.cargo).grau : 3;
  const adv = (G.camp?.adv.length ? [...G.camp.adv].sort((a, b) => b.fz - a.fz).slice(0, 3) : [pessoa({ n: p.adv || 'Adversário', p: sortearPartido().s })]);
  p.mesa = [{ eu: true, n: G.p.n, pts: 0 }, ...adv.map(a => { const q = part(a.p) || { e: 0, c: 0 }; if (G.camp) a.ora ??= clamp(Math.round(2.1 + gr * 0.19 + (G.dif || 1) * 0.5 + normal() * 0.8), 1, 5); return { n: a.n, p: a.p, g: a.g, v: a.v, ora: a.ora || 3, e: q.e, c: q.c, pts: 0 }; })];
  const ts = DEBATES.map((d, i) => i).filter(i => { const d = DEBATES[i]; return (!d.pais || d.pais === G.pais) && (!d.nivel || d.nivel === nv) && !G.camp?.temas.includes(i); });
  p.temas = []; while (p.temas.length < 3) { const l = ts.length ? ts : DEBATES.map((d, i) => i).filter(i => !DEBATES[i].pais && !p.temas.includes(i)); const i = esc(l); p.temas.push(i); if (ts.includes(i)) ts.splice(ts.indexOf(i), 1); }
  if (G.camp) G.camp.temas.push(...p.temas);
  p.rod = 0; p.fala = []; p.ac = acusacao(); p.riv = 1 + ri(0, adv.length - 1);
  return p;
}
const perguntaDe = p => DEBATES[p.temas[p.rod / 2]];
const coerencia = (v, x) => { const ks = Object.keys(v); return ks.length ? clamp(1 - ks.reduce((s, k) => s + Math.abs(v[k] - x[k]), 0) / ks.length / 65, -1.4, 1) : 0.2; };
// o motivo da última nota fica em MOT e aparece embaixo dela
let MOT = '';
const motivo = l => { const t = l.filter(Boolean).join(', '); MOT = `<br><span class="mut peq">${t ? t[0].toUpperCase() + t.slice(1) : 'Talento mediano, sem surpresas'}</span>`; };
const sorteTxt = r => r > 0.8 ? 'momento inspirado' : r < -0.8 ? 'nervosismo na hora' : '';
const peso = (v, t) => v >= 4 ? `${t} ajudou` : v <= 2 ? `${t} atrapalhou` : '';
const ideiaTxt = (co, de) => co > 0.45 ? `combinou com ${de}` : co < -0.4 ? `contradisse ${de}` : '';
function notaEu(k, extra = 0, var_ = 1.9, mot = '') {
  const a = G.p.attr, r = rnd(-var_, var_); motivo([peso(a[k], talentoTxt(k).toLowerCase()), k === 'ora' ? '' : peso(a.ora, `oratória ${a.ora}`), mot, sorteTxt(r)]);
  return clamp(3.1 + a[k] * 0.42 + a.ora * 0.26 + extra + r, 0, 10);
}
function notaAdv(a, extra = 0, mot = '') {
  const r = rnd(-1.9, 1.9); motivo([peso(a.ora, `oratória ${a.ora}`), mot, sorteTxt(r)]); return clamp(BASE_ADV + a.ora * 0.72 + extra + r, 0, 10);
}
const BASE_ADV = 2.75;
const reacao = v => v >= 7.5 ? 'A plateia aplaudiu antes da hora.' : v >= 5.8 ? 'Resposta firme, cabeças balançando que sim.' : v >= 4 ? 'Passou, sem empolgar.' : 'Você se enrolou e o tempo acabou no meio da frase.';
const naFrente = (m, menos) => m.filter(x => x !== menos).sort((a, b) => b.pts - a.pts)[0];
// os adversários também brigam entre si: cada um mira quem está na frente
function brigas(p, so) {
  for (const a of so ? [esc(p.mesa.filter(x => !x.eu))] : p.mesa) if (!a.eu) { const t = naFrente(p.mesa, a); if (!t || (t.eu && p.mesa.length > 2 && chance(35))) continue; const ora = t.eu ? G.p.attr.ora : t.ora;
    if (chance(clamp(45 + (a.ora - ora) * 9, 15, 75))) { a.pts += 1; t.pts -= 1; p.fala.push(`${a.n} foi para cima de ${t.eu ? 'você' : t.n} e acertou: +1 e −1.`); } else { a.pts -= 1; p.fala.push(`${a.n} atacou ${t.eu ? 'você' : t.n} e levou a pior: −1.`); } }
}
function opcoesDebate(p) {
  debate(p); const eu = p.mesa[0], r = p.rod;
  const jogada = f => () => { p.fala = []; f(); return seguir(p); };
  if (r % 2 === 0) return perguntaDe(p).o.map(([t, k, v, gr]) => { const co = coerencia(v, G.p); return [t, jogada(() => {
    const n = notaEu(k, co, 1.9, ideiaTxt(co, 'suas ideias')); eu.pts += n; const g = {}; for (const x in gr) g[x] = gr[x] * (0.25 + n / 20); ef({ gr: g });
    const nomes = f => Object.keys(gr).filter(x => f(gr[x])).map(x => GRUPOS[x][0].toLowerCase()).join(', '), bom = nomes(x => x > 1), ruim = nomes(x => x < -1);
    p.fala.push(`Você, nota ${nota1(n)}: ${cit(t)}${MOT}${bom ? `<br><span class="mut peq">Gostaram: ${bom}${ruim ? `. Não gostaram: ${ruim}` : ''}</span>` : ruim ? `<br><span class="mut peq">Não gostaram: ${ruim}</span>` : ''}`);
    for (const a of p.mesa) if (!a.eu) { const o = [...perguntaDe(p).o].sort((x, y) => coerencia(y[2], a) - coerencia(x[2], a) + rnd(-0.7, 0.7))[0], ca = coerencia(o[2], a), m = notaAdv(a, ca - 0.4, ideiaTxt(ca, `as ideias do ${a.p}`)); a.pts += m; p.fala.push(`${a.n}, nota ${nota1(m)}: ${cit(o[0])}${MOT}`); }
    if (r) brigas(p, true);
  }), `${talentoTxt(k)}${co > 0.45 ? ', combina com você' : co < -0.4 ? ', contradiz suas ideias' : ''}`]; });
  if (r === 1) { const a = p.mesa[p.riv], bom = ACUSACOES[p.ac][1];
    const resp = (k, var_, f) => jogada(() => { const n = notaEu(k, k === bom ? 1.1 : 0, var_, k === bom ? 'era a melhor saída para essa cobrança' : ''); eu.pts += n; p.fala.push(`Você, nota ${nota1(n)}. ${reacao(n)}${MOT}`); if (f) f(n); for (const x of p.mesa) if (!x.eu) { const m = notaAdv(x, x === a && n > 7 ? -1.5 : 0, x === a && n > 7 ? 'sentiu a sua resposta' : ''); x.pts += m; p.fala.push(`${x.n}, nota ${nota1(m)} no confronto.${MOT}`); } });
    return [['Responder com dados e resultados', resp('ges', 1.2), talentoTxt('ges')], ['Contar a sua história', resp('car', 1.4), talentoTxt('car')], ['Pedir direito de resposta e desarmar', resp('art', 0.7), talentoTxt('art') + ', seguro'],
      ['Contra-atacar', resp('ora', 3, n => { if (n >= 6) { a.pts -= 1.5; p.fala.push(`${a.n} ficou sem reação: −1,5.`); } }), talentoTxt('ora') + ', tudo ou nada']]; }
  if (r === 3) { const l = p.mesa.filter(x => !x.eu).map(a => { const ch = clamp(50 + (G.p.attr.ora - a.ora) * 11 + (G.p.attr.art - 3) * 4, 15, 85); return [`Perguntar a ${a.n}`, jogada(() => {
      if (chance(ch)) { eu.pts += 2; a.pts -= 2; p.fala.push(`${a.n} não soube responder e olhou para a assessoria. Você ganha 2 pontos, ${a.n} perde 2.`); } else { eu.pts -= 1; a.pts += 1.5; p.fala.push(`${a.n} esperava a pergunta e respondeu sorrindo. Você perde 1 ponto, ${a.n} ganha 1,5.`); } brigas(p); }), `chance ${pctD(ch)}`]; });
    return [...l, ['Usar o tempo para falar da sua proposta', jogada(() => { eu.pts += 0.7; p.fala.push('Você evitou a briga e falou direto com a câmera: +0,7.'); brigas(p); }), 'sem risco']]; }
  const fim = (k, var_, f) => jogada(() => { const n = notaEu(k, 0.3, var_); eu.pts += n; p.fala.push(`Você, nota ${nota1(n)}. ${reacao(n)}${MOT}`); if (f) f(n); for (const x of p.mesa) if (!x.eu) { const m = notaAdv(x); x.pts += m; p.fala.push(`${x.n}, nota ${nota1(m)}.${MOT}`); } });
  const t = naFrente(p.mesa, eu);
  return [['Falar com o coração', fim('car', 2.2), talentoTxt('car') + ', imprevisível'], ['Resumir o seu plano de governo', fim('ges', 1), talentoTxt('ges') + ', seguro'], ['Chamar os eleitores dos outros candidatos', fim('art', 1.4), talentoTxt('art')],
    [`Pedir voto contra ${t.n}`, fim('ora', 2, n => { if (n >= 6) { t.pts -= 1.5; p.fala.push(`O recado contra ${t.n} pegou: −1,5.`); } }), talentoTxt('ora') + ', ataque']];
}
const pctD = v => Math.round(v) + '%';
function seguir(p) {
  if (++p.rod < RODADAS.length) { G.fila.unshift({ ev: 'debate', p }); return { segue: true }; }
  const m = [...p.mesa].sort((a, b) => b.pts - a.pts), pos = m.findIndex(x => x.eu) + 1, md = soma(m.map(x => x.pts)) / m.length;
  // quem foi bem no palco cresce nas pesquisas, e quem foi mal encolhe
  if (G.camp) for (const x of m) { const a = !x.eu && G.camp.adv.find(y => y.n === x.n); if (a) a.fz *= clamp(1 + (x.pts - md) * 0.012, 0.88, 1.12); }
  p.fim = true; const placar = () => placarDebate(p), dif = Math.abs(m[0].pts - m[1].pts);
  if (pos === 1) { crescer('ora', 34); ef({ camp: 18, fama: 3, nivel: G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel() }); noticia(`${G.p.n} vence o debate contra ${m[1].n}.`, 1); return { tit: dif < 1.5 ? 'Vitória apertada no debate' : 'Você venceu o debate', txt: dif < 1.5 ? `Foi por pouco. ${m[1].n} também saiu dizendo que venceu.` : 'O corte da sua melhor resposta já está em todos os celulares.', html: placar }; }
  if (m.length > 2 && pos === m.length) { crescer('ora', 8); ef({ camp: -7, estr: 6 }); noticia(`${m[0].n} vence o debate; ${G.p.n} sai menor do que entrou.`, -1); return { tit: 'Você perdeu o debate', txt: `${m[0].n} dominou o palco. Sua equipe desligou a televisão antes do fim.`, html: placar }; }
  crescer('ora', pos === 2 ? 18 : 12); ef({ camp: pos === 2 ? 7 : 2, estr: 2 }); noticia(`${m[0].n} vence o debate.`); return { tit: `Você ficou em ${pos}º lugar no debate`, txt: `${m[0].n} levou a noite${dif < 1.5 ? ', por muito pouco' : ''}. Você saiu de pé.`, html: placar };
}
const textoDebate = p => { debate(p); const r = p.rod; return r % 2 === 0 && r < 5 ? `O mediador pergunta: ${cit(perguntaDe(p).q)}` : r === 1 ? `${p.mesa[p.riv].n} se vira para você: ${cit(ACUSACOES[p.ac][0]())}` : r === 3 ? 'Agora é a sua vez de perguntar. Quem você chama para o centro do palco?' : 'Um minuto para cada um, olhando para a câmera. É a última impressão.'; };
// placar e o que aconteceu na rodada anterior
function placarDebate(p) {
  debate(p); const m = [...p.mesa].sort((a, b) => b.pts - a.pts), mx = Math.max(10, ...m.map(x => x.pts));
  const quem = p.rod === 1 ? p.mesa[p.riv] : null;
  return `<div class="placar">${m.map((x, i) => `<div class="deb ${x.eu ? 'eu' : ''}"><b class="num">${p.rod ? i + 1 + 'º' : ''}</b>${retrato(x.eu ? G.p : x, 38)}<div><span>${x.eu ? 'Você' : x.n}${x.p ? ` ${tagP(x.p)}` : ''}${x === quem ? ' <em class="risco a">te questiona</em>' : ''}</span><div class="barra"><i class="${x.eu ? '' : 'm2'}" style="width:${clamp(x.pts / mx * 100)}%"></i></div></div><b class="num">${nota1(x.pts)}</b></div>`).join('')}</div>${p.fala.length ? `<div class="fala"><b>${p.fim ? 'Na última rodada' : 'Na rodada anterior'}</b><ul>${p.fala.map(f => `<li>${f}</li>`).join('')}</ul></div>` : ''}`;
}
