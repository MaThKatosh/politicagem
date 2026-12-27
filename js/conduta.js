'use strict';
// O que você faz muda o que acontece com você. CONDUTA multiplica o peso de cada acontecimento sorteado; o que não está aqui é puro acaso.

// de 0 a 1: quanto a sua ficha é limpa, quanto é suja, quanto você falta e quanto deixa de cumprir
const fichaBoa = () => clamp((G.p.integ - 48) / 32 - G.p.susp / 45 - G.p.prov / 55 - G.p.rabo / 50, 0, 1);
const sujo = () => clamp((45 - G.p.integ) / 70 + G.p.susp / 90 + G.p.prov / 75 + G.p.rabo / 90 + Math.max(0, tent().sim - tent().nao) * 0.05, 0, 1);
const faltoso = () => G.cargo && !G.dit ? clamp((52 - (G.trab ?? 60)) / 32, 0, 1) : 0;
const caloteiro = () => clamp((G.quebra || 0) / 2, 0, 1);
const governoMal = k => ehExec() ? clamp((52 - G.ent[meuNivel()].ind[k]) / 28, 0, 1.2) : 0;
const euFiz = (...l) => (G.obra || []).some(x => l.includes(x.lei)) || G.projs.some(x => x.autor === 'eu' && l.includes(x.lei));
const pauta = (...l) => 0.7 + (euFiz(...l) ? 2 : 0);

const CONDUTA = {
  audio: () => 0.15 + (1 - fichaBoa()) * 0.75 + sujo() * 1.8,
  mala: () => 0.5 + fichaBoa() * 0.8 + sujo() * 1.9, sobrinho: () => 0.5 + fichaBoa() * 0.9 + sujo() * 1.3, pt_doador: () => 0.5 + fichaBoa() * 0.8 + sujo() * 1.9,
  jornalista: () => 0.6 + sujo() * 2.6, traidor: () => 0.35 + sujo() * 2.4, rival_ameaca: () => 0.8 + sujo() * 2, crime_cobra: () => 1 + sujo(),
  aliado: () => 0.6 + sujo() * 1.6, fakenews: () => 0.5 + G.p.fama[alvoNivel()] / 60 + fichaBoa() * 0.4, celebridade: () => 0.5 + clamp((pop() - 45) / 25, 0, 1) + fichaBoa() * 0.7 + sujo() * 0.4,
  apadrinha: () => 0.5 + G.p.infl / 45 + sujo() * 0.8, br_centrao: () => 0.4 + G.p.infl / 70 + sujo() * 1.5 - fichaBoa() * 0.1, br_cpi: () => 0.5 + fichaBoa() * 1.2 + sujo() * 1.8, br_emendas: () => 0.6 + fichaBoa() * 0.7 + sujo() * 1.2,
  crimebairro: () => 0.6 + governoMal('seguranca') * 1.8, greve: () => 0.4 + governoMal('emprego') + governoMal('igualdade') + governoMal('contas'), buraco: () => 0.6 + governoMal('infra') * 1.8,
  desertor: () => 0.6 + caloteiro() * 1.8, pt_alas_briga: () => 0.7 + caloteiro() + Math.min(2, G.trocas || 0) * 0.5, pt_desafio: () => 0.7 + caloteiro() * 1.5 + Math.min(2, G.trocas || 0) * 0.6,
  br_maioridade: () => pauta('presidio', 'antifaccao'), br_escala: () => pauta('trabalhista', 'salario'), br_ia: () => pauta('redes', 'imprensa', 'ciencia'), br_oito: () => pauta('anistia'), br_bets: () => pauta('corrupcao'),
  br_ajuste: () => pauta('teto', 'previdencia', 'mordomia'), br_pecado: () => pauta('tributaria', 'fortunas'), br_policia: () => pauta('guarda', 'corporais'), br_tarifa: () => pauta('passe'),
};
const pesoConduta = id => CONDUTA[id] ? clamp(CONDUTA[id](), 0.1, 4) : 1;

const combina = id => /^ct_/.test(id) || !!CONDUTA[id] && id !== 'audio' && CONDUTA[id]() >= 1.45;

// ---------- acontecimentos antigos que agora combinam com o personagem ----------
const versao = (id, f) => { const e = EV[id], v = { ...e }; f(e, v); }; // e muda; v guarda o original
versao('audio', (e, v) => {
  const REAIS = [() => v.txt(), () => `No grupo da família de um assessor apareceu a sua voz: ${cit('promete tudo, depois a gente vê')}.`, () => `O microfone ficou ligado depois da entrevista. Deu para ouvir você chamar o bairro inteiro de ${cit('fim do mundo')}.`, () => `Uma mensagem sua, enviada para o grupo errado, diz que o eleitor ${cit('esquece até sexta')}.`];
  const FALSOS = [() => 'Circula um áudio seu xingando aposentados. A voz é igual. Você nunca disse aquilo, e a gravação foi feita por computador.', () => `Cortaram a sua frase no meio. Você disse ${cit('não dá para dizer que o povo é bobo')}. Publicaram ${cit('o povo é bobo')}.`, () => `Uma gravação mostra você ${cit('combinando valores')}. Eram os valores da festa junina da escola.`];
  Object.assign(e, { cd: 40, dado: () => { const f = chance(15 + fichaBoa() * 80 - sujo() * 30), l = f ? FALSOS : REAIS; G.flags.audio = ((G.flags.audio ?? ri(0, 5)) + 1) % 12; return { f, i: G.flags.audio % l.length }; },
    tit: p => p?.f ? 'Um áudio que não é bem assim' : 'Áudio vazado', txt: p => (p?.f ? FALSOS : REAIS)[p?.i || 0](),
    op: p => !p?.f ? v.op() : [
      ['Mostrar a gravação inteira', () => { ef({ integ: 2, estr: 5, gr: { media: 2 } }); return 'Quarenta minutos sem corte. Sete pessoas ouviram tudo, e contaram às outras.'; }, 'mostra honestidade; cansa'],
      ['Processar quem publicou', () => { ef({ infl: 2, pop: -0.7, gr: { media: -2 } }); return 'O juiz mandou tirar do ar. A pressa em tirar também virou notícia.'; }, 'ganha respeito nos bastidores; a imprensa não gosta'],
      ['Não responder', () => { const ok = chance(50 + fichaBoa() * 30); ef(ok ? { estr: -2 } : { pop: -3, integ: -3 }); return ok ? 'Quem conhece você não acreditou.' : 'O silêncio foi lido como confissão.'; }, 'não dá trabalho; pode colar']] });
});
versao('mala', (e, v) => {
  const vl = p => Math.round((p?.v || 70) * ESCALA_MALA[meuNivel()]);
  Object.assign(e, { dado: () => ({ v: Math.round(70 * (1 + sujo() * 0.8)), t: fichaBoa() > 0.55 }), txt: p => `${p?.t ? 'Dizem que você nunca aceitou nada, e ele quis conferir. ' : sujo() > 0.5 ? 'Ele nem fez rodeios: disseram que com você é fácil. ' : ''}Ele quer vencer uma licitação e fala por parábolas. Na mesa, um catálogo de relógios e um número escrito no guardanapo: ${din(vl(p))}.`,
    op: p => { const o = v.op(); o[0] = ['Aceitar', () => { ef({ cx2: vl(p), prov: 13, integ: -6 }); G.flags.divida = (G.flags.divida || 0) + 1; return 'O guardanapo foi mastigado e engolido. Por garantia.'; }, 'Corrupção']; if (p?.t) o[1] = ['Recusar', () => { ef({ integ: 4, infl: -1 }); return 'Ele pediu a conta e avisou os outros: com você, não adianta.'; }]; return o; } });
});
const ESCALA_MALA = { cidade: 1, estado: 5, nacao: 16 }; // o tamanho do suborno segue o tamanho do governo, não o preço das ações
versao('aliado', (e, v) => Object.assign(e, { dado: () => ({ ...v.dado(), inoc: chance(fichaBoa() * 75) }),
  txt: p => p?.inoc ? `${pes(p.id)?.n || 'Um colega'} foi acusado de um desvio e jura que é engano. Pede que você diga isso em público.`.replace('foi acusado', `foi ${pes(p.id)?.g === 'f' ? 'acusada' : 'acusado'}`) : v.txt(p),
  op: p => { const o = v.op(p); if (!p?.inoc) return o; const x = pes(p.id) || { n: 'O colega' }; o[0] = ['Defender', () => { x.rel = clamp((x.rel || 40) + 28); ef({ integ: 2, infl: 3, estr: 5 }); return `Era engano mesmo. ${x.n} não vai esquecer quem falou primeiro.`; }, 'ganha um aliado; você empresta o seu nome']; o[1] = ['Abandonar', () => { x.rel = 5; ef({ infl: -3, estr: -2 }); return `Duas semanas depois, ${x.n} provou que era engano. Ninguém lembra da prova, só da sua frase.`; }, 'você se protege; perde um aliado']; return o; } }));
versao('fakenews', (e, v) => Object.assign(e, { op: p => { const o = v.op(p); o[0] = ['Desmentir com humor', () => { const ok = chance(28 + fichaBoa() * 30 - sujo() * 15 + G.p.attr.car * 9); ef(ok ? { pop: 2, fama: 5 } : { pop: -3 }); return ok ? 'Seu vídeo assando picanha com três cachorros resolveu.' : 'Explicaram a piada. Morreu a piada.'; }, fichaBoa() > 0.5 ? 'quem conhece você tende a acreditar' : 'pode virar piada contra você']; return o; } }));
versao('celebridade', (e, v) => Object.assign(e, { dado: () => ({ x: chance(sujo() * 90) }), tit: p => p?.x ? 'Ela mudou de ideia' : v.tit(), txt: p => p?.x ? 'Uma estrela da música ia declarar apoio a você. Leu as notícias da semana e cancelou, com uma nota de quatro linhas.' : v.txt(),
  op: p => p?.x ? [['Dizer que entende', () => { ef({ integ: 1, fama: -2 }); return 'Foi a frase mais simpática da sua semana.'; }, 'pega bem; o assunto encolhe'], ['Reclamar em público', () => { ef({ fama: 4, gr: { jovens: -5 } }); return 'Os fãs dela são oito milhões. Todos responderam.'; }, 'chama atenção; irrita os jovens']] : v.op(p) }));
versao('br_cpi', (e, v) => Object.assign(e, { dado: () => ({ m: sujo() > 0.42 ? 'alvo' : fichaBoa() > 0.5 ? 'juiz' : '' }), txt: p => p?.m === 'alvo' ? 'A comissão quer ouvir você, e não é como convidado de honra. A transmissão é ao vivo, e os senadores ensaiam no espelho.' : p?.m === 'juiz' ? 'Chamaram você para a comissão por causa da sua fama de gente séria. Transmissão ao vivo e pressão de todo lado.' : v.txt(),
  op: p => p?.m !== 'alvo' ? v.op(p) : [
    ['Responder a tudo', () => { const ok = chance(62 - G.p.prov + G.p.attr.ora * 6); ef(ok ? { integ: 4, susp: 3, estr: 12 } : { susp: 16, pop: -3, estr: 12 }); return ok ? 'Seis horas de perguntas. Você saiu de pé.' : 'Na quarta hora, você contradisse a segunda.'; }, 'pode limpar o seu nome; se escorregar, piora'],
    ['Ficar em silêncio', () => { ef({ susp: 6, pop: -3, integ: -3 }); return `Vinte e nove vezes ${cit('nada a declarar')}. Virou música.`; }, 'não produz prova; o povo não gosta'],
    ['Trabalhar para enterrar a comissão', () => { ef({ infl: -6, casa: -2, integ: -4 }); return 'Terminou em pizza. Você pagou a conta.'; }, 'gasta influência; pega mal']] }));

// ---------- acontecimentos novos, que só aparecem para quem fez por merecer ----------
const semPrisao = () => !G.pres && !G.exilio && !G.dit;
Object.assign(EV, {
  ct_premio: { peso: 14, cd: 60, cena: 'plenario', cond: () => semPrisao() && G.cargo && fichaBoa() > 0.6, tit: () => 'Prêmio de transparência', txt: () => 'Uma associação de auditores quer dar a você o prêmio do ano. O troféu é uma lupa. Os seus colegas não acharam graça.', op: () => [
    ['Receber com festa', () => { ef({ fama: 4, integ: 2, gr: { media: 3 }, casa: -4, infl: -2 }); return 'Discurso bonito. Na volta, ninguém guardou lugar para você no elevador.'; }, 'agrada à classe média; irrita os colegas'],
    ['Dividir com os servidores', () => { ef({ integ: 2, gr: { serv: 5 }, fama: 1 }); return 'A lupa está na recepção. Usam para ler contrato.'; }, 'agrada aos servidores; você aparece menos'],
    ['Recusar em silêncio', () => { ef({ infl: 3, casa: 2 }); return 'Os colegas respiraram. O troféu voltou pelo correio.'; }, 'agrada aos colegas; ninguém fica sabendo']] },
  ct_aula: { peso: 13, cd: 60, cena: 'cafe', cond: () => semPrisao() && fichaBoa() > 0.55, tit: () => 'Um convite para dar aula', txt: () => 'Uma universidade quer que você conte a estudantes como é fazer política sem se sujar. São duzentos lugares e perguntas sem combinar.', op: () => [
    ['Contar também os erros', () => { ef({ gr: { jovens: 5 }, estr: 4, rel: -2 }); ganhaFieis(alvoNivel(), 1.5); return 'Aplaudiram os erros. O partido leu a transcrição com menos entusiasmo.'; }, 'agrada aos jovens; o partido não gosta'],
    ['Falar só do que deu certo', () => { ef({ fama: 3, gr: { jovens: -2 }, rel: 2 }); return 'Slides bonitos. Alguém perguntou se tinha um que falasse a verdade.'; }, 'agrada ao partido; os jovens percebem'],
    ['Mandar um assessor', () => { ef({ estr: -4, gr: { jovens: -1 } }); return 'Ele foi muito bem. Já pediu aumento.'; }, 'você descansa; decepciona os jovens']] },
  ct_assessor: { peso: 12, cd: 50, cena: 'gabinete', cond: () => semPrisao() && G.cargo && fichaBoa() > 0.5, tit: () => 'Um servidor confia em você', txt: () => 'Um funcionário antigo traz uma pasta. Alguém do governo assina compras que nunca chegaram. Ele contou a você porque não confia em mais ninguém.', op: () => [
    ['Levar à Justiça com ele', () => { ef({ integ: 4, infl: -4, casa: -3, gr: { serv: 4 } }); return 'A compra era de dois mil grampeadores. Acharam um.'; }, 'protege os servidores; irrita gente poderosa'],
    ['Resolver por dentro', () => { ef({ infl: 3, integ: -2 }); return 'O assinante mudou de setor. O funcionário antigo ficou olhando.'; }, 'mantém a paz; decepciona quem confiou'],
    ['Pedir mais provas', () => { ef({ estr: 3, gr: { serv: -1 } }); return 'Ele voltou com outra pasta. E com menos esperança.'; }, 'evita um erro; o servidor desanima']] },
  ct_testemunha: { peso: 14, cd: 50, cena: 'noite', cond: () => semPrisao() && G.p.prov > 20 && sujo() > 0.4, tit: () => 'A testemunha arrependida', txt: () => 'Alguém que carregou envelopes para você quer contar tudo. Antes, marcou um café. Pediu descafeinado: anda sem dormir.', op: () => [
    ['Pagar um advogado para a pessoa', () => { ef({ din: -doBolso(20), prov: 3, susp: -5 }); return 'O advogado é ótimo. É também o seu.'; }, 'esfria o caso; deixa rastro e custa dinheiro'],
    ['Dizer que conte a verdade', () => { ef({ susp: 14, prov: -6, integ: 6, estr: -4 }); return 'A pessoa chorou. Você quase.'; }, 'alivia a consciência; o processo anda'],
    ['Ameaçar', () => { ef({ susp: 8, prov: 10, integ: -8 }); return 'O café foi gravado. O descafeinado também.'; }, 'ilegal, deixa provas']] },
  ct_documentos: { peso: 13, cd: 50, cena: 'noite', cond: () => semPrisao() && G.p.prov > 14 && sujo() > 0.35, tit: () => 'Um amigo e uma mala de papéis', txt: () => 'Um velho amigo oferece ajuda: tem um sítio, um tonel e muita lenha. Os seus papéis caberiam direitinho.', op: () => [
    ['Entregar os papéis a ele', () => { const ok = chance(60); ef(ok ? { prov: -14, integ: -3 } : { prov: 10, susp: 12, integ: -4 }); return ok ? 'A fumaça foi vista de longe. Disseram que era pamonha.' : 'O amigo guardou cópias. Amigo também se arrepende.'; }, 'ilegal; pode sumir com as provas ou dobrar'],
    ['Agradecer e ficar com tudo', () => { ef({ estr: 6 }); return 'As caixas continuam no mesmo lugar, olhando para você.'; }, 'não piora nada; tira o sono'],
    ['Perguntar por que ele tem tanta prática', () => { ef({ infl: 2, rabo: 3 }); return 'A história durou três horas e envolveu dois governadores.'; }, 'ganha uma informação; você fica devendo']] },
  ct_porta: { peso: 12, cd: 40, cena: 'protesto', cond: () => semPrisao() && sujo() > 0.45 && G.p.susp > 20, tit: () => 'Panelas na sua porta', txt: () => 'Trinta vizinhos com panelas, um cartaz com a sua foto e um menino vendendo pipoca. Querem explicações.', op: () => [
    ['Descer e conversar', () => { const ok = chance(35 + G.p.attr.car * 8); ef(ok ? { integ: 4, estr: 8 } : { pop: -3, estr: 8 }); return ok ? 'Não convenceu, mas pararam de bater.' : 'Uma panela é mais alta do que qualquer argumento.'; }, 'pode acalmar; pode virar vídeo'],
    ['Sair pela garagem', () => { ef({ pop: -2, estr: -3 }); return 'O menino da pipoca acenou.'; }, 'evita a briga; pega mal'],
    ['Chamar a polícia', () => { ef({ gr: { mil: 2, jovens: -5, media: -2 } }); return 'Levaram duas panelas como prova.'; }, 'agrada a quem gosta de ordem; irrita os jovens']] },
  ct_cadeira: { peso: 20, cd: 60, cena: 'plenario', cond: () => semPrisao() && G.cargo && faltoso() > 0.25, tit: () => 'A cadeira vazia', txt: () => 'Fotografaram a sua cadeira por trinta dias seguidos. Ela já tem perfil na internet, e mais seguidores do que você.', op: () => [
    ['Pedir desculpas e voltar ao trabalho', () => { G.trab = clamp((G.trab ?? 60) + 12); ef({ integ: 2, estr: 8, pop: -1 }); return 'Você sentou. A cadeira perdeu metade da graça.'; }, 'recupera respeito; cansa'],
    ['Dizer que trabalhava na rua', () => { const ok = chance(45); ef(ok ? { pop: 1 } : { integ: -5 }); return ok ? 'Havia uma foto sua na rua. Uma.' : 'Pediram a agenda. A agenda também estava vazia.'; }, 'pode colar; pode piorar'],
    ['Posar abraçando a cadeira', () => { ef({ fama: 5, gr: { jovens: 3, media: -4 } }); return 'Engraçado para quem não esperava nada de você.'; }, 'agrada aos jovens; irrita a classe média']] },
  ct_mural: { peso: 20, cd: 30, cena: 'rua', cond: () => semPrisao() && (G.quebra || 0) >= 0.7, tit: () => 'O mural das promessas', txt: () => `Pintaram um muro com o que você prometeu${G.ultQuebra ? `. No meio, em letra grande: ${cit(G.ultQuebra)}` : ''}. Sobrou espaço para as próximas.`, op: () => [
    ['Ir até lá e assinar embaixo', () => { G.quebra = Math.max(0, (G.quebra || 0) - 0.3); ef({ integ: 3, pop: -1.5 }); return 'Você assinou. Alguém escreveu ao lado: “visto”.'; }, 'recupera confiança; lembra a todos da promessa'],
    ['Culpar quem não deixou', () => { ef({ casa: -4, pop: 0.7 }); return 'Os colegas também sabem pintar muro.'; }, 'alivia com o povo; irrita os colegas'],
    ['Mandar pintar de branco', () => { ef({ integ: -4, estr: -3 }); return 'No dia seguinte: “e pintar muro, prometeu?”'; }, 'o muro some; a história não']] },
});
