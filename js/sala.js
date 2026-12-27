'use strict';
// Governar por decisões: a equipe traz um problema, você responde, e o orçamento muda por trás.
// Também as prioridades do ano e as crises em capítulos (G.crise), que mudam conforme as escolhas.

// ---------- decisões com efeito ----------
// chaves extras: orc e imp (orçamento), fi (eleitores fiéis), dou (entrega a um público), c (controle da crise), lc (laço com pessoas), mem (o que a pessoa lembra)
function mexeOrc(o, imp) {
  if (ehExec()) { const e = G.ent[meuNivel()]; for (const k in o || {}) e.orc[k] = clamp(e.orc[k] + o[k], 2, 9); if (imp) e.imp = clamp(e.imp + imp, 2, 9); return; }
  if (meuCargo()?.tipo !== 'min') return; const b = {}; for (const k in o || {}) { const i = k === 'social' ? 'igualdade' : k; if (IND[i]) b[i] = o[k] * 0.7; } if (Object.keys(b).length) ef({ base: b, nivel: 'nacao' });
}
function aplicaDec(e, p = {}) {
  const { orc, imp, fi, dou, c, lc, mem, ...x } = e; if (orc || imp) mexeOrc(orc, imp); if (fi) ganhaFieis(alvoNivel(), fi); if (dou) for (const k in dou) entregar(k, dou[k]);
  if (c && G.crise) G.crise.c = clamp(G.crise.c + c); if (lc) for (const k in lc) laco(k, lc[k], p); if (mem) lembraDe(p, mem, lc);
  if (x.fama) x.nivel = alvoNivel(); ef(x);
}
const listaOrc = (o, f) => Object.keys(o || {}).filter(k => f(o[k])).map(k => ORC[k].toLowerCase()).join(' e ');
function dicaDec(e) { const mais = listaOrc(e.orc, v => v > 0), menos = listaOrc(e.orc, v => v < 0); return [mais && `mais dinheiro: ${mais}`, menos && `menos dinheiro: ${menos}`, e.imp > 0 && 'sobe imposto', e.imp < 0 && 'baixa imposto', e.c > 9 && 'acalma a crise', e.c < -4 && 'pode piorar a crise', ...dicaLaco(e.lc), dicaSit(e)].filter(Boolean).slice(0, 4).join('; '); }
function dicaLaco(lc) { const c = Object.keys(lc || {}).filter(k => ['casa', 'par', 'filho'].includes(k)), g = Object.keys(lc || {}).filter(k => !c.includes(k)), s = l => soma(l.map(k => lc[k])); return [c.length && (s(c) > 0 ? 'aproxima a família' : 'magoa a família'), g.length && (s(g) > 0 ? 'fortalece a amizade' : 'pode magoar')]; }
// [texto, efeito, resultado, [risco, efeito, resultado]?]; b melhora ou piora a chance conforme quem cuida do assunto
function opDec([l, e, t, r], p = {}, depois) {
  const k = r ? Math.round(clamp(r[0] - (p.b || 0), 3, 75)) : 0;
  return [falaDe(l, p), () => { const mal = r && chance(k); aplicaDec(mal ? r[1] : e, p); const x = falaDe(mal ? r[2] : t, p); depois?.(mal); return x; }, [dicaDec(e), r && `risco ${nomeRisco(k)} (${k}%)`].filter(Boolean).join('; ')];
}
// troca marcas pelo nome e pelo gênero de quem está na cena
const falaDe = (s, p) => String(s).replace(/\{n\}/g, p.n || 'Alguém').replace(/\{([^}|]*)\|([^}]*)\}/g, (_, m, f) => p.g === 'f' ? f : m).replace(/\[([^\]|]*)\|([^\]]*)\]/g, (_, m, f) => gen(m, f));

// ---------- a equipe traz um problema ----------
const pastaMin = () => meuCargo()?.tipo === 'min' ? G.cargo.pasta || 'economia' : null;
const governa = () => (ehExec() || !!pastaMin()) && !G.pres && !G.exilio;
const quemTraz = k => { const m = ehExec() ? G.gab[k] : null; return m ? { k, n: m.n, g: m.g, b: Math.round((m.comp - 50) * 0.25) } : { k, n: '', g: 'm', b: ehExec() ? -10 : Math.round(G.p.attr.ges * 2 - 4) }; };
const cargoAux = g => meuNivel() === 'nacao' ? (g === 'f' ? 'ministra' : 'ministro') : (g === 'f' ? 'secretária' : 'secretário');
const abreFala = p => p.n ? `${p.n}, ${cargoAux(p.g)} ${p.k === 'infra' || p.k === 'social' ? 'de' : 'da'} ${PASTAS[p.k][0]}, entra na sala. ` : ehExec() ? `Ninguém comanda a área de ${PASTAS[p.k]?.[0] || 'governo'}, e o problema subiu direto para você. ` : 'A sua equipe técnica pede uma decisão. ';
// quem traz o caso e o estado da área mudam o que é dito
function climaCaso(p) {
  if (!ehExec() || !p.k || !PASTAS[p.k]) return ''; const a = areaDe(p.k), nm = PASTAS[p.k][0], de = /^(infra|social)$/.test(p.k) ? 'de' : 'da', m = G.gab[p.k];
  if (a.d < -3) return ` Desde a sua posse, a área ${de} ${nm} só caiu, e o assunto ficou mais pesado.`; if (a.v < 34) return ` Com a área ${de} ${nm} em crise, qualquer erro aparece.`; if (a.d > 5) return ' A área vem melhorando, e as pessoas esperam mais do mesmo.';
  if (!m) return ''; return m.comp >= 72 ? ' Os números estão prontos, em uma página só.' : m.comp < 42 ? ' Os números não batem, e ninguém sabe explicar por quê.' : m.hon < 35 ? ' O jeito de falar é de quem já escolheu por você.' : '';
}
const mesa = (pasta, tit, txt, ops, nv) => ({ pasta, nv, dado: () => quemTraz(pasta), tit: () => tit, txt: p => abreFala(p) + txt + climaCaso(p), op: p => ops.map(o => opDec(o, p)) });
Object.assign(EV, {
  // ---- economia
  gv_caixa: mesa('economia', 'A conta não fecha', 'O dinheiro previsto não entrou. Falta um pedaço para fechar o ano, e alguém vai reclamar de qualquer jeito.', [
    ['Subir imposto', { imp: 1, gr: { emp: -5, media: -3 }, ind: { contas: 3 } }, 'O caixa respirou. O comércio, nem tanto.'],
    ['Cortar obras', { orc: { infra: -1 }, gr: { emp: -2, trab: -2 }, ind: { contas: 3 } }, 'Três canteiros pararam. As placas de inauguração já estavam prontas.'],
    ['Cortar a própria máquina', { orc: { maquina: -1 }, gr: { serv: -6, media: 3 }, ind: { contas: 2 } }, 'Menos carro oficial, menos cafezinho e um ofício de protesto por hora.']]),
  gv_fabrica: mesa('economia', 'A fábrica quer desconto', 'Uma montadora promete quatro mil empregos, se não pagar imposto por dez anos. Outro lugar já ofereceu quinze.', [
    ['Dar o desconto', { ind: { emprego: 3, contas: -2.5 }, gr: { trab: 4, emp: 4 }, dou: { trab: 6 } }, 'Fábrica confirmada. O primeiro dia teve fila de emprego na calçada.', [30, { ind: { contas: -3 }, gr: { trab: -3 }, integ: -1 }, 'Pegaram o desconto e abriram metade das vagas. A outra metade virou robô.']],
    ['Oferecer estrada e curso, sem desconto', { orc: { infra: 1 }, ind: { emprego: 1.5 }, dou: { trab: 4, emp: 3 } }, 'Vieram, menores e para ficar.', [40, { infl: -2 }, 'Agradeceram o cafezinho e foram para o vizinho.']],
    ['Apostar nos pequenos negócios daqui', { ind: { emprego: 1 }, gr: { media: 4, emp: -2 }, dou: { media: 6 } }, 'Nenhuma foto de helicóptero, e trezentas portas abertas.']]),
  gv_salario: mesa('economia', 'Reajuste dos servidores', 'Faz três anos que o salário do funcionalismo não sobe. Se subir, falta para outra coisa.', [
    ['Dar o aumento cheio', { orc: { maquina: 1 }, gr: { serv: 8, emp: -3 }, dou: { serv: 9 }, ind: { contas: -2 } }, 'Aplausos no pátio e silêncio na contabilidade.'],
    ['Dar metade agora e metade depois', { gr: { serv: 3 }, dou: { serv: 4 }, ind: { contas: -1 } }, 'Ninguém saiu feliz, e ninguém parou de trabalhar.'],
    ['Dizer que não dá', { gr: { serv: -7, emp: 3 }, integ: 1 }, 'Sinceridade registrada em ata e em faixa.']]),
  gv_feirao: mesa('economia', 'Perdoar dívidas', 'Metade das famílias deve ao governo. A ideia é perdoar os juros de quem pagar agora.', [
    ['Perdoar os juros', { ind: { contas: 2 }, gr: { pobres: 4, media: 3 }, dou: { pobres: 4 } }, 'A fila deu a volta no quarteirão, e desta vez era para pagar.'],
    ['Perdoar só os mais pobres', { gr: { pobres: 6, media: -2 }, dou: { pobres: 7 }, ind: { contas: -1 } }, 'Dona Cida emoldurou o recibo de dívida zero.'],
    ['Cobrar todo mundo igual', { ind: { contas: 3, integridade: 0.5 }, gr: { pobres: -5, emp: 2 } }, 'Quem sempre pagou em dia mandou uma carta de agradecimento.']]),
  gv_moeda: mesa('economia', 'Tudo mais caro', 'O preço da comida subiu pelo terceiro mês. Querem que você faça alguma coisa até sexta-feira.', [
    ['Tirar imposto da comida', { ind: { contas: -2.5 }, gr: { pobres: 6, trab: 3 }, dou: { pobres: 6 } }, 'O feijão baixou. O mercado levou duas semanas para avisar.'],
    ['Congelar os preços', { gr: { pobres: 4, emp: -7 }, pop: 1 }, 'Funcionou por enquanto.', [55, { ind: { economia: -3 }, gr: { pobres: -4, emp: -6 } }, 'O preço ficou parado, e a prateleira ficou vazia.']],
    ['Gastar menos e esperar', { orc: { maquina: -1 }, ind: { economia: 1.5, contas: 1 }, gr: { pobres: -4, emp: 4 } }, 'Os economistas elogiaram. Eles não fazem feira.']], ['nacao']),
  // ---- saúde
  gv_fila: mesa('saude', 'A fila da cirurgia', 'Há gente esperando operação há dois anos. Dá para contratar hospitais particulares, mas custa.', [
    ['Contratar os particulares', { orc: { saude: 1 }, ind: { saude: 2, contas: -2 }, dou: { pobres: 6, media: 4 } }, 'Onze mil cirurgias em seis meses. Alguém voltou a jogar bola aos setenta.'],
    ['Tirar das obras para pagar', { orc: { saude: 1, infra: -1 }, ind: { saude: 1.5 }, dou: { pobres: 5 }, gr: { emp: -3 } }, 'O viaduto espera. Os joelhos, não.'],
    ['Organizar a fila que já existe', { ind: { saude: 1.5 }, integ: 2, dou: { pobres: 3 } }, 'Um terço da fila já tinha operado, mudado ou morrido. O resto andou.', [30, { ind: { saude: -1 }, gr: { serv: -3 } }, 'O sistema novo caiu na primeira manhã e levou a fila junto.']]]),
  gv_medicos: mesa('saude', 'Faltam médicos longe do centro', 'Ninguém quer trabalhar nos postos mais distantes. Há três jeitos de resolver, e nenhum é bonito.', [
    ['Pagar o dobro para quem for', { orc: { saude: 1 }, dou: { rural: 8, pobres: 4 }, ind: { contas: -1.5 } }, 'O posto abriu com fila e com bolo.'],
    ['Trazer médicos de fora', { ind: { saude: 1.5 }, dou: { rural: 6 }, gr: { serv: -4, media: -1, rural: 3 } }, 'O sotaque atrapalhou por uma semana. O remédio, não.'],
    ['Consulta por vídeo', { ind: { saude: 1 }, gr: { jovens: 3 }, dou: { media: 3 } }, 'Funcionou onde havia sinal.', [35, { gr: { rural: -4 } }, 'Onde não havia médico, também não havia internet.']]]),
  gv_vacina: mesa('saude', 'Vacinas encalhadas', 'Sobraram vacinas e boatos. Metade dos pais não levou os filhos.', [
    ['Vacinar dentro das escolas', { ind: { saude: 2 }, dou: { pobres: 4, media: 3 }, gr: { relig: -1 } }, 'Choro coletivo, pirulito e nenhum caso novo.'],
    ['Exigir vacina para a matrícula', { ind: { saude: 2.5 }, gr: { media: 2, relig: -5, jovens: 1 } }, 'A procura triplicou. As reclamações também.'],
    ['Chamar padres, pastores e craques', { ind: { saude: 1.5 }, gr: { relig: 4, pobres: 2 } }, 'O vídeo do goleiro com medo de agulha convenceu mais que dez cartilhas.']]),
  gv_hospital: mesa('saude', 'O hospital pela metade', 'A obra do hospital parou há quatro anos. Terminar custa mais do que começar outro.', [
    ['Terminar de uma vez', { orc: { saude: 1 }, ind: { saude: 2, contas: -3 }, dou: { pobres: 7 }, fi: 4 }, 'A primeira paciente se chamava Vitória. Ninguém combinou.', [25, { ind: { contas: -4 }, susp: 5 }, 'A construtora pediu mais dinheiro no meio, e os jornais pediram a planilha.']],
    ['Transformar em três postos menores', { ind: { saude: 1.5, contas: -1 }, dou: { pobres: 5 } }, 'Menos bonito e aberto em cinco meses.'],
    ['Deixar para o próximo', { ind: { contas: 1 }, gr: { pobres: -4 }, integ: -1 }, 'O mato já tem um metro e meio. A placa continua ótima.']]),
  gv_ambulancia: mesa('saude', 'A empresa das ambulâncias', 'A empresa que cuida das ambulâncias atrasa sempre. O dono é amigo de um aliado seu.', [
    ['Trocar a empresa', { integ: 3, infl: -4, ind: { saude: 1.5 }, dou: { pobres: 4 } }, 'O tempo de espera caiu pela metade. O aliado parou de atender.'],
    ['Dar uma multa e mais uma chance', { ind: { saude: 0.5 }, integ: -1 }, 'A multa foi paga, com atraso.'],
    ['Manter e cobrar o favor depois', { infl: 5, integ: -4, prov: 3, ind: { saude: -1 } }, 'O favor está anotado. As reclamações, também.', [30, { susp: 9, integ: -4 }, 'Uma ambulância atrasou diante de uma câmera. A amizade apareceu na reportagem.']]]),
  // ---- educação
  gv_integral: mesa('educacao', 'Escola o dia inteiro', 'Dá para manter as crianças na escola até as cinco da tarde. Faltam professores, cozinha e dinheiro.', [
    ['Fazer em toda a rede', { orc: { educacao: 1 }, ind: { educacao: 2, contas: -2.5 }, dou: { trab: 6, pobres: 5 } }, 'As mães ganharam a tarde. As crianças, judô e feijão.'],
    ['Começar pelos bairros pobres', { ind: { educacao: 1.5, igualdade: 1, contas: -1 }, dou: { pobres: 7 }, gr: { media: -1 } }, 'Dezoito escolas. A nota de matemática subiu junto com o peso das crianças.'],
    ['Pagar vaga em escola particular', { ind: { educacao: 1 }, gr: { media: 4, serv: -4, emp: 2 }, dou: { media: 4 } }, 'Os pais gostaram. O sindicato imprimiu duas mil camisetas.']]),
  gv_prova: mesa('educacao', 'As notas vieram ruins', 'O resultado da prova nacional sai amanhã. As nossas escolas ficaram entre as piores.', [
    ['Mostrar os números e um plano', { integ: 4, ind: { educacao: 1 }, gr: { media: 2 } }, 'Doeu por um dia. O plano ficou.'],
    ['Pagar bônus às escolas que melhorarem', { ind: { educacao: 1.5, contas: -1 }, gr: { serv: -2, media: 3 } }, 'As notas subiram no ano seguinte.', [30, { integ: -2, ind: { educacao: -1 } }, 'As notas subiram rápido demais. Havia professor soprando resposta.']],
    ['Divulgar na sexta à noite', { integ: -3 }, 'Quase ninguém viu.', [40, { integ: -5, pop: -1.5 }, 'Um estudante viu e fez um vídeo de quarenta segundos. Todo mundo viu.']]]),
  gv_celular: mesa('educacao', 'Celular na sala de aula', 'Os professores pedem para proibir. Os alunos já marcaram um protesto pelo celular.', [
    ['Proibir', { ind: { educacao: 1.5 }, gr: { jovens: -4, media: 4, relig: 2 } }, 'O recreio voltou a fazer barulho.'],
    ['Deixar cada escola decidir', { infl: 1, gr: { serv: 1 } }, 'Cada escola decidiu esperar a outra decidir.'],
    ['Usar o celular nas aulas', { gr: { jovens: 5, media: -1 }, ind: { educacao: 0.7 } }, 'Metade pesquisou o que era pedido. Já é um recorde.']]),
  gv_merenda: mesa('educacao', 'A merenda', 'O contrato da merenda venceu. A empresa mais barata entrega bolacha e suco de pó.', [
    ['Comprar dos pequenos agricultores', { dou: { rural: 8, pobres: 3 }, ind: { contas: -1, saude: 0.6 }, gr: { rural: 3 } }, 'Tinha couve. As crianças reclamaram, e comeram.'],
    ['Ficar com a mais barata', { ind: { contas: 1.5 }, gr: { pobres: -3 } }, 'Economia de papel e fome às dez da manhã.'],
    ['Contratar quem um aliado indicou', { infl: 4, prov: 4, integ: -4 }, 'O frango veio, e a nota fiscal também, um pouco mais gorda.', [35, { susp: 11, integ: -6, pop: -2 }, 'Uma merendeira fotografou o cardápio de verdade ao lado do que foi pago.']]]),
  gv_universidade: mesa('educacao', 'Alunos ocuparam o prédio', 'Os estudantes ocuparam a reitoria. Pedem bolsa, moradia e que você vá até lá.', [
    ['Ir conversar', { gr: { jovens: 6 }, estr: 5, dou: { jovens: 5 } }, 'Sentou no chão, ouviu duas horas e saiu com uma lista possível.', [30, { gr: { jovens: 1 }, estr: 9, fama: 2 }, 'Tomou vaia por vinte minutos. Pelo menos ficou.']],
    ['Criar bolsas para quem precisa', { orc: { educacao: 1 }, dou: { jovens: 9 }, ind: { contas: -1.5, igualdade: 0.8 } }, 'O prédio foi devolvido limpo, com um cartaz de obrigado.'],
    ['Pedir a retirada na Justiça', { gr: { jovens: -7, media: 3, mil: 2 } }, 'Saíram às cinco da manhã. As fotos, às seis.']], ['estado', 'nacao']),
  // ---- segurança
  gv_camera: mesa('seguranca', 'Câmera na farda', 'A proposta é filmar o trabalho dos policiais. Os quartéis não gostaram, e os advogados aplaudiram.', [
    ['Colocar em todos', { ind: { seguranca: 1, integridade: 1.5, contas: -1 }, gr: { mil: -7, jovens: 5, pobres: 3 } }, 'As denúncias caíram, dos dois lados da câmera.'],
    ['Testar em alguns lugares', { ind: { seguranca: 0.7 }, gr: { mil: -2, jovens: 2 } }, 'O teste vai bem. O teste vai sempre bem.'],
    ['Engavetar', { gr: { mil: 5, jovens: -4 } }, 'Os quartéis agradeceram em posição de sentido.']]),
  gv_ronda: mesa('seguranca', 'Mais roubos na rua', 'Os roubos subiram e a tropa é a mesma de dez anos atrás.', [
    ['Contratar mais policiais', { orc: { seguranca: 1 }, ind: { seguranca: 1.5, contas: -2 }, gr: { mil: 4, media: 3 }, dou: { media: 5 } }, 'Farda nova na esquina e padaria aberta até as dez.'],
    ['Iluminar e ocupar as praças', { ind: { seguranca: 1.2, infra: 0.6 }, dou: { jovens: 6, media: 3 } }, 'Com luz, futebol e gente, o ladrão mudou de endereço.'],
    ['Endurecer nas abordagens', { ind: { seguranca: 1.5 }, gr: { mil: 5, media: 2, pobres: -5, jovens: -5 } }, 'Os números caíram.', [35, { gr: { pobres: -8, jovens: -6 }, integ: -4 }, 'Pararam a pessoa errada, e ela era enfermeira voltando do plantão.']]]),
  gv_presidio: mesa('seguranca', 'O presídio lotado', 'Cabem quinhentos, e há mil e novecentos. O clima lá dentro está estranho.', [
    ['Construir outro', { orc: { seguranca: 1 }, ind: { contas: -2.5, seguranca: 1 }, gr: { mil: 3, jovens: -2 } }, 'Ninguém queria perto de casa. Ficou longe de todo mundo.'],
    ['Trabalho e estudo para reduzir a pena', { ind: { seguranca: 1.2, igualdade: 0.7 }, gr: { mil: -3, media: -3, jovens: 3, relig: 2 }, integ: 1 }, 'A padaria do presídio ganhou um prêmio. Poucos voltaram para a cela.'],
    ['Não mexer nisso agora', { estr: -1 }, 'Um mês inteiro de silêncio.', [50, { ind: { seguranca: -3 }, pop: -3, estr: 8 }, 'A rebelião começou no domingo e passou ao vivo.']]], ['estado', 'nacao']),
  gv_faccao: mesa('seguranca', 'Um recado do crime', 'Interceptaram uma mensagem: uma facção oferece reduzir os crimes, se a polícia sair de dois bairros.', [
    ['Recusar e investigar', { ind: { seguranca: 1 }, integ: 3, gr: { mil: 4 }, estr: 5 }, 'Vinte e três presos, dois deles de paletó.', [35, { ind: { seguranca: -2 }, estr: 9 }, 'Queimaram três ônibus naquela noite. No quarto dia, eles é que recuaram.']],
    ['Aceitar, sem dizer a ninguém', { ind: { seguranca: 3 }, rabo: 12, prov: 6, integ: -4 }, 'As estatísticas ficaram lindas. O telefone passou a tocar mais.'],
    ['Contar tudo à imprensa', { fama: 4, integ: 3, infl: -2, gr: { media: 3 } }, 'Manchete no país inteiro. A sua escolta dobrou.']]),
  gv_guarda: mesa('seguranca', 'Armar a guarda', 'Os guardas pedem armas. Os comerciantes apoiam, e as escolas têm medo.', [
    ['Armar, com treinamento longo', { ind: { seguranca: 1.5, contas: -1 }, gr: { mil: 5, emp: 3, jovens: -4 } }, 'Seis meses de curso. Um terço não passou, e isso acalmou muita gente.'],
    ['Não armar e dar rádio e carro', { ind: { seguranca: 0.8 }, gr: { mil: -2, jovens: 2, media: 1 } }, 'Chegam mais rápido e conversam mais.'],
    ['Perguntar ao povo', { integ: 2, infl: 1 }, 'Ganhou o sim, por pouco. Os dois lados disseram que venceram.']], ['cidade']),
  // ---- infraestrutura
  gv_onibus: mesa('infra', 'O preço da passagem', 'As empresas de ônibus pedem aumento. Da última vez, houve protesto por três semanas.', [
    ['Segurar o preço com dinheiro público', { ind: { contas: -2.5 }, dou: { trab: 6, jovens: 5 }, gr: { trab: 3 } }, 'A passagem ficou igual. O ônibus também, infelizmente.'],
    ['Autorizar o aumento, com ônibus novos', { ind: { infra: 1.5 }, gr: { trab: -4, jovens: -5, emp: 4 } }, 'Ar-condicionado e catraca quente.'],
    ['Abrir as contas das empresas', { integ: 4, gr: { emp: -4, media: 3 }, dou: { trab: 4 } }, 'Havia uma lancha na planilha. O aumento foi retirado.', [30, { infl: -3 }, 'Vieram quatro mil páginas, em ordem alfabética.']]], ['cidade', 'estado']),
  gv_ponte: mesa('infra', 'O laudo da ponte', 'Um engenheiro diz que a ponte mais usada pode cair em cinco anos. Outro diz em vinte.', [
    ['Fechar e consertar já', { orc: { infra: 1 }, ind: { infra: 2, contas: -2 }, gr: { trab: -3, media: -3 }, integ: 2, dou: { media: 5 } }, 'Seis meses de trânsito e de xingamento. Depois, ninguém mais lembrou da ponte, que é o melhor elogio.'],
    ['Reforçar aos poucos, sem fechar', { ind: { infra: 1, contas: -1 } }, 'Trabalho de madrugada. Quase ninguém soube.', [20, { ind: { infra: -3 }, pop: -4, estr: 10 }, 'Um pedaço caiu num domingo. Ninguém se feriu, e todo mundo leu o laudo.']],
    ['Pedir um terceiro laudo', { infl: 1, integ: -1 }, 'O terceiro engenheiro disse doze anos e meio.']]),
  gv_arvore: mesa('infra', 'A avenida ou as árvores', 'Para duplicar a avenida, é preciso derrubar duzentas árvores antigas.', [
    ['Duplicar a avenida', { orc: { infra: 1, ambiente: -1 }, ind: { infra: 1.5, ambiente: -2 }, gr: { emp: 4, jovens: -6 } }, 'O trânsito melhorou por onze meses.'],
    ['Mudar o traçado e gastar mais', { ind: { infra: 1, contas: -2 }, gr: { jovens: 4, media: 3 }, dou: { media: 4 } }, 'A avenida ganhou uma curva. A curva virou ponto de encontro.'],
    ['Cancelar e fazer corredor de ônibus', { orc: { ambiente: 1 }, ind: { infra: 1, ambiente: 1.2 }, gr: { trab: 4, media: -3, jovens: 3 } }, 'Quem vai de ônibus chegou primeiro, e fez questão de acenar.']]),
  gv_lixo: mesa('infra', 'O lixão', 'O prazo para fechar o lixão acabou. Duzentas famílias vivem do que acham lá.', [
    ['Fechar e contratar as famílias', { ind: { ambiente: 2.5, igualdade: 1, contas: -2 }, dou: { pobres: 9 }, fi: 3 }, 'A cooperativa abriu com crachá, luva e carteira assinada.'],
    ['Fechar e pronto', { ind: { ambiente: 2 }, gr: { pobres: -6, media: 3 } }, 'O cheiro acabou. A renda de duzentas casas, também.'],
    ['Pedir mais prazo', { ind: { ambiente: -1.5, contas: 0.5 }, integ: -2 }, 'Mais dois anos. É a quinta vez que são só mais dois anos.']], ['cidade', 'estado']),
  gv_energia: mesa('infra', 'De onde vem a luz', 'O consumo cresce e a energia não. É preciso escolher uma obra para os próximos vinte anos.', [
    ['Sol e vento', { orc: { ambiente: 1 }, ind: { ambiente: 2, infra: 1, contas: -2 }, gr: { jovens: 5, emp: 1 } }, 'O campo de placas virou cartão-postal de drone.'],
    ['Uma grande hidrelétrica', { orc: { infra: 1 }, ind: { infra: 2.5, ambiente: -3, emprego: 1 }, gr: { emp: 5, rural: -5, jovens: -4 } }, 'Uma cidade ficou debaixo do lago. A torre da igreja ainda aparece na seca.'],
    ['Usina a gás, rápida e barata', { ind: { infra: 1.5, ambiente: -1.5 }, gr: { emp: 4 } }, 'Pronta em dois anos. A conta vem todo mês.']], ['estado', 'nacao']),
  // ---- social
  gv_benef: mesa('social', 'Quem recebe a ajuda', 'Um cruzamento de dados achou gente que recebe o benefício sem precisar, e gente que precisa e não recebe.', [
    ['Cortar um e incluir o outro', { ind: { igualdade: 2 }, integ: 2, dou: { pobres: 7 }, estr: 3 }, 'Saiu um dono de lancha e entrou dona Raimunda.', [25, { gr: { pobres: -5 }, estr: 6 }, 'O computador cortou nove mil pessoas erradas. Uma delas era cega e foi à televisão.']],
    ['Só incluir quem falta', { orc: { social: 1 }, ind: { igualdade: 2, contas: -2 }, dou: { pobres: 9 }, gr: { emp: -2 } }, 'Ninguém reclamou, exceto a planilha.'],
    ['Só cortar', { orc: { social: -1 }, ind: { contas: 2, igualdade: -1 }, gr: { pobres: -6, media: 3, emp: 3 } }, 'A economia foi anunciada em entrevista. O resto, na fila do mercado.']]),
  gv_rua: mesa('social', 'Gente dormindo na praça', 'O comércio pede que tirem as pessoas da praça. O abrigo mais próximo está cheio.', [
    ['Abrir moradia, com emprego junto', { orc: { social: 1 }, ind: { igualdade: 2, contas: -2 }, dou: { pobres: 6, relig: 5 }, gr: { relig: 3 } }, 'Seis em cada dez não voltaram para a rua. Um deles virou zelador da praça.'],
    ['Ampliar o abrigo', { ind: { igualdade: 1, contas: -1 }, dou: { relig: 3 } }, 'Cama, banho e um cachorro que finalmente pôde entrar junto.'],
    ['Retirar com a guarda', { gr: { emp: 5, media: 2, pobres: -6, jovens: -5, relig: -4 } }, 'A praça ficou vazia. A praça seguinte, não.', [35, { gr: { relig: -6, jovens: -5 }, integ: -4, pop: -1 }, 'Filmaram um cobertor sendo jogado no caminhão, em julho.']]]),
  gv_idosos: mesa('social', 'Os velhos sozinhos', 'Os bombeiros contam: estão achando idosos que morreram há dias, sozinhos em casa.', [
    ['Criar visita semanal em casa', { ind: { igualdade: 1.2, saude: 1, contas: -1 }, dou: { media: 5, relig: 4 }, fi: 4 }, 'Seu Anselmo passou a fazer café para dois às quintas-feiras.'],
    ['Abrir centros de convivência', { ind: { igualdade: 1, contas: -1.5 }, dou: { media: 6 }, gr: { relig: 2 } }, 'Dominó, dança e três casamentos no primeiro ano.'],
    ['Pedir ajuda às igrejas', { gr: { relig: 5 }, ind: { igualdade: 0.6 } }, 'As igrejas já faziam isso. Agora têm transporte.']]),
  gv_terreno: mesa('social', 'A ocupação', 'Seiscentas famílias ocuparam um terreno vazio. A Justiça mandou sair até o fim do mês.', [
    ['Comprar o terreno e regularizar', { ind: { igualdade: 2, contas: -3 }, dou: { pobres: 10 }, gr: { pobres: 4, emp: -5, rural: -3 } }, 'Rua com nome, casa com número. O carteiro foi recebido com festa.'],
    ['Negociar a saída com moradia', { ind: { igualdade: 1, contas: -1.5 }, dou: { pobres: 5 }, estr: 4 }, 'Saíram de caminhão, com chave na mão.', [30, { gr: { pobres: -4 }, estr: 7 }, 'As chaves atrasaram três meses, debaixo de lona.']],
    ['Cumprir a ordem', { gr: { emp: 5, rural: 4, media: 1, pobres: -8 } }, 'Terreno vazio de novo. Continua sem uso.']], ['cidade', 'estado']),
  gv_mulheres: mesa('social', 'A casa que não fecha', 'Só uma casa acolhe mulheres que fogem da violência, e ela não tem vaga à noite.', [
    ['Abrir uma em cada região', { orc: { social: 1 }, ind: { igualdade: 1.8, seguranca: 1, contas: -2 }, dou: { pobres: 5, media: 5 } }, 'O endereço é segredo. O resultado, não.'],
    ['Delegacia aberta de madrugada', { ind: { seguranca: 1.5, contas: -1 }, dou: { media: 5 }, gr: { mil: -1 } }, 'A primeira noite teve onze pessoas na fila. Elas já existiam.'],
    ['Fazer uma campanha na TV', { fama: 3, ind: { contas: -0.7 } }, 'Campanha bonita. O telefone do final tocava ocupado.']]),
  // ---- uma vez por ano
  gv_ano: { pasta: 'economia', dado: () => quemTraz('economia'), tit: () => 'O orçamento do ano que vem', cena: 'plenario', txt: p => `${abreFala(p)}Está na hora de dizer o que vem primeiro. O resto da equipe ajusta os números.`, op: () => Object.keys(PRIORIDADES).map(k => [PRIORIDADES[k].n, () => mudarPrioridade(k), PRIORIDADES[k].d]) },
});
// prioridades: cada uma define o orçamento inteiro
const PRIORIDADES = {
  pessoas: { n: 'Cuidar das pessoas', d: 'mais saúde e escola, menos obras e máquina', o: { saude: 7, educacao: 7, infra: 4, maquina: 4, seguranca: 4, militar: 4 }, gr: { pobres: 2, serv: -1 } },
  ordem: { n: 'Segurança em primeiro lugar', d: 'mais polícia, menos programas sociais', o: { seguranca: 8, militar: 6, social: 4, ambiente: 4, maquina: 4 }, gr: { mil: 3, media: 2, jovens: -2 } },
  obras: { n: 'Obras e emprego', d: 'mais obras, menos meio ambiente e máquina', o: { infra: 8, ambiente: 3, maquina: 4, social: 5, saude: 5 }, gr: { emp: 2, trab: 2, jovens: -2 } },
  pobres: { n: 'Diminuir a desigualdade', d: 'mais programas sociais e escola, imposto maior', o: { social: 8, educacao: 6, militar: 4, maquina: 4 }, imp: 6, gr: { pobres: 4, emp: -4 } },
  cofre: { n: 'Arrumar as contas', d: 'gasta menos em quase tudo', o: { saude: 4, educacao: 4, seguranca: 4, infra: 4, social: 4, ambiente: 4, maquina: 3, militar: 4 }, gr: { emp: 4, serv: -4, pobres: -2 } },
  igual: { n: 'Deixar como está', d: 'não mexe em nada' },
};
function mudarPrioridade(k) {
  const x = PRIORIDADES[k]; if (!ehExec() || !x.o) return 'O orçamento seguiu igual. Metade da equipe suspirou, a outra metade também.'; const e = G.ent[meuNivel()];
  for (const o in ORC) e.orc[o] = x.o[o] || 5; e.imp = x.imp || 5; G.prior = k; ef({ gr: x.gr }); return `“${x.n}” virou a primeira página do orçamento. A equipe já está refazendo as contas.`;
}
// ---------- o dia a dia de deputado e senador ----------
const tribuna = (tit, txt, ops) => ({ leg: true, cena: 'plenario', tit: () => tit, txt: () => txt, op: () => ops.map(o => opDec(o)) });
Object.assign(EV, {
  lg_verba: tribuna('Para onde vai a verba', 'Você pode mandar dinheiro para um lugar da sua região neste ano. Chegaram três pedidos.', [
    ['Hospital da cidade pequena', { dou: { pobres: 7, rural: 5 }, fi: 4 }, 'Chegou um aparelho de ultrassom. O primeiro bebê visto nele ganhou o seu nome do meio.'], ['Asfalto na terra do prefeito aliado', { infl: 6, integ: -2, dou: { emp: 3 } }, 'O asfalto termina na porteira de alguém.', [30, { integ: -5, susp: 7 }, 'O asfalto termina na porteira do prefeito, e um drone mostrou.']], ['Bolsas para jovens cientistas', { dou: { jovens: 8 }, gr: { media: 2 } }, 'Uma delas estuda sapos e explicou, com calma, por que isso importa.']]),
  lg_madrugada: tribuna('A votação das três da manhã', 'Colocaram um aumento do próprio salário na pauta, de madrugada, sem avisar a imprensa.', [
    ['Votar contra e transmitir ao vivo', { integ: 5, infl: -6, fama: 5 }, 'Nove mil pessoas assistiram, de pijama. O aumento caiu.'], ['Votar contra, em silêncio', { integ: 2, infl: -1 }, 'O seu voto está lá, para quem procurar.'], ['Votar a favor', { din: 25, integ: -5, infl: 3 }, 'Passou.', [45, { din: 25, integ: -8, pop: -3 }, 'Passou, e o jornal das sete abriu com a lista de quem votou.']]]),
  lg_troca: tribuna('Voto por voto', 'Um colega oferece apoio ao seu projeto, se você apoiar o dele. O dele libera a caça de um bicho que só existe aqui.', [
    ['Aceitar a troca', { infl: 6, gr: { jovens: -4, rural: 3 }, ind: { ambiente: -1 } }, 'Dois projetos andaram. O bicho, coitado, também.'], ['Recusar', { integ: 3, infl: -2, gr: { jovens: 2 } }, 'O seu projeto espera. O bicho dorme em paz.'], ['Propor outra troca', { infl: 3 }, 'Fecharam em uma ponte e um dia nacional do queijo.', [35, { infl: -4 }, 'Ele se ofendeu em nome da caça.']]]),
  lg_audiencia: tribuna('Audiência com quem perdeu tudo', 'Mães de jovens mortos vieram falar no plenário. Há onze parlamentares presentes, de centenas.', [
    ['Ficar até a última falar', { fi: 5, integ: 3, estr: 5, dou: { pobres: 4 } }, 'Eram vinte e três mães. Você saiu sem conseguir falar.'], ['Transformar os pedidos em projeto', { infl: 1, dou: { pobres: 6 }, gr: { jovens: 3 } }, 'O projeto leva o nome de um menino de dezesseis anos.'], ['Assinar a lista e sair', { integ: -2 }, 'A presença ficou registrada.', [40, { integ: -5, pop: -1.5 }, 'A saída também, por uma das mães.']]]),
  lg_lobista: tribuna('O texto pronto', 'Um representante de empresas entrega uma lei já escrita. “É só assinar. Fica até bonita.”', [
    ['Ler inteira antes', { integ: 2, infl: 1, estr: 3 }, 'Na página 41, o imposto deles virava zero. Você riscou a página 41.'], ['Assinar', { caixa: 180, infl: 4, integ: -4, prov: 3, gr: { emp: 4 } }, 'Ficou bonita mesmo.', [40, { integ: -8, susp: 9 }, 'Ficou bonita, com o nome da empresa nas propriedades do arquivo.']], ['Devolver em público', { fama: 4, integ: 4, gr: { emp: -5, media: 3 } }, 'Você leu a página 41 no microfone. Risadas, depois silêncio.']]),
  lg_viagem: tribuna('A viagem oficial', 'Convite para dez dias no exterior, para “estudar mobilidade”. O hotel tem três piscinas.', [
    ['Ir e trabalhar de verdade', { infl: 3, gr: { media: 1 }, estr: 4 }, 'Voltou com um projeto e um resfriado.', [30, { susp: 5, integ: -4 }, 'Voltou com um projeto e uma foto na piscina número dois.']], ['Ir e aproveitar', { estr: -16, integ: -3 }, 'O relatório da viagem tem duas páginas, uma delas é a capa.'], ['Recusar e contar quanto custava', { integ: 5, infl: -5, fama: 3 }, 'Quatro colegas desfizeram as malas, com raiva de você.']]),
  lg_base: tribuna('A sua região esqueceu você', 'Uma rádio do interior fez a pergunta: “Alguém viu a nossa bancada por aqui?” Ninguém ligou para dizer que sim.', [
    ['Passar uma semana na estrada', { fi: 8, estr: 6, infl: -3 }, 'Onze cidades, quarenta cafés e um pneu furado.'], ['Abrir um escritório lá', { din: -18, fi: 5, dou: { rural: 5 } }, 'Uma mesa, um telefone e fila no primeiro dia.'], ['Mandar um vídeo', { fama: 1, gr: { rural: -2 } }, 'A rádio não tem como passar vídeo.']]),
  lg_relator: tribuna('Relatoria do ano', 'Escolheram você para escrever o texto final da lei mais disputada do ano. Todo mundo quer uma vírgula.', [
    ['Ouvir todos e escrever você mesmo', { infl: 8, estr: 8, integ: 2 }, 'Duzentas páginas, e nenhuma vírgula de presente.'], ['Dividir o trabalho entre os partidos', { infl: 5, casa: 4 }, 'Cada um escreveu um pedaço. Lida em voz alta, parece uma briga.'], ['Passar para outra pessoa', { estr: -5, infl: -4 }, 'Outra pessoa ficou famosa.']]),
  lg_trans: tribuna('Muda de lado?', 'Um partido maior oferece verba, tempo de TV e uma comissão, se você trocar de camisa.', [
    ['Ficar e contar ao seu partido', { rel: 10, integ: 3 }, 'O presidente do partido abraçou você por tempo demais.'], ['Usar a oferta para pedir mais aqui', { rel: -3, infl: 6 }, 'Conseguiu uma sala maior.', [35, { rel: -12 }, 'Disseram que a porta estava aberta. A de saída.']], ['Dizer que vai pensar', { infl: 2, rel: -4 }, 'Você pensou em voz alta, perto de um jornalista.']]),
  lg_discurso: tribuna('Cinco minutos, plenário vazio', 'A sua fala mais importante do ano foi marcada para sexta-feira às 18h40. Há dois colegas, e um dorme.', [
    ['Falar como se estivesse lotado', { fama: 5, gr: { media: 2 } }, 'O vídeo não mostra as cadeiras. Um milhão de pessoas viu.', [30, { fama: 1 }, 'O vídeo mostra as cadeiras. E o colega.']], ['Falar com o faxineiro que parou para ouvir', { fi: 4, integ: 2 }, 'Ele fez três perguntas melhores do que as da comissão.'], ['Entregar por escrito', { estr: -2 }, 'Está no arquivo, entre uma homenagem e outra.']]),
  lg_gabinete: tribuna('Vinte e cinco vagas', 'Você pode contratar vinte e cinco pessoas para o gabinete. Já chegaram quatrocentos currículos e onze parentes.', [
    ['Fazer uma seleção aberta', { integ: 5, infl: -2, gr: { jovens: 3 } }, 'Entrou uma moça que escreve leis melhor do que todos os outros juntos.'], ['Metade seleção, metade indicação', { infl: 4, integ: -1 }, 'Uma metade trabalha. Demorou para descobrir qual.'], ['Contratar quem devolve parte do salário', { din: 90, prov: 9, integ: -5 }, 'Entra dinheiro todo dia cinco.', [35, { prov: 13, susp: 12, integ: -8 }, 'Uma ex-funcionária guardou todos os comprovantes, em ordem.']]]),
  lg_urgencia: tribuna('Ninguém leu', 'Uma lei de 900 páginas chegou às dez da manhã. A votação é às duas da tarde.', [
    ['Pedir o adiamento', { integ: 3, infl: -2 }, 'Conseguiu uma semana. Acharam quatro pegadinhas.'], ['Ler com a equipe até as duas', { estr: 7, infl: 3, dou: { media: 4 } }, 'Na página 612, um jabuti. Você tirou o jabuti.'], ['Votar com a maioria', { rel: 3 }, 'Depois a gente lê.', [40, { integ: -4, gr: { trab: -4 } }, 'Depois todo mundo leu. A página 612 tirava direitos de quem votou em você.']]]),
});
// ---------- quem aparece na sala ----------
const cabeAqui = id => { const e = EV[id]; return !!e.pasta && !e.seq && id !== 'gv_ano' && (!e.nv || e.nv.includes(meuNivel())) && (!pastaMin() || pastaMin() === e.pasta); };
function decisaoPara(pasta) {
  G.seq = (G.seq || []).filter(x => x.nv === meuNivel()); const s = G.seq.find(x => x.em <= G.t && (!pasta || EV[x.ev].pasta === pasta) && (!pastaMin() || pastaMin() === EV[x.ev].pasta)); if (s) return s.ev; // primeiro, o que ficou pendente
  const l = Object.keys(EV).filter(k => cabeAqui(k) && (!pasta || EV[k].pasta === pasta) && !(G.vistos[k] > G.t)); return l.length ? esc(l) : null; // caso já visto não volta igual
}
function abrirDecisao(pasta) {
  const k = decisaoPara(pasta); if (k) { if (EV[k].seq) G.seq = G.seq.filter(x => x.ev !== k); G.vistos[k] = G.t + DESCANSO_CASO; abrir(k, EV[k].dado()); return true; }
  const r = pasta ? [pasta].filter(temRelatorio) : Object.keys(PASTAS).filter(temRelatorio); if (!r.length) return false; const x = esc(r); (G.ultRel ??= {})[x] = G.t; abrir('gv_rel', { ...quemTraz(x), a: areaDe(x) }); return true;
}
const DESCANSO_CASO = 120; // meses até um caso poder voltar
const temAssunto = k => !!decisaoPara(k) || temRelatorio(k);
function chamarPasta(k) { if (!governa() || G.fila.length || !PASTAS[k] || G.ap < 1 || !temAssunto(k)) return false; G.ap--; G.uso.mesa = (G.uso.mesa || 0) + 1; return abrirDecisao(k); }
function montarEquipe(jeito) {
  if (!ehExec()) return 0; let n = 0; for (const k in PASTAS) if (!G.gab[k]) { const l = candidatosPasta(), t = l[0], a = l.find(x => x.p) || t; nomear(k, jeito === 'tecnicos' ? t : jeito === 'aliados' ? a : n % 2 ? a : t); n++; } return n;
}
function tickSala() {
  if (souLeg() && meuNivel() !== 'cidade' && !G.pres && !G.fim && !G.fila.length && chance(34)) { const l = Object.keys(EV).filter(k => k.startsWith('lg_') && !(G.vistos[k] > G.t)); if (l.length) { const k = esc(l); G.vistos[k] = G.t + 80; abrir(k); } return; }
  if (!governa() || G.fila.length || G.dit || G.fim) return; const m = G.t % 12, c = G.cargo;
  if (ehExec() && m === 9 && c.fim - G.t > 4 && G.anoOrc !== G.t) { G.anoOrc = G.t; abrir('gv_ano', EV.gv_ano.dado()); return; }
  tickMetas(); if (G.fila.length) return; if (chance(ehExec() ? 48 : 38)) abrirDecisao();
}

// ---------- crises em capítulos ----------
// nos: cada ponto da história tem um texto e opções [texto, efeito, resultado, para onde vai, risco?]
const execEm = (...n) => ehExec() && !G.dit && n.includes(meuNivel()), souLeg = () => meuCargo()?.tipo === 'leg' && !G.dit;
const CRISES = {
  caminhoes: { n: 'Os caminhões pararam', cena: 'protesto', cond: () => execEm('nacao', 'estado'), nos: {
    a: ['Os caminhoneiros fecharam as estradas contra o preço do diesel. Já falta gasolina, e a fila do posto tem dois quilômetros.', [
      ['Sentar com eles hoje', { c: 10, gr: { trab: 3, emp: -1 } }, 'Doze homens cansados e uma garrafa térmica. Pelo menos agora existe uma mesa.', 'mesa'],
      ['Mandar desobstruir as estradas', { c: -4, gr: { mil: 3, emp: 4, trab: -5 } }, 'Metade das pistas abriu. A outra metade ganhou pneus queimados.', 'forca'],
      ['Esperar cansarem', { c: -12, estr: 3 }, 'Eles trouxeram colchão, fogão e uma dupla sertaneja.', 'falta']]],
    mesa: ['Na mesa, eles pedem diesel mais barato. Do lado de fora, os hospitais avisam que o oxigênio dura quatro dias.', [
      ['Baixar o diesel com dinheiro público', { c: 22, ind: { contas: -4 }, gr: { trab: 4 } }, 'Aplausos na mesa. O orçamento sentiu a pancada.', 'fim'],
      ['Garantir um preço mínimo do frete', { c: 14, gr: { trab: 4, emp: -4 } }, 'Eles aceitaram consultar os grupos de mensagem. São quatrocentos grupos.', 'divide'],
      ['Exigir corredor para hospitais antes', { c: 8, integ: 3 }, 'O primeiro caminhão a passar levava oxigênio e buzinou o caminho inteiro.', 'divide']]],
    forca: ['Um caminhoneiro se feriu na desobstrução, e o vídeo está em todo lugar. Agora outras categorias ameaçam parar.', [
      ['Visitar o ferido e reabrir a conversa', { c: 14, integ: 2, estr: 5 }, 'Ele pediu desculpas pelo tamanho da fila. Você, pelo resto.', 'mesa'],
      ['Dobrar a força', { c: 6, gr: { mil: 4, trab: -7, jovens: -5 } }, 'As estradas abriram. As portas de muita gente, não.', 'fim', [45, { c: -18, pop: -3 }, 'Duas cidades fecharam as ruas em solidariedade aos feridos.']],
      ['Culpar a oposição', { c: -8, gr: { media: -3 }, infl: 1 }, 'A oposição agradeceu a audiência.', 'falta']]],
    falta: ['Sexto dia. Os mercados limitam a compra, as escolas fecharam e alguém está vendendo gasolina em garrafa de refrigerante.', [
      ['Escoltar comida e remédio', { c: 14, gr: { mil: 2 }, dou: { pobres: 5 } }, 'O comboio entrou na cidade às três da manhã, com gente na janela.', 'divide'],
      ['Aceitar tudo o que pediram', { c: 18, ind: { contas: -6 }, infl: -4 }, 'Acabou em uma hora. Todas as outras categorias anotaram como se faz.', 'fim'],
      ['Pedir calma na TV', { c: -10 }, 'Pediu calma às oito. Às nove, acabou o arroz.', 'divide', [40, { c: -16, pop: -2 }, 'O discurso caiu na mesma hora em que a luz do estúdio falhou.']]]],
    divide: ['O movimento rachou: a maioria quer voltar, e um grupo pequeno segura as últimas estradas.', [
      ['Dar garantias por escrito à maioria', { c: 18, integ: 1 }, 'Assinaram no capô de um caminhão. O capô foi leiloado depois.', 'fim'],
      ['Multar quem ficou', { c: 9, gr: { emp: 3, trab: -3 } }, 'A multa por hora fez mais efeito do que qualquer discurso.', 'fim'],
      ['Ir até o último bloqueio', { c: 14, fama: 5, estr: 7 }, 'Você tomou café de garrafa e ouviu o que era preciso ouvir.', 'fim', [35, { c: -12, fama: 4, estr: 9 }, 'Jogaram um ovo. A foto do ovo no ar ganhou prêmio.']]]] },
    bom: ['As estradas abriram, e o primeiro caminhão entrou na cidade buzinando. O acordo leva a sua assinatura.', { dou: { trab: 12, emp: 5 } }], ruim: ['A greve acabou por cansaço. Ninguém sabe quem ganhou, mas todos sabem quem governava.', { ind: { economia: -3 }, gr: { emp: -4 } }] },
  virus: { n: 'O vírus', cena: 'chuva', cond: () => execEm('nacao', 'estado', 'cidade'), nos: {
    a: ['Uma doença nova dobra de casos a cada quatro dias. Os hospitais ainda têm leitos, e ninguém tem certeza de nada.', [
      ['Fechar quase tudo por um mês', { c: 16, ind: { economia: -2.5 }, gr: { emp: -6, media: -2 } }, 'As ruas ficaram tão vazias que dava para ouvir os semáforos.', 'fechado'],
      ['Fechar só os lugares cheios', { c: 6, ind: { economia: -1 } }, 'Cada um entendeu a regra de um jeito. O bar entendeu que era restaurante.', 'meio'],
      ['Dizer que vai passar', { c: -18, gr: { emp: 5, relig: 1 }, integ: -3 }, 'Passou uma semana. O resto, não.', 'cheio']]],
    fechado: ['Os casos caíram, mas as lojas estão quebrando. Uma cabeleireira pergunta, chorando, até quando.', [
      ['Pagar uma ajuda a quem parou', { c: 14, ind: { contas: -5 }, dou: { pobres: 8, trab: 6 } }, 'O dinheiro chegou numa quinta-feira. Na sexta, a fome já era menor.', 'vacina'],
      ['Reabrir aos poucos', { c: 2, gr: { emp: 4 } }, 'Uma cadeira sim, outra não.', 'vacina', [35, { c: -14 }, 'Reabriram aos muitos. Os leitos encheram em quinze dias.']],
      ['Manter fechado, sem ajuda', { c: 6, gr: { trab: -7, emp: -6 } }, 'A curva caiu. As portas de aço, também.', 'cheio']]],
    meio: ['A cidade se dividiu entre quem usa máscara e quem briga por causa dela. Os leitos estão em 80%.', [
      ['Montar um hospital de campanha', { c: 14, ind: { contas: -3 }, dou: { pobres: 6 } }, 'Montado em dezesseis dias, dentro de um estádio. O gol virou farmácia.', 'vacina', [25, { c: 5, ind: { contas: -4 }, susp: 7 }, 'Montado, inaugurado e superfaturado por alguém da equipe.']],
      ['Multar quem se aglomera', { c: 9, gr: { jovens: -5, media: 2 } }, 'A festa clandestina mais cara do ano.', 'vacina'],
      ['Deixar cada um decidir', { c: -12 }, 'Cada um decidiu.', 'cheio']]],
    cheio: ['Não há mais leitos. Os médicos escolhem quem vai para a máquina, e uma enfermeira deu entrevista chorando.', [
      ['Admitir o erro e fechar', { c: 14, integ: 5, pop: -2 }, 'Foi o discurso mais curto e mais difícil da sua vida.', 'vacina'],
      ['Buscar aparelhos em qualquer lugar', { c: 11, ind: { contas: -4 }, estr: 6 }, 'Vieram de avião, de barco e de um hospital veterinário.', 'vacina', [30, { susp: 9, c: 3 }, 'Os aparelhos eram de adega. Conservavam vinho muito bem.']],
      ['Parar de divulgar os números', { c: -10, integ: -9 }, 'Os jornais se juntaram e contaram sozinhos.', 'vacina']]],
    vacina: ['Chegou a vacina, pouca. Metade quer furar a fila, e a outra metade tem medo dela.', [
      ['Seguir a fila, sem exceção', { c: 17, integ: 4, dou: { pobres: 6 } }, 'Dona Zilda, 94 anos, foi a primeira e fez pose.'],
      ['Começar por quem trabalha', { c: 12, dou: { trab: 7 }, gr: { trab: 3, media: -1 } }, 'Os motoristas de ônibus voltaram a cantar.'],
      ['Reservar algumas para aliados', { c: 2, infl: 6, integ: -7, prov: 3 }, 'Os aliados estão ótimos.', 'fim', [55, { c: -6, susp: 10, integ: -9, pop: -4 }, 'A lista vazou, com o nome da sogra de um deputado em terceiro.']]].map(o => (o[3] ??= 'fim', o))] },
    bom: ['O hospital desligou o último aparelho, e a equipe inteira aplaudiu. Muita gente está viva por decisões que você tomou.', { dou: { pobres: 10, media: 8 }, ind: { saude: 2 } }], ruim: ['Passou, e deixou cadeiras vazias em muitas casas. Há um memorial na praça, e o seu nome aparece nas conversas em volta.', { ind: { saude: -3 }, gr: { media: -4 } }] },
  apagao: { n: 'O apagão', cena: 'noite', cond: () => execEm('nacao', 'estado'), nos: {
    a: ['Às 18h47, tudo apagou. Metade dos lares está sem luz, e a empresa de energia não sabe por quê.', [
      ['Assumir o comando da operação', { c: 10, estr: 7, fama: 3 }, 'Uma mesa, dezesseis telefones e muito café frio.', 'escuro'],
      ['Cobrar a empresa em público', { c: 2, gr: { emp: -3, media: 3 } }, 'A empresa publicou uma nota. A nota não acendeu nada.', 'empresa'],
      ['Pedir paciência', { c: -10 }, 'A paciência acabou junto com o gelo da geladeira.', 'escuro']]],
    escuro: ['Segunda noite no escuro. Começaram os saques, e um hospital funciona com gerador emprestado.', [
      ['Levar geradores aos hospitais primeiro', { c: 14, dou: { pobres: 5, serv: 4 } }, 'Nenhum paciente perdido. O shopping esperou, de má vontade.', 'empresa'],
      ['Colocar a polícia nas ruas', { c: 9, gr: { mil: 3, emp: 3, pobres: -2 } }, 'Os saques pararam. O medo, só em parte.', 'empresa'],
      ['Decretar feriado', { c: -4, gr: { jovens: 3, emp: -3 } }, 'Churrasco à luz de velas em todo lugar. Até acabar a carne.', 'empresa']]],
    empresa: ['A luz voltou em 70% das casas. Descobriram que a empresa não fazia manutenção havia três anos.', [
      ['Tomar o contrato da empresa', { c: 12, gr: { trab: 4, media: 4, emp: -7 }, ind: { contas: -2 } }, 'O governo assumiu. Agora, se apagar, a culpa tem endereço.', 'fim', [35, { c: -8, ind: { contas: -4 } }, 'A Justiça devolveu o contrato, com indenização.']],
      ['Multa pesada e prazo para consertar', { c: 13, ind: { contas: 2 }, integ: 1 }, 'A maior multa da história. Está sendo paga em prestações.', 'fim'],
      ['Aceitar um acordo discreto', { c: 1, cx2: 150, prov: 7, integ: -5 }, 'Todos concordaram que foi um raio.', 'fim', [40, { c: -10, susp: 13 }, 'Não choveu naquele dia. O serviço de meteorologia fez questão de lembrar.']]]] },
    bom: ['A luz voltou para todos, e desta vez com reserva. Há crianças que sentiram falta das histórias no escuro.', { ind: { infra: 2.5 }, dou: { media: 9, trab: 5 } }], ruim: ['A luz voltou, e as lâmpadas ainda piscam. Toda vez que piscam, alguém fala o seu nome.', { ind: { infra: -2 }, gr: { media: -4 } }] },
  temporal: { n: 'O temporal', cena: 'chuva', cond: () => execEm('cidade', 'estado'), nos: {
    a: ['A previsão avisa: em 24 horas, cai a chuva de um mês. Há sete mil casas nas encostas.', [
      ['Mandar sair de casa agora', { c: 18, gr: { pobres: -2 }, estr: 6 }, 'Caminhões, colchões e um papagaio. Muitos saíram reclamando.', 'abrigo'],
      ['Avisar e deixar cada família escolher', { c: 2 }, 'O aviso chegou por mensagem. Muitos estavam sem crédito.', 'morro'],
      ['Não criar pânico', { c: -16 }, 'Não houve pânico. Até as quatro da manhã.', 'morro']]],
    abrigo: ['O morro desceu, sobre casas vazias. Agora há três mil pessoas em ginásios, e elas querem saber quando voltam.', [
      ['Dizer a verdade: não voltam', { c: 10, integ: 4, gr: { pobres: -2 } }, 'Silêncio no ginásio. Depois, uma senhora perguntou onde seria a casa nova.', 'casas'],
      ['Pagar aluguel para todos', { c: 12, ind: { contas: -3 }, dou: { pobres: 8 } }, 'Primeira noite com porta e chave em duas semanas.', 'casas'],
      ['Prometer que voltam logo', { c: -8, integ: -4 }, 'Anotaram a data. Sempre anotam.', 'casas']]],
    morro: ['O morro desceu de madrugada. Há gente debaixo da terra, e os vizinhos cavam com as mãos.', [
      ['Ir cavar junto', { c: 10, fi: 6, estr: 10, saude: -3 }, 'Às dez da manhã, tiraram um menino vivo. Você não lembra quem o segurou primeiro.', 'casas'],
      ['Coordenar de um gabinete', { c: 14, ind: { contas: -1 } }, 'Máquinas, cães e bombeiros de quatro cidades. Foi rápido, e quase ninguém viu você.', 'casas'],
      ['Sobrevoar de helicóptero', { c: -8, fama: 3, gr: { pobres: -4 } }, 'A foto da janela do helicóptero saiu ao lado da foto das mãos na lama.', 'casas']]],
    casas: ['As doações chegaram, a chuva passou e as câmeras foram embora. Falta decidir o que fica.', [
      ['Construir casas em lugar seguro', { c: 18, ind: { contas: -4 }, dou: { pobres: 10 } }, 'Quatrocentas casas, longe do morro e perto da escola.', 'fim', [25, { c: 4, ind: { contas: -4 }, susp: 6 }, 'Entregaram noventa. As outras existem no papel e na nota fiscal.']],
      ['Fazer muros e drenagem no morro', { c: 13, ind: { infra: 1.5, contas: -2 }, dou: { pobres: 5 } }, 'Concreto por todo lado. Na chuva seguinte, só água.', 'fim'],
      ['Deixar para o ano que vem', { c: -14, integ: -3 }, 'As famílias voltaram para o morro. Não tinham para onde ir.', 'fim']]] },
    bom: ['Um ano depois, choveu igual. As sirenes tocaram, todos saíram e ninguém morreu.', { dou: { pobres: 12, relig: 5 }, ind: { infra: 1.5 } }], ruim: ['Um ano depois, choveu metade daquilo. Foi suficiente para a tragédia voltar.', { ind: { infra: -2 }, gr: { pobres: -6 } }] },
  seca: { n: 'A água acabando', cena: 'rua', cond: () => execEm('cidade', 'estado'), nos: {
    a: ['O reservatório está com 11%. Se não chover, a água acaba em quatro meses. Quase ninguém sabe disso.', [
      ['Contar a todos hoje', { c: 12, integ: 5, pop: -1 }, 'Correram para comprar balde. Depois, começaram a economizar.', 'rodizio'],
      ['Preparar tudo em silêncio', { c: 5, infl: 1 }, 'O segredo durou nove dias.', 'rodizio', [45, { c: -6, integ: -5 }, 'Um funcionário fotografou a represa seca, com uma bicicleta dentro.']],
      ['Rezar por chuva', { c: -12, gr: { relig: 3 } }, 'Procissão linda, céu azul.', 'seco']]],
    rodizio: ['Agora falta decidir quem fica sem água primeiro. A maior parte dela vai para fazendas e fábricas.', [
      ['Cortar das fazendas e fábricas', { c: 14, gr: { emp: -6, rural: -7, pobres: 4 } }, 'A torneira das casas voltou. O preço da alface, não.', 'obra'],
      ['Rodízio igual para todos', { c: 11, integ: 2 }, 'Até no seu bairro. Fizeram questão de conferir.', 'obra'],
      ['Cortar mais dos bairros de longe', { c: 6, gr: { pobres: -9, media: 3 } }, 'Dois dias com água, cinco sem. Do outro lado, regavam o jardim.', 'seco']]],
    seco: ['Caminhões-pipa viraram negócio. Uma mulher grávida desmaiou na fila da bica.', [
      ['Pipa de graça, com fiscalização', { c: 13, ind: { contas: -2 }, dou: { pobres: 8 } }, 'Cada caminhão com um rastreador e uma vizinha desconfiada.', 'obra'],
      ['Furar poços às pressas', { c: 10, ind: { ambiente: -1.5, contas: -1.5 } }, 'De vinte poços, onze deram água.', 'obra', [30, { c: -5, ind: { contas: -2 } }, 'De vinte poços, dezoito deram terra.']],
      ['Entregar a um empresário amigo', { c: 1, infl: 4, prov: 5, integ: -4 }, 'A água chegou, com o preço de um refrigerante.', 'obra']]],
    obra: ['Choveu um pouco. É a hora de decidir se isso vai se repetir daqui a cinco anos.', [
      ['Reflorestar e consertar vazamentos', { c: 15, ind: { ambiente: 3, contas: -2 }, gr: { jovens: 4, rural: -1 } }, 'Metade da água sumia em cano velho. Agora, não some mais.', 'fim'],
      ['Buscar água de outro rio', { c: 13, ind: { infra: 2, contas: -4 }, gr: { emp: 4 } }, 'Noventa quilômetros de tubo e uma briga com o vizinho.', 'fim'],
      ['Agradecer à chuva', { c: -8, gr: { relig: 2 } }, 'Cinco anos passam rápido.', 'fim']]] },
    bom: ['O reservatório encheu. A bicicleta que apareceu na seca hoje está em um museu, com o seu discurso ao lado.', { dou: { media: 8, pobres: 7 }, ind: { ambiente: 1 } }], ruim: ['A chuva resolveu o que o governo não resolveu. Todo mundo guarda um balde atrás da porta.', { gr: { pobres: -4, media: -3 }, ind: { infra: -1.5 } }] },
  policia: { n: 'A polícia parou', cena: 'tanque', cond: () => execEm('estado', 'nacao'), nos: {
    a: ['Os policiais não saíram dos quartéis. As esposas fecharam os portões, e a greve é proibida por lei.', [
      ['Negociar com as famílias', { c: 9, gr: { mil: 3 } }, 'Elas trouxeram os contracheques. Os números não eram bonitos.', 'noite'],
      ['Chamar o Exército', { c: 12, gr: { mil: -5, media: 4 }, ind: { contas: -1.5 } }, 'Tanque na avenida e criança tirando foto.', 'noite'],
      ['Mandar prender os líderes', { c: -8, gr: { mil: -9, emp: 2 } }, 'Prenderam quatro. No dia seguinte, havia quarenta líderes.', 'noite']]],
    noite: ['Terceira noite. Os crimes triplicaram, e um grupo de comerciantes contratou homens armados.', [
      ['Oferecer aumento em parcelas', { c: 15, ind: { contas: -3 }, gr: { mil: 5, serv: -3 } }, 'Contaram e recontaram. É menos do que queriam e mais do que esperavam.', 'volta'],
      ['Proibir os homens armados', { c: 8, integ: 3, gr: { emp: -4 } }, 'Recolheram quarenta armas e um lança-chamas. Ninguém explicou o lança-chamas.', 'volta', [35, { c: -9, estr: 7 }, 'Houve tiroteio entre seguranças e curiosos.']],
      ['Falar grosso na TV', { c: -5, fama: 3 }, 'Os quartéis assistiram juntos, comendo pipoca.', 'volta']]],
    volta: ['Eles aceitam voltar, com uma condição: ninguém pode ser punido.', [
      ['Aceitar', { c: 13, gr: { mil: 6, media: -4 }, integ: -2 }, 'As sirenes voltaram a tocar. Desta vez, foi um alívio.', 'fim'],
      ['Punir só quem usou arma ou ameaçou', { c: 12, integ: 4, gr: { mil: -2, media: 3 } }, 'Dezenove processos. Os outros quatro mil voltaram para casa.', 'fim', [30, { c: -7, gr: { mil: -5 } }, 'Voltaram, bem devagar. As ocorrências demoram uma tarde inteira.']],
      ['Punir todos', { c: -10, gr: { mil: -10, emp: 3 }, integ: 2 }, 'A lei foi cumprida. A ronda, não.', 'fim']]] },
    bom: ['As viaturas saíram às seis da manhã, em fila. As pessoas aplaudiram das janelas, e alguns policiais choraram.', { dou: { mil: 10, media: 7 }, ind: { seguranca: 2.5 } }], ruim: ['A tropa voltou, e a confiança ficou no quartel. Os números da semana parada nunca foram divulgados.', { ind: { seguranca: -3 }, gr: { media: -4 } }] },
  corrida: { n: 'A corrida aos bancos', cena: 'noite', cond: () => execEm('nacao'), nos: {
    a: ['Um banco grande quebrou no domingo. Na segunda, há fila em todos os outros, e todos querem sacar tudo.', [
      ['Garantir o dinheiro de todo mundo', { c: 17, ind: { contas: -4 }, dou: { media: 6 } }, 'A fila diminuiu antes do almoço. Prometer foi mais barato do que pagar.', 'dono'],
      ['Fechar os bancos por uma semana', { c: 8, gr: { media: -6, emp: -5 } }, 'O país redescobriu o fiado.', 'rua'],
      ['Dizer que está tudo bem', { c: -14, integ: -2 }, 'Quando disseram que estava tudo bem, a fila dobrou.', 'rua']]],
    rua: ['As lojas não aceitam mais cartão. Aposentados dormem na porta das agências.', [
      ['Abrir primeiro para aposentados', { c: 13, dou: { pobres: 6, media: 4 } }, 'Seu Osvaldo sacou, contou e depositou de novo. Queria só ver.', 'dono'],
      ['Limitar o saque por pessoa', { c: 9, gr: { media: -3 } }, 'Ninguém gostou, e ninguém ficou sem nada.', 'dono'],
      ['Imprimir dinheiro', { c: 6, ind: { economia: -4 }, gr: { pobres: 2 } }, 'Havia dinheiro para todos. Cada vez mais, e valendo cada vez menos.', 'dono']]],
    dono: ['O dono do banco quebrado pede ajuda. Ele financiou metade do Congresso, e o banco dele guarda o dinheiro de seis milhões de pessoas.', [
      ['Salvar os clientes e tomar o banco', { c: 17, integ: 4, gr: { emp: -4, media: 4 }, ind: { contas: -2 } }, 'Ele saiu pela garagem. Os clientes, pela porta da frente.', 'fim'],
      ['Salvar o banco inteiro', { c: 12, ind: { contas: -6 }, gr: { emp: 6, trab: -5, jovens: -5 }, infl: 5 }, 'O banco sobreviveu, e o bônus dos diretores também.', 'fim'],
      ['Deixar quebrar', { c: -4, gr: { jovens: 3, media: -4 }, ind: { economia: -2 } }, 'A lição foi aprendida por quem não precisava aprender.', 'fim', [45, { c: -16, ind: { economia: -4 }, pop: -3 }, 'Caiu um, caíram quatro.']]]] },
    bom: ['Os bancos abriram sem fila. A manchete do dia foi sobre o tempo, e nunca uma previsão de sol foi tão bonita.', { dou: { emp: 9, media: 8 }, ind: { economia: 2 } }], ruim: ['O dinheiro voltou a circular, mais curto. Muita gente voltou a guardar notas no colchão.', { ind: { economia: -3, emprego: -2 } }] },
  barragem: { n: 'A barragem', cena: 'noite', cond: () => execEm('estado', 'cidade'), nos: {
    a: ['Uma rachadura apareceu na barragem da mineradora. A empresa garante que é só na superfície. Embaixo, há uma cidade.', [
      ['Tirar todos de lá agora', { c: 20, gr: { emp: -4 }, estr: 6 }, 'Oito mil pessoas em quatro horas. A empresa chamou de exagero.', 'rompe'],
      ['Mandar um técnico independente', { c: 5, integ: 2 }, 'O técnico chegou, olhou e ligou para você falando muito rápido.', 'rompe'],
      ['Confiar na empresa', { c: -16, gr: { emp: 3 } }, 'O relatório tinha 200 páginas e uma foto antiga.', 'lama']]],
    rompe: ['A barragem se rompeu às 12h28. Quem saiu, viu do alto. A lama levou as casas, a escola e o rio.', [
      ['Ficar com as famílias', { c: 9, fi: 6, estr: 8 }, 'Você ouviu a mesma pergunta quatrocentas vezes: “e agora?”.', 'conta'],
      ['Bloquear o dinheiro da empresa', { c: 14, gr: { emp: -6, pobres: 5 }, integ: 2 }, 'As contas foram travadas antes de o presidente da empresa pousar.', 'conta'],
      ['Anunciar luto e uma comissão', { c: -5 }, 'A bandeira desceu a meio mastro. A comissão, a meio caminho.', 'conta']]],
    lama: ['A barragem se rompeu às 12h28, na hora do almoço. O refeitório ficava logo abaixo.', [
      ['Pedir perdão às famílias', { c: 12, integ: 5, pop: -3, estr: 10 }, 'Uma mãe cuspiu no chão. Outra segurou a sua mão. As duas tinham razão.', 'conta'],
      ['Jogar tudo na busca', { c: 12, ind: { contas: -2 }, dou: { pobres: 4 } }, 'Bombeiros por quarenta dias. Acharam quase todos.', 'conta'],
      ['Culpar quem deu a licença', { c: -8, integ: -4 }, 'A licença tinha três assinaturas. Uma era da sua equipe.', 'conta']]],
    conta: ['Seis meses depois, a mineradora oferece um acordo: paga pouco agora ou discute na Justiça por vinte anos.', [
      ['Recusar e brigar por mais', { c: 12, gr: { pobres: 4, emp: -3 } }, 'Dobraram a oferta na véspera do julgamento.', 'fim', [40, { c: -8, gr: { pobres: -4 } }, 'O processo foi suspenso, retomado e suspenso.']],
      ['Aceitar, com as famílias decidindo', { c: 15, integ: 3, dou: { pobres: 7 } }, 'Votaram no ginásio, de mão levantada. Uma casa nova para cada casa perdida.', 'fim'],
      ['Aceitar e reservar uma parte para obras suas', { c: -6, ind: { contas: 4 }, integ: -5, gr: { pobres: -6 } }, 'A ponte ficou bonita. As famílias passam por ela para ir ao fórum.', 'fim']]] },
    bom: ['A cidade nova foi inaugurada no alto. As crianças plantaram uma árvore para cada pessoa que faltou.', { dou: { pobres: 12, trab: 5 }, ind: { ambiente: 1.5 } }], ruim: ['O rio continua marrom. Todo ano, no mesmo dia, as famílias soltam balões e não convidam você.', { ind: { ambiente: -3 }, gr: { pobres: -5, jovens: -3 } }] },
  mosquito: { n: 'A epidemia do mosquito', cena: 'rua', cond: () => execEm('cidade'), nos: {
    a: ['Os casos de dengue triplicaram, e o verão mal começou. O posto já tem gente sentada no chão.', [
      ['Mutirão de casa em casa', { c: 14, estr: 5, dou: { pobres: 4 } }, 'Nove toneladas de entulho e uma piscina abandonada com jacaré.', 'piscina'],
      ['Carro de fumaça todas as noites', { c: 5, ind: { contas: -1 } }, 'O bairro adora o carro. O mosquito não se importa.', 'posto'],
      ['Pôr a culpa nos quintais', { c: -10, gr: { media: -3 } }, 'Acharam a maior poça da cidade no pátio da prefeitura.', 'posto']]],
    piscina: ['Os maiores focos são mansões fechadas e um terreno de um vereador aliado.', [
      ['Entrar com ordem da Justiça', { c: 15, integ: 4, infl: -4 }, 'O chaveiro abriu trinta e dois portões. No terreno do aliado, havia até girino.', 'posto'],
      ['Avisar o aliado antes', { c: 5, infl: 2 }, 'Ele limpou de madrugada, xingando.', 'posto'],
      ['Entrar só onde ninguém reclama', { c: -6 }, 'Ninguém reclamou, exceto os mosquitos dos lugares certos.', 'posto']]],
    posto: ['Uma menina de seis anos morreu na fila do posto. A cidade inteira sabe o nome dela.', [
      ['Tendas abertas dia e noite', { c: 16, ind: { contas: -2, saude: 1 }, dou: { pobres: 7 } }, 'Soro, cadeira e gente chamando pelo nome. Ninguém mais esperou na rua.', 'fim'],
      ['Ir ao velório', { c: 5, integ: 2, estr: 8 }, 'Você não falou nada. Foi a coisa certa a dizer.', 'fim', [35, { c: -4, estr: 10, pop: -1.5 }, 'O pai pediu que você saísse. Você saiu.']],
      ['Demitir quem cuidava da saúde', { c: 2, gr: { media: 2, serv: -3 } }, 'Alguém caiu. A fila, não.', 'fim']]] },
    bom: ['O verão seguinte teve só dois casos. A tenda virou biblioteca, com o nome da menina.', { dou: { pobres: 9, media: 5 }, ind: { saude: 2 } }], ruim: ['O frio acabou com a epidemia. O calor volta todo ano.', { ind: { saude: -2 }, gr: { pobres: -4 } }] },
  // ---- quem faz leis também vive crises
  inquerito: { n: 'A comissão que você integra', cena: 'plenario', cond: souLeg, nos: {
    a: ['Abriram uma comissão para investigar um rombo na compra de remédios. Escolheram você para fazer as perguntas.', [
      ['Estudar os documentos antes', { c: 14, estr: 5 }, 'Quatro noites, dois tradutores de planilha e uma nota fiscal repetida.', 'papel'],
      ['Preparar frases fortes', { c: 2, fama: 4 }, 'A equipe aprovou onze frases e nenhuma pergunta.', 'show'],
      ['Combinar com o investigado', { c: -10, infl: 5, integ: -5, prov: 3 }, 'Ele agradeceu a “cordialidade”.', 'show']]],
    papel: ['O dono da empresa senta na sua frente e diz que não conhece o intermediário. Você tem uma foto dos dois pescando.', [
      ['Perguntar três vezes antes de mostrar', { c: 18, fama: 5, integ: 2 }, 'Ele negou três vezes. A foto apareceu no telão. O peixe era enorme.', 'pressao'],
      ['Mostrar logo', { c: 9, fama: 3 }, 'Ele disse que era um peixe muito antigo.', 'pressao'],
      ['Oferecer acordo para ele contar tudo', { c: 14, infl: 3 }, 'Ele pediu um copo de água e disse sete nomes.', 'pressao', [30, { c: -6 }, 'O advogado levantou antes de ele abrir a boca.']]]],
    show: ['A sessão virou gritaria. O depoente sorri, e o público de casa não entendeu nada.', [
      ['Baixar o tom e mostrar números', { c: 13, integ: 2 }, 'Um gráfico simples calou a sala.', 'pressao'],
      ['Gritar mais alto', { c: -6, fama: 5, gr: { jovens: 2, media: -3 } }, 'Virou figurinha de aplicativo. A investigação, nem tanto.', 'pressao'],
      ['Pedir a prisão dele ali mesmo', { c: 8, fama: 5 }, 'Saiu algemado, por mentir. A sala aplaudiu de pé.', 'pressao', [50, { c: -12, infl: -3 }, 'A Justiça soltou em quarenta minutos, com pedido de desculpas.']]]],
    pressao: ['O rastro do dinheiro chega ao líder do seu próprio partido. Ele chamou você para um café.', [
      ['Colocar o nome dele no relatório', { c: 18, integ: 7, rel: -12, gr: { media: 4 } }, 'O café esfriou na mesa. O relatório, não.', 'fim'],
      ['Citar sem acusar', { c: 5, rel: -2 }, 'Página 312, nota de rodapé.', 'fim'],
      ['Esquecer essa parte', { c: -12, rel: 9, integ: -7 }, 'O partido lembrou de você na semana seguinte, com carinho.', 'fim', [45, { c: -16, susp: 9, integ: -9 }, 'Um assessor da comissão guardou uma cópia da versão completa.']]]] },
    bom: ['Doze pessoas viraram rés, e parte do dinheiro voltou. Nas ruas, ainda chamam você de “a pessoa do peixe”.', { integ: 4, fama: 5, dou: { media: 9 } }], ruim: ['O relatório foi lido em voz baixa, em uma sexta-feira. Alguém pediu pizza de verdade.', { integ: -3, gr: { media: -3 } }] },
  reforma: { n: 'A reforma que dividiu todo mundo', cena: 'plenario', cond: souLeg, nos: {
    a: ['O governo quer mudar a aposentadoria. O seu voto pode decidir, e as galerias estão lotadas.', [
      ['Ouvir os dois lados na rua', { c: 10, fi: 4 }, 'Uma cobradora fez a melhor pergunta do ano. Você anotou.', 'emenda'],
      ['Anunciar que é contra', { c: 4, gr: { trab: 6, serv: 5, emp: -6 } }, 'Aplausos na galeria e telefonema do governo.', 'cerco'],
      ['Anunciar que é a favor', { c: 4, gr: { emp: 6, trab: -5, serv: -6 } }, 'Elogio no jornal de economia. Pintaram o seu muro.', 'cerco']]],
    emenda: ['Você escreveu uma mudança que protege quem começou a trabalhar cedo. O governo diz que ela custa caro.', [
      ['Brigar pela emenda até o fim', { c: 16, dou: { trab: 6 }, estr: 5 }, 'Quatorze horas de plenário e um sanduíche.', 'voto'],
      ['Trocar por outra coisa boa para a região', { c: 6, infl: 4, dou: { rural: 5 } }, 'Vai sair uma estrada. A cobradora não anda de carro.', 'voto'],
      ['Retirar para não criar problema', { c: -8, rel: 4 }, 'Ninguém ficou sabendo que ela existiu. Você, sim.', 'voto']]],
    cerco: ['Vieram com ofertas: cargo, verba e uma ameaça educada sobre a próxima eleição.', [
      ['Contar tudo no microfone', { c: 13, integ: 6, infl: -4, fama: 4 }, 'Silêncio, depois barulho. As ofertas pararam.', 'voto'],
      ['Aceitar a verba para a sua região', { c: 2, dou: { rural: 5, pobres: 4 }, integ: -3 }, 'O dinheiro foi para um hospital de verdade. A dúvida foi junto.', 'voto'],
      ['Sumir até a votação', { c: -10, estr: -3 }, 'O assessor disse que era dor de dente. Por nove dias.', 'voto']]],
    voto: ['Chegou a hora. O painel está aberto, e o seu nome é o último a votar.', [
      ['Votar com quem elegeu você', { c: 16, fi: 6, rel: -4 }, 'Você apertou o botão pensando na cobradora.', 'fim'],
      ['Votar com o partido', { c: 5, rel: 9, infl: 3 }, 'A liderança bateu nas suas costas. Forte.', 'fim'],
      ['Não votar', { c: -14, integ: -4 }, 'O painel registrou “ausente”, em amarelo, na televisão.', 'fim']]] },
    bom: ['Concordem ou não, todos sabem o que você pensa e por quê. Isso vale mais do que parece.', { integ: 3, fi: 8, dou: { trab: 7 } }], ruim: ['No ano seguinte, os dois lados usaram a sua foto contra você.', { gr: { trab: -4, media: -3 } }] },
  colega: { n: 'A cadeira do colega', cena: 'plenario', cond: souLeg, nos: {
    a: ['Um colega foi filmado escondendo dinheiro na roupa. Pedem a cassação dele, e ele sabe muita coisa sobre a casa inteira.', [
      ['Defender que ele seja julgado logo', { c: 13, integ: 4, infl: -3 }, 'Quatro colegas pararam de almoçar com você.', 'conta'],
      ['Pedir que esperem a Justiça', { c: 2, infl: 3 }, 'Prudente. Ele mandou flores.', 'favor'],
      ['Não comentar', { c: -6 }, 'O seu silêncio virou um vídeo de doze segundos.', 'favor']]],
    favor: ['Ele procura você à noite. Diz que tem uma lista, que o seu nome não está nela e que pode passar a estar.', [
      ['Gravar a conversa', { c: 16, integ: 4, estr: 6 }, 'A ameaça foi ouvida inteira no plenário.', 'conta', [30, { c: -4, estr: 9 }, 'O gravador caiu do bolso no meio da frase dele.']],
      ['Mandar embora', { c: 8, integ: 2, estr: 4 }, 'Ele saiu sem bater a porta. Foi pior.', 'conta'],
      ['Prometer ajudar', { c: -12, infl: 4, prov: 5, integ: -5 }, 'Ele sorriu pela primeira vez em semanas.', 'conta']]],
    conta: ['Faltam poucos votos para um lado ou para o outro. Três indecisos esperam a sua conversa.', [
      ['Convencer com os documentos', { c: 15, infl: 2 }, 'Dois mudaram na hora. O terceiro mudou no elevador.', 'fim'],
      ['Pressionar pela imprensa', { c: 9, fama: 4, infl: -3 }, 'A lista dos indecisos saiu no jornal, com foto e telefone.', 'fim', [30, { c: -7, infl: -5 }, 'Eles se ofenderam e votaram juntos, contra.']],
      ['Trocar os votos por favores', { c: 7, infl: -4, integ: -4, prov: 2 }, 'Justiça feita, e fiado.', 'fim']]] },
    bom: ['A cadeira ficou vazia por uma semana, e ninguém quis sentar perto. A casa saiu um pouco mais limpa.', { integ: 5, dou: { media: 8 } }], ruim: ['Ele foi absolvido e discursou por uma hora sobre honra. Agradeceu a todos, e olhou para você.', { integ: -3, gr: { media: -4 } }] },
};
const climaCrise = c => c >= 68 ? ['quase resolvida', 'bom'] : c >= 50 ? ['sob controle', 'bom'] : c >= 33 ? ['incerta', ''] : ['fugindo do controle', 'ruim'];
function iniciarCrise(id) { G.crise = { id, no: 'a', cap: 1, c: 44, m: 0, ini: G.t, cargo: G.cargo?.id }; abrir('crise', { id, no: 'a', cap: 1 }); noticia(`Começa uma crise: ${CRISES[id].n.toLowerCase()}.`, -1); }
const bonusCrise = () => Math.round((G.p.attr.ges - 2) * 2 + comp('chefe') * 0.04);
Object.assign(EV, {
  crise: { dado: () => { const id = esc(Object.keys(CRISES)), no = esc(Object.keys(CRISES[id].nos)); G.crise = { id, no, cap: 2, c: 50, m: 0, ini: G.t, cargo: G.cargo?.id }; return { id, no, cap: 2 }; }, tit: p => CRISES[p.id].n, txt: p => `${p.cap > 1 ? `Capítulo ${p.cap}. ${G.crise ? `A situação está ${climaCrise(G.crise.c)[0]}. ` : ''}` : 'Uma crise começou, e cada escolha muda o que vem depois. '}${CRISES[p.id].nos[p.no][0]}`,
    op: p => CRISES[p.id].nos[p.no][1].map(([l, e, t, vai, r]) => opDec([l, e, t, r], { b: bonusCrise() }, () => { if (G.crise) { G.crise.no = vai; G.crise.cap = p.cap + 1; G.crise.m = ri(1, 2); } })) },
  crise_fim: { dado: () => ({ id: esc(Object.keys(CRISES)), ok: chance(50), cap: 4 }), tit: p => `${CRISES[p.id].n}: o fim`, txt: p => CRISES[p.id][p.ok ? 'bom' : 'ruim'][0], op: p => [
    ['Agradecer a quem ajudou', () => { fechaCrise(p, { fi: p.ok ? 6 : 1, integ: 2 }); return p.ok ? 'A lista de nomes levou onze minutos. Ninguém reclamou.' : 'Alguns aplaudiram. Outros já tinham saído.'; }, 'fala dos outros, e isso também conta'],
    ['Lembrar que foi você quem decidiu', () => { fechaCrise(p, p.ok ? { fama: 5, pop: 1 } : { fama: 3, pop: -2 }); return p.ok ? 'O discurso foi bom. Um pouco longo na parte do “eu”.' : 'Era verdade, e foi esse o problema.'; }, 'dá fama']] },
});
function fechaCrise(p, extra) { aplicaDec(CRISES[p.id][p.ok ? 'bom' : 'ruim'][1]); aplicaDec(extra); ef(p.ok ? { pop: 5, infl: 4 } : { pop: -5, infl: -3 }); }
const cenaCrise = p => CRISES[p.id]?.cena; // usada pela tela
function tickCrise() {
  if (G.fim) return; const c = G.crise;
  if (c) {
    if (c.cargo !== G.cargo?.id || G.pres || G.exilio || G.dit) { noticia(`${CRISES[c.id].n}: a crise segue, agora nas mãos de outra pessoa.`); G.crise = null; G.ultCrise = G.t; return; }
    if (--c.m > 0) return;
    if (c.no !== 'fim') { abrir('crise', { id: c.id, no: c.no, cap: c.cap }); return; }
    const ok = c.c + normal() * 7 >= 60; (G.crises ??= []).push({ id: c.id, ok, t: G.t, cargo: c.cargo }); G.crise = null; G.ultCrise = G.t; if (ok && G.crises.filter(x => x.ok).length === 3) conquista('timoneiro');
    noticia(ok ? `${CRISES[c.id].n}: crise superada.` : `${CRISES[c.id].n}: a crise termina mal.`, ok ? 1 : -1); abrir('crise_fim', { id: c.id, ok, cap: c.cap }); lembrar('eco_crise', 20, 90, { id: c.id, ok, cargo: c.cargo }, 2); return;
  }
  if (!G.cargo || G.camp || G.queda || G.guerra || G.pres || G.fila.length || G.t - G.cargo.ini < 4 || G.cargo.fim - G.t < 9 || G.t - (G.ultCrise ?? -99) < 9 || !chance(7)) return;
  const l = Object.keys(CRISES).filter(k => CRISES[k].cond()), usadas = G.crises || [], conta = k => usadas.filter(x => x.id === k).length; if (!l.length) return; const min = Math.min(...l.map(conta)); if (min > 0 && !chance(35)) return; iniciarCrise(esc(l.filter(k => conta(k) === min)));
}
CONQUISTAS.timoneiro = ['Mão firme', 'Resolver bem três crises.'];
