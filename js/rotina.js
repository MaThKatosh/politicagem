'use strict';
// O dia a dia fora da campanha: ações que trazem problemas, casos para resolver (G.casos),
// o que cada público recebeu de você (G.feito) e o cansaço de quem só aparece.
const APARECER = ['corpo', 'causa', 'evento', 'entrevista', 'redes', 'anuncio', 'atender', 'pt_bairro', 'prefeitura_rua'];
const CANSOU = 2.3, MAX_CASOS = 3;
const cansou = id => APARECER.includes(id) && (G.uso[id] || 0) > CANSOU;

// ---------- o que você entregou ----------
function entregar(g, v) { G.feito ??= {}; for (const k of [].concat(g)) if (GRUPOS[k]) G.feito[k] = clamp((G.feito[k] || 0) + v * clamp((75 - (G.feito[k] || 0)) / 50, 0.1, 1.1), 0, 70); }
// quem vê resultado apoia; quem tem cargo e não entrega nada perde
const entregaGr = k => G.dit || G.pres ? 0 : clamp((G.feito?.[k] || 0) * 0.24, 0, 12) - (G.cargo && G.t - G.cargo.ini > 8 ? porDif([1, 2, 3]) : 0);
const entregaTxt = v => v >= 32 ? ['viram muito resultado', 'bom'] : v >= 14 ? ['viram resultado', 'bom'] : v >= 5 ? ['viram pouca coisa', ''] : ['ainda não viram nada', 'mut'];

// ---------- casos ----------
// n nome curto, g público, p passos, ate prazo, r como termina
function assumirCaso(c) { (G.casos ??= []).push({ id: 'c' + ++ultId, n: c.n, g: c.g, p: c.p, f: 0, ini: G.t, ate: G.t + c.m, r: c.r }); }
const casoAberto = id => (G.casos || []).find(c => c.id === id);
const riscoCaso = () => clamp(38 - G.p.infl * 0.22 - G.p.attr.art * 3 - (ehExec() ? 12 : G.cargo ? 6 : 0), 5, 40);
ACOES.caso = { cat: 'rua', n: 'Resolver um caso', d: 'Telefone, ofício e insistência. É o que as pessoas mais lembram.', cond: () => G.pres || G.exilio || !G.casos?.length ? null : true, esc: () => (G.casos || []).map(c => ({ v: c.id, t: `${c.n} · ${c.f} de ${c.p} etapas` })), f: id => {
  const c = casoAberto(id); if (!c) return 'Esse caso já foi encerrado.'; c.f++; ef({ estr: 3 });
  if (c.f < c.p) return `${c.n}: mais uma porta aberta. Falta${c.p - c.f > 1 ? 'm' : ''} ${pl(c.p - c.f, 'etapa', 'etapas')}.`;
  G.casos = G.casos.filter(x => x !== c); entregar(c.g, 9 + c.p * 4); ganhaFieis(alvoNivel(), 4 + c.p); G.resolvidos = (G.resolvidos || 0) + 1; ef({ gr: { [c.g]: 2 + c.p }, integ: 1 }); if (G.resolvidos === 10) conquista('resolve'); return c.r; } };
RISCOS.caso = { r: riscoCaso, f: id => { const c = casoAberto(id); ef({ estr: 5 }); return `${c ? c.n + ': o' : 'O'} pedido voltou com um carimbo novo e nenhuma resposta. Vai ser preciso insistir.`; } };
CONQUISTAS.resolve = ['Quem resolve', 'Resolver dez casos de gente comum.'];
function tickRotina() {
  if (G.feito) for (const k in G.feito) G.feito[k] *= 0.978; for (const id of APARECER) if (G.uso[id]) G.uso[id] /= 0.92; // o público demora mais a esquecer a repetição
  for (const c of [...(G.casos || [])]) if (G.t >= c.ate) { G.casos = G.casos.filter(x => x !== c); if (G.pres || G.exilio) continue; addGr(c.g, -4, true); ganhaFieis(alvoNivel(), -4); if (G.feito) G.feito[c.g] = Math.max(0, (G.feito[c.g] || 0) - 5); noticia(`${c.n}: você assumiu o caso, e ele ficou sem solução.`, -1); }
}
// chamada depois de cada ação que deu certo
function depoisDaAcao(id) {
  if (cansou(id)) { ef({ pop: -0.25 }); return ' Mas já ouviram isso antes: o público está cansando.'; }
  if (G.fila.length || G.camp || G.fim || G.pres || G.exilio || (G.sitMes?.t === G.t && G.sitMes.n >= 2)) return '';
  const l = Object.keys(EV).filter(k => EV[k].acao === id && !(G.vistos[k] > G.t) && (!EV[k].cond || EV[k].cond())); if (!l.length || !chance(id === 'corpo' || id === 'atender' ? 70 : 50)) return '';
  G.vezes ??= {}; const mv = Math.min(...l.map(x => G.vezes[x] || 0)), k = esc(l.filter(x => (G.vezes[x] || 0) === mv)); G.vezes[k] = mv + 1; G.vistos[k] = G.t + 30; G.sitMes = { t: G.t, n: G.sitMes?.t === G.t ? G.sitMes.n + 1 : 1 }; abrir(k, { r: CHIPS.filter(c => c.v > 0 && c.t !== 'Estresse').slice(0, 2).map(c => `${c.t} +${Math.max(1, Math.round(c.v))}`).join(' e ') }); return '';
}
// ---------- situações ----------
const comR = (p, t) => (p?.r ? `(${p.r}) ` : '') + t;
// a dica diz quem gosta e quem não gosta, sem números
const dicaSit = e => { const g = { ...(e.gr || {}) }, nm = f => Object.keys(g).filter(f).map(k => GRUPOS[k][0].toLowerCase()).join(', '); for (const k in e.dou || {}) g[k] = (g[k] || 0) + e.dou[k]; const a = nm(k => g[k] > 0), b = nm(k => g[k] < 0);
  return [a && `agrada: ${a}`, b && `incomoda: ${b}`, e.fi > 0 && 'conquista eleitores fiéis', e.din < 0 && `custa ${din(-e.din)}`, e.fama > 0 && 'dá fama', e.infl > 0 && 'dá influência', e.integ > 0 && 'mostra honestidade', e.integ < 0 && 'pega mal', e.rel > 0 && 'agrada ao partido', e.rel < 0 && 'irrita o partido', e.ind?.contas < 0 && 'custa aos cofres', e.estr < 0 && 'evita desgaste'].filter(Boolean).slice(0, 3).join('; '); };
const opSit = ([l, e, t, r]) => [l, () => { const faz = o => { const { fi, dou, ...x } = o; if (fi) ganhaFieis(alvoNivel(), fi); if (dou) for (const k in dou) entregar(k, dou[k]); if (x.fama) x.nivel = alvoNivel(); ef(x); }; if (r && chance(r[0])) { faz(r[1]); return r[2]; } faz(e); return t; }, [dicaSit(e), r && `risco ${nomeRisco(r[0])} (${r[0]}%)`].filter(Boolean).join('; ')];
// problema de alguém: dá para assumir como caso ou responder na hora
const pedido = (acao, tit, txt, c, ops) => ({ acao, tit: () => tit, txt: p => comR(p, txt), op: () => [...((G.casos || []).length < MAX_CASOS ? [['Assumir o caso', () => { assumirCaso(c); return `Você deu a sua palavra. O caso está no Gabinete, com ${mesesN(c.m)} de prazo.`; }, `${pl(c.p, 'etapa', 'etapas')}, ${mesesN(c.m)}. Agrada: ${GRUPOS[c.g][0].toLowerCase()}`]] : []), ...ops.map(opSit)] });
const dilema = (acao, tit, txt, ops, cond) => ({ acao, cond, tit: () => tit, txt: p => comR(p, txt), op: () => ops.map(opSit) });
Object.assign(EV, {
  // ---- andar pelos bairros
  dd_creche: pedido('corpo', 'A vaga da Sofia', 'Uma mãe largou o emprego porque não há vaga na creche para a filha de dois anos.', { n: 'Vaga na creche para a Sofia', g: 'pobres', p: 2, m: 5, r: 'Sofia começou na segunda-feira. A mãe, na terça, em um emprego novo.' }, [
    ['Ensinar a pedir na Justiça', { integ: 1, fi: 2 }, 'O formulário tinha nove páginas. Vocês preencheram juntos, no capô de um carro.'], ['Dizer que a fila é igual para todos', { integ: 2, gr: { pobres: -2 } }, 'É verdade. Ela já sabia, há onze meses.']]),
  dd_poste: pedido('corpo', 'A rua escura', 'Três assaltos em um mês, sempre embaixo do mesmo poste apagado.', { n: 'Luz na rua dos assaltos', g: 'media', p: 1, m: 3, r: 'Luz acesa às seis em ponto. Alguém bateu palma da janela.' }, [
    ['Gravar um vídeo no escuro', { fama: 3, gr: { jovens: 1 } }, 'Não dava para ver nada, e esse era o ponto.', [25, { pop: -1 }, 'Não dava para ver nada, nem entender. Acharam que era defeito.']], ['Sugerir um grupo de vigia dos vizinhos', { gr: { media: 1, mil: 1 } }, 'O grupo tem quarenta pessoas e só fala de cachorro perdido.']]),
  dd_quadra: pedido('corpo', 'A quadra trancada', 'A quadra foi reformada, inaugurada e trancada. Ninguém sabe com quem está a chave.', { n: 'Abrir a quadra do bairro', g: 'jovens', p: 2, m: 4, r: 'A chave estava com o primo de alguém. A quadra abre às oito, com fila.' }, [
    ['Pular o portão com a garotada', { gr: { jovens: 4, mil: -2 }, fama: 3 }, 'O melhor jogo do ano. O guarda ficou no gol.', [30, { gr: { jovens: 2, media: -2 }, saude: -4, estr: 4 }, 'Você ficou preso no alto do portão, e os bombeiros foram muito gentis.']], ['Cobrar a chave por ofício', { infl: 1 }, 'O ofício foi recebido, numerado e trancado.']]),
  dd_feira: pedido('corpo', 'Os feirantes', 'Os feirantes chegam às três da manhã e não têm banheiro nem água.', { n: 'Água e banheiro na feira', g: 'trab', p: 2, m: 5, r: 'Uma torneira, dois banheiros e uma barraca de pastel com o seu nome.' }, [
    ['Alugar banheiros por conta própria', { din: -8, gr: { trab: 3 }, dou: { trab: 4 } }, 'Resolveu este mês. No mês que vem, perguntam de novo.'], ['Comer um pastel e prometer ver', { gr: { trab: 1 }, integ: -1 }, 'O pastel era de vento. A promessa também.']]),
  dd_ponte: pedido('corpo', 'A ponte de madeira', 'O ônibus escolar parou de passar: a ponte balança. As crianças atravessam a pé.', { n: 'Consertar a ponte da escola', g: 'rural', p: 3, m: 7, r: 'Ponte de concreto, ônibus na porta e um menino que contou os passos do outro lado.' }, [
    ['Chamar a televisão', { fama: 5, gr: { media: 1 } }, 'Entrou no jornal das sete. Prometeram uma vistoria.'], ['Juntar vizinhos para reforçar', { fi: 3, dou: { rural: 5 }, estr: 5 }, 'Doze tábuas, quatro vizinhos e uma placa de peso máximo.', [25, { estr: 8, pop: -1 }, 'A tábua nova cedeu com o próprio carpinteiro. Ninguém se feriu, por pouco.']]]),
  dd_esgoto: pedido('corpo', 'O esgoto da rua de baixo', 'O esgoto corre a céu aberto na porta das casas. As crianças pulam por cima.', { n: 'Esgoto da rua de baixo', g: 'pobres', p: 3, m: 7, r: 'Tubo novo, rua seca. As crianças pularam por costume, por mais uma semana.' }, [
    ['Levar um engenheiro para avaliar', { integ: 1, fi: 2 }, 'O laudo tem catorze páginas e conclui que fede.'], ['Culpar a companhia de água', { fama: 2, gr: { emp: -1, pobres: 1 } }, 'A companhia culpou a prefeitura, que culpou a chuva.']]),
  dd_bar: dilema('corpo', 'O bar e o prédio', 'O bar dá emprego a vinte pessoas. O prédio da frente não dorme há seis meses.', [
    ['Ficar com os moradores', { gr: { media: 4, jovens: -3, emp: -1 } }, 'O som para às dez. A rua descobriu os grilos.'], ['Ficar com o bar', { gr: { jovens: 4, emp: 2, media: -3 } }, 'Ganhou um petisco com o seu nome e um abaixo-assinado contra.'], ['Sentar os dois na mesma mesa', { infl: 2, integ: 1, dou: { media: 5 } }, 'Vidro duplo, metade paga por cada um. Brindaram com água.', [35, { estr: 7 }, 'A reunião durou até as duas da manhã, com muito barulho.']]]),
  dd_loja: pedido('corpo', 'O comerciante assaltado', 'É o sexto assalto. Ele pensa em fechar a loja que era do pai.', { n: 'Ronda na rua do comércio', g: 'emp', p: 2, m: 4, r: 'A viatura agora passa às dez e às quatro. A loja reabriu com vitrine nova.' }, [
    ['Defender mais polícia na rua', { gr: { emp: 2, mil: 2, jovens: -1 } }, 'Ele concordou e perguntou quando.'], ['Ouvir sem prometer', { integ: 2 }, 'Às vezes é só isso. Desta vez, não era.']]),
  dd_igreja: pedido('corpo', 'O telhado da igreja', 'O telhado do salão onde a igreja dá aula de reforço vai cair. A chuva chega em dois meses.', { n: 'Telhado do salão da igreja', g: 'relig', p: 2, m: 4, r: 'Telhado novo antes da primeira chuva. Chamaram de milagre; você chamou de licença de obra.' }, [
    ['Doar do próprio bolso', { din: -15, gr: { relig: 3 }, dou: { relig: 5 } }, 'Metade do telhado ficou pronta. A metade certa, por sorte.'], ['Oferecer uma escola para as aulas', { gr: { relig: 2, jovens: 2 } }, 'Mudaram as aulas de lugar. O salão ganhou uma lona.']]),
  dd_foto: dilema('corpo', 'O homem do outro partido', 'Um senhor recusa a sua mão. Diz que político só aparece quando precisa.', [
    ['Perguntar o que ele faria', { integ: 2, fi: 3 }, 'Ele tinha uma lista, escrita, no bolso da camisa.'], ['Contar o que você já fez', { gr: { trab: 2 } }, 'Ele conferiu item por item, em voz alta.', [35, { pop: -1.2 }, 'Ele conhecia cada caso, e lembrou dos que ficaram no caminho.']], ['Seguir andando', { estr: -2 }, 'Atrás de você, ele falou mais um pouco. Alguém gravou só essa parte.']]),
  // ---- gabinete
  dd_cadeira: pedido('atender', 'A cadeira de rodas', 'Seu Jorge espera uma cadeira de rodas há catorze meses. Ele veio carregado pelos filhos.', { n: 'Cadeira de rodas do seu Jorge', g: 'pobres', p: 1, m: 3, r: 'Seu Jorge voltou ao gabinete sozinho, só para mostrar.' }, [
    ['Fazer uma vaquinha', { fama: 2, dou: { pobres: 4 } }, 'Arrecadou em dois dias. Sobrou para uma rampa.', [25, { susp: 3, estr: 4 }, 'Perguntaram para onde foi o troco. Faltava um recibo.']], ['Encaminhar à secretaria', { infl: 1, gr: { pobres: -1 } }, 'A secretaria encaminhou de volta.']]),
  dd_remedio: pedido('atender', 'O remédio caro', 'Um frasco custa mais do que a casa da família. O governo é obrigado a fornecer e não fornece.', { n: 'Remédio do Miguel', g: 'serv', p: 3, m: 6, r: 'O remédio chegou em uma caixa de isopor. A médica do posto chorou antes da mãe.' }, [
    ['Indicar um advogado amigo', { fi: 2 }, 'A liminar saiu em nove dias. O remédio, em noventa.'], ['Levar o caso à imprensa', { fama: 4, gr: { serv: -1, media: 2 } }, 'O secretário ligou em quinze minutos.']]),
  dd_emprego: dilema('atender', '“Arruma um emprego para mim?”', 'O rapaz é esforçado, está sem trabalho há um ano e a mãe dele votou em você.', [
    ['Ajudar com currículo e indicação de curso', { fi: 3, dou: { trab: 4 } }, 'Três entrevistas em um mês. Ele escolheu a mais longe, que pagava mais.'], ['Dar um cargo no gabinete', { gr: { trab: 2 }, integ: -4, prov: 1 }, 'Ele é ótimo. Os outros quarenta da fila também eram.'], ['Explicar que não pode', { integ: 3, gr: { trab: -1 } }, 'A mãe dele entendeu. O grupo da família, nem tanto.']]),
  dd_fabrica: pedido('atender', 'A fábrica fechou', 'Oitenta demitidos, sem receber os direitos. O dono não atende o telefone.', { n: 'Direitos dos demitidos da fábrica', g: 'trab', p: 3, m: 6, r: 'Acordo assinado, com data. Oitenta pessoas saíram do banco no mesmo dia.' }, [
    ['Fazer um ato na porta da fábrica', { fama: 4, gr: { trab: 3, emp: -3 } }, 'O portão continuou fechado, mas o dono viu da janela.'], ['Procurar o dono em particular', { gr: { emp: 2, trab: -1 }, infl: 1 }, 'Ele prometeu pagar em doze vezes. A primeira já atrasou.']]),
  // ---- fiscalização
  dd_escola: pedido('fiscalizar', 'A escola sem telhado', 'A obra foi paga inteira. O telhado nunca chegou.', { n: 'Terminar a escola sem telhado', g: 'jovens', p: 3, m: 7, r: 'Aula com telhado, ventilador e uma placa que não cita ninguém. A ideia foi sua.' }, [
    ['Denunciar ao Tribunal de Contas', { integ: 4, infl: -1 }, 'Abriram processo. A chuva não espera processo.'], ['Oferecer silêncio em troca de apoio', { infl: 6, integ: -5, prov: 3 }, 'Apoio recebido. O telhado segue em trânsito.', [30, { susp: 9, integ: -5 }, 'A conversa foi gravada por quem tinha mais telhado de vidro.']]]),
  dd_aparelho: pedido('fiscalizar', 'Na caixa há dois anos', 'O aparelho de raio X do hospital está novo, na caixa. Falta uma tomada.', { n: 'Ligar o raio X do hospital', g: 'pobres', p: 2, m: 4, r: 'Vinte e sete exames no primeiro dia. A tomada custou quarenta reais.' }, [
    ['Fazer um vídeo ao lado da caixa', { fama: 5, gr: { media: 2, serv: -2 } }, 'A caixa ficou famosa. Tem até perfil.'], ['Avisar a direção, sem alarde', { infl: 2, dou: { pobres: 3 } }, 'Uma semana depois, tiraram a caixa. O aparelho continua sem tomada.']]),
  dd_viatura: pedido('fiscalizar', 'Viatura sem gasolina', 'Quatro viaturas paradas no pátio. Os policiais fazem ronda a pé, com o próprio sapato.', { n: 'Colocar as viaturas para rodar', g: 'mil', p: 2, m: 4, r: 'Quatro sirenes ligadas ao mesmo tempo, só para testar. O bairro inteiro acordou feliz.' }, [
    ['Mostrar os números na tribuna', { integ: 1, gr: { mil: 2, media: 1 } }, 'O discurso rodou mais do que as viaturas.'], ['Deixar para depois', { estr: -2, gr: { mil: -2 } }, 'O sargento disse que já esperava.']]),
  // ---- mídia
  dd_ent1: dilema('entrevista', 'A pergunta que não estava combinada', 'Ao vivo, o apresentador quer saber: “O senhor já mentiu para um eleitor?”'.replace('O senhor', 'Você'), [
    ['Dizer que sim, e contar qual', { integ: 4, gr: { media: 3 } }, 'O estúdio ficou em silêncio. A audiência, não.', [25, { pop: -1.5, integ: 2 }, 'A sinceridade durou quatro segundos na edição. A mentira, o resto da semana.']], ['Dizer que nunca', { integ: -3, gr: { media: -1 } }, 'O apresentador sorriu, olhou para a câmera e chamou o intervalo.'], ['Perguntar se ele já errou uma notícia', { fama: 3, gr: { jovens: 2, media: -1 } }, 'O corte tem dois milhões de visualizações. O convite de volta não veio.']]),
  dd_ent2: dilema('entrevista', 'O preço do ovo', 'Perguntam quanto custa a dúzia de ovos. A câmera fecha no seu rosto.', [
    ['Responder o preço certo', { gr: { pobres: 3, trab: 2 } }, 'Acertou até os centavos. A sua mãe ligou, orgulhosa.', [40, { gr: { pobres: -3 }, fama: 2 }, 'Você chutou o preço de 1998.']], ['Admitir que não sabe', { integ: 2, gr: { pobres: -1 } }, 'Perdoaram. E mandaram muitas fotos de ovos.'], ['Falar sobre a inflação mundial', { gr: { emp: 1, pobres: -2 } }, 'A resposta teve gráfico. A pergunta era sobre ovo.']]),
  dd_ent3: dilema('entrevista', 'Defender ou não o colega', 'Um colega de partido foi pego em um escândalo. Querem uma palavra sua, agora.', [
    ['Cobrar explicações dele', { integ: 3, rel: -4 }, 'Frase curta e manchete limpa. O grupo do partido ficou mudo.'], ['Pedir que se espere a Justiça', { infl: 1 }, 'Correto, prudente e esquecido antes do intervalo.'], ['Defender com todas as letras', { rel: 5, integ: -3 }, 'Ele agradeceu.', [45, { rel: 3, integ: -5, pop: -1.5 }, 'Saiu um áudio dele no dia seguinte. E a sua defesa, junto.']]]),
  dd_red1: dilema('redes', 'A dancinha do momento', 'A equipe jura que uma dancinha traz cem mil seguidores.', [
    ['Dançar', { fama: 5, gr: { jovens: 3, relig: -1 } }, 'Sem ritmo e com muita coragem. Funcionou.', [35, { fama: 5, pop: -1.5 }, 'Funcionou como remix, com música triste.']], ['Explicar um projeto em trinta segundos', { gr: { media: 2, jovens: 1 }, integ: 1 }, 'Doze mil pessoas viram até o fim. São as certas.'], ['Mostrar um caso resolvido', { fi: 3, gr: { pobres: 2 } }, 'Sem música e sem filtro. Foi o mais compartilhado do mês.']]),
  dd_red2: dilema('redes', 'O xingamento', 'Um perfil sem foto ofende você todos os dias, sempre às 7h15.', [
    ['Responder com gentileza', { integ: 2, gr: { media: 1 } }, 'Ele pediu desculpas e um emprego.'], ['Responder na mesma altura', { fama: 4, estr: 4, integ: -2, gr: { jovens: 2 } }, 'A torcida adorou. O fígado, nem tanto.'], ['Bloquear', { estr: -3 }, 'Silêncio às 7h15. Você quase sentiu falta.', [20, { gr: { jovens: -2 } }, 'Ele publicou o bloqueio como troféu e ganhou mais seguidores que você.']]]),
  dd_red3: dilema('redes', 'A postagem errada', 'A sua equipe publicou um número errado. Já são três mil compartilhamentos.', [
    ['Corrigir e pedir desculpas', { integ: 4 }, 'A correção teve um décimo do alcance e o dobro do respeito.'], ['Apagar e fingir que não houve', { integ: -1 }, 'Quase ninguém notou.', [45, { integ: -5, susp: 2 }, 'Todo mundo tinha a captura de tela.']], ['Insistir no número', { integ: -4, gr: { jovens: 1 } }, 'Os seus acreditaram. Os outros fizeram a conta.']]),
  // ---- ato público e protesto
  dd_ato: dilema('evento', 'O palco e a chuva', 'Vinte minutos antes do ato, o céu desabou. Metade do público está na marquise.', [
    ['Falar na chuva, sem guarda-chuva', { fama: 4, gr: { trab: 2 } }, 'A foto encharcada valeu mais que o discurso.', [30, { saude: -5, fama: 3 }, 'Discurso histórico, gripe também.']], ['Descer e conversar na marquise', { fi: 5, estr: 2 }, 'Sem microfone, ouviram melhor.'], ['Remarcar', { estr: -2, gr: { trab: -1 } }, 'O sol abriu quarenta minutos depois.']]),
  dd_prot: dilema('protesto', 'O grupo mascarado', 'No meio do seu protesto, dez mascarados começam a quebrar um ponto de ônibus.', [
    ['Ficar na frente deles', { integ: 3, gr: { media: 3, mil: 1 } }, 'Eles pararam. A sua perna parou de tremer uma hora depois.', [30, { saude: -8, fama: 5, integ: 3 }, 'Uma pedra perdida e três pontos na testa. O ponto de ônibus sobreviveu.']], ['Encerrar o ato na hora', { gr: { jovens: -2, media: 2 } }, 'Frustração para um lado, alívio para o outro.'], ['Seguir como se não visse', { gr: { jovens: 2, media: -3 }, susp: 2 }, 'As câmeras viram.']]),
  // ---- bastidores
  dd_jan1: dilema('jantar', 'A conta do jantar', 'Um empresário paga a conta de todos antes de você perceber. O vinho custava dois salários.', [
    ['Pagar a sua parte', { din: -5, integ: 3 }, 'O garçom trouxe a máquina, sem disfarçar o espanto.'], ['Agradecer', { infl: 3, integ: -1, gr: { emp: 1 } }, 'Ele disse que não foi nada. Em política, nada tem preço.', [25, { susp: 5, integ: -3 }, 'O recibo apareceu em um processo, com a lista de convidados.']], ['Sair antes da sobremesa', { infl: -1, integ: 2 }, 'O pudim, dizem, era excelente.']]),
  dd_jan2: dilema('jantar', 'O segredo na varanda', 'Um deputado, depois da terceira taça, conta algo grave sobre um aliado seu.', [
    ['Avisar o aliado', { rel: 4, infl: 2 }, 'Ele ficou pálido e, depois, muito grato.'], ['Guardar para depois', { infl: 4, integ: -1 }, 'Informação é como vinho: depende de quando se abre.'], ['Dizer que não quer saber', { integ: 2 }, 'Ele contou do mesmo jeito, para a mesa ao lado.']]),
  // ---- governo
  dd_mut1: dilema('mutirao', 'O funcionário que sabe tudo', 'Dona Neide, há trinta anos na repartição, diz que o problema é um formulário inventado em 1987.', [
    ['Acabar com o formulário', { gr: { serv: 3, emp: 2 }, dou: { emp: 5 } }, 'A fila caiu pela metade. Dona Neide ganhou um bolo.'], ['Criar um sistema novo', { ind: { contas: -0.6 }, dou: { media: 5 } }, 'Funciona no celular, e até sem sinal.', [35, { ind: { contas: -1 }, estr: 5 }, 'O sistema pede o formulário de 1987, digitalizado.']], ['Montar uma comissão', { infl: 1 }, 'A comissão criou um formulário.']], () => ehExec()),
  dd_obra1: dilema('obra', 'A placa', 'A assessoria quer o seu nome em letras enormes na placa. Os operários perguntam onde fica o deles.', [
    ['Colocar o nome dos operários', { gr: { trab: 4 }, integ: 2, dou: { trab: 5 } }, 'Trinta e quatro nomes. As famílias tiram foto até hoje.'], ['Só o nome da obra', { integ: 2 }, 'Ninguém reclamou, o que é raro.'], ['O seu nome, bem grande', { fama: 4, integ: -2 }, 'Dá para ler da estrada.', [30, { fama: 2, susp: 3, integ: -3 }, 'A Justiça mandou cobrir. A lona saiu mais cara que a placa.']]], () => ehExec()),
});
