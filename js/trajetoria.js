'use strict';
// O passado conta: votos e trabalho formam um eleitorado fiel (G.fieis), e escolhas antigas voltam anos depois (G.mem).

// ---------- eleitorado fiel ----------
function fieis() {
  if (!G.fieis) { // carreiras salvas antes desta versão: reconstrói pelo histórico
    G.fieis = { cidade: 0, estado: 0, nacao: 0 };
    for (const h of G.hist) { const c = cargoDef(h.id); if (c && c.via === 'voto') G.fieis[nivelVoto(c)] = clamp(G.fieis[nivelVoto(c)] + 30, 0, 75); }
    if (G.cargo) G.fieis[meuNivel()] = clamp(G.fieis[meuNivel()] + Math.min(35, G.minhasLeis * 7)); G.urnas ??= [];
  }
  return G.fieis;
}
function ganhaFieis(n, v) { const f = fieis(); f[n] = clamp(f[n] + (v > 0 ? v * clamp((100 - f[n]) / 65, 0.1, 1.15) : v)); }
// quanto do seu eleitorado acompanha você na disputa: quem vota em você na cidade ajuda no estado, e assim por diante
function seguem(c) { const f = fieis(), n = nivelVoto(c), k = c.prop ? 1 : 0.65; return clamp(n === 'cidade' ? f.cidade : n === 'estado' ? f.estado + f.cidade * 0.85 * k : f.nacao + f.estado * 0.7 * k + f.cidade * 0.25 * k); }
// para deputado, basta ser forte na sua região; para governador ou presidente, é preciso ser conhecido por todos
function famaPara(c) {
  const f = G.p.fama, n = nivelVoto(c), s = seguem(c) / 100, t = c.prop ? 0.3 + s * 0.65 : 0.08 + s * 0.24;
  if (n === 'cidade') return f.cidade; const abaixo = n === 'estado' ? f.cidade : Math.max(f.estado, f.cidade * 0.6); return f[n] + Math.max(0, abaixo - f[n]) * t;
}
function votoRecebido(r) {
  const c = cargoDef(r.cargo), n = nivelVoto(c), eu = !r.prop && r.l1 ? (r.l2?.find(x => x.eu) || r.l1.find(x => x.eu))?.pct || 0 : 0, perto = r.prop ? r.razao > 0.7 : eu > 18;
  ganhaFieis(n, r.ganhou ? 28 + (r.prop ? clamp((r.razao - 1) * 30, 0, 12) : clamp((eu - 40) * 0.4, 0, 12)) : perto ? 13 : 3);
  (G.urnas ??= []).push({ t: G.t, id: c.id, g: !!r.ganhou, x: r.prop ? `${num(r.votos || 0)} votos` : `${num(eu, 1)}%` }); if (G.urnas.length > 14) G.urnas.shift();
}
function tickFieis() {
  const f = fieis(), n = G.cargo && meuNivel(), v = G.trab ?? 60;
  for (const k of NIVEIS) if (k !== n) f[k] = Math.max(0, f[k] - 0.18); if (n && !G.pres && !G.dit) ganhaFieis(n, v > 65 ? 0.45 : v < 45 ? -0.7 : 0); if (G.pres) for (const k of NIVEIS) f[k] = Math.max(0, f[k] - 0.6);
}

// ---------- o que pesa em uma disputa ----------
function pesosEleicao(c, camp) {
  const p = G.p, mp = meuPartido(), fama = famaPara(c), seg = seguem(c), partido = mp ? (c.prop ? 0.62 : 0.45) + (c.prop ? 0.38 : 0.55) * Math.min(1.5, fatorPartido(mp)) : 0.72;
  return { pop: Math.exp((pop() - 50) / 15), fama: (0.14 + fama / 62) ** 1.15, traj: (0.82 + seg / 100 * 1.2) * (G.cargo?.id === c.id ? 1.12 : 1), partido, exp: experiencia(c), camp: (1 + camp / 90) * (1 + (p.attr.car - 2) * 0.05) };
}
const nivelPeso = (v, a, b, c, d) => v < a ? -2 : v < b ? -1 : v < c ? 0 : v < d ? 1 : 2;
const PESO_TXT = { '-2': 'atrapalha muito', '-1': 'atrapalha', 0: 'neutro', 1: 'ajuda', 2: 'ajuda muito' };
function motivosEleicao(c) {
  const w = pesosEleicao(c, campMedia()), n = nivelVoto(c), l = [], vit = (G.urnas || []).filter(u => u.g).length;
  l.push(['Sua trajetória', nivelPeso(w.traj, 0.9, 1.05, 1.2, 1.45), seguem(c) < 12 ? 'poucos eleitores fiéis ainda' : `${vit ? pl(vit, 'vitória', 'vitórias') + ' nas urnas, ' : ''}${G.minhasLeis ? pl(G.minhasLeis, 'lei sua', 'leis suas') + ' e ' : ''}o trabalho no cargo`]);
  l.push([n === 'cidade' ? 'Fama na cidade' : n === 'estado' ? 'Fama no estado' : 'Fama no país', nivelPeso(w.fama, 0.45, 0.7, 1, 1.35), n !== 'cidade' && famaPara(c) > G.p.fama[n] + 4 ? 'a sua base mais próxima puxa votos' : 'quanta gente conhece você']);
  l.push(['Popularidade', nivelPeso(w.pop, 0.6, 0.9, 1.25, 1.9), 'quanto gostam de você']);
  if (G.camp) { const m = campMedia(); l.push(['Sua campanha', nivelPeso(m, 15, 40, 75, 110), m < 40 ? 'ainda no começo: visite mais lugares' : 'o que você já conquistou nos lugares']); }
  l.push(['Partido', nivelPeso(w.partido, 0.62, 0.85, 1.02, 1.2), G.p.partido ? `tamanho do ${G.p.partido}` : 'você está sem partido']);
  if (w.exp < 1) l.push(['Etapas puladas', w.exp < 0.7 ? -2 : -1, 'o eleitor estranha quem salta cargos']);
  return l;
}
// previsão honesta antes de se candidatar, supondo uma campanha razoável
function previsao(c) {
  if (c.via !== 'voto' || c.indireta || G.dit || G.regime === 'partido_unico') return null;
  const f = forcaJogador(c, 55), r = c.prop ? f / corteProp(c) : f / (1.12 * G.dif * (0.8 + c.grau * 0.1) * reacaoRivais(c) * 1.5);
  const m = c.prop ? [0.48, 0.63, 0.76] : [0.6, 0.98, 1.13]; // limites ajustados por simulação de carreiras
  return r < m[0] ? ['muito difícil', 'ruim'] : r < m[1] ? ['difícil', 'ruim'] : r < m[2] ? ['disputada', ''] : ['boa', 'bom'];
}

// ---------- escolhas que voltam ----------
const tempoPassou = m => m >= 24 ? `Faz ${Math.floor(m / 12)} anos` : m >= 12 ? 'Faz um ano' : `Faz ${pl(Math.max(2, m), 'mês', 'meses')}`;
const LEMBRA = 'Isso ainda pode voltar.';
// acontecimento: { opção: [volta, chance] }
const ECOS = {
  mala: { 0: ['eco_mala', 80], 2: ['eco_gravou', 75] }, sobrinho: { 0: ['eco_sobrinho', 80] }, aliado: { 0: ['eco_defendeu', 75], 1: ['eco_abandonou', 80] },
  enchente: { 0: ['eco_lama', 75], 2: ['eco_doacoes', 85] }, greve: { 2: ['eco_greve', 75] }, jornalista: { 0: ['eco_jornalista', 65], 1: ['eco_silencio', 80] }, traidor: { 0: ['eco_livro', 70] },
  buraco: { 0: ['eco_buraco', 60] }, fakenews: { 2: ['eco_robos', 80] }, celebridade: { 0: ['eco_celebridade', 60] }, crimebairro: { 2: ['eco_segredo', 80, 14, 48, 3] }, milagreiro: { 0: ['eco_rio', 80], 1: ['eco_fabrica', 75] },
  apadrinha: { 0: ['eco_cacique', 85] }, br_centrao: { 0: ['eco_centrao', 75] }, br_bets: { 2: ['eco_bets', 80] }, br_emendas: { 2: ['eco_emenda', 75] }, pt_doador: { 1: ['eco_doador', 85] },
};
// w é o peso: com a memória cheia, uma lembrança pequena sai para dar lugar a uma importante, nunca o contrário
const MAX_MEM = 16;
function lembrar(ev, min, max, p = {}, w = 1) {
  G.mem ??= []; if (G.mem.some(m => m.ev === ev)) return false;
  if (G.mem.length >= MAX_MEM) { const f = [...G.mem].sort((a, b) => (a.w || 1) - (b.w || 1) || b.em - a.em)[0]; if ((f.w || 1) >= w) return false; G.mem.splice(G.mem.indexOf(f), 1); }
  G.mem.push({ ev, t: G.t, em: G.t + ri(min, max), p, w }); return true;
}
function anotaEscolha(id, i) { const e = ECOS[id]?.[i]; return !!e && chance(e[1]) && lembrar(e[0], e[2] || 14, e[3] || 48, /^gv_/.test(id) ? { cargo: G.cargo?.id } : {}, e[4] || 1); }
function tickMemoria() {
  if (!G.mem?.length || G.fila.length || G.pres || G.exilio || G.fim) return; const i = G.mem.findIndex(m => m.em <= G.t); if (i < 0) return;
  const m = G.mem.splice(i, 1)[0]; if (m.ev === 'eco_lei' && !Object.values(G.leis).some(l => l.includes(m.p.lei))) return; abrir(m.ev, { ...m.p, ha: G.t - m.t });
}
const eco = (tit, txt, op, extra = {}) => ({ dado: () => ({ ha: 26 }), tit: () => tit, txt: p => `${tempoPassou(p.ha)}, ${txt(p)}`, op, ...extra });
const nivelMeu = () => alvoNivel();
Object.assign(EV, {
  eco_lei: eco('A sua lei fez aniversário', p => `entrou em vigor a sua lei "${LEIS[p.lei].n}". Um jornal foi ver o que mudou na vida das pessoas.`, p => [
    ['Mostrar quem foi beneficiado', () => { ganhaFieis(p.nv, 8); ef({ gr: Object.fromEntries(Object.entries(LEIS[p.lei].gr).filter(x => x[1] > 0).map(x => [x[0], 3])) }); return 'Gente comum contando o que mudou. Nenhum discurso seu faria melhor.'; }, 'fortalece seus eleitores fiéis'],
    ['Reconhecer falhas e propor ajustes', () => { ef({ integ: 4, infl: 2 }); ganhaFieis(p.nv, 3); return 'Político admitindo erro virou notícia por si só.'; }]], { dado: () => ({ ha: 20, lei: 'creches', nv: 'cidade' }) }),
  eco_mala: eco('O empreiteiro voltou', () => 'você aceitou o dinheiro dele. Agora ele quer outra obra, sem concorrência, e lembra que guarda tudo.', () => [['Pagar o favor', () => { ef({ din: 200, prov: 12, integ: -4, ind: { integridade: -2 } }); return 'Ele agradeceu e disse "até a próxima". Ele sempre diz isso.'; }, 'ilegal'], ['Mandar embora', () => { if (chance(50)) { ef({ prov: 6, susp: 16 }); return 'No dia seguinte, um vídeo antigo chegou às redações.'; } ef({ estr: 9 }); return 'Ele foi embora em silêncio. É o silêncio que tira o sono.'; }], ['Procurar a Justiça e contar tudo', () => { ef({ prov: -10, susp: 10, integ: 5, pop: -3 }); return 'Vergonha hoje, sono amanhã. O empreiteiro contratou três advogados.'; }]]),
  eco_gravou: eco('A sua gravação deu resultado', () => 'você gravou o empreiteiro. Ele acaba de ser condenado, e o seu nome aparece como quem denunciou.', () => [['Dar entrevista', () => { ef({ integ: 6, pop: 2, fama: 4, nivel: nivelMeu() }); return 'Sem herói e sem drama. Funcionou muito.'; }], ['Deixar a Justiça falar', () => { ef({ integ: 8 }); return 'A sua discrição foi mais comentada do que a sentença.'; }]]),
  eco_sobrinho: eco('O sobrinho virou manchete', () => 'você nomeou o seu sobrinho. Um repórter descobriu que ele quase nunca apareceu para trabalhar.', () => [['Demitir e devolver os salários', () => { ef({ din: -45, integ: 1, estr: 5 }); return 'O Natal em família vai ser mais curto neste ano.'; }], ['Dizer que ele trabalha de casa', () => { ef({ integ: -7, susp: 7, pop: -2 }); ganhaFieis(nivelMeu(), -5); return 'A casa, segundo as fotos, fica na praia.'; }]]),
  eco_defendeu: eco('O aliado que você defendeu', () => 'você ficou ao lado de um aliado em apuros. A Justiça deu a sentença hoje.', () => [['Ouvir o resultado ao lado dele', () => { if (chance(55)) { ef({ infl: 8, integ: 3 }); return 'Inocente. Ele não esqueceu quem ficou, e tem muitos amigos.'; } ef({ integ: -6, pop: -2 }); return 'Culpado. A foto do abraço está em todos os jornais.'; }, 'pode dar muito certo'], ['Manter distância desta vez', () => { ef({ infl: -2 }); return 'Ele viu a cadeira vazia. Você viu a sentença pela TV.'; }]]),
  eco_abandonou: eco('Quem você abandonou voltou', () => 'você largou um aliado na pior hora. Ele foi inocentado, está forte e agora controla uma votação que interessa a você.', () => [['Pedir desculpas pessoalmente', () => { if (chance(35 + G.p.attr.art * 10)) { ef({ infl: 5 }); return 'Ele deixou você esperar duas horas. Depois ofereceu café.'; } ef({ infl: -6, estr: 6 }); return 'Ele ouviu tudo, sorriu e votou contra.'; }], ['Fingir que nada aconteceu', () => { ef({ infl: -7, casa: -3 }); return 'Ele não fingiu. O corredor inteiro ficou sabendo.'; }]]),
  eco_lama: eco('Uma família da enchente', () => 'você entrou na lama para ajudar. Uma família que perdeu tudo reconstruiu a casa e quer você na inauguração.', () => [['Ir, sem câmera', () => { ef({ estr: -10, integ: 4 }); ganhaFieis(nivelMeu(), 7); return 'Alguém filmou mesmo assim. Foi o melhor vídeo da sua carreira.'; }], ['Ir com a equipe de filmagem', () => { ef({ fama: 5, nivel: nivelMeu(), gr: { pobres: 3 } }); ganhaFieis(nivelMeu(), 3); return 'Bonito, bem iluminado e um pouco ensaiado.'; }]]),
  eco_doacoes: eco('Cadê as doações?', () => 'as doações da enchente sumiram. Uma auditoria chegou aos recibos, e um deles tem a sua letra.', () => [['Devolver em silêncio', () => { ef({ din: -80, prov: 4, susp: 6 }); return 'O dinheiro voltou. A pergunta também vai voltar.'; }], ['Culpar um assessor', () => { ef({ integ: -9, prov: 6 }); if (chance(50)) ef({ susp: 14 }); return 'Ele aceitou a culpa por enquanto. Por enquanto.'; }]]),
  eco_greve: eco('Ninguém esqueceu a greve', () => 'você mandou a polícia para cima dos grevistas. Os sindicatos marcaram um ato com a sua foto.', () => [['Receber os líderes', () => { ef({ gr: { trab: 4, serv: 5, mil: -2 } }); return 'Conversa dura e necessária. O ato virou reunião.'; }], ['Dizer que faria de novo', () => { ef({ gr: { mil: 5, emp: 4, trab: -7, serv: -7 } }); return 'Metade aplaudiu. A outra metade dobrou o tamanho do ato.'; }]]),
  eco_jornalista: eco('A jornalista voltou', () => 'você deu a sua versão a uma jornalista, em vez de fugir dela. Agora ela prepara um perfil seu.', () => [['Abrir as portas', () => { ef({ integ: 5, fama: 5, nivel: nivelMeu(), estr: 3 }); return 'Reportagem justa, com dois defeitos seus que são verdade.'; }], ['Responder só por escrito', () => { ef({ fama: 2, nivel: nivelMeu() }); return 'Saiu correta e curta, como as suas respostas.'; }]]),
  eco_silencio: eco('A reportagem que você enterrou', () => 'você comprou o silêncio de um jornal. A jornalista mudou de emprego e levou as anotações.', () => [['Pedir desculpas em público', () => { ef({ integ: -3, pop: -3, susp: 4 }); return 'Doeu menos do que doeria ser descoberto. Um pouco menos.'; }], ['Negar tudo', () => { if (chance(35)) { ef({ estr: 6 }); return 'Faltou uma prova, e a matéria saiu fraca.'; } ef({ integ: -9, susp: 12 }); return 'Ela tinha o comprovante. Claro que tinha.'; }, 'risco alto']]),
  eco_livro: eco('O assessor escreveu um livro', () => 'você demitiu um assessor na hora, diante de todos. O livro dele se chama "Eu estava lá".', () => [['Rir do livro', () => { if (chance(45 + G.p.attr.car * 6)) { ef({ gr: { jovens: 3, media: 2 } }); return 'Você leu um trecho ao vivo, fazendo as vozes. Vendeu mais livro e rendeu mais voto.'; } ef({ pop: -2 }); return 'O capítulo quatro não tinha graça nenhuma.'; }], ['Processar', () => { ef({ din: -25, fama: 2, integ: -1 }); return 'O processo colocou o livro entre os mais vendidos.'; }]]),
  eco_buraco: eco('O buraco reabriu', () => 'você tapou um buraco diante das câmeras. Ele reabriu, maior, e já tem perfil próprio na internet.', () => [['Voltar com asfalto de verdade', () => { ef({ din: -12, gr: { trab: 3, pobres: 3 } }); ganhaFieis('cidade', 4); return 'Desta vez, com engenheiro. O perfil do buraco publicou uma despedida.'; }], ['Seguir o perfil do buraco', () => { ef({ gr: { jovens: 4, media: -2 } }); return 'O buraco seguiu você de volta.'; }]]),
  eco_robos: eco('Rastrearam os robôs', () => 'você pagou robôs para revidar um boato. Uma investigação ligou as contas a uma empresa que recebeu de você.', () => [['Admitir e encerrar o contrato', () => { ef({ integ: -4, susp: 4 }); return 'Os robôs se despediram, todos com a mesma frase.'; }], ['Dizer que foi a agência', () => { ef({ integ: -6, susp: chance(50) ? 12 : 2 }); return 'A agência respondeu com uma nota e um anexo.'; }]]),
  eco_celebridade: eco('A celebridade mudou de assunto', () => 'uma celebridade pediu votos para você. Agora ela está no meio de um escândalo e cita o seu nome como amigo.', () => [['Ser fiel à amizade', () => { ef({ integ: -2, gr: { jovens: 4, relig: -4 } }); return 'Os fãs dela agora são um pouco seus. Os problemas também.'; }], ['Dizer que mal se conhecem', () => { ef({ gr: { jovens: -4 } }); return 'Ela publicou as fotos da viagem que vocês fizeram.'; }]]),
  eco_segredo: eco('O acordo secreto vazou', () => 'você negociou em segredo com criminosos para acalmar um bairro. Alguém gravou a conversa.', () => [['Dizer que foi para salvar vidas', () => { if (chance(35 + G.p.attr.ora * 6)) { ef({ gr: { pobres: 4, mil: -7 }, susp: 6 }); return 'Muita mãe daquele bairro concordou com você.'; } ef({ pop: -5, susp: 14, rabo: 5 }); return 'Os números diziam uma coisa. O áudio dizia outra.'; }], ['Negar a gravação', () => { ef({ susp: 13, integ: -6 }); return 'A perícia levou onze dias para confirmar a sua voz.'; }]]),
  eco_rio: eco('O rio mudou de cor', () => 'você aceitou todas as condições de uma multinacional. O rio atrás da fábrica apareceu alaranjado.', () => [['Multar e exigir limpeza', () => { ef({ gr: { jovens: 5, emp: -5 }, ind: { ambiente: 1 } }); return 'A empresa recorreu, mas os peixes agradeceram.'; }], ['Falar dos empregos', () => { ef({ gr: { jovens: -7, trab: 3 }, ind: { ambiente: -3 } }); return 'Verdade, os empregos existem. O rio também existia.'; }]]),
  eco_fabrica: eco('A fábrica cumpriu o combinado', () => 'você exigiu contrapartidas de uma multinacional. Hoje ela inaugura a escola técnica prometida.', () => [['Discursar na inauguração', () => { ef({ gr: { trab: 5, emp: 3 }, fama: 3, nivel: nivelMeu() }); ganhaFieis(nivelMeu(), 6); return 'Primeira turma, primeiras carteiras assinadas e o seu nome na placa.'; }], ['Dar o palco aos alunos', () => { ef({ integ: 4, gr: { jovens: 5 } }); ganhaFieis(nivelMeu(), 6); return 'O discurso de uma aluna fez o presidente da empresa chorar.'; }]]),
  eco_cacique: eco('O cacique veio cobrar', () => 'você beijou o anel de um cacique da política. Agora ele quer indicar um nome complicado para um cargo.', () => [['Pagar a dívida', () => { ef({ infl: 6, integ: -6, prov: 3 }); return 'Ele sorriu, e o nome complicado já pediu carro oficial.'; }], ['Dizer que a dívida acabou', () => { ef({ infl: -9, integ: 5, rel: -6 }); return 'Portas se fecharam. Você descobriu que algumas nem levavam a lugar nenhum.'; }]]),
  eco_centrao: eco('O centrão trouxe a conta', () => 'você fechou acordo com o centrão. O acordo venceu ontem, e o preço da renovação subiu.', () => [['Renovar', () => { ef({ infl: 6, casa: 5, integ: -5, prov: 3 }); return 'Mais uma diretoria, mais um ano de paz.'; }], ['Encerrar o acordo', () => { ef({ casa: -7, integ: 4, pop: 1 }); return 'Os votos em bloco viraram votos contra, também em bloco.'; }]]),
  eco_bets: eco('A conta das bets chegou', () => 'você aceitou doação de casas de aposta. Uma mãe foi à TV contar que o filho perdeu tudo e citou a sua defesa do setor.', () => [['Encontrar a mãe e mudar de posição', () => { ef({ integ: 2, gr: { relig: 5, pobres: 3 }, infl: -3 }); return 'Você ouviu por duas horas. O setor ligou depois, e você não atendeu.'; }], ['Falar em escolha pessoal', () => { ef({ gr: { relig: -7, pobres: -4 }, integ: -4 }); return 'Frase certa para um debate, errada para uma mãe.'; }]]),
  eco_emenda: eco('Foram ver a obra da emenda', () => 'você usou uma emenda para agradar aliados. Fiscais foram ver a obra e encontraram uma placa e mato.', () => [['Pedir investigação e se afastar dos aliados', () => { ef({ casa: -4, integ: 2, susp: 4 }); return 'Os aliados disseram que a placa ficou muito boa.'; }], ['Dizer que a obra atrasou', () => { ef({ susp: 10, prov: 5, integ: -4 }); return 'O relatório trazia fotos de três anos seguidos do mesmo mato.'; }]]),
  eco_doador: eco('O doador secreto apareceu', () => 'você aceitou dinheiro por fora para o partido. O doador foi preso e quer fazer acordo com a Justiça.', () => [['Contar primeiro', () => { ef({ prov: -6, susp: 9, integ: 1, rel: -8 }); return 'Você chegou uma hora antes dele. No partido, ninguém agradeceu.'; }], ['Torcer pelo silêncio dele', () => { if (chance(45)) { ef({ estr: 9 }); return 'Ele falou de muita gente. Desta vez, não de você.'; } ef({ prov: 14, susp: 14 }); return 'O seu nome está na página nove da delação.'; }, 'risco alto']]),
});
