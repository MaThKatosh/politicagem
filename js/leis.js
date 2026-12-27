// Catálogo de projetos de lei e tramitação.
// n nome, d descrição, nv níveis, e/c posição ideológica, base efeitos permanentes nos indicadores, gr reação dos grupos, contas custo fiscal imediato, q 'const' exige quórum maior
const LEIS = {
  creches: { n: 'Creches em tempo integral', d: 'Vagas para toda criança de até cinco anos.', nv: ['cidade', 'estado', 'nacao'], e: -30, c: -20, base: { educacao: 6, emprego: 3 }, gr: { pobres: 6, trab: 5, jovens: 3 }, contas: -6 },
  passe: { n: 'Tarifa zero no transporte', d: 'Ônibus de graça, pago com o orçamento.', nv: ['cidade', 'estado', 'nacao'], e: -60, c: -20, base: { igualdade: 6, ambiente: 3 }, gr: { pobres: 8, jovens: 8, emp: -5 }, contas: -10 },
  guarda: { n: 'Guarda municipal armada', d: 'Armas e poder de patrulha para a guarda.', nv: ['cidade'], e: 25, c: 55, base: { seguranca: 6, liberdade: -2 }, gr: { mil: 7, media: 4, jovens: -5 }, contas: -4 },
  plano: { n: 'Novo plano diretor', d: 'Libera prédios altos e novos bairros.', nv: ['cidade'], e: 45, c: 5, base: { economia: 4, infra: 4, ambiente: -4 }, gr: { emp: 9, media: 2, jovens: -3 }, contas: 5 },
  coleta: { n: 'Coleta seletiva obrigatória', d: 'Multa para quem não separar o lixo.', nv: ['cidade'], e: -10, c: -30, base: { ambiente: 7 }, gr: { jovens: 5, media: -2 }, contas: -2 },
  calcada: { n: 'Programa de asfalto e calçadas', d: 'Obra que aparece, placa que fica.', nv: ['cidade'], e: 0, c: 10, base: { infra: 6 }, gr: { pobres: 4, media: 4, emp: 3 }, contas: -6 },
  integral: { n: 'Escola em tempo integral', d: 'Dobra a carga horária da rede pública.', nv: ['estado', 'nacao'], e: -25, c: -5, base: { educacao: 9, igualdade: 3 }, gr: { pobres: 5, trab: 5, serv: 3 }, contas: -9 },
  saneamento: { n: 'Privatização do saneamento', d: 'Água e esgoto em mãos privadas, com metas.', nv: ['estado'], e: 70, c: 10, base: { infra: 6, saude: 3, igualdade: -3 }, gr: { emp: 10, serv: -9, trab: -5 }, contas: 14 },
  presidio: { n: 'Presídios de segurança máxima', d: 'Isolar chefes do crime organizado.', nv: ['estado', 'nacao'], e: 20, c: 60, base: { seguranca: 7, liberdade: -1 }, gr: { mil: 7, media: 5, relig: 3 }, contas: -7, crime: -8 },
  teto: { n: 'Teto de gastos', d: 'Despesa pública só cresce com a inflação.', nv: ['nacao'], e: 75, c: 15, base: { contas: 14, economia: 4, saude: -4, educacao: -4 }, gr: { emp: 12, media: 2, serv: -12, pobres: -7 }, contas: 10, q: 'const' },
  previdencia: { n: 'Reforma da Previdência', d: 'Idade mínima maior para se aposentar.', nv: ['nacao', 'estado'], e: 65, c: 10, base: { contas: 15, igualdade: -3 }, gr: { emp: 10, trab: -12, serv: -14, pobres: -5 }, contas: 12, q: 'const' },
  tributaria: { n: 'Reforma tributária', d: 'Unifica impostos sobre consumo.', nv: ['nacao'], e: 20, c: 0, base: { economia: 8, contas: 4 }, gr: { emp: 8, media: 3, rural: -3 }, contas: 3, q: 'const' },
  trabalhista: { n: 'Flexibilização trabalhista', d: 'Acordo individual vale mais que a lei.', nv: ['nacao'], e: 80, c: 20, base: { economia: 5, emprego: 4, igualdade: -6 }, gr: { emp: 13, trab: -14, jovens: -4 }, contas: 2 },
  salario: { n: 'Aumento real do salário mínimo', d: 'Reajuste acima da inflação todo ano.', nv: ['nacao'], e: -60, c: 0, base: { igualdade: 7, economia: -1 }, gr: { trab: 11, pobres: 12, emp: -9 }, contas: -9 },
  renda: { n: 'Renda básica para famílias pobres', d: 'Transferência mensal com contrapartida escolar.', nv: ['nacao', 'estado'], e: -55, c: -5, base: { igualdade: 9, saude: 2, educacao: 2 }, gr: { pobres: 14, emp: -4, media: -3 }, contas: -11 },
  fortunas: { n: 'Imposto sobre grandes fortunas', d: 'Taxa anual para patrimônios milionários.', nv: ['nacao'], e: -80, c: -20, base: { igualdade: 6, economia: -4, contas: 5 }, gr: { emp: -16, trab: 7, jovens: 6, pobres: 5 }, contas: 9 },
  sus: { n: 'Saúde pública universal', d: 'Atendimento gratuito para toda a população.', nv: ['nacao'], e: -60, c: -15, base: { saude: 11, igualdade: 4 }, gr: { pobres: 11, trab: 7, serv: 5, emp: -6 }, contas: -14 },
  antifaccao: { n: 'Lei antifacção', d: 'Penas maiores, bloqueio de bens e forças conjuntas.', nv: ['nacao', 'estado'], e: 15, c: 55, base: { seguranca: 9, liberdade: -2 }, gr: { mil: 8, media: 7, relig: 4 }, contas: -5, crime: -14 },
  armas: { n: 'Liberação do porte de armas', d: 'Facilita compra e porte para civis.', nv: ['nacao'], e: 45, c: 80, base: { seguranca: -5, liberdade: 1 }, gr: { rural: 11, mil: 5, jovens: -8, relig: -2 }, contas: 1 },
  desarma: { n: 'Estatuto do desarmamento', d: 'Restringe armas e recompra as que circulam.', nv: ['nacao'], e: -30, c: -65, base: { seguranca: 4 }, gr: { rural: -11, mil: -5, jovens: 6, media: 2 }, contas: -3 },
  maconha: { n: 'Legalização da maconha', d: 'Produção regulada e tributada.', nv: ['nacao'], e: 5, c: -85, base: { economia: 2, seguranca: 2, liberdade: 2 }, gr: { jovens: 12, relig: -14, mil: -6, rural: -4 }, contas: 7, crime: -8 },
  civis: { n: 'Lei de igualdade de direitos civis', d: 'Casamento igualitário e punição à discriminação.', nv: ['nacao'], e: -20, c: -85, base: { liberdade: 5, igualdade: 3 }, gr: { jovens: 11, relig: -13, rural: -5 }, contas: 0 },
  religioso: { n: 'Ensino religioso nas escolas', d: 'Disciplina obrigatória na rede pública.', nv: ['estado', 'nacao'], e: 15, c: 85, base: { educacao: -2, liberdade: -2 }, gr: { relig: 13, rural: 4, jovens: -8 }, contas: -1 },
  corrupcao: { n: 'Pacote anticorrupção', d: 'Transparência total, lei para delatores e perda de bens.', nv: ['cidade', 'estado', 'nacao'], e: 5, c: 0, base: { integridade: 11 }, gr: { media: 8, jovens: 5, relig: 4 }, contas: 2, odio: 16 },
  foro: { n: 'Fim dos privilégios de políticos', d: 'Corta foro especial, verbas e aposentadorias.', nv: ['nacao'], e: 0, c: 0, base: { integridade: 6, contas: 2 }, gr: { media: 9, trab: 7, jovens: 7, pobres: 6 }, contas: 3, odio: 30 },
  agraria: { n: 'Reforma agrária', d: 'Distribui terras improdutivas.', nv: ['nacao'], e: -85, c: -20, base: { igualdade: 7, economia: -2 }, gr: { rural: -9, pobres: 8, emp: -8, jovens: 4 }, contas: -6 },
  agro: { n: 'Crédito para o campo', d: 'Juros baixos e estradas para escoar a safra.', nv: ['estado', 'nacao'], e: 30, c: 35, base: { economia: 4, infra: 2, ambiente: -3 }, gr: { rural: 13, emp: 3, jovens: -2 }, contas: -6 },
  verde: { n: 'Transição energética', d: 'Sol, vento e metas de emissão.', nv: ['nacao', 'estado'], e: -25, c: -45, base: { ambiente: 10, infra: 3, economia: -1 }, gr: { jovens: 9, rural: -5, emp: -3 }, contas: -8 },
  petroleo: { n: 'Exploração em área preservada', d: 'Abre reservas naturais para petróleo e minério.', nv: ['nacao', 'estado'], e: 60, c: 35, base: { economia: 7, emprego: 3, ambiente: -11 }, gr: { emp: 9, rural: 4, jovens: -10 }, contas: 14 },
  nuclear: { n: 'Programa de usinas nucleares', d: 'Energia firme por décadas, obra cara agora.', nv: ['nacao'], e: 25, c: 15, base: { infra: 7, economia: 3, ambiente: 2 }, gr: { emp: 5, jovens: -4, media: 1 }, contas: -12 },
  privat: { n: 'Pacote de privatizações', d: 'Vende estatais e abre concessões.', nv: ['nacao'], e: 85, c: 10, base: { economia: 5, contas: 6, igualdade: -4 }, gr: { emp: 14, serv: -13, trab: -8 }, contas: 18 },
  estatiza: { n: 'Estatização de setores estratégicos', d: 'Energia e bancos sob controle público.', nv: ['nacao'], e: -90, c: 0, base: { economia: -6, igualdade: 5, integridade: -3 }, gr: { emp: -18, trab: 8, serv: 10 }, contas: -12 },
  imigra: { n: 'Controle rígido de fronteiras', d: 'Menos vistos, mais deportações.', nv: ['nacao'], e: 25, c: 80, base: { seguranca: 2, economia: -2 }, gr: { rural: 7, relig: 3, mil: 6, jovens: -8, emp: -3 }, contas: -5 },
  redes: { n: 'Regulação das redes sociais', d: 'Plataformas respondem por conteúdo ilegal.', nv: ['nacao'], e: -20, c: -5, base: { liberdade: -2, integridade: 2 }, gr: { media: 2, jovens: -4, relig: -3, serv: 3 }, contas: 0 },
  servico: { n: 'Serviço militar obrigatório', d: 'Doze meses de farda para todos os jovens.', nv: ['nacao'], e: 20, c: 70, base: { seguranca: 2, liberdade: -2 }, gr: { mil: 12, jovens: -14, relig: 3 }, contas: -6, mil: 6 },
  ciencia: { n: 'Fundo de ciência e tecnologia', d: 'Bolsas, laboratórios e empresas novas.', nv: ['nacao', 'estado'], e: -5, c: -20, base: { educacao: 5, economia: 5 }, gr: { jovens: 7, emp: 4, media: 4 }, contas: -8 },
  imprensa: { n: 'Lei de controle da imprensa', d: 'Licença obrigatória para jornais e punição por "notícia falsa".', nv: ['nacao'], e: 0, c: 60, base: { liberdade: -13, integridade: -6 }, gr: { media: -7, jovens: -9, mil: 3 }, contas: 0, abuso: 8 },
  reeleicao: { n: 'Reeleição sem limites', d: 'Acaba com o limite de mandatos.', nv: ['nacao'], e: 0, c: 35, base: { liberdade: -6 }, gr: { media: -6, jovens: -5 }, contas: 0, q: 'const', abuso: 14, reg: true },
  poderes: { n: 'Lei de plenos poderes', d: 'O governo legisla por decreto, sem o Parlamento.', nv: ['nacao'], e: 0, c: 60, base: { liberdade: -22, integridade: -8 }, gr: { media: -10, jovens: -12, mil: 8 }, contas: 0, q: 'const', abuso: 26, reg: true, soChefe: true },
  anistia: { n: 'Anistia para crimes políticos', d: 'Perdoa condenados e arquiva processos. Inclusive os seus.', nv: ['nacao'], e: 0, c: 20, base: { integridade: -10 }, gr: { media: -10, jovens: -7, pobres: -4 }, contas: 0, odio: -18, anistia: true },
  constituinte: { n: 'Nova Constituição', d: 'Refunda as regras do país com ampla participação.', nv: ['nacao'], e: -5, c: -10, base: { liberdade: 14, integridade: 9 }, gr: { jovens: 6, media: 4, trab: 4 }, contas: -3, q: 'const', constituinte: true, soChefe: true },
};
const porDecreto = () => !!(G.dit || G.flags.poderes && ehChefe());
const fimDecreto = () => { if (!G.flags.poderes) return; G.flags.poderes = false; G.leis.nacao = G.leis.nacao.filter(x => x !== 'poderes'); };
// ---------- as minhas leis, com o alcance de cada uma ----------
// G.obra guarda { lei, nv, t, cargo, fim }. G.premio lembra o que já rendeu apoio, para a mesma lei não render duas vezes
const LUGAR = { cidade: 'a cidade', estado: 'o estado', nacao: 'o país' };
function obraAntiga() { // saves de antes só guardavam o nome da lei: vale o primeiro nível em que ela está em vigor e você teve cargo
  if (G.obra) return; G.obra = []; G.premio = {}; const meus = NIVEIS.filter(n => [...G.hist, G.cargo || {}].some(h => cargoDef(h.id)?.nivel === n));
  for (const lei of new Set(G.minhas || [])) { if (!LEIS[lei]) continue; const v = NIVEIS.filter(n => G.leis[n].includes(lei)), nv = v.find(n => meus.includes(n)) || v[0]; if (nv) { G.obra.push({ lei, nv }); G.premio[nv + ':' + lei] = 1; } }
}
const minhaEm = (lei, nv) => (G.obra || []).some(x => x.lei === lei && x.nv === nv && !x.fim);
// lei sua que já vale em um lugar menor: não é novidade, é um passo adiante
const veioDe = (lei, nv) => NIVEIS.slice(0, NIVEIS.indexOf(nv)).reverse().find(n => minhaEm(lei, n)) || null;
const tituloLei = (lei, nv) => veioDe(lei, nv) ? `levar para ${LUGAR[nv]} a lei ${LEIS[lei].n}` : LEIS[lei].n;
const destinosLei = (lei, nv) => NIVEIS.slice(NIVEIS.indexOf(nv) + 1).filter(n => PA().casas[n] && (LEIS[lei].minha || LEIS[lei].nv.includes(n)) && !G.leis[n].includes(lei));
// dá para evoluir agora? true, ou o motivo de não dar
function podeEvoluir(lei, nv) {
  const d = destinosLei(lei, nv), n = meuNivel(); if (!d.length) return NIVEIS.slice(NIVEIS.indexOf(nv) + 1).some(x => G.leis[x].includes(lei)) ? 'Já vale em um lugar maior.' : 'Já está no maior alcance possível.';
  if (!meuCargo() || !['leg', 'exec'].includes(meuCargo().tipo) || !d.includes(n)) return `Precisa de um cargo que cuide d${LUGAR[d[0]]}.`;
  if (LEIS[lei].minha && !LEIS[lei].nv.includes(n)) { const l = LEIS[lei]; l.nv.push(n); const r = podePropor(lei); l.nv.pop(); return r; } return podePropor(lei);
}
function evoluir(lei, nv) { const n = meuNivel(), l = LEIS[lei]; if (podeEvoluir(lei, nv) !== true) return null; if (!l.nv.includes(n)) l.nv.push(n); return propor(lei); }
// ---------- negociar com um partido por vez ----------
const MAX_NEG = () => porDif([9, 7, 6]);
const fechouNeg = pr => soma(Object.values(pr.neg || {}));
function negocio(pr, s) {
  const p = part(s), a = afinidadeLei(p, pr.lei, pr.revoga), n = pr.neg?.[s] || 0, peso = cadeiras(pr.nivel, s) / totalCasa(pr.nivel), lado = a > 55 ? 0 : a > 36 ? 1 : 2;
  const v = (16 + G.p.attr.art * 2 + G.p.infl * 0.08 + comp('articulador') * 0.08) * [1, 0.75, 0.35][lado] * clamp(p.rel / 55, 0.5, 1.3) * porDif([1.2, 1, 0.8]) / (1 + n * 0.8);
  return { s, lado, peso, v, custo: Math.round((3 + peso * 14 + lado) * porDif([0.8, 1, 1.25])), ch: clamp([82, 62, 34][lado] + (p.rel - 50) * 0.5 + G.p.attr.art * 3 - n * 12, 8, 95),
    nao: n >= 2 ? 'Já cedeu o que podia.' : pr.mesNeg?.[s] === G.t ? 'Volte a conversar no mês que vem.' : fechouNeg(pr) >= MAX_NEG() ? 'Você já negociou demais este projeto.' : '' };
}
const mesaNeg = pr => Object.keys(G.casas[pr.nivel]).filter(s => part(s) && G.casas[pr.nivel][s] > 0).map(s => negocio(pr, s)).sort((a, b) => !!a.nao - !!b.nao || b.v * b.ch * b.peso - a.v * a.ch * a.peso);
function negociar(id, s) {
  const pr = G.projs.find(x => x.id == id); if (!pr || !part(s)) return null; const x = negocio(pr, s); if (x.nao || G.p.infl < x.custo || !gastar(1)) return null;
  pr.neg ??= {}; pr.mesNeg ??= {}; pr.bonus ??= {}; pr.neg[s] = (pr.neg[s] || 0) + 1; pr.mesNeg[s] = G.t; ef({ infl: -x.custo }); const ok = chance(x.ch);
  if (ok) pr.bonus[s] = (pr.bonus[s] || 0) + x.v; else if (x.lado === 2) pr.bonus[s] = (pr.bonus[s] || 0) - 4;
  return res(ok ? 'Acordo fechado' : 'Sem acordo', `${ok ? esc([`O ${s} topou ajudar.`, `A bancada do ${s} saiu da sala sorrindo.`, `O ${s} pediu café, água e um carimbo. Fechado.`]) : x.lado === 2 ? `O ${s} é contra a ideia e ficou ofendido com a oferta.` : `O ${s} ouviu tudo e prometeu "analisar com carinho". Ou seja, não.`} Previsão agora: ${pctD(votosEsperados(pr) * 100)}.`);
}
function mobilizar(id) {
  const pr = G.projs.find(x => x.id == id); if (!pr || (pr.rua || 0) >= 2 || !gastar(1)) return null; const v = clamp((pop() - 45) * 0.4 * porDif([1.2, 1, 0.8]), -8, 9) / (1 + (pr.rua || 0)); pr.geral = (pr.geral || 0) + v; pr.rua = (pr.rua || 0) + 1;
  return res('Mobilização', `${v > 0 ? 'A pressão popular mexeu com os indecisos.' : 'O ato esvaziado animou os adversários.'} Previsão agora: ${pctD(votosEsperados(pr) * 100)}.`);
}
// segurar a votação para ter tempo de juntar votos
const podeAdiar = pr => (pr.adiou || 0) < 3 && G.p.infl >= 2;
function adiar(id) { const pr = G.projs.find(x => x.id == id); if (!pr || !podeAdiar(pr) || G.fila.length) return null; pr.adiou = (pr.adiou || 0) + 1; pr.m += 2; CHIPS = []; ef({ infl: -2 }); return res('Votação adiada', 'Alguém pediu vista, alguém perdeu a pasta. Você ganhou dois meses.'); }
const projMax = () => ehExec() ? 3 : grau() >= 4 ? 2 : 1;
const quorum = lei => LEIS[lei].q === 'const' ? PA().constit : 0.5;

// quanto a lei combina com o partido (0 a 100): posição no mapa mais o histórico de votações da ficha
function afinidadeLei(p, lei, revoga) {
  const l = LEIS[lei], inv = revoga ? -1 : 1;
  return 70 - dist(p, { e: l.e * inv, c: l.c * inv }) * 0.36 + (p.meu ? 0 : fichaDe(p.s)?.voto[lei] || 0) * inv;
}
// apoio (0..1) de um partido a um projeto; partidos em federação decidem juntos, cada um pesando pelas suas cadeiras
function apoioPartido(p, proj) {
  const eu = apoioProprio(p, proj); if (p.meu) return eu;
  const l = irmaos(p.s).map(part).filter(Boolean); if (!l.length) return eu;
  const peso = q => cadeiras(proj.nivel, q.s) + 0.1, grupo = [p, ...l];
  return eu * 0.4 + 0.6 * soma(grupo.map(q => apoioProprio(q, proj) * peso(q))) / soma(grupo.map(peso));
}
// partido sem posição conhecida sobre a lei: fica neutro até quando a proposta vem de casa
const semLado = (s, lei) => G.pais === 'br' && s === 'MISSÃO' && lei === 'religioso';
function apoioProprio(p, proj) {
  const l = LEIS[proj.lei]; let x = afinidadeLei(p, proj.lei, proj.revoga);
  if (proj.autor === 'eu') { x += (p.rel - 48) * 0.65 + (p.s === G.p.partido && !semLado(p.s, proj.lei) ? 24 : 0) + (ehExec() && G.coal.includes(p.s) ? 20 : 0) + (pop() - 50) * 0.35 - porDif([-3, 0, 4]) + (!proj.revoga && veioDe(proj.lei, proj.nivel) ? 4 : 0); }
  else { const c = G.chefe[proj.nivel]; if (c && c.p === p.s && !semLado(p.s, proj.lei)) x += 14; }
  if (!proj.revoga) x -= (l.odio || 0) + (l.abuso || 0);
  if (PA().carimbo && G.regime === 'partido_unico') x += 38;
  x += (proj.geral || 0) + (proj.bonus?.[p.s] || 0) + bonusAssembleia(proj);
  return clamp(x, 3, 97) / 100;
}
function votosEsperados(proj) { let s = 0; for (const k in G.casas[proj.nivel]) { const p = part(k); if (p) s += G.casas[proj.nivel][k] * apoioPartido(p, proj); } return s / totalCasa(proj.nivel); }
function votar(proj) {
  const r = { sim: 0, nao: 0, por: [] };
  for (const k in G.casas[proj.nivel]) { const n = G.casas[proj.nivel][k], p = part(k); if (!p) { r.nao += n; continue; } const s = Math.round(clamp(n * (apoioPartido(p, proj) + normal() * 0.09), 0, n)); r.sim += s; r.nao += n - s; r.por.push([k, s, n - s]); }
  r.pct = r.sim / (r.sim + r.nao); return r;
}
function podePropor(lei, revoga) {
  const l = LEIS[lei], n = meuNivel(), c = meuCargo();
  if (!c || !['leg', 'exec'].includes(c.tipo)) return 'Você precisa de um cargo eletivo.';
  if (!l.nv.includes(n)) return 'Fora da sua alçada.';
  if (l.soChefe && !ehChefe()) return 'Só o chefe do governo pode propor.';
  if (!revoga && G.leis[n].includes(lei)) return 'Já está em vigor.'; if (revoga && !G.leis[n].includes(lei)) return 'Não está em vigor.';
  if (G.projs.some(p => p.lei === lei && p.nivel === n)) return 'Já está tramitando.';
  if (G.projs.filter(p => p.autor === 'eu').length >= projMax()) return `Limite de ${pl(projMax(), 'projeto seu', 'projetos seus')} ao mesmo tempo.`;
  return true;
}
function propor(lei, revoga) {
  const n = meuNivel(), l = LEIS[lei]; if (l.minha) l.uso ??= G.t;
  if (porDecreto()) { sancionar({ lei, nivel: n, autor: 'eu', revoga }); ef({ fama: 1 }); return `Decreto assinado: ${revoga ? 'fim de ' : ''}${l.n}. Já está valendo.`; }
  const nome = revoga ? 'revogação de ' + l.n : tituloLei(lei, n);
  G.projs.push({ id: ++ultId, lei, nivel: n, autor: 'eu', revoga: !!revoga, fase: 'comissao', m: 1, bonus: {}, geral: 0 });
  noticia(`${G.p.n} apresenta projeto: ${nome}.`); ef({ fama: 1.5, infl: -1 });
  const mp = meuPartido(), a = mp && !mp.meu && G.regime !== 'partido_unico' ? afinidadeLei(mp, lei, revoga) : 50; let extra = '';
  if (a > 74) { ef({ rel: 2 }); extra = ` É uma bandeira do ${mp.s}, e a direção gostou.`; } else if (a < 24) { ef({ rel: -5 }); extra = ` A proposta contraria o ${mp.s}, e a direção cobrou explicações.`; }
  return `O projeto foi protocolado e seguiu para a comissão. Use os próximos meses para juntar votos.${extra}`;
}
function sancionar(pr) {
  const l = LEIS[pr.lei], s = pr.revoga ? -1 : 1, lst = G.leis[pr.nivel];
  if (pr.revoga) G.leis[pr.nivel] = lst.filter(x => x !== pr.lei); else if (!lst.includes(pr.lei)) lst.push(pr.lei);
  const base = {}; for (const k in l.base) base[k] = l.base[k] * s * 0.7;
  base.contas = (base.contas || 0) + Math.min(0, l.contas * s) * 0.45;
  const e = G.ent[pr.nivel]; for (const k in base) { e.base[k] = subir(e.base[k], base[k]); e.ind[k] = clamp(e.ind[k] + base[k] * 0.3); } e.ind.contas = clamp(e.ind.contas + l.contas * s);
  if (l.crime) for (const f of G.crime.fac) { f.poder = clamp(f.poder + l.crime * s); if (pr.autor === 'eu') f.rel = clamp(f.rel - 12 * s, -100, 100); }
  if (pr.autor === 'eu') {
    // cada lei rende uma vez só em cada lugar; revogar não conta como lei aprovada
    G.obra ??= []; G.premio ??= {}; const id = pr.nivel + ':' + pr.lei, chave = (pr.revoga ? 'fim:' : '') + id, novo = !G.premio[chave]; G.premio[chave] = 1;
    if (novo) for (const k in l.gr) { addGr(k, l.gr[k] * s); if (!pr.revoga && l.gr[k] > 0) entregar(k, l.gr[k] * 1.7); }
    if (pr.revoga) { for (const x of G.obra) if (x.lei === pr.lei && x.nv === pr.nivel) x.fim ??= G.t; if (novo) G.p.infl = clamp(G.p.infl + 1); }
    else {
      G.obra = G.obra.filter(x => x.lei !== pr.lei || x.nv !== pr.nivel); G.obra.push({ lei: pr.lei, nv: pr.nivel, t: G.t, cargo: G.cargo?.id });
      if (novo) { addFama(3, pr.nivel); G.p.infl = clamp(G.p.infl + 4); G.minhasLeis++; crescer('art', 26); leiPt(pr); ganhaFieis(pr.nivel, 7); lembrar('eco_lei', 14, 28, { lei: pr.lei, nv: pr.nivel }, 2); }
    }
    G.minhas = [...new Set(G.obra.filter(x => !x.fim).map(x => x.lei))]; if (G.minhasLeis >= 10) conquista('reformador'); if (l.minha && !pr.revoga) conquista('autor');
    if (l.abuso && !pr.revoga) { G.solidez = clamp(G.solidez - l.abuso * 0.6); G.p.integ = clamp(G.p.integ - l.abuso * 0.4); }
    if (l.anistia && !pr.revoga) { G.p.prov = 0; G.proc = null; G.ineleg = 0; }
    if (pr.lei === 'reeleicao') G.flags.semLimite = !pr.revoga; if (pr.lei === 'poderes') G.flags.poderes = !pr.revoga;
    if (l.constituinte) { G.solidez = clamp(G.solidez + 14); conquista('constituinte'); }
  }
  noticia(`${pr.revoga ? 'Revogada' : 'Entra em vigor'}: ${l.n} (${G.ent[pr.nivel].nome}).`, pr.autor === 'eu' ? 1 : 0);
}
function tickLegislativo() {
  for (const pr of [...G.projs]) {
    pr.m--; if (pr.m > 0) continue;
    if (pr.fase === 'comissao') {
      if (pr.autor === 'eu' && !ehExec() && chance(clamp(34 - G.p.infl * 0.35 - clamp((votosEsperados(pr) - 0.45) * 60, -10, 20), 4, 40))) { pr.m = 2; noticia(`Projeto de ${LEIS[pr.lei].n} fica parado na comissão.`, -1); continue; }
      pr.fase = 'plenario'; pr.m = pr.autor === 'eu' ? 2 : 1; if (pr.autor === 'eu') noticia(`${LEIS[pr.lei].n} será votado no plenário no mês que vem ou no seguinte.`); pedirEmenda(pr); continue;
    }
    if (pr.fase === 'plenario' || pr.fase === 'senado') {
      const v = votar(pr), ok = v.pct > quorum(pr.lei) || (v.pct === quorum(pr.lei) && quorum(pr.lei) > 0.5);
      const casa = pr.fase === 'senado' ? PA().casas.senado[0] : PA().casas[pr.nivel][0];
      if (!ok) { G.projs = G.projs.filter(x => x !== pr); noticia(`${casa} rejeita ${LEIS[pr.lei].n}.`, pr.autor === 'eu' ? -1 : 0); if (pr.autor === 'eu') abrir('votacao', { v, lei: pr.lei, revoga: pr.revoga, ok, casa, q: quorum(pr.lei) }); continue; }
      if (pr.fase === 'plenario' && pr.nivel === 'nacao' && PA().casas.senado) { pr.fase = 'senado'; pr.m = 1; if (pr.autor === 'eu') abrir('votacao', { v, lei: pr.lei, revoga: pr.revoga, ok, casa, q: quorum(pr.lei), segue: PA().casas.senado[0] }); continue; }
      G.projs = G.projs.filter(x => x !== pr);
      if (pr.autor === 'eu') {
        const ch = G.chefe[pr.nivel]; let veto = false;
        if (!ehExec() && ch) { const cp = part(ch.p) || { e: 0, c: 0 }; veto = chance(clamp(dist(cp, LEIS[pr.lei]) * 0.32 - ch.rel * 0.35 - 4, 2, 60)) && v.pct < 0.6; }
        if (veto) { abrir('votacao', { v, lei: pr.lei, revoga: pr.revoga, ok, casa, q: quorum(pr.lei), veto: ch.n }); noticia(`${ch.n} veta ${LEIS[pr.lei].n}.`, -1); }
        else { sancionar(pr); abrir('votacao', { v, lei: pr.lei, revoga: pr.revoga, ok, casa, q: quorum(pr.lei), final: true }); }
      } else if (ehExec() && meuNivel() === pr.nivel && !G.dit) abrir('sancao', { pr }); else sancionar(pr);
    }
  }
  // projetos de outros políticos
  const n = meuNivel();
  if ((ehLeg() || ehExec()) && !G.dit && G.projs.filter(p => p.autor !== 'eu').length < 2 && chance(ehLeg() ? 26 : 14)) {
    const op = Object.keys(LEIS).filter(k => LEIS[k].nv.includes(n) && !LEIS[k].minha && !G.leis[n].includes(k) && !LEIS[k].soChefe && !LEIS[k].abuso && !LEIS[k].anistia && !G.projs.some(p => p.lei === k));
    if (op.length) { const lei = esc(op), a = comReais() && n === 'nacao' ? autorReal() : pessoa({}); const pr = { id: ++ultId, lei, nivel: n, autor: a.n, fase: 'plenario', m: 1, bonus: {}, geral: ri(-8, 16) }; G.projs.push(pr); if (ehLeg()) abrir('voto_pauta', { pr: pr.id, lei, autor: a.n }); }
  }
}
