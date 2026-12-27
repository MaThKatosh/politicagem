'use strict';
// Leis criadas pelo jogador (G.leisMinhas) e pedidos do partido (G.pedido).
// Cada caminho: n rótulo, s nome sugerido, d resumo, e/c posição, b efeitos, g reação dos grupos, $ custo, nv onde vale (vazio = em todo lugar)
const cam = (n, s, d, e, c, b, g, $, o = {}) => ({ n, s, d, e, c, b, g, $, ...o });
const AREAS = {
  saude: { n: 'Saúde', p: 'Fila, falta de médico, falta de remédio', l: [
    cam('Contratar mais médicos e abrir à noite', 'Saúde Sem Fila', 'Mais médicos na rede pública e atendimento noturno', -35, -10, { saude: 7 }, { pobres: 7, trab: 5, serv: 2 }, -7),
    cam('Pagar clínicas particulares para zerar a fila', 'Fila Zero', 'Consultas e exames da fila pública feitos em clínicas particulares', 45, 5, { saude: 6 }, { emp: 6, media: 4, pobres: 2, serv: -5 }, -5),
    cam('Evitar a doença: vacina, esporte e comida boa', 'Vida em Movimento', 'Vacina, esporte e alimentação saudável em escolas e praças', -10, -15, { saude: 4, educacao: 2 }, { jovens: 4, media: 3, relig: 2 }, -3),
    cam('Tratar quem depende de drogas', 'Recomeço', 'Vagas de tratamento para dependentes, com apoio às famílias', 10, 45, { saude: 3, seguranca: 3 }, { relig: 7, media: 3, jovens: -3 }, -5)] },
  educacao: { n: 'Educação', p: 'Escola fraca, aluno que desiste, falta de vaga', l: [
    cam('Mais horas na escola, com três refeições', 'Escola o Dia Todo', 'Aula, reforço e três refeições por dia', -30, -5, { educacao: 7, igualdade: 2 }, { pobres: 6, trab: 5 }, -8),
    cam('Poupança para o aluno que não falta', 'Presente na Escola', 'Um depósito por mês para o aluno pobre com boa frequência', -40, 0, { educacao: 5, igualdade: 3 }, { pobres: 7, jovens: 6, emp: -2 }, -6),
    cam('Escola com disciplina militar', 'Ordem e Estudo', 'Policiais e bombeiros da reserva cuidam da disciplina', 20, 65, { educacao: 3, seguranca: 2 }, { mil: 7, relig: 5, media: 3, jovens: -6, serv: -4 }, -4),
    cam('Vale para estudar em escola particular', 'Livre Escolha', 'A família escolhe a escola, e o governo paga um vale', 65, 15, { educacao: 5, igualdade: -2 }, { media: 6, emp: 6, serv: -8 }, -5)] },
  seguranca: { n: 'Segurança', p: 'Assalto, facção, medo de sair de casa', l: [
    cam('Mais policiais na rua e mais câmeras', 'Rua Segura', 'Reforço de patrulha e câmeras nos pontos mais perigosos', 20, 45, { seguranca: 7, liberdade: -1 }, { media: 6, mil: 6, jovens: -3 }, -6),
    cam('Luz, esporte e cultura onde há mais crime', 'Bairro Vivo', 'Praça iluminada, quadra e oficina nos bairros mais violentos', -30, -45, { seguranca: 4, educacao: 2 }, { jovens: 7, pobres: 5, mil: -4 }, -5),
    cam('Tolerância zero com crimes pequenos', 'Tolerância Zero', 'Pichação, furto e desordem com resposta imediata', 25, 75, { seguranca: 5, liberdade: -3 }, { mil: 6, media: 5, emp: 4, jovens: -7, pobres: -3 }, -3),
    cam('Atacar o dinheiro das facções', 'Bolso Vazio', 'Fiscaliza os negócios usados para lavar dinheiro do crime', 0, 30, { seguranca: 5, integridade: 2 }, { media: 5, mil: 4, relig: 3 }, -3, { crime: -7 })] },
  emprego: { n: 'Emprego', p: 'Desemprego, salário baixo, trabalho informal', l: [
    cam('Curso técnico com vaga garantida', 'Aprender e Trabalhar', 'As empresas treinam e contratam quem termina o curso', 15, 0, { emprego: 5, educacao: 3 }, { jovens: 6, trab: 4, emp: 4 }, -5),
    cam('Menos imposto para o pequeno negócio', 'Porta Aberta', 'Desconto de imposto para quem contrata até dez pessoas', 55, 5, { emprego: 5, economia: 3 }, { emp: 7, media: 5, serv: -3 }, -5),
    cam('O governo contrata para obras e limpeza', 'Mãos à Obra', 'Contratos de seis meses para desempregados', -55, 0, { emprego: 6, infra: 2, contas: -2 }, { pobres: 8, trab: 6, emp: -4 }, -8),
    cam('Trabalhar menos dias, com o mesmo salário', 'Tempo Para Viver', 'Dois dias de folga por semana, sem corte no salário', -65, -25, { igualdade: 4, saude: 2, economia: -2 }, { trab: 10, jovens: 6, emp: -11 }, 0, { nv: ['nacao'] })] },
  economia: { n: 'Economia', p: 'Comércio parado, preço alto, burocracia', l: [
    cam('Cortar papelada', 'Sem Carimbo', 'Licença automática para atividades simples', 55, 0, { economia: 5, emprego: 2 }, { emp: 7, media: 4, serv: -4 }, 1),
    cam('Crédito barato para quem quer começar', 'Primeiro Passo', 'Empréstimo pequeno, com juro baixo e orientação', -10, 0, { economia: 4, emprego: 3 }, { pobres: 5, trab: 4, media: 3 }, -5),
    cam('Passar serviços para empresas privadas', 'Mãos Privadas', 'Concessão de serviços públicos, com metas e multas', 75, 10, { economia: 4, infra: 3, igualdade: -3 }, { emp: 10, serv: -9, trab: -4 }, 11),
    cam('Comprar primeiro de quem é daqui', 'Compra da Gente', 'O governo dá preferência a produtores e lojas locais', -15, 20, { economia: 4, emprego: 2 }, { rural: 7, emp: 3, trab: 3 }, -3)] },
  infra: { n: 'Obras e moradia', p: 'Rua ruim, casa precária, ônibus lotado', l: [
    cam('Asfalto e calçada nos bairros esquecidos', 'Chão Novo', 'Pavimentação que começa pelos bairros mais pobres', -15, 5, { infra: 6 }, { pobres: 6, trab: 4, rural: 2 }, -7),
    cam('Casas populares', 'Minha Chave', 'Moradia com prestação que cabe no bolso', -45, 0, { infra: 4, igualdade: 4 }, { pobres: 10, trab: 4, media: -2 }, -9),
    cam('Mais ônibus e ciclovias', 'Cidade em Movimento', 'Faixa exclusiva, frota nova e ciclovia', -25, -30, { infra: 5, ambiente: 3 }, { jovens: 6, trab: 5, media: -3, emp: -2 }, -7),
    cam('Obras com pedágio ou tarifa', 'Obra que se Paga', 'Empresas constroem e cobram pelo uso', 65, 5, { infra: 7, igualdade: -2 }, { emp: 8, media: 2, trab: -4, pobres: -4 }, 2)] },
  igualdade: { n: 'Pobreza', p: 'Fome, falta de renda, falta de chance', l: [
    cam('Ajuda mensal em dinheiro', 'Conta em Dia', 'Um benefício por mês para as famílias mais pobres', -55, -5, { igualdade: 8 }, { pobres: 11, trab: 2, emp: -4, media: -4 }, -9),
    cam('Restaurantes a um real', 'Prato Cheio', 'Refeição barata e saudável em cada região', -35, 0, { igualdade: 5, saude: 2 }, { pobres: 9, relig: 4, trab: 3 }, -5),
    cam('Vagas reservadas em concursos e cursos', 'Lugar Para Todos', 'Reserva de vagas para grupos com menos oportunidade', -35, -55, { igualdade: 5, educacao: 1 }, { jovens: 7, pobres: 5, media: -4, rural: -2 }, 0),
    cam('Apoiar igrejas e entidades que já ajudam', 'Rede do Bem', 'Repasse para entidades sérias que atendem quem precisa', 25, 50, { igualdade: 4 }, { relig: 9, pobres: 4, jovens: -3 }, -4)] },
  ambiente: { n: 'Meio ambiente e animais', p: 'Calor, enchente, lixo, bicho abandonado', l: [
    cam('Plantar árvores e abrir parques', 'Sombra Boa', 'Uma árvore por morador e um parque por região', -15, -30, { ambiente: 6, saude: 1 }, { jovens: 6, media: 4 }, -4),
    cam('Multa pesada para quem polui', 'Quem Suja Paga', 'Multa proporcional ao tamanho da empresa', -45, -25, { ambiente: 7, economia: -2 }, { jovens: 7, emp: -8, rural: -4 }, 5),
    cam('Pagar por quem recicla', 'Lixo que Vale', 'Desconto na conta de luz para quem separa o lixo', -5, -15, { ambiente: 5, igualdade: 1 }, { pobres: 5, jovens: 4, media: 3 }, -3),
    cam('Hospital público para animais', 'Amigo de Quatro Patas', 'Consulta, vacina e castração sem custo', -15, -20, { ambiente: 3, saude: 1 }, { jovens: 6, media: 6, pobres: 3 }, -4)] },
  integridade: { n: 'Corrupção', p: 'Desvio, mordomia, gasto escondido', l: [
    cam('Mostrar cada gasto na internet, na hora', 'Contas Abertas', 'Todo pagamento público aparece no mesmo dia', 5, -5, { integridade: 7 }, { media: 6, jovens: 5 }, -1, { odio: 8 }),
    cam('Proibir condenado em cargo público', 'Ficha Limpa em Tudo', 'Quem foi condenado não ocupa cargo de confiança', 5, 15, { integridade: 6 }, { media: 6, relig: 5, trab: 3 }, 0, { odio: 12 }),
    cam('Prêmio e proteção para quem denuncia', 'Boca no Trombone', 'Sigilo e recompensa para quem prova um desvio', 0, 0, { integridade: 8 }, { media: 5, jovens: 5, serv: -3 }, 2, { odio: 14 }),
    cam('Cortar salário e mordomia de político', 'Fim da Mordomia', 'Menos assessores, sem carro oficial e sem auxílio extra', 15, 0, { integridade: 5, contas: 3 }, { media: 8, trab: 6, pobres: 6 }, 4, { odio: 24 })] },
  liberdade: { n: 'Direitos e cultura', p: 'Preconceito, falta de lazer, povo sem voz', l: [
    cam('Punir a discriminação', 'Respeito é Lei', 'Multa e canal de denúncia contra todo tipo de discriminação', -20, -75, { liberdade: 4, igualdade: 2 }, { jovens: 9, pobres: 2, relig: -7, rural: -3 }, -1),
    cam('Proteger a fé e as festas religiosas', 'Fé Livre', 'Apoio a festas religiosas e punição a ataques a templos', 10, 70, { liberdade: 1 }, { relig: 11, rural: 4, jovens: -4 }, -2),
    cam('Dinheiro para cultura nos bairros', 'Palco Aberto', 'Edital simples para festa, música, teatro e dança', -30, -50, { educacao: 2, liberdade: 2, economia: 1 }, { jovens: 8, pobres: 3, media: -1 }, -4),
    cam('Deixar o povo decidir parte do orçamento', 'O Povo Decide', 'Os moradores votam onde gastar parte do dinheiro', -30, -15, { liberdade: 4, integridade: 3 }, { trab: 5, pobres: 5, jovens: 4, emp: -2 }, -2, { odio: 6 })] },
};
// m força do efeito, k custo, v resistência dos políticos (negativo facilita)
const ALCANCE = [
  { n: 'Um teste pequeno', d: 'Barato e fácil de aprovar, mas muda pouco', t: 'Começa como teste', m: 0.6, k: 0.45, v: -9 },
  { n: 'Só para quem mais precisa', d: 'Efeito bom, custo menor', t: 'Vale para quem mais precisa', m: 0.85, k: 0.75, v: 0, g: { pobres: 2, media: -2 }, e: -8 },
  { n: 'Para todo mundo', d: 'Muda mais, custa mais e assusta alguns políticos', t: 'Vale para todos', m: 1.12, k: 1.25, v: 5 },
];
const PAGA = [
  { n: 'O orçamento de sempre', d: 'Ninguém reclama agora; o cofre sente depois', t: 'pago com o orçamento', k: 1 },
  { n: 'Cortar cargos e mordomias', d: 'O povo gosta, os políticos não', t: 'pago com corte de cargos', k: 0.35, g: { media: 4, serv: -6 }, v: 9 },
  { n: 'Cobrar mais dos mais ricos', d: 'O cofre agradece, o empresariado não', t: 'pago pelos mais ricos', k: -0.2, g: { emp: -8, trab: 3 }, e: -30 },
  { n: 'Dividir a conta com empresas', d: 'Mais barato, com empresas mandando junto', t: 'em parceria com empresas', k: 0.4, g: { emp: 5, serv: -3 }, e: 28 },
  { n: 'Uma taxa pequena para todos', d: 'O cofre não sente; o povo sente', t: 'pago com uma taxa nova', k: 0, g: { media: -5, pobres: -5, trab: -4 } },
];
const caminhosDe = (a, n) => AREAS[a].l.map((x, i) => ({ ...x, i })).filter(x => !x.nv || x.nv.includes(n));
const baralha = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const inteiro = v => Math.sign(v) * Math.max(1, Math.round(Math.abs(v)));
const precisaPagar = (a, i) => AREAS[a].l[i].$ <= -2;
// r = { a: área, c: caminho, q: alcance, p: quem paga, nv: nível }
function montarLei(r, nome) {
  const x = AREAS[r.a].l[r.c], q = ALCANCE[r.q], p = PAGA[r.p] || PAGA[0], rep = Object.keys(G.leisMinhas || {}).filter(k => G.leisMinhas[k].area === r.a && G.leis[r.nv].includes(k)).length, m = q.m * 0.72 ** rep, gr = {}, base = {};
  for (const k in x.b) base[k] = inteiro(x.b[k] * m);
  for (const o of [x.g, q.g || {}, p.g || {}]) for (const k in o) gr[k] = (gr[k] || 0) + (o === x.g ? o[k] * (o[k] > 0 ? m : q.m) : o[k]);
  for (const k in gr) { gr[k] = Math.round(gr[k]); if (!gr[k]) delete gr[k]; }
  return { n: nome || x.s, d: `${x.d}. ${q.t}${precisaPagar(r.a, r.c) ? ', ' + p.t : ''}.`, nv: [r.nv], e: clamp(x.e + (q.e || 0) + (p.e || 0), -95, 95), c: x.c, base, gr, contas: Math.round(x.$ < 0 ? x.$ * q.k * p.k : x.$ * q.k), odio: (x.odio || 0) + q.v + (p.v || 0), ...(x.crime ? { crime: Math.round(x.crime * q.m) } : {}), minha: true, area: r.a, cam: r.c, t: G.t };
}
// as leis do jogador vivem no save e entram no catálogo quando a carreira é aberta
function registrarLeis() { for (const k in LEIS) if (LEIS[k].minha) delete LEIS[k]; G.leisMinhas ??= {}; Object.assign(LEIS, G.leisMinhas); }
function criarLei(r, nome) { const id = 'minha' + ++ultId; G.leisMinhas ??= {}; G.leisMinhas[id] = LEIS[id] = montarLei(r, nome); return id; }
const podeApagar = id => !!G.leisMinhas?.[id] && !JSON.stringify({ ...G, leisMinhas: 0 }).includes(`"${id}"`);
function apagarLei(id) { if (!podeApagar(id)) return false; delete G.leisMinhas[id]; delete LEIS[id]; return true; }
const maxMinhas = 5, rascunhos = () => Object.keys(G.leisMinhas || {}).filter(k => !G.leisMinhas[k].uso).length;
function podeCriar() { const c = meuCargo(); return !c || !['leg', 'exec'].includes(c.tipo) ? 'Você precisa de um cargo eletivo.' : rascunhos() >= maxMinhas ? 'Apague algum rascunho antes.' : true; }
// o que esperar da lei, em palavras
function previaLei(l, id) {
  const k = id || 'rascunho'; if (!id) LEIS.rascunho = l; const v = votosEsperados({ lei: k, nivel: l.nv[0], autor: 'eu', bonus: {}, geral: 0 }), mp = meuPartido(), a = mp ? afinidadeLei(mp, k) : 50; if (!id) delete LEIS.rascunho;
  const q = l.q === 'const' ? PA().constit : 0.5, g = f => Object.keys(l.gr).filter(x => f(l.gr[x])).sort((x, y) => Math.abs(l.gr[y]) - Math.abs(l.gr[x])).map(x => GRUPOS[x][0]);
  return { v, chance: v > q + 0.1 ? ['boa', 'bom'] : v > q ? ['disputada', ''] : v > q - 0.12 ? ['difícil', 'ruim'] : ['muito difícil', 'ruim'], sim: g(x => x > 0), nao: g(x => x < 0), cofre: l.contas > 1 ? 'traz dinheiro' : l.contas > -2 ? 'quase não pesa' : l.contas > -6 ? 'custa um pouco' : 'custa caro', partido: a > 74 ? 'adora a ideia' : a > 45 ? 'aceita' : a > 24 ? 'torce o nariz' : 'é contra' };
}
// a troca de uma resposta que mais aumenta a chance de a lei passar
function dicaLei(r) {
  const v0 = previaLei(montarLei(r)); if (v0.chance[0] === 'boa') return ''; const l = [];
  ALCANCE.forEach((x, q) => { if (q !== r.q) l.push([previaLei(montarLei({ ...r, q })).v, `em “Para quem vale?”, escolha “${x.n}”`]); });
  if (precisaPagar(r.a, r.c)) PAGA.forEach((x, p) => { if (p !== r.p) l.push([previaLei(montarLei({ ...r, p })).v, `em “Quem paga a conta?”, escolha “${x.n}”`]); });
  const m = l.sort((a, b) => b[0] - a[0])[0]; return m && m[0] > v0.v + 0.025 ? `Para facilitar: ${m[1]}. Negociar votos depois também ajuda.` : 'Negociar votos e melhorar a relação com os partidos aumenta a chance.';
}
// no plenário, outro partido oferece votos em troca de mexer na sua lei
function pedirEmenda(pr) {
  const l = LEIS[pr.lei]; if (pr.autor !== 'eu' || pr.revoga || !l?.minha || G.dit) return; const v = Object.keys(G.casas[pr.nivel]).filter(s => s !== G.p.partido && part(s) && G.casas[pr.nivel][s] > 0).sort((a, b) => G.casas[pr.nivel][b] * (1 - Math.abs(apoioPartido(part(b), pr) - 0.45)) - G.casas[pr.nivel][a] * (1 - Math.abs(apoioPartido(part(a), pr) - 0.45)));
  if (v.length) abrir('emenda', { id: pr.id, lei: pr.lei, s: v[0] });
}
Object.assign(EV, {
  emenda: { dado: () => { const n = meuNivel(), l = criarLei({ a: 'saude', c: 0, q: 1, p: 0, nv: n }); return { id: -1, lei: l, s: esc(G.partidos.filter(q => q.s !== G.p.partido)).s }; }, tit: () => 'Querem mexer na sua lei', cena: 'plenario', txt: p => `O ${p.s} promete apoiar ${cit(LEIS[p.lei]?.n || 'o seu projeto')}, mas quer uma versão mais fraca.`, op: p => {
    const pr = () => G.projs.find(x => x.id === p.id), voto = v => { const x = pr(); if (x) { x.bonus ??= {}; x.bonus[p.s] = (x.bonus[p.s] || 0) + v; x.geral = (x.geral || 0) + v * 0.3; } };
    const corta = m => { const l = LEIS[p.lei]; if (!l) return; for (const o of [l.base, l.gr]) for (const k in o) o[k] = inteiro(o[k] * m); l.contas = Math.round(l.contas * m); if (G.leisMinhas?.[p.lei]) G.leisMinhas[p.lei] = l; };
    return [['Aceitar a versão mais fraca', () => { corta(0.65); voto(26); const q = part(p.s); if (q) q.rel = clamp(q.rel + 5); return 'Saiu menor do que você queria e maior do que existia antes.'; }, 'mais votos, menos efeito'],
      ['Propor um meio-termo', () => { if (chance(45 + G.p.attr.art * 8)) { corta(0.85); voto(20); return 'Uma vírgula aqui, um prazo ali. Todos saíram achando que venceram.'; } voto(-6); return 'A reunião acabou quando alguém citou a vírgula.'; }, `chance de acordo: ${45 + G.p.attr.art * 8}%`],
      ['Não mudar nada', () => { ef({ integ: 2 }); voto(-5); return 'A sua lei vai a voto do jeito que você escreveu.'; }, 'lei inteira, menos votos']]; } },
});

// ---------- pedidos do partido ----------
const QUEM_PEDE = () => meuPartido()?.meu || G.p.hier >= 4 ? 'A direção sugere' : 'O partido pede';
const feitos = id => G.feitos?.[id] || 0;
const PEDE_ACAO = [['corpo', 3, 'Andar pelos bairros'], ['pt_filiar', 2, 'Fazer campanha de filiação'], ['pt_bairro', 2, 'Fazer mutirão do partido'], ['doacao', 2, 'Buscar doações'], ['entrevista', 1, 'Dar uma entrevista'], ['protesto', 1, 'Liderar um protesto contra o governo'], ['atender', 3, 'Atender no gabinete'], ['fiscalizar', 2, 'Fiscalizar o governo'], ['prefeitura_rua', 2, 'Levar a prefeitura aos bairros'], ['mutirao', 2, 'Fazer mutirão de gestão']];
function ideiasPartido() {
  const mp = meuPartido(), l = []; if (!mp) return l; const n = meuNivel(), x = PTG(), poe = o => l.push({ ini: G.t, ...o });
  if (podeCriar() === true) {
    const ls = Object.keys(LEIS).filter(k => { const y = LEIS[k]; return !y.minha && !y.abuso && !y.anistia && !y.q && !y.constituinte && podePropor(k) === true && afinidadeLei(mp, k) > 62; });
    if (ls.length) { const k = esc(ls), ap = chance(50); poe({ k: 'lei', lei: k, ap, m: ap ? 12 : 4, v: ap ? 2 : 1, t: `${ap ? 'Aprovar' : 'Apresentar'} a lei: ${tituloLei(k, n)}` }); }
    const a = (x?.band || []).map(b => BANDEIRAS[b].i).filter(i => AREAS[i]); if (a.length) { const i = esc(a); poe({ k: 'criar', a: i, m: 5, v: 2, t: `Criar uma lei sua sobre ${AREAS[i].n.toLowerCase()}` }); }
  }
  const ac = PEDE_ACAO.filter(([id]) => estadoAcao(id) && (id !== 'protesto' || (G.chefe[alvoNivel()] || G.chefe.nacao)?.p !== mp.s)); if (ac.length) { const [id, q, t] = esc(ac); poe({ k: 'acao', id, q, de: feitos(id), m: 5, v: 1, t: `${t}${q > 1 ? ` ${q} vezes` : ''}` }); }
  const gs = [...new Set((x?.band || []).flatMap(b => BANDEIRAS[b].g))].filter(g => G.p.gr[g] < 80); if (gs.length) { const g = esc(gs); poe({ k: 'grupo', g, de: G.p.gr[g], q: 5, m: 7, v: 2, t: `Conquistar mais apoio entre: ${GRUPOS[g][0].toLowerCase()}` }); }
  if (!G.camp) { const c = cargos().filter(c => c.via === 'voto' && c.grau > grau() && podeCandidatar(c).ok && !['muito difícil'].includes(previsao(c)?.[0])).sort((a, b) => a.grau - b.grau)[0]; if (c) poe({ k: 'cand', c: c.id, m: 4, v: 2, t: `Disputar a eleição para ${nomeCargo(c.id)}` }); }
  return l;
}
const premioTxt = o => o.v > 1 ? 'mais prestígio, influência e verba de campanha' : 'mais prestígio e influência';
function andamento(o = G.pedido) {
  if (o.k === 'lei') { const v = G.leis[meuNivel()]?.includes(o.lei), pr = G.projs.some(p => p.lei === o.lei && p.autor === 'eu'); return { ok: v || (!o.ap && pr), t: v ? 'feito' : pr ? 'em votação' : 'falta apresentar' }; }
  if (o.k === 'criar') { const ok = Object.entries(G.leisMinhas || {}).some(([k, l]) => l.area === o.a && l.uso >= o.ini && l.uso); return { ok, t: ok ? 'feito' : 'falta apresentar' }; }
  if (o.k === 'acao') { const f = Math.min(o.q, feitos(o.id) - o.de); return { ok: f >= o.q, t: `${f} de ${o.q}` }; }
  if (o.k === 'grupo') { const d = G.p.gr[o.g] - o.de; return { ok: d >= o.q, t: `subiu ${num(clamp(d, 0, o.q), 1)} de ${o.q}` }; }
  return { ok: G.camp?.cargo === o.c, t: G.camp?.cargo === o.c ? 'feito' : 'falta se candidatar' };
}
function pedirIdeia() { if (G.pedido || G.pres || G.exilio) return false; const l = baralha(ideiasPartido()).slice(0, 2); if (!l.length) return false; G.proxPed = G.t + ri(5, 8); G.ideia = G.t; abrir('pt_pedido', { l, s: G.p.partido }); return true; }
function tickPedido() {
  const o = G.pedido;
  if (o) {
    if (o.s !== G.p.partido || G.pres || G.exilio) { G.pedido = null; return; }
    if (andamento(o).ok) { G.pedido = null; G.proxPed = G.t + ri(4, 7); abrir('pt_feito', { o }); }
    else if (G.t >= o.ini + o.m) { G.pedido = null; G.proxPed = G.t + ri(6, 9); G.p.rel = clamp(G.p.rel - 4); noticia(`O ${o.s} esperava mais de você: "${o.t}" ficou para trás.`, -1); }
    return;
  }
  if (!G.p.partido || G.dit || G.camp || G.fila.length) return; G.proxPed ??= Math.max(G.t, G.t0 + 1) + 2; if (G.t >= G.proxPed) pedirIdeia();
}
Object.assign(EV, {
  pt_pedido: { dado: () => ({ l: baralha(ideiasPartido()).slice(0, 2), s: G.p.partido }), tit: p => `Uma ideia do ${p.s || 'partido'}`, txt: p => p.l.length ? `${QUEM_PEDE()} um passo a mais. Escolha o que combina com você, ou deixe para depois.` : 'A reunião terminou sem nenhuma ideia nova.', op: p => [...p.l.map(o => [o.t, () => { G.pedido = { ...o, s: G.p.partido, ini: G.t, ...(o.k === 'grupo' ? { de: G.p.gr[o.g] } : {}) }; if (andamento(G.pedido).ok) { G.pedido = null; return 'Quando você disse sim, já estava feito. Eles riscaram da lista, um pouco sem graça.'; } return `Combinado. Você tem ${mesesN(o.m)}, e o andamento aparece no Gabinete.`; }, `${mesesN(o.m)}. Em troca: ${premioTxt(o)}`]), ['Agora não', () => 'Eles entenderam. Quando quiser uma ideia, peça na aba Partido.']] },
  pt_feito: { dado: () => ({ o: { k: 'acao', t: 'Andar pelos bairros 3 vezes', v: 2, s: G.p.partido } }), tit: () => 'O partido notou', txt: p => `Você cumpriu o combinado: ${p.o.t}.`, op: p => {
    const pg = (o, pt) => { ef(o); if (PTG()) mexePt(pt); };
    return [['Receber o apoio da direção', () => { pg({ rel: p.o.v > 1 ? 9 : 6, infl: p.o.v > 1 ? 4 : 2, ...(p.o.v > 1 ? { caixa: 14 * ESCALA[meuNivel()] } : {}) }, { mil: 1 }); return 'Tapinha nas costas, foto na parede e o seu nome na próxima reunião.'; }, premioTxt(p.o)],
      ['Dividir o mérito com os militantes', () => { pg({ rel: p.o.v > 1 ? 6 : 4, integ: 2 }, { mil: 4, uni: 3 }); return 'Você leu o nome de cada um. Dona Célia chorou no terceiro.'; }, 'fortalece o partido']]; } },
});
CONQUISTAS.autor = ['Com a minha assinatura', 'Aprovar uma lei criada por você.'];
