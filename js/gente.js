'use strict';
// Pessoas inventadas que caminham com você (G.elenco) e a sua família (G.fam). Cada uma tem laço (0 a 100) e lembra do que você fez.

const PAPEIS = {
  padrinho: { n: ['Seu padrinho político', 'Sua madrinha política'], id: [62, 70], l: 52, d: 'Abriu as primeiras portas para você.' },
  assessor: { n: ['Seu assessor de sempre', 'Sua assessora de sempre'], id: [30, 42], l: 66, d: 'Está com você desde antes de tudo.' },
  aposta: { n: ['Sua aposta para o futuro', 'Sua aposta para o futuro'], id: [23, 29], l: 50, d: 'Jovem, com talento e com pressa.' },
  reporter: { n: ['O repórter que segue você', 'A repórter que segue você'], id: [27, 38], l: 45, d: 'Escreve sobre a sua carreira desde o começo.' },
};
function criarPessoaje(k) { const x = pessoa({ p: null }), a = PAPEIS[k]; return { papel: k, n: x.n, g: x.g, v: x.v, idade: ri(...a.id), laco: a.l + ri(-6, 6), mem: [], fez: [], t: G.t }; }
function elenco() { if (!G.elenco) { G.elenco = {}; for (const k in PAPEIS) G.elenco[k] = criarPessoaje(k); } return G.elenco; }
const lacoTxt = v => v >= 75 ? ['faria tudo por você', 'bom'] : v >= 55 ? ['confia em você', 'bom'] : v >= 35 ? ['está em dúvida', ''] : v >= 18 ? ['anda magoad', 'ruim'] : ['não perdoa você', 'ruim'];
const lacoDe = x => { const [t, c] = lacoTxt(x.laco); return [t === 'anda magoad' ? t + (x.g === 'f' ? 'a' : 'o') : t, c]; };
// k: papel do elenco, 'par', 'filho' (o da cena) ou 'casa' (todos)
function laco(k, v, p = {}) {
  const f = G.fam, muda = x => { if (x) x.laco = clamp(x.laco + v * (v > 0 ? clamp((100 - x.laco) / 55, 0.15, 1.1) : 1)); };
  if (k === 'casa') { muda(f?.par); f?.filhos.forEach(muda); if (f) chip('Família', v); } else if (k === 'par') { muda(f?.par); if (f?.par) chip(f.par.n, v); } else if (k === 'filho') { const x = f?.filhos.find(y => y.id === p.f); muda(x); if (x) chip(x.n, v); } else { const x = elenco()[k]; muda(x); if (x) chip(x.n, v); }
}
function lembraDe(p, t, lc) { const x = p.papel && G.elenco?.[p.papel]; if (!x) return; x.mem.unshift({ t: G.t, x: t, bom: (lc?.[p.papel] ?? 0) >= 0 }); if (x.mem.length > 5) x.mem.length = 5; }

// ---------- cenas do elenco: cada uma acontece uma vez por pessoa ----------
const cenaGe = (papel, ord, tit, txt, ops, cond) => ({ papel, ord, cond2: cond, dado: () => pGe(papel), tit: () => tit, txt: p => falaDe(txt, p), op: p => ops.map(([l, e, t, r, mem]) => opDec([l, mem ? { ...e, mem } : e, t, r], p)) });
const pGe = k => { const x = elenco()[k] || (G.elenco[k] = criarPessoaje(k)); return { papel: k, n: x.n, g: x.g }; };
const sai = k => { G.saiu ??= {}; G.saiu[k] = G.t; delete G.elenco[k]; };
Object.assign(EV, {
  ge_pad1: cenaGe('padrinho', 1, 'Um conselho e um pedido', '{n} convida você para um café. “Eu coloco você nos lugares certos. Um dia, vou pedir uma coisa.”', [
    ['Aceitar', { infl: 7, lc: { padrinho: 10 } }, 'As portas abriram antes de você bater.', null, 'você aceitou a ajuda sem perguntar o preço'],
    ['Perguntar o que é', { infl: 3, integ: 2, lc: { padrinho: 2 } }, '“Se eu contasse, não seria um favor.”', null, 'você quis saber o preço antes'],
    ['Agradecer e seguir por conta própria', { integ: 4, lc: { padrinho: -12 } }, '{Ele|Ela} pagou o café e riu. “Vai demorar mais.”', null, 'você recusou a ajuda']]),
  ge_pad2: cenaGe('padrinho', 2, 'O dia do favor', '{n} voltou. Quer um cargo para o genro, que {ele|ela} mesm{o|a} chama de “limitado”.', [
    ['Dar o cargo', { infl: 4, integ: -4, prov: 2, lc: { padrinho: 14 } }, 'O genro chegou às onze e perguntou do almoço.', null, 'você deu emprego ao genro'],
    ['Oferecer um curso e uma prova', { integ: 2, lc: { padrinho: -4 } }, 'O genro passou em trigésimo nono. Eram quarenta.', null, 'você fez o genro passar por uma prova'],
    ['Dizer não', { integ: 5, infl: -5, lc: { padrinho: -20 } }, '“Então eu me enganei com você.” Desligou sem gritar.', null, 'você negou o único favor que {ele|ela} pediu']], () => !!G.cargo),
  ge_pad3: cenaGe('padrinho', 3, 'O escândalo de quem ajudou você', 'Os jornais acharam uma história antiga e feia sobre {n}. Os microfones querem a sua opinião.', [
    ['Ficar ao lado {dele|dela}', { integ: -4, infl: 4, lc: { padrinho: 20 } }, '{Ele|Ela} viu a entrevista no hospital e pediu para passar de novo.', [35, { integ: -7, pop: -2, lc: { padrinho: 18 } }, 'Era tudo verdade, e tinha mais.'], 'você ficou do lado {dele|dela} quando todos saíram'],
    ['Dizer que a lei vale para todos', { integ: 4, lc: { padrinho: -16 } }, 'Frase certa, voz trêmula.', null, 'você deixou {ele|ela} sozinh{o|a} na pior semana'],
    ['Sair pelos fundos', { estr: 4, integ: -1, lc: { padrinho: -8 } }, 'Havia um repórter nos fundos também.', null, 'você fugiu da pergunta sobre {ele|ela}']], () => grau() >= 2),
  ge_pad4: { ...cenaGe('padrinho', 4, 'A última visita', '{n} está no hospital. Pediu para ver você, sem assessor e sem telefone.', [
    ['Passar a tarde lá', { estr: -8, fi: 4, lc: { reporter: 2 } }, '{Ele|Ela} contou os próprios erros, um por um. “Esses, você não precisa repetir.” Morreu na sexta-feira. No velório, muita gente apertou a sua mão com força.'],
    ['Passar rápido, entre duas reuniões', { infl: 4 }, 'Vinte minutos. {Ele|Ela} entendeu, e talvez isso seja o pior. Morreu na sexta-feira.'],
    ['Mandar flores', { estr: 8, infl: -2 }, 'As flores chegaram depois da notícia. O cartão estava com o nome errado.']], () => elenco().padrinho?.idade >= 69 || G.t - (elenco().padrinho?.t ?? G.t) > 96), fim: 'padrinho' },
  ge_ass1: cenaGe('assessor', 1, 'Dívida de hospital', '{n} não pediu nada, mas alguém contou: a mãe {dele|dela} precisa operar, e o dinheiro não dá.', [
    ['Pagar do seu bolso', { din: -30, lc: { assessor: 22 } }, 'A operação foi um sucesso. {Ele|Ela} chegou no dia seguinte antes de todo mundo.', null, 'você pagou a cirurgia da mãe {dele|dela}'],
    ['Conseguir um hospital por telefone', { infl: 1, integ: -3, lc: { assessor: 16 } }, 'A vaga apareceu em uma hora. Alguém na fila esperou mais um pouco.', null, 'você furou a fila para salvar a mãe {dele|dela}'],
    ['Dar uns dias de folga', { lc: { assessor: 2 } }, '{Ele|Ela} agradeceu e vendeu o carro.', null, 'você deu folga quando {ele|ela} precisava de ajuda']]),
  ge_ass2: cenaGe('assessor', 2, 'O erro que ninguém viu', 'Foi {n} quem preencheu errado uma prestação de contas. Se descobrirem, o culpado será você.', [
    ['Corrigir e assumir em público', { integ: 5, susp: 3, lc: { assessor: 14 } }, 'Virou nota pequena. {Ele|Ela} chorou no estacionamento.', null, 'você assumiu um erro que era {dele|dela}'],
    ['Corrigir em silêncio', { lc: { assessor: 6 } }, 'Ninguém percebeu.', [35, { susp: 8, integ: -3 }, 'Alguém percebeu, e perguntou por que o silêncio.'], 'você resolveu o erro sem expor ninguém'],
    ['Entregar o nome {dele|dela}', { integ: 1, lc: { assessor: -26 } }, '{Ele|Ela} leu o próprio nome no jornal, na mesa ao lado da sua.', null, 'você entregou o nome {dele|dela} aos jornais']], () => !!G.cargo),
  ge_ass3: cenaGe('assessor', 3, 'Proposta do outro lado', 'Um adversário ofereceu a {n} o dobro do salário. {Ele|Ela} contou antes de responder.', [
    ['Cobrir a proposta', { din: -40, lc: { assessor: 12 } }, 'Ficou, com uma caneca nova.', null, 'você brigou para {ele|ela} ficar'],
    ['Pedir que fique, pela amizade', { lc: { assessor: 4 } }, 'Ficou.', [35, { lc: { assessor: -14 }, estr: 5 }, 'Ficou três semanas. Amizade não paga aluguel.'], 'você pediu que ficasse sem oferecer nada'],
    ['Dizer que a decisão é {dele|dela}', { lc: { assessor: -3 }, integ: 1 }, '{Ele|Ela} esperava outra frase.', null, 'você não insistiu para {ele|ela} ficar']], () => (G.elenco.assessor?.t ?? G.t) < G.t - 20),
  ge_ass4: cenaGe('assessor', 4, '“Eu preciso dizer uma coisa”', '{n} fecha a porta. “Você mudou. Antes, você respondia as cartas.”', [
    ['Ouvir até o fim', { integ: 3, estr: 3, fi: 4, lc: { assessor: 12 } }, 'Doeu. Na segunda-feira, você respondeu onze cartas.', null, 'você ouviu uma verdade difícil'],
    ['Explicar que agora é diferente', { lc: { assessor: -6 } }, '“É isso que eu estou dizendo.”', null, 'você disse que o cargo mudou tudo'],
    ['Mandar voltar ao trabalho', { lc: { assessor: -18 }, estr: -2 }, '{Ele|Ela} voltou. Nunca mais fechou a porta.', null, 'você calou {ele|ela}']], () => grau() >= 3),
  ge_ap1: cenaGe('aposta', 1, 'Alguém com pressa', '{n} tem {idade}, organizou sozinh{o|a} um abaixo-assinado de vinte mil nomes e quer trabalhar com você.'.replace('{idade}', 'vinte e poucos anos'), [
    ['Dar uma tarefa importante', { lc: { aposta: 14 }, gr: { jovens: 2 } }, 'Entregou antes do prazo, com sugestões.', null, 'você confiou {nele|nela} desde o primeiro dia'],
    ['Começar pelo cafezinho', { lc: { aposta: -4 } }, 'Serviu o café, anotou tudo e aprendeu o nome de todos.', null, 'você mandou {ele|ela} servir café'],
    ['Dizer que não há vaga', { lc: { aposta: -14 } }, '“Eu volto”, disse. Não parecia uma promessa.', null, 'você fechou a porta na primeira vez']]),
  ge_ap2: cenaGe('aposta', 2, 'A ideia era de quem?', 'O seu projeto mais elogiado do ano foi escrito por {n}. Um jornal quer saber de onde veio a ideia.', [
    ['Dizer o nome {dele|dela}', { integ: 3, lc: { aposta: 20 }, gr: { jovens: 3 } }, 'A foto saiu com os dois. A mãe {dele|dela} comprou nove jornais.', null, 'você deu o crédito a quem merecia'],
    ['Dizer que foi trabalho de equipe', { lc: { aposta: -4 } }, 'Correto, e vago.', null, 'você escondeu {ele|ela} atrás da palavra equipe'],
    ['Ficar com o mérito', { fama: 4, lc: { aposta: -22 } }, '{Ele|Ela} leu a matéria em silêncio e salvou uma cópia.', null, 'você ficou com a ideia {dele|dela}']], () => !!G.cargo),
  ge_ap3: cenaGe('aposta', 3, 'Querendo voar', '{n} quer disputar uma eleição e pede o seu apoio. É talento de verdade, e é também concorrência.', [
    ['Apoiar e ensinar tudo', { infl: -2, lc: { aposta: 22 }, gr: { jovens: 3 }, fi: 3 }, 'Ganhou. No discurso, o primeiro nome foi o seu.', null, 'você ensinou tudo o que sabia'],
    ['Pedir que espere quatro anos', { lc: { aposta: -8 } }, '“Quatro anos”, repetiu {ele|ela}, como quem decora uma data.', null, 'você pediu paciência'],
    ['Trabalhar contra, nos bastidores', { infl: 3, integ: -3, lc: { aposta: -30 } }, 'Perdeu por pouco.', [50, { integ: -4, infl: -3, lc: { aposta: -34 } }, 'Ganhou mesmo assim, e descobriu quem atrapalhou.'], 'você trabalhou contra a primeira eleição {dele|dela}']], () => (G.elenco.aposta?.t ?? G.t) < G.t - 24),
  ge_ap4: cenaGe('aposta', 4, 'Mais popular que você', 'Uma pesquisa mostra que {n} já é mais querid{o|a} do que você entre os jovens. O partido notou.', [
    ['Comemorar em público', { integ: 3, lc: { aposta: 14 }, gr: { jovens: 4 } }, 'Dividir o palco deixou os dois maiores.', null, 'você comemorou o sucesso {dele|dela}'],
    ['Dar uma missão longe daqui', { lc: { aposta: -14 }, infl: 2 }, 'Uma missão importante, a dois mil quilômetros.', null, 'você mandou {ele|ela} para longe'],
    ['Preparar {ele|ela} para continuar o seu trabalho', { lc: { aposta: 20 }, estr: -4 }, 'Pela primeira vez, você pensou em parar sem sentir medo.', null, 'você disse que {ele|ela} continuaria o seu trabalho']], () => grau() >= 3 && (G.elenco.aposta?.t ?? G.t) < G.t - 60),
  ge_rep1: cenaGe('reporter', 1, 'A primeira entrevista', '{n} é a única pessoa da imprensa no seu evento. Pergunta: “Por que alguém confiaria em você?”', [
    ['Responder com sinceridade', { integ: 3, lc: { reporter: 12 } }, 'Saiu em um canto de página. Foi recortado por quatro pessoas.', null, 'você respondeu sem ensaiar'],
    ['Usar a frase pronta', { fama: 2, lc: { reporter: -3 } }, '{Ele|Ela} parou de anotar na metade.', null, 'você repetiu uma frase pronta'],
    ['Perguntar por que {ele|ela} confiaria', { lc: { reporter: 7 }, gr: { jovens: 1 } }, '“Ainda não confio.” Riram os dois.', null, 'você devolveu a pergunta com bom humor']]),
  ge_rep2: cenaGe('reporter', 2, 'Uma informação antes da hora', '{n} descobriu uma coisa verdadeira e ruim sobre a sua equipe. Dá a você um dia para responder.', [
    ['Confirmar e explicar', { integ: 4, susp: 3, lc: { reporter: 16 } }, 'A matéria saiu dura e justa. Durou um dia.', null, 'você confirmou uma verdade que doía'],
    ['Pedir que não publique', { integ: -2, lc: { reporter: -10 } }, 'Publicou, com o seu pedido no terceiro parágrafo.', null, 'você pediu para esconder uma notícia'],
    ['Ligar para o dono do jornal', { integ: -5, infl: -1, lc: { reporter: -26 } }, 'A matéria sumiu.', [50, { integ: -7, susp: 9, lc: { reporter: -26 } }, 'A matéria saiu em outro jornal, com o telefonema.'], 'você tentou tirar o emprego {dele|dela}']], () => !!G.cargo),
  ge_rep3: cenaGe('reporter', 3, 'Ameaças', '{n} recebeu uma bala dentro de um envelope. A matéria era sobre gente perigosa, não sobre você.', [
    ['Pedir proteção para {ele|ela}', { integ: 4, lc: { reporter: 22 }, gr: { media: 2 } }, 'Dois policiais na porta por três meses. A matéria saiu.', null, 'você protegeu {ele|ela} de uma ameaça'],
    ['Publicar uma nota de apoio', { lc: { reporter: 4 } }, 'Uma nota correta entre muitas notas corretas.', null, 'você mandou uma nota'],
    ['Não se envolver', { lc: { reporter: -10 }, integ: -1 }, 'Ninguém reparou, exceto {ele|ela}.', null, 'você soube da ameaça e ficou quiet[o|a]']], () => grau() >= 2),
  ge_rep4: cenaGe('reporter', 4, 'O livro sobre você', '{n} vai escrever a sua biografia, com ou sem a sua ajuda.', [
    ['Abrir os arquivos', { integ: 5, lc: { reporter: 16 }, fama: 5 }, 'Quatrocentas páginas. Você só pediu para tirar uma foto do cabelo.', null, 'você abriu todos os arquivos'],
    ['Ajudar, escondendo algumas partes', { fama: 4, lc: { reporter: 2 } }, 'As partes escondidas viraram um capítulo chamado “As partes escondidas”.', null, 'você escondeu algumas partes'],
    ['Tentar proibir', { integ: -6, lc: { reporter: -24 }, fama: 3 }, 'Vendeu o triplo.', null, 'você tentou proibir o livro']], () => grau() >= 4),
  // ---- a hora da verdade: quem fica e quem vai embora
  ge_fica: { dado: () => pGe('assessor'), cena: 'noite', tit: () => 'Quem ficou', txt: p => falaDe(`Os telefones pararam de tocar. ${p.n} apareceu na sua porta com pão e uma pasta debaixo do braço${p.pq ? `. “Eu não esqueci”, diz: ${p.pq}` : ''}.`, p), op: p => [
    ['Aceitar a ajuda', () => { ajudaDe(p, 1); return falaDe('Trabalharam até as quatro da manhã. Pela primeira vez em semanas, você dormiu.', p); }, 'alivia e ajuda a sua defesa'], ['Pedir que se afaste, para se proteger', () => { ajudaDe(p, 0); return falaDe('{Ele|Ela} deixou o pão e ficou no carro, do outro lado da rua, até amanhecer.', p); }, 'protege a pessoa']] },
  ge_vai: { dado: () => pGe('aposta'), cena: 'noite', tit: () => 'Quem foi embora', txt: p => falaDe(`${p.n} deu uma entrevista sobre você. Contou coisas que só alguém de dentro sabia${p.pq ? `, e lembrou: ${p.pq}` : ''}.`, p), op: p => [
    ['Ligar e pedir desculpas', () => { const ok = chance(40 + G.p.attr.car * 5); aplicaDec({ lc: { [p.papel]: ok ? 24 : 4 }, estr: 4 }, p); if (!ok) ef({ susp: 5 }); return falaDe(ok ? '{Ele|Ela} ficou muito tempo em silêncio. Depois disse que podia ter falado mais, e não falou.' : '{Ele|Ela} atendeu, ouviu e desligou.', p); }, 'pode consertar a relação'], ['Responder no mesmo tom', () => { aplicaDec({ lc: { [p.papel]: -20 }, susp: 6, integ: -2 }, p); return 'Os dois perderam. Só um tinha um cargo a perder.'; }], ['Deixar passar', () => { ef({ susp: 5, pop: -1.5 }); return 'Passou. Custou um pouco.'; }]] },
});
function ajudaDe(p, usa) { aplicaDec(usa ? { estr: -14, lc: { [p.papel]: 6 } } : { estr: -5, integ: 2, lc: { [p.papel]: 12 } }, p); if (usa) { if (G.proc) G.proc.def += 9; if (G.queda) G.queda.def += 5; if (G.cpi) G.cpi.def += 7; if (!G.proc && !G.queda && !G.cpi) ganhaFieis(alvoNivel(), 5); } }
const crisePessoal = () => G.queda ? 'q' + G.cargo?.ini : G.cpi ? 'c' + G.cpi.ini : G.proc ? 'p' + G.proc.crime : G.pres ? 'x' + G.pres.ini : null;
function horaDaVerdade() {
  const h = crisePessoal(); if (!h || G.hora === h || G.fila.length) return false; G.hora = h; const l = Object.values(elenco()).filter(x => x.papel !== 'reporter').sort((a, b) => b.laco - a.laco), um = l[0], ult = l.at(-1);
  const da = (x, bom) => ({ papel: x.papel, n: x.n, g: x.g, pq: falaDe(x.mem.find(m => m.bom === bom)?.x || '', x) });
  if (um?.laco >= 62) abrir('ge_fica', da(um, true)); if (ult && ult !== um && ult.laco < 26) abrir('ge_vai', da(ult, false)); return G.fila.length > 0;
}

// ---------- família ----------
const NOMES_F = { f: ['Clara', 'Helena', 'Júlia', 'Beatriz', 'Alice', 'Lara', 'Marina'], m: ['Pedro', 'Tomás', 'Miguel', 'Davi', 'Caio', 'Bento', 'Rafael'] };
const novoNome = g => { const l = G.pais === 'br' || G.pais === 'pt' ? NOMES_F[g] : PA()[g], us = [G.p.n.split(' ')[0], G.fam?.par?.n.split(' ')[0], ...(G.fam?.filhos || []).map(x => x.n)], r = l.filter(x => !us.includes(x)); return esc(r.length ? r : l); };
const familiaAntes = () => ['jp', 'cn', 'kr'].includes(G.pais);
const sobrenome = () => { const p = G.p.n.trim().split(/\s+/); return p.length < 2 ? '' : familiaAntes() ? p[0] : p.at(-1); };
function novoFilho(idade) { const g = chance(50) ? 'f' : 'm'; return { id: 'f' + ++ultId, n: novoNome(g), g, idade, laco: ri(60, 74), v: ri(0, 9999) }; }
function criarFamilia(gp, filhos) {
  G.fam = { par: null, filhos: [], t: G.t }; if (gp) { const n = novoNome(gp); G.fam.par = { n, g: gp, laco: ri(62, 74), v: ri(0, 9999), idade: Math.max(20, G.p.idade + ri(-4, 4)) }; }
  if (filhos) { const teto = clamp(G.p.idade - 22, 0, 22), q = teto > 6 && chance(55) ? 2 : 1; for (let i = 0; i < q; i++) G.fam.filhos.push(novoFilho(clamp(ri(Math.max(0, teto - 9), teto) - i * 3))); }
}
const mediaFam = () => { const f = G.fam; if (!f) return null; const l = [f.par, ...f.filhos].filter(Boolean); return l.length ? soma(l.map(x => x.laco)) / l.length : null; };
const filhoDe = (a, b) => (G.fam?.filhos || []).filter(x => x.idade >= a && x.idade <= b);
const comFilho = (a, b) => () => { const x = esc(filhoDe(a, b).length ? filhoDe(a, b) : [novoFilho(a)]); return { f: x.id, n: x.n, g: x.g }; };
const comPar = () => { const x = G.fam?.par || { n: novoNome('f'), g: 'f' }; return { n: x.n, g: x.g }; };
const cenaFa = (tit, txt, ops, dado, quando) => ({ dado, quando, tit: () => tit, txt: p => falaDe(txt, p), op: p => ops.map(o => opDec(o, p)) });
const temPar = () => !!G.fam?.par, temFilho = (a, b) => () => filhoDe(a, b).length > 0;
Object.assign(EV, {
  fa_ini: { tit: () => 'E em casa?', txt: () => 'A política ocupa os dias, as noites e os domingos. Quem espera você quando a porta fecha?', op: () => [['Esposa e filhos', 'f', 1], ['Marido e filhos', 'm', 1], ['Esposa, sem filhos por enquanto', 'f', 0], ['Marido, sem filhos por enquanto', 'm', 0], ['Ninguém, por enquanto', null, 0]].map(([t, g, f]) => [t, () => { if (f && G.p.idade < 22) f = 0; criarFamilia(g, f); const l = G.fam.filhos.map(x => x.n); return g ? `${G.fam.par.n}${l.length ? `, ${l.join(' e ')}` : ''}. A casa é pequena, e o seu lugar na mesa é sempre o mesmo.` : 'A casa é silenciosa. Às vezes, isso é bom.'; }]) },
  fa_jantar: cenaFa('Terceiro jantar perdido', '{n} deixou o prato no forno pela terceira vez nesta semana. Há um bilhete: “Ainda moramos juntos?”', [
    ['Cancelar tudo amanhã', { lc: { casa: 12 }, estr: -8, infl: -2 }, 'Um jantar inteiro sem telefone. Conversaram sobre um vazamento, e foi ótimo.'], ['Mandar flores ao trabalho', { din: -1, lc: { par: 3 } }, 'Bonitas. Quem assinou o cartão foi a sua equipe, e dava para notar.'], ['Explicar que é uma fase', { lc: { par: -10 } }, '“É a quarta fase”, disse {ele|ela}.']], comPar, temPar),
  fa_emprego: cenaFa('Uma proposta para quem mora com você', '{n} recebeu uma proposta de emprego ótima. É de uma empresa que tem contratos com o governo.', [
    ['Pedir que recuse', { integ: 4, lc: { par: -13 } }, '{Ele|Ela} recusou e ficou uma semana sem falar de trabalho.'], ['Apoiar e avisar a imprensa', { integ: 1, susp: 4, lc: { par: 9 } }, 'Alguns reclamaram. A vida seguiu, com dois salários.'], ['Apoiar sem avisar ninguém', { din: 20, lc: { par: 9 } }, 'Dinheiro bom, sono leve.', [50, { susp: 11, integ: -5, lc: { par: -4 } }, 'Avisaram por você, na primeira página.']]], comPar, temPar),
  fa_mudar: cenaFa('Mudar ou não mudar', 'O trabalho exige que você passe a semana longe de casa. {n} pergunta se vão todos ou se você vai só.', [
    ['Mudar a família toda', { lc: { casa: 6 }, din: -20, estr: 3 }, 'Escola nova, bairro novo e o mesmo sofá.'], ['Ir só e voltar aos domingos', { lc: { casa: -8 }, estr: 4, infl: 2 }, 'A estrada aprendeu o seu nome.'], ['Trabalhar menos dias', { lc: { casa: 12 }, infl: -4 }, 'Notaram a sua falta às segundas. Em casa, notaram a presença.']], comPar, () => temPar() && grau() >= 3),
  fa_crise: cenaFa('“Eu não casei com a política”', '{n} fez uma mala pequena e deixou perto da porta. Ainda não saiu.', [
    ['Largar tudo por um mês', { lc: { casa: 30 }, estr: -15, infl: -7, pop: -1 }, 'Um mês inteiro em casa. Os jornais inventaram uma doença. A mala voltou para o armário.'], ['Procurar ajuda juntos', { lc: { par: 17 }, din: -6 }, 'Toda quinta-feira, às sete. Você só faltou duas vezes.', [35, { lc: { par: -8 }, estr: 8 }, 'Você faltou quatro quintas seguidas.']], ['Deixar que vá', { estr: 16, lc: { casa: -8 }, separa: 1 }, 'A porta fechou sem barulho. A casa ficou enorme.']], comPar, () => temPar() && G.fam.par.laco < 28),
  fa_conhece: { dado: () => { const g = chance(50) ? 'f' : 'm'; return { g, n: novoNome(g) }; }, quando: () => G.fam && !G.fam.par && G.p.idade < 72, tit: () => 'Alguém que não fala de política', txt: p => falaDe('{n} sentou ao seu lado em um voo atrasado e não reconheceu você. Conversaram duas horas sobre cachorros.', p), op: p => [
    ['Pedir o telefone', () => { G.fam ??= { par: null, filhos: [], t: G.t }; G.fam.par = { n: p.n, g: p.g, laco: 64, v: ri(0, 9999), idade: Math.max(20, G.p.idade + ri(-6, 4)) }; ef({ estr: -12 }); return falaDe('Seis meses depois, {ele|ela} já tinha uma gaveta na sua casa.', p); }, 'pode virar família'], ['Guardar a lembrança', () => { ef({ estr: -4 }); return 'O avião pousou. Foi uma boa viagem.'; }]] },
  fa_bebe: { dado: comPar, quando: () => temPar() && G.fam.filhos.length < 3 && G.p.idade < 48 && G.fam.par.idade < 45 && G.fam.par.laco > 50, tit: () => 'Mais uma cadeira na mesa', txt: p => falaDe('{n} pergunta se está na hora de a família crescer. A sua agenda dos próximos meses está cheia.', p), op: p => [
    ['Sim, agora', () => { G.fam ??= { par: null, filhos: [], t: G.t }; const x = novoFilho(0); G.fam.filhos.push(x); ef({ estr: 6 }); laco('par', 14); noticia(`Nasce ${x.n}, ${x.g === 'f' ? 'filha' : 'filho'} de ${G.p.n}.`, 1); return `${x.n} chegou numa terça-feira, no meio de uma votação. Você não estava na votação.`; }, 'a família cresce'], ['Adotar', () => { G.fam ??= { par: null, filhos: [], t: G.t }; const x = novoFilho(ri(3, 8)); G.fam.filhos.push(x); laco('par', 12); ef({ estr: 4 }); noticia(`${G.p.n} adota ${x.n}, de ${pl(x.idade, 'ano', 'anos')}.`, 1); return `${x.n} chegou com uma mochila e muitas perguntas. A primeira foi se podia escolher o lado da cama.`; }, 'a família cresce'], ['Ainda não', () => { laco('par', -7); return falaDe('{Ele|Ela} disse que tudo bem, e lavou a louça com muita força.', p); }]] },
  fa_festa: cenaFa('O dia errado', 'A festa de aniversário de {n} é no mesmo dia do evento mais importante do mês. {Ele|Ela} já separou o seu chapéu.', [
    ['Ir à festa', { lc: { filho: 18, par: 6 }, infl: -3, estr: -6 }, 'Você foi o melhor pirata que aquela sala já viu.'], ['Ir ao evento e ligar por vídeo', { infl: 3, lc: { filho: -10, par: -5 } }, 'A ligação caiu no parabéns.'], ['Levar todos para o evento', { fama: 3, lc: { filho: -5 }, gr: { media: 2 } }, 'Saiu bem na foto, sem querer estar nela.']], comFilho(4, 11), temFilho(4, 11)),
  fa_escola: cenaFa('Que escola?', 'Chegou a hora de matricular {n}. Você defende a escola pública nos discursos.', [
    ['Escola pública', { integ: 5, dou: { pobres: 5 }, lc: { par: -3 } }, 'No primeiro mês, você descobriu que faltava papel higiênico. No segundo, não faltava mais.'], ['Escola particular', { lc: { par: 4 }, integ: -2 }, 'Boa escola.', [35, { integ: -5, gr: { serv: -4, pobres: -2 } }, 'Boa escola, e boa foto na capa do jornal, com o seu discurso ao lado.']], ['Deixar a família escolher', { lc: { casa: 6 } }, 'Escolheram a que tinha um pé de manga.']], comFilho(4, 13), temFilho(4, 13)),
  fa_briga: cenaFa('Chamado da escola', '{n} brigou no recreio. Disseram que você é ladr[ão|a], e {ele|ela} não gostou.', [
    ['Ir buscar e conversar', { lc: { filho: 16 }, estr: 3 }, '“É verdade?”, perguntou {ele|ela} no carro. Você desligou o rádio antes de responder.'], ['Mandar o motorista', { lc: { filho: -14 } }, 'O motorista comprou um sorvete. {Ele|Ela} se lembrou disso por anos.'], ['Processar a escola', { lc: { filho: -9 }, integ: -3, fama: 2 }, 'Você ganhou o processo. {Ele|Ela} trocou de escola.']], comFilho(8, 14), temFilho(8, 14)),
  fa_online: cenaFa('Discordância pública', '{n} publicou um texto contra um voto seu. Está ótimo, e tem quarenta mil curtidas.', [
    ['Compartilhar com orgulho', { integ: 3, gr: { jovens: 5 }, lc: { filho: 18 } }, '“Discordo de quase tudo e assino embaixo do direito de dizer.” Virou manchete boa.'], ['Pedir que apague', { lc: { filho: -18 } }, 'Apagou. As capturas de tela, não.', [50, { gr: { jovens: -5 }, integ: -3, lc: { filho: -18 } }, 'Não apagou, e publicou o pedido.']], ['Conversar em casa', { lc: { filho: 8 }, estr: 2 }, 'Três horas de discussão e uma pizza. Ninguém mudou de ideia, e os dois dormiram bem.']], comFilho(15, 30), temFilho(15, 30)),
  fa_delegacia: cenaFa('Três da manhã', 'O telefone toca. {n}, já adult{o|a}, bateu o carro depois de beber. Ninguém se feriu. O delegado pergunta o que fazer.', [
    ['Que se cumpra a lei', { integ: 6, lc: { filho: -10, par: -4 } }, 'Uma noite na delegacia e um ano sem dirigir. Anos depois, veio um “obrigad{o|a}”.'], ['Pedir que resolvam em silêncio', { integ: -3, prov: 3, lc: { filho: 4 } }, 'Resolvido antes do sol nascer.', [50, { integ: -9, susp: 11, pop: -3 }, 'O delegado gravou a ligação. A sua voz estava ótima.']], ['Ir pessoalmente e esperar', { lc: { filho: 14 }, estr: 8, integ: 2 }, 'Você passou a noite em um banco de madeira, do lado de fora. A lei foi cumprida, e {ele|ela} não ficou só.']], comFilho(18, 27), temFilho(18, 27)),
  fa_politica: cenaFa('“Eu também quero”', '{n} quer entrar na política. Você sabe o preço, e {ele|ela} só viu a festa.', [
    ['Apoiar e ensinar', { lc: { filho: 18 }, herda: 1 }, 'Começaram andando pelos bairros, os dois. {Ele|Ela} ouve melhor do que você ouvia.'], ['Pedir que tenha outra profissão antes', { lc: { filho: 5 }, integ: 1, herda: 1 }, '“Está bem”, disse. “Mas eu volto a este assunto.”'], ['Dizer que não', { lc: { filho: -16 }, estr: 3 }, '{Ele|Ela} ouviu calad{o|a}, do jeito que você fazia.']], comFilho(18, 35), () => filhoDe(18, 35).some(x => !x.quer)),
  fa_ameaca: cenaFa('Um bilhete no para-brisa', 'O bilhete tem o endereço da sua casa e o horário em que a família sai.', [
    ['Contratar segurança', { din: -25, lc: { casa: 5 }, estr: 5 }, 'Ninguém gosta de ser seguido até a padaria. Todos dormiram melhor.'], ['Mandar todos para longe por um tempo', { lc: { casa: -5 }, estr: 9 }, 'A casa ficou vazia por dois meses. O silêncio era pior do que o bilhete.'], ['Contar em público', { fama: 4, pop: 1.5, lc: { casa: -8 }, estr: 5 }, 'O país inteiro se solidarizou. A família preferia não ter virado notícia.']], () => ({}), () => mediaFam() !== null && grau() >= 2),
  fa_natal: cenaFa('Uma semana sem política', 'Pela primeira vez em anos, a agenda abriu uma semana vazia. A família já fez planos sem contar com você.', [
    ['Aparecer de surpresa', { lc: { casa: 16 }, estr: -16 }, 'Silêncio, depois gritos, depois mais um prato na mesa.'], ['Aproveitar para trabalhar', { infl: 5, lc: { casa: -9 } }, 'Rendeu muito. Mandaram uma foto da praia.'], ['Dormir', { estr: -20, saude: 4, lc: { casa: 2 } }, 'Dezenove horas. O gato subiu e desceu de você várias vezes.']], () => ({}), () => mediaFam() !== null),
  fa_visita: cenaFa('Dia de visita', 'A família atravessou a revista, a fila e o corredor. Do outro lado da mesa, ninguém sabe por onde começar.', [
    ['Pedir perdão', { lc: { casa: 14 }, estr: -8, integ: 2 }, 'Choraram todos, inclusive um guarda que fingiu tossir.'], ['Dizer que está tudo sob controle', { lc: { casa: -4 }, estr: 2 }, 'Você usou a voz dos discursos. Eles conheciam aquela voz.'], ['Pedir que não voltem mais', { lc: { casa: -12 }, estr: 10 }, 'Era para proteger a família. Pareceu outra coisa.']], () => ({}), () => !!G.pres && mediaFam() !== null),
});
const PRISAO_OK = ['fa_visita'];
// efeitos que só a família tem
const aplicaBase = aplicaDec; aplicaDec = function (e, p = {}) {
  const { separa, herda, ...x } = e; if (herda) { const f = G.fam?.filhos.find(y => y.id === p.f); if (f) f.quer = true; }
  aplicaBase(x, p); if (separa && G.fam?.par) { noticia(`${G.p.n} e ${G.fam.par.n} se separam.`, -1); G.fam.ex = [...(G.fam.ex || []), G.fam.par.n]; G.fam.par = null; }
};
ACOES.familia = { cat: 'pessoal', n: 'Dia com a família', d: 'Sem telefone e sem eleitor. Aproxima quem mora com você.', cond: () => G.pres || G.exilio || mediaFam() === null ? null : true, f: () => { laco('casa', rende('familia', 13)); ef({ estr: -13 }); return esc(['Foram ao parque. Alguém pediu uma selfie, e a família respondeu que não.', 'Almoço que virou jantar. Ninguém falou em pesquisa.', 'Perderam no jogo de tabuleiro por falta de honestidade geral.', 'Um filme ruim, um sofá apertado e nenhum compromisso.']); } };
SEGURAS.push('familia');
// ---------- mês a mês ----------
function tickGente() {
  if (G.fim) return; const el = elenco(), aniv = G.t % 12 === G.p.aniv, f = G.fam;
  for (const k in PAPEIS) { const x = el[k]; if (!x) { if (G.t - (G.saiu?.[k] ?? G.t) > 20) el[k] = criarPessoaje(k); continue; } if (aniv) x.idade++; x.laco = clamp(x.laco + (45 - x.laco) * 0.004); }
  if (f) { const pessoas = [f.par, ...f.filhos].filter(Boolean); for (const x of pessoas) { if (aniv) x.idade++; x.laco = clamp(x.laco - (x.laco > 34 ? 0.45 + grau() * 0.05 : 0) - (G.p.estr > 65 ? 0.5 : 0)); } const m = mediaFam(); if (m !== null) G.p.estr = clamp(G.p.estr + (m > 62 ? -1.4 : m < 32 ? 1.6 : 0)); }
  if (G.fila.length) return; if (!f) { if (G.t - G.t0 >= 2 && !G.pres && !G.exilio) abrir('fa_ini'); return; }
  if (horaDaVerdade()) return; if (G.exilio || G.camp && chance(60)) return;
  if (G.pres) { if (chance(16) && EV.fa_visita.quando()) abrir('fa_visita', {}); return; }
  if (f.par?.laco < 28 && !(G.vistos.fa_crise > G.t)) { G.vistos.fa_crise = G.t + 30; abrir('fa_crise', comPar()); return; }
  if (!chance(27)) return;
  const ge = Object.keys(EV).filter(k => { const e = EV[k], x = e.papel && el[e.papel]; return e.ord && x && !x.fez.includes(e.ord) && (e.ord === 1 || x.fez.includes(e.ord - 1)) && (!e.cond2 || e.cond2()); });
  const fa = Object.keys(EV).filter(k => EV[k].quando && !['fa_visita', 'fa_crise'].includes(k) && !(G.vistos[k] > G.t) && EV[k].quando());
  const l = ge.length && (!fa.length || chance(55)) ? ge : fa; if (!l.length) return; const k = esc(l), e = EV[k], p = e.dado();
  if (k === 'fa_politica') { const x = esc(filhoDe(18, 35).filter(y => !y.quer)); Object.assign(p, { f: x.id, n: x.n, g: x.g }); }
  if (e.ord) { el[e.papel].fez.push(e.ord); if (e.fim) sai(e.fim); } else G.vistos[k] = G.t + (k === 'fa_bebe' ? 40 : 84); abrir(k, p);
}
