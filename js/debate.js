'use strict';
// Debate de campanha: quatro rodadas, placar com nota da plateia e adversários que respondem, atacam e disputam entre si.
// Uma parte das perguntas e das acusações sai do que você fez na carreira (PESSOAIS e ACUSACOES).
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
  { q: 'Cada família sabe o preço do mercado. O que você faz com o custo de vida?', o: [['Tirar imposto da comida', 'ora', { e: 40 }, { pobres: 5, media: 4, serv: -5 }], ['Controlar o preço da cesta básica', 'car', { e: -65 }, { pobres: 7, emp: -8, rural: -3 }], ['Ajudar quem planta e quem vende na feira', 'ges', { e: -15, c: 15 }, { rural: 6, trab: 2, emp: -3 }]] },
  { q: 'Quem deve pagar mais imposto?', o: [['Quem tem muito', 'car', { e: -70 }, { trab: 6, pobres: 5, emp: -9 }], ['Ninguém: o governo que gaste menos', 'ora', { e: 65 }, { emp: 8, media: 4, serv: -8 }], ['Quem polui e quem faz mal à saúde', 'ges', { e: -20, c: -30 }, { jovens: 5, emp: -4, rural: -4 }]] },
  { q: 'O funcionário público deve ser avaliado e até demitido por nota?', o: [['Sim, como em qualquer emprego', 'ora', { e: 55 }, { media: 6, emp: 5, serv: -10 }], ['Não, isso vira perseguição política', 'car', { e: -50 }, { serv: 9, media: -5 }], ['Avaliar para treinar, não para demitir', 'art', { e: -10 }, { serv: 3, emp: -3 }]] },
  { q: 'Igreja e política devem andar juntas?', o: [['A fé orienta as minhas decisões', 'car', { c: 65 }, { relig: 9, jovens: -6 }], ['Cada uma no seu lugar', 'ora', { c: -50 }, { jovens: 6, media: 2, relig: -7 }], ['Parceria em obra social, sem púlpito', 'art', { c: 15 }, { relig: 4, pobres: 2, jovens: -3 }]] },
  { q: 'Um jovem de dezesseis anos comete um crime grave. O que você defende?', o: [['Cadeia, como adulto', 'ora', { c: 60 }, { mil: 5, media: 4, jovens: -7 }], ['Internação maior, com escola', 'ges', { c: 10 }, { media: 2, mil: -2, jovens: -2 }], ['Chegar antes do crime, com escola e trabalho', 'car', { c: -50 }, { jovens: 6, pobres: 3, mil: -5 }]] },
  { q: 'As greves param o serviço, e o povo fica sem atendimento. Você corta o ponto?', o: [['Corto no primeiro dia', 'ora', { e: 50, c: 20 }, { media: 5, emp: 5, serv: -9, trab: -4 }], ['Nunca: greve é um direito', 'car', { e: -60 }, { serv: 8, trab: 5, media: -5 }], ['Exijo um mínimo funcionando e negocio', 'art', { e: 0, c: 10 }, { serv: -2, media: 3 }]] },
  { q: 'Por que tanta gente trabalha sem carteira assinada?', o: [['Contratar custa caro demais', 'ora', { e: 60 }, { emp: 8, trab: -6 }], ['Falta fiscalização e sobra patrão esperto', 'car', { e: -55 }, { trab: 8, emp: -7 }], ['Falta uma regra para quem trabalha por aplicativo', 'ges', { e: -15 }, { jovens: 5, media: 2, emp: -4 }]] },
  { q: 'A cidade alaga todo ano. De quem é a culpa?', nivel: 'cidade', o: [['De quem construiu onde não podia', 'ora', { e: 20, c: 20 }, { media: 3, pobres: -6, emp: -2 }], ['Das prefeituras que esqueceram o bairro pobre', 'car', { e: -40 }, { pobres: 7, trab: 3, media: -3 }], ['Do concreto: precisamos de parque e rio limpo', 'ges', { c: -35 }, { jovens: 6, emp: -5 }]] },
  { q: 'O centro está vazio à noite e caro de dia. O que você faz?', nivel: 'cidade', o: [['Desconto de imposto para quem reabrir loja', 'ges', { e: 45 }, { emp: 7, media: 3, serv: -3 }], ['Moradia popular nos prédios vazios', 'car', { e: -60 }, { pobres: 8, jovens: 3, emp: -7 }], ['Mais guarda e luz na rua', 'ora', { c: 45 }, { mil: 5, media: 4, jovens: -4 }]] },
  { q: 'Cachorro na rua, lixo na calçada, som alto. Multa resolve?', nivel: 'cidade', o: [['Resolve, se doer no bolso', 'ora', { c: 45 }, { media: 6, jovens: -5, pobres: -3 }], ['Não: primeiro a prefeitura faz a parte dela', 'car', { e: -30 }, { pobres: 5, trab: 3, media: -3 }], ['Mutirão nos bairros, com os vizinhos', 'art', { c: -10 }, { relig: 2, pobres: 2, serv: -3 }]] },
  { pais: 'br', q: 'Escola cívico-militar: ampliar ou acabar?', o: [['Ampliar', 'ora', { c: 60 }, { mil: 7, relig: 4, serv: -4, jovens: -5 }], ['Acabar e investir no professor', 'car', { c: -55, e: -20 }, { serv: 7, jovens: 5, mil: -7 }], ['Deixar cada escola votar', 'art', { c: 10 }, { media: 3, serv: -2, mil: -2 }]] },
  { pais: 'br', q: 'O Pix deve ter imposto?', o: [['Nunca, e ponto', 'ora', { e: 50 }, { trab: 5, media: 5, serv: -3 }], ['Só para valores muito altos', 'ges', { e: -45 }, { pobres: 3, emp: -6, media: -4 }], ['Trocar vários impostos por um só', 'art', { e: 25 }, { emp: 4, serv: -5 }]] },
  { pais: 'br', q: 'Os indígenas pedem demarcação e os fazendeiros pedem segurança. De que lado você fica?', o: [['Demarcar logo o que está parado', 'car', { c: -50, e: -30 }, { jovens: 7, rural: -10 }], ['Proteger quem já produz na terra', 'ora', { c: 40, e: 45 }, { rural: 10, jovens: -6 }], ['Demarcar e indenizar o produtor', 'ges', { e: -15 }, { rural: -3, jovens: 3, media: -2 }]] },
  { pais: 'br', q: 'Médico formado fora pode atender sem fazer prova?', o: [['Pode, onde não há nenhum', 'car', { e: -45 }, { pobres: 6, rural: 5, serv: -5 }], ['Não: todo mundo faz a prova', 'ora', { c: 25 }, { serv: 5, media: 4, pobres: -4, rural: -4 }], ['Pode, com supervisão por dois anos', 'ges', { e: -15 }, { rural: 3, serv: -3 }]] },
];
const RODADA = { tema: 'o mediador pergunta', confronto: 'confronto direto', pessoal: 'a sua história', ataque: 'você pergunta', final: 'considerações finais' };
const RODADAS_VELHAS = ['tema', 'confronto', 'tema', 'ataque', 'tema', 'final'];
const nota1 = v => num(v, 1);
const talentoTxt = k => `${ATTR[k][0]} ${G.p.attr[k]}`;
// o que o adversário joga na sua cara depende do que está acontecendo na sua carreira
// txt: jeitos de acusar; bom: a melhor saída; cond: quando cabe; dado: o que é citado
const verbo = (k, v) => k !== 'contas' ? v : v === 'subiu' ? 'subiram' : 'caíram'; // 'contas públicas' é plural
const pontosDe = n => pl(Math.max(1, Math.round(n)), 'ponto', 'pontos');
const leiPolemica = () => (G.obra || []).filter(x => !x.fim && LEIS[x.lei]).reverse().find(x => Object.values(LEIS[x.lei].gr).some(v => v <= -3));
const contraDe = lei => GRUPOS[Object.entries(LEIS[lei].gr).sort((a, b) => a[1] - b[1])[0][0]][0].toLowerCase();
const ACUSACOES = {
  processo: { bom: 'art', cond: () => !!G.proc, dado: () => ({ c: G.proc.crime }), txt: [x => `Você responde por ${x.c || G.proc?.crime}. Por que alguém confiaria a chave do cofre a você?`, x => `Amanhã você pode estar aqui ou no fórum, respondendo por ${x.c || G.proc?.crime}. O eleitor vota em quem, no seu advogado?`] },
  suspeita: { bom: 'art', cond: () => !G.proc && G.p.susp > 28, txt: [() => 'Seu nome não sai das páginas policiais. O que você tem a esconder?', () => 'A polícia já sabe o seu telefone de cor. Quer contar o motivo aqui, ou prefere que saia no jornal?'] },
  promessa: { bom: 'art', cond: () => (G.quebra || 0) >= 0.8 && !!G.ultQuebra, dado: () => ({ p: G.ultQuebra }), txt: [x => `Você prometeu ${cit(x.p)} e não cumpriu. Que nota você dá para a sua palavra?`, x => `Eu trouxe a sua lista de promessas. Aqui está escrito ${cit(x.p)}. Cadê?`] },
  piorou: { bom: 'art', cond: () => ehExec() && (balanco()?.pior?.[1] ?? 0) < -2, dado: () => ({ i: balanco().pior[0], v: balanco().pior[1] }), txt: [x => `Desde a sua posse, ${IND[x.i].toLowerCase()} ${verbo(x.i, 'caiu')} ${pontosDe(-x.v)}. Você chama isso de governo?`, x => `Em ${IND[x.i].toLowerCase()}, estamos pior do que no dia em que você chegou. Foi azar ou foi você?`] },
  lei: { bom: 'ges', cond: () => !!leiPolemica(), dado: () => ({ l: leiPolemica().lei }), txt: [x => `Você aprovou ${cit(LEIS[x.l].n)}. Já perguntou o que ${contraDe(x.l)} acham disso?`, x => `${cit(LEIS[x.l].n)} tem a sua assinatura. Quem pagou essa conta não foi você.`] },
  decisao: { bom: 'ges', cond: () => !!casoMarcante(), dado: () => casoMarcante(), txt: [x => `Quando o assunto foi ${cit(x.tit)}, você escolheu ${cit(x.tx)}. Dormiu bem naquela noite?`, x => `${cit(x.tx)}. Foi essa a sua resposta no caso ${cit(x.tit)}. O povo merecia mais.`] },
  camisa: { bom: 'car', cond: () => (G.trocas || 0) >= 1, txt: [() => `Você já trocou de partido${G.trocas > 1 ? ` ${G.trocas} vezes` : ''}. Em qual você vai estar na semana que vem?`] },
  ausente: { bom: 'car', cond: () => !!G.cargo && (G.trab ?? 60) < 42, txt: [() => 'Tentei falar com você no seu gabinete. A cadeira mandou lembranças.'] },
  governo: { bom: 'ges', cond: () => ehExec() && (balanco()?.m ?? 0) < 3, txt: [() => 'Você já governa, e as pessoas não estão satisfeitas. Vai prometer tudo de novo?', () => 'Quem governa há anos não pode falar como quem chegou ontem. O que faltou: tempo ou vontade?'] },
  melhorou: { bom: 'ges', cond: () => ehExec() && (balanco()?.m ?? 0) >= 3, txt: [() => 'Reconheço que algumas coisas melhoraram. Mas a que custo, e para quem?', () => 'Os números subiram, eu sei ler. Só que quem mora longe do centro não come número.'] },
  mandato: { bom: 'ges', cond: () => !!G.cargo && !ehExec(), txt: [() => 'Você já tem um cargo. O que fez nele, além de aparecer em foto?', () => G.minhasLeis ? `Você fala das suas ${G.minhasLeis > 1 ? 'leis' : 'propostas'} como se alguém tivesse lido.` : 'Um mandato inteiro, e nenhuma lei com o seu nome. O que você faz o dia todo?'] },
  novato: { bom: 'car', cond: () => !G.cargo && !G.hist.length, txt: [() => 'Você nunca administrou nada. Isto aqui não é estágio.', () => 'Todo mundo tem um tio que resolveria tudo. Por que votar em você, e não nele?', () => 'Boa vontade eu também tenho. Você já fechou uma conta no fim do mês com dinheiro dos outros?'] },
  volta: { bom: 'car', cond: () => !G.cargo && G.hist.length > 0, txt: [() => 'Você já teve a sua chance. Por que daria certo agora?', () => `Você já foi ${nomeCargo(G.hist.at(-1).id)}. O povo mandou você descansar. Não descansou por quê?`] },
};
function acusacao() {
  const u = G.camp?.acs || [], l = Object.keys(ACUSACOES).filter(k => ACUSACOES[k].cond()), n = l.filter(k => !u.includes(k)), forte = n.filter(k => !['governo', 'melhorou', 'mandato', 'novato', 'volta'].includes(k));
  return esc(forte.length && chance(75) ? forte : n.length ? n : l.length ? l : ['novato']);
}
const textoAcusacao = p => { const a = ACUSACOES[p.ac] || ACUSACOES.novato; return a.txt[(p.av || 0) % a.txt.length](p.ax || {}); };
// perguntas do mediador sobre a sua carreira. Resposta: [texto, talento, bônus, efeito, incerteza]
const provaBoa = () => ehExec() ? clamp((balanco()?.m ?? 0) * 0.4, -1.5, 1.5) : G.minhasLeis >= 3 ? 1 : G.minhasLeis ? 0.2 : -1;
const RUIM = () => [['Assumir o erro e dizer o que mudou', 'art', 0.9, { integ: 2, rel: -2, fi: -1 }, 1.2], ['Mostrar o que deu certo', 'ges', provaBoa(), { gr: { media: 2, jovens: -1 } }, 1.4], ['Culpar quem não deixou você trabalhar', 'ora', 0.2, { integ: -2, fi: 2, gr: { media: -2 } }, 2.8]];
const BOM = () => [['Dividir o mérito com a equipe', 'art', 0.4, { gr: { serv: 3 }, fama: -1, integ: 1 }, 1.2], ['Dizer que foi o seu trabalho', 'ora', 0.7, { fama: 3, fi: 2, gr: { serv: -3 } }, 2.4], ['Contar a história de uma pessoa ajudada', 'car', 0.6, { gr: { pobres: 3, emp: -1 } }, 1.8]];
const PESSOAIS = {
  lei: { cond: () => (G.obra || []).some(x => !x.fim), dado: () => { const x = esc(G.obra.filter(y => !y.fim).slice(-4)); return { l: x.lei, nv: x.nv }; }, q: x => `A lei ${cit(LEIS[x.l].n)} é sua e vale para ${LUGAR[x.nv]}. O que mudou na vida das pessoas?`, o: BOM },
  leiruim: { cond: () => !!leiPolemica(), dado: () => ({ l: leiPolemica().lei }), q: x => `${maiusc(contraDe(x.l))} reclamam até hoje da sua lei ${cit(LEIS[x.l].n)}. Você faria de novo?`, o: x => [['Faria igual', 'ora', 0.8, { fi: 3, integ: 1, gr: { [Object.entries(LEIS[x.l].gr).sort((a, b) => a[1] - b[1])[0][0]]: -4 } }, 1.8], ['Faria, com ajustes', 'art', 0.2, { infl: 1, fi: -1 }, 1], ['Não faria', 'car', -0.3, { gr: { [Object.entries(LEIS[x.l].gr).sort((a, b) => a[1] - b[1])[0][0]]: 4 }, fi: -3, integ: -1 }, 1.6]] },
  quebrou: { cond: () => (G.quebra || 0) >= 0.8 && !!G.ultQuebra, dado: () => ({ p: G.ultQuebra }), q: x => `Na última campanha, você prometeu ${cit(x.p)}. Não aconteceu. O que você diz a quem acreditou?`, o: RUIM },
  cumpriu: { cond: () => !!G.ultCumpriu, dado: () => ({ p: G.ultCumpriu }), q: x => `Você prometeu ${cit(x.p)} e cumpriu. Isso é raro. Qual foi o segredo?`, o: BOM },
  melhor: { cond: () => ehExec() && (balanco()?.melhor?.[1] ?? 0) > 3, dado: () => ({ i: balanco().melhor[0], v: balanco().melhor[1] }), q: x => `${IND[x.i]} ${verbo(x.i, 'subiu')} ${pontosDe(x.v)} desde a sua posse. Foi o seu governo ou foi sorte?`, o: BOM },
  pior: { cond: () => ehExec() && (balanco()?.pior?.[1] ?? 0) < -2, dado: () => ({ i: balanco().pior[0], v: balanco().pior[1] }), q: x => `${IND[x.i]} ${verbo(x.i, 'caiu')} ${pontosDe(-x.v)} no seu governo. O que deu errado?`, o: RUIM },
  escandalo: { cond: () => !!G.proc || G.p.susp > 24 || G.hist.some(h => /prisão|cassa|condena/.test(h.fim || '')), q: () => 'O seu nome aparece em uma investigação. O eleitor pode confiar em você?', o: () => [['Abrir as contas aqui, ao vivo', 'ges', G.p.prov < 12 ? 1.6 : -1.6, { integ: G.p.prov < 12 ? 4 : -4 }, 1.6], ['Dizer que é perseguição', 'ora', 0.3, { fi: 3, integ: -2, gr: { media: -3 } }, 2.6], ['Respeitar a Justiça e não comentar', 'art', -0.4, { fi: -2, integ: 1 }, 0.8]] },
  decisao: { cond: () => !!casoMarcante(), dado: () => casoMarcante(), q: x => `No caso ${cit(x.tit)}, você decidiu ${cit(x.tx)}. Tomaria a mesma decisão hoje?`, o: () => [['Tomaria, sem pensar duas vezes', 'ora', 0.6, { fi: 3, infl: -2 }, 2], ['Explicar o que pesou na hora', 'ges', 0.5, { gr: { media: 2 }, fi: -1 }, 1.1], ['Admitir que hoje faria diferente', 'car', 0.1, { integ: 2, fi: -2, gr: { jovens: 2 } }, 1.8]] },
  rival: { cond: () => !!rv() && rv().eu + rv().ele > 0, dado: () => ({ n: rv().n }), q: x => `${x.n} critica você há anos. Cite uma coisa boa que essa pessoa já fez.`, o: () => [['Citar, com sinceridade', 'car', 0.5, { integ: 3, fi: -2 }, 1.2], ['Dizer que continua procurando', 'ora', 0.5, { fama: 2, fi: 2, integ: -1, gr: { media: -2 } }, 2.4], ['Falar da equipe do adversário', 'art', 0.1, { infl: 2, fi: -1 }, 1]] },
  perdeu: { cond: () => (G.urnas || []).length > 0 && !G.urnas.at(-1).g, q: () => 'Você perdeu a última eleição. O que aprendeu com a derrota?', o: () => [['A ouvir mais', 'car', 0.6, { integ: 2, infl: -1 }, 1.4], ['Que campanha sem estrutura não anda', 'art', 0.2, { rel: 3, gr: { jovens: -2 } }, 1], ['Que o povo pode errar uma vez', 'ora', 0, { fi: 4, pop: -1 }, 2.8]] },
  origem: { cond: () => true, q: () => G.cargo || G.hist.length ? `Antes da política, a sua profissão era outra: ${flex(ORIGENS[G.p.orig][0], G.p.g).toLowerCase()}. O que sobrou daquela pessoa?` : `A sua profissão é outra: ${flex(ORIGENS[G.p.orig][0], G.p.g).toLowerCase()}. O que isso ensina sobre governar?`, o: () => [['Contar um dia difícil daquele tempo', 'car', 0.6, { gr: { trab: 2 }, estr: 2 }, 1.6], ['Explicar o método que você aprendeu', 'ges', 0.4, { gr: { media: 2, jovens: -1 } }, 1], ['Dizer que quem veio de fora vê melhor', 'ora', 0.3, { fi: 2, infl: -3 }, 2.2]] },
  medo: { cond: () => true, q: () => 'Última do bloco: qual é o seu maior defeito?', o: () => [['Contar um defeito de verdade', 'car', 0.7, { integ: 3, fi: -1 }, 2.2], ['“Eu trabalho demais”', 'ora', -0.9, { integ: -1, gr: { jovens: -2 } }, 1], ['Dizer que quem sabe é a sua família', 'art', 0.4, { gr: { relig: 2 }, estr: -2 }, 1.2]] },
};
function sortearPessoal() {
  const u = G.camp?.pes || [], l = Object.keys(PESSOAIS).filter(k => PESSOAIS[k].cond() && !u.includes(k)), f = l.filter(k => !['origem', 'medo'].includes(k)), k = f.length ? esc(f) : l.length ? esc(l) : null; if (!k) return null;
  if (G.camp) (G.camp.pes ??= []).push(k); return { k, x: PESSOAIS[k].dado?.() || {} };
}
// monta o debate na primeira vez que ele aparece (vale também para saves antigos, que só guardavam um nome e um tema)
function debate(p) {
  if (p.mesa) { p.tipos ??= RODADAS_VELHAS; return p; }
  const nv = G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel(), gr = G.camp ? cargoDef(G.camp.cargo).grau : 3;
  const adv = (G.camp?.adv.length ? [...G.camp.adv].sort((a, b) => b.fz - a.fz).slice(0, 3) : [pessoa({ n: p.adv || 'Adversário', p: sortearPartido().s })]);
  p.mesa = [{ eu: true, n: G.p.n, pts: 0 }, ...adv.map(a => { const q = part(a.p) || { e: 0, c: 0 }; if (G.camp) a.ora ??= clamp(Math.round(2.1 + gr * 0.19 + (G.dif || 1) * 0.5 + normal() * 0.8), 1, 5); return { n: a.n, p: a.p, g: a.g, v: a.v, ora: a.ora || 3, e: q.e, c: q.c, pts: 0 }; })];
  const ts = DEBATES.map((d, i) => i).filter(i => { const d = DEBATES[i]; return (!d.pais || d.pais === G.pais) && (!d.nivel || d.nivel === nv) && !G.camp?.temas.includes(i); });
  p.temas = []; const seg = (G.camp?.debates || 1) > 1; p.tipos = seg ? ['tema', 'ataque', 'pessoal', 'final'] : ['tema', 'confronto', 'pessoal', 'final']; p.pes = sortearPessoal(); if (!p.pes) p.tipos[2] = 'tema';
  while (p.temas.length < 2) { const l = ts.length ? ts : DEBATES.map((d, i) => i).filter(i => !DEBATES[i].pais && !p.temas.includes(i)); const i = esc(l); p.temas.push(i); if (ts.includes(i)) ts.splice(ts.indexOf(i), 1); }
  if (G.camp) G.camp.temas.push(...p.temas);
  p.rod = 0; p.fala = []; p.ac = acusacao(); p.ax = ACUSACOES[p.ac].dado?.() || {}; p.av = ri(0, 9); if (G.camp && !seg) (G.camp.acs ??= []).push(p.ac); p.riv = 1 + ri(0, adv.length - 1);
  return p;
}
const perguntaDe = p => DEBATES[p.temas[p.tipos.slice(0, p.rod).filter(t => t === 'tema').length]];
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
const quemGosta = g => { const nm = f => Object.keys(g).filter(k => f(g[k])).map(k => GRUPOS[k][0].toLowerCase()).join(', '), a = nm(x => x > 0), b = nm(x => x < 0); return [a && `agrada: ${a}`, b && `incomoda: ${b}`].filter(Boolean).join('; '); };
const reacao = v => v >= 7.5 ? 'A plateia aplaudiu antes da hora.' : v >= 5.8 ? 'Resposta firme, cabeças balançando que sim.' : v >= 4 ? 'Passou, sem empolgar.' : 'Você se enrolou e o tempo acabou no meio da frase.';
const naFrente = (m, menos) => m.filter(x => x !== menos).sort((a, b) => b.pts - a.pts)[0];
// os adversários também brigam entre si: cada um mira quem está na frente
function brigas(p, so) {
  for (const a of so ? [esc(p.mesa.filter(x => !x.eu))] : p.mesa) if (!a.eu) { const t = naFrente(p.mesa, a); if (!t || (t.eu && p.mesa.length > 2 && chance(35))) continue; const ora = t.eu ? G.p.attr.ora : t.ora;
    if (chance(clamp(45 + (a.ora - ora) * 9, 15, 75))) { a.pts += 1; t.pts -= 1; p.fala.push(`${a.n} foi para cima de ${t.eu ? 'você' : t.n} e acertou: +1 e −1.`); } else { a.pts -= 1; p.fala.push(`${a.n} atacou ${t.eu ? 'você' : t.n} e levou a pior: −1.`); } }
}
function opcoesDebate(p) {
  debate(p); const eu = p.mesa[0], r = p.tipos[p.rod];
  const jogada = f => () => { p.fala = []; f(); return seguir(p); };
  if (r === 'tema') return perguntaDe(p).o.map(([t, k, v, gr]) => { const muro = !Object.keys(v).length, jafoi = G.camp?.muro || 0, co = muro ? -0.5 - Math.min(2, jafoi) * 0.6 : coerencia(v, G.p); return [t, jogada(() => {
    const n = notaEu(k, co, 1.9, muro ? jafoi ? 'de novo em cima do muro' : 'ficou em cima do muro' : ideiaTxt(co, 'suas ideias')); eu.pts += n; const nv = G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel(); if (muro) { if (G.camp) G.camp.muro = jafoi + 1; ganhaFieis(nv, -2); } else ganhaFieis(nv, co > 0.45 ? 1.5 : co < -0.4 ? -2 : 0); const g = {}; for (const x in gr) g[x] = gr[x] * (0.25 + n / 20); ef({ gr: g });
    const nomes = f => Object.keys(gr).filter(x => f(gr[x])).map(x => GRUPOS[x][0].toLowerCase()).join(', '), bom = nomes(x => x > 1), ruim = nomes(x => x < -1);
    p.fala.push(`Você, nota ${nota1(n)}: ${cit(t)}${MOT}${bom ? `<br><span class="mut peq">Gostaram: ${bom}${ruim ? `. Não gostaram: ${ruim}` : ''}</span>` : ruim ? `<br><span class="mut peq">Não gostaram: ${ruim}</span>` : ''}`);
    for (const a of p.mesa) if (!a.eu) { const o = [...perguntaDe(p).o].sort((x, y) => coerencia(y[2], a) - coerencia(x[2], a) + rnd(-0.7, 0.7))[0], ca = coerencia(o[2], a), m = notaAdv(a, ca - 0.4, ideiaTxt(ca, `as ideias do ${a.p}`)); a.pts += m; p.fala.push(`${a.n}, nota ${nota1(m)}: ${cit(o[0])}${MOT}`); }
    if (p.rod) brigas(p, true);
  }), `${talentoTxt(k)}${muro ? ', em cima do muro: não irrita nem convence' : co > 0.45 ? ', combina com você' : co < -0.4 ? ', contradiz suas ideias' : ''}. ${quemGosta(gr)}`]; });
  if (r === 'pessoal') return PESSOAIS[p.pes.k].o(p.pes.x).map(([t, k, b, e, var_]) => [t, jogada(() => {
    const n = notaEu(k, b, var_, b > 0.75 ? 'boa saída para essa pergunta' : b < -0.8 ? 'a resposta não se sustentou' : ''); eu.pts += n; const { fi, ...x } = e; if (fi) ganhaFieis(G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel(), fi); if (x.fama) x.nivel = G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel(); ef(x);
    p.fala.push(`Você, nota ${nota1(n)}: ${cit(t.replace(/[“”]/g, ''))}. ${reacao(n)}${MOT}`); for (const y of p.mesa) if (!y.eu) { const m = notaAdv(y); y.pts += m; p.fala.push(`${y.n}, nota ${nota1(m)}, falando de si.${MOT}`); } brigas(p, true);
  }), `${talentoTxt(k)}. ${dicaSit(e)}`]);
  if (r === 'confronto') { const a = p.mesa[p.riv], bom = (ACUSACOES[p.ac] || ACUSACOES.novato).bom;
    const resp = (k, var_, f) => jogada(() => { const n = notaEu(k, k === bom ? 1.1 : 0, var_, k === bom ? 'era a melhor saída para essa cobrança' : ''); eu.pts += n; p.fala.push(`Você, nota ${nota1(n)}. ${reacao(n)}${MOT}`); if (f) f(n); for (const x of p.mesa) if (!x.eu) { const m = notaAdv(x, x === a && n > 7 ? -1.5 : 0, x === a && n > 7 ? 'sentiu a sua resposta' : ''); x.pts += m; p.fala.push(`${x.n}, nota ${nota1(m)} no confronto.${MOT}`); } });
    return [['Responder com dados e resultados', resp('ges', 1.2), talentoTxt('ges')], ['Contar a sua história', resp('car', 1.4), talentoTxt('car')], ['Pedir direito de resposta e desarmar', resp('art', 0.7), talentoTxt('art') + ', seguro'],
      ['Contra-atacar', resp('ora', 3, n => { if (n >= 6) { a.pts -= 1.5; p.fala.push(`${a.n} ficou sem reação: −1,5.`); } }), talentoTxt('ora') + ', tudo ou nada']]; }
  if (r === 'ataque') { const l = p.mesa.filter(x => !x.eu).map(a => { const ch = clamp(50 + (G.p.attr.ora - a.ora) * 11 + (G.p.attr.art - 3) * 4, 15, 85); return [`Perguntar a ${a.n}`, jogada(() => {
      if (chance(ch)) { eu.pts += 2; a.pts -= 2; p.fala.push(`${a.n} não soube responder e olhou para a assessoria. Você ganha 2 pontos, ${a.n} perde 2.`); } else { eu.pts -= 1; a.pts += 1.5; p.fala.push(`${a.n} esperava a pergunta e respondeu sorrindo. Você perde 1 ponto, ${a.n} ganha 1,5.`); } brigas(p); }), `chance ${pctD(ch)}`]; });
    return [...l, ['Usar o tempo para falar da sua proposta', jogada(() => { eu.pts += 0.7; p.fala.push('Você evitou a briga e falou direto com a câmera: +0,7.'); brigas(p); }), 'sem risco']]; }
  const fim = (k, var_, f) => jogada(() => { const n = notaEu(k, 0.3, var_); eu.pts += n; p.fala.push(`Você, nota ${nota1(n)}. ${reacao(n)}${MOT}`); if (f) f(n); for (const x of p.mesa) if (!x.eu) { const m = notaAdv(x); x.pts += m; p.fala.push(`${x.n}, nota ${nota1(m)}.${MOT}`); } });
  const t = naFrente(p.mesa, eu);
  return [['Falar com o coração', fim('car', 2.2), talentoTxt('car') + ', imprevisível'], ['Resumir o seu plano de governo', fim('ges', 1), talentoTxt('ges') + ', seguro'], ['Chamar os eleitores dos outros candidatos', fim('art', 1.4), talentoTxt('art')],
    [`Pedir voto contra ${t.n}`, fim('ora', 2, n => { if (n >= 6) { t.pts -= 1.5; p.fala.push(`O recado contra ${t.n} pegou: −1,5.`); } }), talentoTxt('ora') + ', ataque']];
}
const pctD = v => Math.round(v) + '%';
function seguir(p) {
  if (++p.rod < p.tipos.length) { G.fila.unshift({ ev: 'debate', p }); return { segue: true }; }
  const m = [...p.mesa].sort((a, b) => b.pts - a.pts), pos = m.findIndex(x => x.eu) + 1, md = soma(m.map(x => x.pts)) / m.length;
  // quem foi bem no palco cresce nas pesquisas, e quem foi mal encolhe
  if (G.camp) for (const x of m) { const a = !x.eu && G.camp.adv.find(y => y.n === x.n); if (a) a.fz *= clamp(1 + (x.pts - md) * 0.017, 0.88, 1.12); }
  p.fim = true; const placar = () => placarDebate(p), dif = Math.abs(m[0].pts - m[1].pts);
  if (pos === 1) { crescer('ora', 34); ef({ camp: 18, fama: 3, nivel: G.camp ? cargoDef(G.camp.cargo).nivel : meuNivel() }); noticia(`${G.p.n} vence o debate contra ${m[1].n}.`, 1); return { tit: dif < 1.5 ? 'Vitória apertada no debate' : 'Você venceu o debate', txt: dif < 1.5 ? `Foi por pouco. ${m[1].n} também saiu dizendo que venceu.` : 'O corte da sua melhor resposta já está em todos os celulares.', html: placar }; }
  if (m.length > 2 && pos === m.length) { crescer('ora', 8); ef({ camp: -7, estr: 6 }); noticia(`${m[0].n} vence o debate; ${G.p.n} sai menor do que entrou.`, -1); return { tit: 'Você perdeu o debate', txt: `${m[0].n} dominou o palco. Sua equipe desligou a televisão antes do fim.`, html: placar }; }
  crescer('ora', pos === 2 ? 18 : 12); ef({ camp: pos === 2 ? 7 : 2, estr: 2 }); noticia(`${m[0].n} vence o debate.`); return { tit: `Você ficou em ${pos}º lugar no debate`, txt: `${m[0].n} levou a noite${dif < 1.5 ? ', por muito pouco' : ''}. Você saiu de pé.`, html: placar };
}
const textoDebate = p => { debate(p); const r = p.tipos[p.rod]; return r === 'tema' ? `O mediador pergunta: ${cit(perguntaDe(p).q)}` : r === 'pessoal' ? `O mediador olha as anotações sobre você: ${cit(PESSOAIS[p.pes.k].q(p.pes.x).replace(/[“”]/g, '\''))}` : r === 'confronto' ? `${p.mesa[p.riv].n} se vira para você: ${cit(textoAcusacao(p).replace(/[“”]/g, '\''))}` : r === 'ataque' ? 'Agora é a sua vez de perguntar. Quem você chama para o centro do palco?' : 'Um minuto para cada um, olhando para a câmera. É a última impressão.'; };
// placar e o que aconteceu na rodada anterior
function placarDebate(p) {
  debate(p); const m = [...p.mesa].sort((a, b) => b.pts - a.pts), mx = Math.max(10, ...m.map(x => x.pts));
  const quem = p.tipos[p.rod] === 'confronto' ? p.mesa[p.riv] : null;
  return `<div class="placar">${m.map((x, i) => `<div class="deb ${x.eu ? 'eu' : ''}"><b class="num">${p.rod ? i + 1 + 'º' : ''}</b>${retrato(x.eu ? G.p : x, 38)}<div><span>${x.eu ? 'Você' : x.n}${x.p ? ` ${tagP(x.p)}` : ''}${x === quem ? ' <em class="risco a">te questiona</em>' : ''}</span><div class="barra"><i class="${x.eu ? '' : 'm2'}" style="width:${clamp(x.pts / mx * 100)}%"></i></div></div><b class="num">${nota1(x.pts)}</b></div>`).join('')}</div>${p.fala.length ? `<div class="fala"><b>${p.fim ? 'Na última rodada' : 'Na rodada anterior'}</b><ul>${p.fala.map(f => `<li>${f}</li>`).join('')}</ul></div>` : ''}`;
}
