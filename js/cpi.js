'use strict';
// CPI contra você: abertura, delação, depoimento com perguntas e relatório final (G.cpi).

const TEMAS_CPI = ['contratos da saúde', 'obras que nunca terminaram', 'dinheiro da última campanha', 'compras sem concorrência', 'viagens e cartões do gabinete'];
const PERG_CPI = [
  ['Onde você estava quando esse contrato foi assinado?', 'Contar que assinou sem ler', 'Dizer que a agenda é pública', 'Dizer que nunca viu o contrato'],
  ['Quem indicou o dono dessa empresa?', 'Dizer o nome de quem indicou', 'Lembrar que muita gente indica muita gente', 'Dizer que ninguém indicou'],
  ['Por que o preço dobrou em três meses?', 'Admitir que faltou fiscalizar', 'Falar do preço do cimento no mundo', 'Dizer que o preço nunca dobrou'],
  ['De quem é este número de telefone?', 'Reconhecer que é da sua equipe', 'Pedir para ver o documento inteiro', 'Dizer que não faz ideia'],
  ['Você já recebeu essa pessoa em casa?', 'Dizer que sim, duas vezes', 'Dizer que recebe muita gente', 'Dizer que nunca recebeu'],
  ['Quem pagou essa viagem?', 'Mostrar que foi um convite e que errou ao aceitar', 'Explicar a importância da viagem', 'Dizer que pagou tudo'],
  ['Se nada estava errado, por que apagaram as mensagens?', 'Contar que alguém da equipe se assustou', 'Dizer que o aparelho era antigo', 'Dizer que nada foi apagado'],
  ['O que você diria a quem ficou sem o serviço?', 'Pedir desculpas', 'Falar do que foi entregue', 'Dizer que ninguém ficou sem'],
];
const climaCPI = d => d >= 18 ? ['a comissão está com você', 'bom'] : d >= 4 ? ['a comissão está dividida', ''] : ['a comissão está contra você', 'ruim'];
function abrirCPI() {
  const x = pessoa(); G.cpi = { ini: G.t, et: 'abre', m: 0, def: 6 + G.p.attr.ora + comp('advogado') * 0.05, pres: x.n, pg: x.g, tema: esc(TEMAS_CPI), cargo: G.cargo?.id }; noticia(`Aberta uma comissão para investigar ${G.p.n}: ${G.cpi.tema}.`, -1); abrir('cpi_abre', pCPI());
}
const pCPI = () => ({ n: G.cpi?.pres || 'A presidência', g: G.cpi?.pg || 'm', tema: G.cpi?.tema || TEMAS_CPI[0] });
const defCPI = v => { if (G.cpi) { G.cpi.def += v; chip('Sua posição na comissão', v); } };
const pesoDelator = x => x.laco;
Object.assign(EV, {
  cpi_abre: { cena: 'plenario', dado: () => { G.cpi ??= { ini: G.t, et: 'abre', m: 0, def: 8, pres: 'Lívia Prado', pg: 'f', tema: TEMAS_CPI[0], cargo: G.cargo?.id }; return pCPI(); }, tit: () => 'Uma comissão para investigar você', txt: p => falaDe(`Conseguiram as assinaturas. {n} vai presidir a investigação sobre ${p.tema}. Vão ouvir a sua equipe, e depois vão ouvir você.`, p), op: () => [
    ['Entregar todos os documentos', () => { ef({ integ: 4 }); defCPI(G.p.prov < 20 ? 13 : 2); if (G.p.prov >= 20) ef({ prov: 5 }); return G.p.prov < 20 ? 'Quarenta caixas. Nada escondido, e isso desanimou muita gente.' : 'Quarenta caixas. Em uma delas havia algo que você tinha esquecido.'; }, G.p.prov < 20 ? 'bom para quem não deve' : 'perigoso para quem deve'],
    ['Conversar com cada membro', () => { const v = G.p.infl * 0.16 + G.p.attr.art * 1.5; ef({ infl: -7 }); defCPI(v); return 'Onze cafés em quatro dias. Três deles prometeram fazer perguntas curtas.'; }, 'gasta influência'],
    ['Chamar de perseguição', () => { const ok = pop() > 48; ef({ gr: { media: -2 }, fama: 3, nivel: alvoNivel() }); defCPI(ok ? 8 : -6); return ok ? 'O seu público foi para a porta da comissão, com bolo.' : 'O discurso foi forte. A plateia, pequena.'; }, 'funciona se você for popular']] },
  cpi_delator: { cena: 'justica', dado: () => { const k = Object.keys(elenco())[0]; return { ...pGe(k), papel: k }; }, tit: () => 'Alguém pensa em contar tudo', txt: p => { const x = elenco()[p.papel], b = x?.mem.find(m => !m.bom); return falaDe(`Ofereceram um acordo a {n}: quem conta tudo não vai preso.${x ? ` Hoje, {ele|ela} ${lacoDe(x)[0]}.` : ''}${b ? ` E {ele|ela} lembra que ${b.x}.` : ''}`, p); }, op: p => { const x = elenco()[p.papel], l = x?.laco ?? 45, fica = v => clamp(Math.round(l + v), 5, 95); return [
    ['Ir conversar, sem pedir nada', () => delata(p, fica(14), {}), `chance de ficar do seu lado: ${fica(14)}%`],
    ['Lembrar tudo o que viveram', () => delata(p, fica(l > 55 ? 22 : -8), { estr: 3 }), l > 55 ? 'funciona, porque vocês são próximos' : 'pode soar como cobrança'],
    ['Oferecer dinheiro pelo silêncio', () => { const g = chance(35); ef({ din: -60, prov: g ? 14 : 5, integ: -4 }); if (g) { defCPI(-14); if (x) x.laco = clamp(x.laco - 20); return falaDe('{Ele|Ela} usava um microfone. A sua voz abre o telejornal.', p); } return falaDe('{Ele|Ela} aceitou e não olhou nos seus olhos.', p); }, 'ilegal; pode ser uma armadilha'],
    ['Dizer que conte a verdade', () => { const g = G.p.prov < 15; ef({ integ: 6 }); laco(p.papel, 10); defCPI(g ? 12 : -9); if (!g) ef({ prov: 7 }); return falaDe(g ? '{Ele|Ela} contou tudo. Tudo era pouco, e a comissão ficou sem assunto.' : '{Ele|Ela} contou, com pena e com detalhes.', p); }, 'honesto, e caro se houver o que esconder']]; } },
  cpi_perg: { cena: 'plenario', dado: () => ({ i: 0, qs: [0, 1, 2, 3], nota: 0, ult: null, n: G.cpi?.pres || 'Lívia Prado', g: G.cpi?.pg || 'f' }), tit: p => `Seu depoimento: pergunta ${p.i + 1} de ${p.qs.length}`, txt: p => falaDe(`${p.i ? `${climaCPI(G.cpi?.def ?? 10)[0].replace(/^a c/, 'A c')}. ` : 'A sala está cheia, e a transmissão é ao vivo. '}{n} pergunta: “${PERG_CPI[p.qs[p.i]][0]}”`, p), op: p => { const q = PERG_CPI[p.qs[p.i]], pr = G.p.prov, rn = Math.round(clamp(pr * 1.4 + (G.cpi?.falou ? 22 : 0) + 6, 6, 88)), rv = Math.round(clamp(32 - G.p.attr.ora * 4 + (p.ult === 1 ? 25 : 0), 6, 70)); return [
    [q[1], () => { defCPI(pr < 15 ? 7 : 4); ef({ integ: 2, ...(pr >= 25 ? { prov: 3 } : {}) }); return segueCPI(p, 0, pr < 15 ? 'A sala esperava uma mentira e ficou sem reação.' : 'Custou dizer. Três membros baixaram a caneta.'); }, pr < 25 ? 'honesto' : 'honesto, e vira prova'],
    [q[2], () => { const mal = chance(rv); defCPI(mal ? -6 : 3); if (mal) ef({ pop: -0.7 }); return segueCPI(p, 1, mal ? '“Não foi isso que eu perguntei.” Riram, inclusive na sua bancada.' : 'Você falou quatro minutos. Ninguém lembrava mais da pergunta.'); }, `risco ${nomeRisco(rv)} (${rv}%)`],
    [q[3], () => { const mal = chance(rn); defCPI(mal ? -13 : 9); if (mal) ef({ susp: 7, integ: -4 }); return segueCPI(p, 2, mal ? 'Um telão desceu. Havia foto, data e a sua assinatura.' : 'Dito com firmeza, e ninguém tinha como provar o contrário.'); }, `risco ${nomeRisco(rn)} (${rn}%)`]]; } },
  cpi_fim: { cena: 'plenario', dado: () => ({ ok: chance(50), n: 'Lívia Prado', g: 'f', tema: TEMAS_CPI[0] }), tit: p => p.ok ? 'A comissão terminou em nada' : 'O relatório acusa você', txt: p => falaDe(p.ok ? `{n} leu o relatório sobre ${p.tema}. Não acharam o que procuravam.` : `{n} leu 600 páginas sobre ${p.tema}. O seu nome aparece em quase todas.`, p), op: p => p.ok ? [
    ['Agradecer e seguir trabalhando', () => { ef({ pop: 4, susp: -22, integ: 4 }); return 'Discreto, curto e muito elogiado.'; }], ['Cobrar desculpas de quem acusou', () => { ef({ pop: 2, susp: -16, fama: 5, nivel: alvoNivel(), infl: 3 }); return 'Uma pessoa pediu desculpas. As outras mudaram de calçada.'; }]] : [
    ['Reconhecer os erros', () => { ef({ pop: -3, susp: 8, integ: 3 }); acusaCPI(20); return 'A frase mais difícil da carreira coube em uma linha.'; }, 'perde menos'], ['Dizer que é tudo mentira', () => { const ok = pop() > 50 && chance(50); ef({ pop: ok ? 0.5 : -5, susp: 14, integ: -3 }); acusaCPI(45); return ok ? 'Metade do público acreditou. Era a metade que já acreditava.' : 'O relatório tinha fotos.'; }, 'arriscado']] },
});
function segueCPI(p, op, txt) { if (p.i + 1 < p.qs.length) G.fila.unshift({ ev: 'cpi_perg', p: { ...p, i: p.i + 1, ult: op } }); return txt; }
function delata(p, ch, e) { ef(e); if (chance(ch)) { laco(p.papel, 8); defCPI(8); return falaDe('{Ele|Ela} recusou o acordo. “Eu sei quem você é”, disse. Você ficou pensando nessa frase.', p); } if (G.cpi) G.cpi.falou = true; ef({ prov: 9, susp: 8 }); defCPI(-9); laco(p.papel, -12); noticia(`${p.n} fecha acordo e conta o que sabe sobre ${G.p.n}.`, -1); return falaDe('{Ele|Ela} falou por seis horas. Com datas.', p); }
function acusaCPI(risco) { if (!G.proc && G.p.prov > 8 && chance(55)) G.proc = { fase: 1, m: ri(3, 5), def: G.p.defesa || 0, crime: esc(DELITOS), pol: false }; if (G.cargo && !G.queda && !G.dit && ['exec', 'leg'].includes(meuCargo().tipo) && G.t - G.cargo.ini >= 5 && chance(risco)) iniciarQueda(); }
function tickCPI() {
  if (G.fim) return; const c = G.cpi;
  if (c) {
    if (c.cargo !== G.cargo?.id || G.dit || G.pres || G.exilio) { G.cpi = null; G.ultCPI = G.t; noticia(`A comissão sobre ${c.tema} é encerrada sem relatório.`); return; }
    if (c.et === 'abre') { c.et = 'delator'; c.m = 2; return; } if (--c.m > 0) return;
    if (c.et === 'delator') { c.et = 'fala'; c.m = 1; const l = Object.values(elenco()).filter(x => ['assessor', 'aposta', 'padrinho'].includes(x.papel)).sort((a, b) => pesoDelator(a) - pesoDelator(b))[0]; if (l) { abrir('cpi_delator', { papel: l.papel, n: l.n, g: l.g }); return; } }
    if (c.et === 'fala') { c.et = 'fim'; c.m = 2; abrir('cpi_perg', { i: 0, qs: baralha(PERG_CPI.map((_, i) => i)).slice(0, 4), ult: null, n: c.pres, g: c.pg }); return; }
    const ok = 42 + c.def - G.p.prov * 0.42 - G.p.susp * 0.14 + normal() * 9 >= 44; G.cpi = null; G.ultCPI = G.t; G.cpis = (G.cpis || 0) + 1; if (ok) conquista('comissao'); noticia(ok ? `Comissão não encontra nada contra ${G.p.n}.` : `Comissão acusa ${G.p.n}.`, ok ? 1 : -1); abrir('cpi_fim', { ok, n: c.pres, g: c.pg, tema: c.tema }); return;
  }
  if (!G.cargo || grau() < 2 || G.dit || autoritario() || G.pres || G.queda || G.proc || G.camp || G.crise || G.fila.length || G.t - G.cargo.ini < 8 || G.cargo.fim - G.t < 8 || G.t - (G.ultCPI ?? -99) < 36) return;
  if (chance(Math.min(7, (ehExec() ? 0.35 : 0.12) + Math.max(0, G.p.prov - 10) * 0.07 + Math.max(0, G.p.susp - 28) * 0.05))) abrirCPI();
}
CONQUISTAS.comissao = ['Nada consta', 'Sair limpo de uma comissão de investigação.'];
