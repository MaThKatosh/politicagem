// Estado do jogo e simulação mensal.
let G = null;
let CHIPS = [];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() * 100 < p;
const esc = a => a[Math.floor(Math.random() * a.length)];
const normal = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.9;
const soma = a => a.reduce((x, y) => x + y, 0);
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const NIVEIS = ['cidade', 'estado', 'nacao'];

const IND = {
  economia: 'Economia', emprego: 'Emprego', educacao: 'Educação', saude: 'Saúde', seguranca: 'Segurança', infra: 'Infraestrutura',
  igualdade: 'Igualdade social', ambiente: 'Meio ambiente', integridade: 'Combate à corrupção', liberdade: 'Liberdade e democracia', contas: 'Contas públicas',
};
const ORC = { educacao: 'Educação', saude: 'Saúde', seguranca: 'Segurança', infra: 'Obras e infraestrutura', social: 'Programas sociais', ambiente: 'Meio ambiente', maquina: 'Máquina pública', militar: 'Forças Armadas' };
// nome, peso no eleitorado, posição econômica, posição em costumes, indicadores que mais importam
const GRUPOS = {
  trab: ['Trabalhadores', 18, -35, 5, ['emprego', 'igualdade', 'economia']],
  pobres: ['Baixa renda', 19, -45, 20, ['saude', 'igualdade', 'emprego']],
  media: ['Classe média', 18, 20, 0, ['economia', 'seguranca', 'educacao']],
  emp: ['Empresariado', 7, 75, 20, ['economia', 'contas', 'infra']],
  rural: ['Campo', 10, 30, 50, ['infra', 'seguranca', 'economia']],
  jovens: ['Juventude', 11, -25, -50, ['educacao', 'ambiente', 'emprego']],
  relig: ['Religiosos', 10, 15, 72, ['seguranca', 'saude', 'integridade']],
  serv: ['Servidores públicos', 6, -40, -10, ['saude', 'educacao', 'contas']],
  mil: ['Militares e policiais', 4, 35, 62, ['seguranca', 'integridade']],
};
const PASTAS = { economia: ['Economia', ['economia', 'emprego', 'contas']], saude: ['Saúde', ['saude']], educacao: ['Educação', ['educacao']], seguranca: ['Segurança', ['seguranca']], infra: ['Infraestrutura', ['infra', 'ambiente']], social: ['Desenvolvimento Social', ['igualdade']] };
const FUNCOES = {
  chefe: ['Chefe de gabinete', 'Dá uma ação extra por mês.'],
  marketing: ['Marqueteiro', 'Rende mais em mídia e campanha.'],
  tesoureiro: ['Tesoureiro', 'Arrecada mais e deixa menos rastros.'],
  advogado: ['Advogado', 'Melhora sua defesa em processos.'],
  seguranca: ['Chefe de segurança', 'Aumenta a chance de sobreviver a atentados.'],
  articulador: ['Articulador político', 'Negociações no Legislativo rendem mais.'],
};
// talentos: a origem define o começo (sempre 13 pontos no total) e os feitos da carreira fazem crescer, até 5
const ATTR = { car: ['Carisma', 'Ganha gente no olho a olho e nas redes.', 'Cresce quando você vence eleições.'], ora: ['Oratória', 'Debates, comícios e entrevistas.', 'Cresce em debates, ainda mais quando você vence.'], art: ['Articulação', 'Alianças, votos e bastidores.', 'Cresce quando você aprova leis, sobe no partido ou sobrevive a um processo de queda.'], ges: ['Gestão', 'Governa melhor quando chega ao Executivo.', 'Cresce a cada ano de governo em que os indicadores melhoram.'] };
function crescer(k, v) {
  const f = 'xp_' + k, a = G.p.attr[k]; if (a >= 5) return false;
  const g = v * 3 / (a + 1); G.flags[f] = (G.flags[f] || 0) + g; chip(`Experiência em ${ATTR[k][0].toLowerCase()}`, g);
  if (G.flags[f] < 100) return false;
  G.p.attr[k]++; G.flags[f] = a + 1 >= 5 ? 0 : G.flags[f] - 100; noticia(`${G.p.n} evolui: ${ATTR[k][0].toLowerCase()} chega ao nível ${a + 1} de 5.`, 1); return true;
}
// um ano de governo com melhora nos indicadores vira experiência em gestão
function tickGestao() {
  if (!ehExec() || G.pres) return; const c = G.cargo, m = media(G.ent[meuNivel()]);
  if (c.media0 === undefined || G.t < c.ini) { c.media0 = m; return; }
  if (G.t > c.ini && (G.t - c.ini) % 12 === 0) { const d = m - c.media0; c.media0 = m; if (d > 0) crescer('ges', clamp(15 + d * 8, 15, 45)); }
}
const ORIGENS = {
  sindicato: ['Líder sindical', 'Conhece o chão de fábrica e sabe parar uma cidade.', { gr: { trab: 14, serv: 8, emp: -10 }, attr: { car: 3, ora: 4, art: 4, ges: 2 }, fama: 14 }],
  empresa: ['Empresário', 'Começa com dinheiro, mas o povo desconfia.', { gr: { emp: 14, media: 4, pobres: -6 }, attr: { car: 2, ora: 2, art: 4, ges: 5 }, din: 700, fama: 10 }],
  advogado: ['Advogado', 'Entende as brechas da lei e se defende bem.', { attr: { car: 2, ora: 4, art: 4, ges: 3 }, din: 150, fama: 9, defesa: 10 }],
  militar: ['Militar da reserva', 'Tem portas abertas nos quartéis.', { gr: { mil: 22, relig: 5, jovens: -7 }, attr: { car: 3, ora: 4, art: 2, ges: 4 }, din: 90, fama: 11 }],
  pastor: ['Líder religioso', 'Um rebanho fiel, dentro e fora do templo.', { gr: { relig: 20, pobres: 5, jovens: -6 }, attr: { car: 4, ora: 4, art: 3, ges: 2 }, din: 80, fama: 15 }],
  celebridade: ['Celebridade', 'Todo mundo conhece seu rosto. Seu plano de governo, nem tanto.', { gr: { jovens: 9 }, attr: { car: 5, ora: 4, art: 2, ges: 2 }, din: 350, fama: 34, infl: -5 }],
  medico: ['Médico', 'Atendeu metade da cidade e isso ninguém esquece.', { gr: { pobres: 8, media: 7 }, attr: { car: 4, ora: 3, art: 2, ges: 4 }, din: 200, fama: 13, integ: 5 }],
  jornalista: ['Jornalista', 'Sabe onde estão os esqueletos no armário.', { gr: { media: 5, jovens: 5 }, attr: { car: 3, ora: 5, art: 3, ges: 2 }, din: 60, fama: 20 }],
  herdeiro: ['Herdeiro político', 'Sobrenome conhecido, padrinhos prontos e algumas dívidas de família.', { gr: { jovens: -5 }, attr: { car: 3, ora: 2, art: 5, ges: 3 }, din: 450, fama: 24, infl: 14, prov: 6, rel: 12 }],
  comunidade: ['Líder comunitário', 'Vem de baixo, sem dinheiro e com muita credibilidade.', { gr: { pobres: 15, trab: 6, jovens: 4 }, attr: { car: 4, ora: 3, art: 4, ges: 2 }, din: 20, fama: 15, integ: 10 }],
};

const PA = () => paisUF(G.pais, G.uf);
const cargoDef = id => id === 'ditador'
  ? { id: 'ditador', n: ['Líder Supremo', 'Líder Suprema'], nivel: 'nacao', tipo: 'exec', grau: 9, chefe: true, via: 'golpe', sal: 200, mandato: 9999 }
  : cargos().find(c => c.id === id);
// na China democratizada, os postos do Partido viram cargos eletivos
const cargos = () => G.pais === 'cn' && G.regime === 'democracia'
  ? PA().cargos.map(c => ({ ...c, via: c.tipo === 'min' ? 'nomeacao' : 'voto', cal: 'geral', custo: c.grau * 900, posse: 3, mandato: 60, turnos: c.tipo === 'exec' ? 2 : 1, congresso: false }))
  : PA().cargos;
const meuCargo = () => G.cargo ? cargoDef(G.cargo.id) : null;
const gen = (m, f) => G.p.g === 'f' ? f : m;
const nomeCargo = (id, g = G.p.g) => { const c = cargoDef(id); return c ? c.n[g === 'f' ? 1 : 0] : 'Sem cargo'; };
const grau = () => meuCargo()?.grau || 0;
const ehExec = () => meuCargo()?.tipo === 'exec';
const ehLeg = () => meuCargo()?.tipo === 'leg';
const ehChefe = () => !!meuCargo()?.chefe;
const meuNivel = () => meuCargo()?.nivel || 'cidade';
const part = s => G.partidos.find(p => p.s === s);
const meuPartido = () => G.p.partido ? part(G.p.partido) : null;
const data = (t = G.t) => `${MESES[((t % 12) + 12) % 12]} de ${Math.floor(t / 12)}`;
const dataCurta = t => `${MESES[((t % 12) + 12) % 12].slice(0, 3)}/${Math.floor(t / 12)}`;
const autoritario = () => ['autoritario', 'partido_unico', 'ditadura'].includes(G.regime);
const comp = f => G.equipe[f]?.comp || 0;
const num = (n, d = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
function din(u) {
  const v = u * PA().fx, a = Math.abs(v), s = v < 0 ? '−' : '';
  const f = a >= 1e12 ? num(a / 1e12, 1) + ' tri' : a >= 1e9 ? num(a / 1e9, 1) + ' bi' : a >= 1e6 ? num(a / 1e6, 1) + ' mi' : a >= 1e4 ? num(a / 1e3) + ' mil' : num(a);
  return `${s}${PA().moeda} ${f}`;
}
const pl = (n, um, varios) => `${n} ${Math.abs(n) === 1 ? um : varios}`;
const mesesN = n => pl(n, 'mês', 'meses');
const oPais = () => { const p = PA().do; return ({ do: 'o ', da: 'a ', dos: 'os ', de: '' })[p.split(' ')[0]] + PA().nome; };
const REGIMES = { democracia: 'Democracia', autoritario: 'Regime autoritário', partido_unico: 'Partido único', ditadura: 'Ditadura' };

function pop() { let s = 0, w = 0; for (const k in GRUPOS) { s += G.p.gr[k] * GRUPOS[k][1]; w += GRUPOS[k][1]; } return s / w; }
const dist = (a, b) => Math.hypot(a.e - b.e, a.c - b.c);
function baseGrupo(k) { const g = GRUPOS[k]; return clamp(60 - Math.hypot(G.p.e - g[2], G.p.c - g[3]) * 0.19, 18, 62); }
const media = ent => soma(IND_ORDEM.map(k => ent.ind[k])) / IND_ORDEM.length;

// melhorar fica mais difícil quanto mais alto o indicador já está; piorar é sempre fácil
const subir = (b, v) => clamp(b + (v > 0 ? v * clamp((95 - b) / 62, 0.12, 1) : v), 2, 97);
// ---------- efeitos ----------
const chip = (t, v, bom = v > 0) => CHIPS.push({ t, v: Math.round(v * 10) / 10, bom });
let FREIO = 1; // ações de aparição rendem menos apoio direto
function addGr(k, v, quieto) { if (!v) return; if (v > 0) v *= FREIO; const a = G.p.gr[k]; const f = v > 0 ? clamp((80 - a) / 32, 0.08, 1.1) : clamp(a / 45, 0.2, 1.1); G.p.gr[k] = clamp(a + v * f); if (!quieto) chip(GRUPOS[k][0], v); }
function addFama(v, nivel = meuCargo()?.nivel || 'cidade') {
  const i = NIVEIS.indexOf(nivel);
  NIVEIS.forEach((n, j) => { const m = j <= i ? 1 : j === i + 1 ? 0.35 : 0.1; const a = G.p.fama[n]; G.p.fama[n] = clamp(a + (v > 0 ? v * m * clamp((100 - a) / 70, 0.08, 1) : v * m)); });
}
function ef(o) {
  const p = G.p;
  for (const k in o) {
    const v = o[k];
    switch (k) {
      case 'pop': for (const g in GRUPOS) addGr(g, v, true); chip('Popularidade', v); break;
      case 'gr': for (const g in v) addGr(g, v[g]); break;
      case 'fama': addFama(v, o.nivel); chip('Fama', v); break;
      case 'nivel': break;
      case 'din': p.din += v; CHIPS.push({ t: 'Seu bolso', x: (v > 0 ? '+' : '') + din(v), bom: v > 0 }); break;
      case 'caixa': p.caixa += v; CHIPS.push({ t: 'Doações de campanha', x: (v > 0 ? '+' : '') + din(v), bom: v > 0 }); break;
      case 'mand': p.mand = Math.max(0, (p.mand || 0) + v); CHIPS.push({ t: 'Caixa do mandato', x: (v > 0 ? '+' : '') + din(v), bom: v > 0 }); break;
      case 'fundo': p.fundo = (p.fundo || 0) + v; CHIPS.push({ t: 'Fundo eleitoral', x: (v > 0 ? '+' : '') + din(v), bom: v > 0 }); break;
      case 'cx2': p.cx2 += v; CHIPS.push({ t: 'Caixa dois', x: (v > 0 ? '+' : '') + din(v), bom: v > 0 }); break;
      case 'infl': p.infl = clamp(p.infl + v); chip('Influência', v); break;
      case 'susp': p.susp = clamp(p.susp + v); chip('Suspeita pública', v, v < 0); break;
      case 'prov': { const w = v > 0 ? v * (1 - comp('tesoureiro') / 250) : v; p.prov = clamp(p.prov + w); chip('Provas contra você', w, v < 0); break; }
      case 'rabo': p.rabo = clamp(p.rabo + v); chip('Laços com o crime', v, v < 0); break;
      case 'estr': p.estr = clamp(p.estr + v); if (Math.abs(v) >= 4) chip('Estresse', v, v < 0); break;
      case 'saude': p.saude = clamp(p.saude + v); chip('Saúde', v); break;
      case 'integ': p.integ = clamp(p.integ + v); chip('Reputação de honestidade', v); break;
      case 'rel': if (p.partido) { p.rel = clamp(p.rel + v); chip('Prestígio no partido', v); } break;
      case 'reg': p.reg = clamp(p.reg + v); chip('Relação com o regime', v); break;
      case 'camp': if (G.camp) { G.camp.pts = clamp(G.camp.pts + v, 0, 160); chip('Força da campanha', v); } break;
      case 'ind': { const e = G.ent[o.nivel || meuNivel()]; for (const i in v) { e.ind[i] = clamp(e.ind[i] + v[i]); i === 'contas' ? chipContas(v[i], o.nivel || meuNivel()) : chip(IND[i], v[i]); } break; }
      case 'base': { const e = G.ent[o.nivel || meuNivel()]; for (const i in v) { e.base[i] = subir(e.base[i], v[i]); e.ind[i] = clamp(e.ind[i] + v[i] * 0.25); chip(IND[i] + ' (com o tempo)', v[i]); } break; }
      case 'casa': for (const q of G.partidos) q.rel = clamp(q.rel + v); chip('Relação com os partidos', v); break;
      case 'mundo': for (const m in G.rel) G.rel[m] = clamp(G.rel[m] + v); chip('Imagem no exterior', v); break;
      case 'ctrl': if (G.dit) { G.dit.ctrl = clamp(G.dit.ctrl + v); chip('Controle do regime', v); } break;
      case 'resist': if (G.dit) { G.dit.resist = clamp(G.dit.resist + v); chip('Resistência', v, v < 0); } break;
      case 'solidez': G.solidez = clamp(G.solidez + v); chip('Solidez das instituições', v); break;
      case 'def': if (G.queda) { G.queda.def += v; chip('Defesa no processo', v); } break;
    }
  }
}
const noticia = (t, tom = 0) => { G.news.unshift({ t: G.t, x: t, tom }); if (G.news.length > 160) G.news.length = 160; };
const abrir = (ev, p = {}) => G.fila.push({ ev, p });
function conquista(id) { if (!G.conq.includes(id) && CONQUISTAS[id]) { G.conq.push(id); noticia(`Conquista: ${CONQUISTAS[id][0]}.`, 1); } }
const CONQUISTAS = {
  primeira: ['Primeira vitória', 'Vencer uma eleição ou ser promovido.'], exec: ['A caneta na mão', 'Chegar a um cargo executivo.'], topo: ['O topo', 'Comandar o país.'],
  limpo: ['Mãos limpas', 'Comandar o país sem provas de corrupção contra você.'], partido: ['Fundador', 'Criar o próprio partido.'], partidao: ['De nanico a gigante', 'Fazer um partido pequeno virar o maior do país.'], presidenteproprio: ['Dono da casa', 'Chegar ao topo pelo partido que você fundou.'],
  ditador: ['Sem oposição', 'Tornar-se ditador.'], redemocratizou: ['Devolveu as chaves', 'Encerrar uma ditadura com eleições livres.'], golpista: ['Tanques na rua', 'Participar de um golpe vitorioso.'],
  preso: ['Hóspede do Estado', 'Ser preso.'], volta: ['A volta', 'Vencer uma eleição depois da cadeia.'], fuga: ['Pela janela', 'Escapar da prisão ou do país.'],
  guerra: ['Senhor da guerra', 'Vencer uma guerra.'], paz: ['Pacificador', 'Encerrar uma guerra com um acordo.'], sobreviveu: ['Casca grossa', 'Sobreviver a um processo de queda.'],
  reformador: ['Reformador', 'Aprovar dez leis suas.'], milagre: ['O milagre', 'Melhorar o país em 15 pontos.'], pacto: ['Pacto com o diabo', 'Fazer acordo com o crime organizado.'], atentado: ['Escapou por pouco', 'Sobreviver a um atentado.'], constituinte: ['Pai da Constituição', 'Promulgar uma nova Constituição.'],
};

// ---------- pessoas ----------
let ultId = 0;
function pessoa(o = {}) {
  const pa = PA(), g = o.g || (chance(42) ? 'f' : 'm');
  let n = '';
  for (let i = 0; i < 12; i++) { n = `${esc(pa[g])} ${esc(pa.s)}`; if (['jp', 'cn', 'kr'].includes(G.pais)) n = n.split(' ').reverse().join(' '); if (!(G.pessoas || []).some(x => x.n === n)) break; }
  return { id: ++ultId + '_' + ri(100, 999), n, g, idade: ri(32, 70), comp: ri(25, 95), hon: clamp(Math.round(100 - pa.corr + normal() * 30), 3, 97), leal: ri(25, 85), rel: ri(35, 60), poder: ri(15, 85), v: ri(0, 9999), ...o };
}
function sortearPartido(filtro = () => true) {
  const l = G.partidos.filter(p => p.f > 0.3 && filtro(p)); if (!l.length) return null;
  let r = rnd(soma(l.map(p => p.f))); for (const p of l) if ((r -= p.f) <= 0) return p; return l[0];
}
function novoChefe(nivel) {
  const reg = PA().partidoRegime && G.regime !== 'democracia';
  const p = reg && chance(92) ? part(PA().partidoRegime) || sortearPartido() : sortearPartido(q => q.f > 5) || sortearPartido();
  return politico(p.s, nivel, { cidade: 'prefeito', estado: 'governador', nacao: 'presidente' }[nivel], { aprov: ri(38, 60), rel: G.p.partido === p.s ? 60 : ri(30, 50) });
}
const TIPOS_PESSOA = [['Deputado influente', 'Deputada influente'], ['Dono de emissora', 'Dona de emissora'], ['Prefeito vizinho', 'Prefeita vizinha'], ['Líder de bancada'], ['Banqueiro', 'Banqueira'], ['General'], ['Juiz de tribunal superior', 'Juíza de tribunal superior'], ['Líder religioso', 'Líder religiosa'], ['Empreiteiro', 'Empreiteira'], ['Jornalista investigativo', 'Jornalista investigativa'], ['Líder sindical'], ['Cacique do partido']];
const FEM = { Empresário: 'Empresária', Advogado: 'Advogada', Médico: 'Médica', 'Herdeiro político': 'Herdeira política', 'Líder religioso': 'Líder religiosa', Filiado: 'Filiada', 'Presidente do partido': 'Presidenta do partido' };
const flex = (t, g) => g === 'f' ? FEM[t] || t : t;

// ---------- novo jogo ----------
function novoJogo(cfg) {
  const est = cfg.estado || esc(PAISES[cfg.pais].estados), pa = paisUF(cfg.pais, est), or = ORIGENS[cfg.origem][2];
  G = {
    v: 1, dif: cfg.dif || 1.1, pais: cfg.pais, uf: pa.uf ? est : null, t: pa.inicio[0] * 12 + pa.inicio[1] - 1, t0: 0, regime: pa.regime, solidez: pa.solidez, instab: pa.instab,
    p: { n: cfg.nome, g: cfg.g, idade: cfg.idade, aniv: ri(0, 11), e: cfg.e, c: cfg.c, orig: cfg.origem, visual: cfg.visual, attr: { car: 2, ora: 2, art: 2, ges: 2 }, partido: null, rel: 0, hier: 0, gr: {}, fama: { cidade: or.fama, estado: or.fama * 0.35, nacao: or.fama * 0.12 }, din: 40 + (or.din || 0), caixa: 0, cx2: 0, infl: clamp(12 + (or.infl || 0)), susp: 0, prov: or.prov || 0, rabo: 0, estr: 10, saude: clamp(100 - (cfg.idade - 25) * 0.5), integ: 55 + (or.integ || 0), reg: 45, defesa: or.defesa || 0 },
    cargo: null, eleito: null, mandatos: {}, seguidos: {}, hist: [], partidos: pa.partidos.map(p => ({ ...p, rel: ri(32, 50) })), casas: {}, coal: [], govcoal: [], chefe: {}, ent: {}, pessoas: [], equipe: {}, gab: {},
    leis: { cidade: [], estado: [], nacao: [] }, projs: [], minhasLeis: 0, cal: {}, camp: null, dit: null, golpe: null, guerra: null, rel: {}, pactos: [], sanc: 0, dominio: [],
    crime: { fac: pa.crime.map(([n, poder]) => ({ n, poder, rel: 0 })) }, proc: null, queda: null, pres: null, exilio: false, ineleg: 0, fundar: null, ap: 4, uso: {}, fila: [], news: [], conq: [], flags: {}, vistos: {}, fim: null, serie: [], ultReeleicao: null,
  };
  G.t0 = G.t; registrarLeis();
  G.p.attr = { ...or.attr };
  for (const k in GRUPOS) G.p.gr[k] = clamp(baseGrupo(k) + (or.gr?.[k] || 0));
  if (cfg.partido) { filiar(cfg.partido, true); G.p.rel = 28 + (or.rel || 0) + G.p.attr.art * 2; }
  if (pa.partidoRegime) G.p.reg = G.p.partido === pa.partidoRegime ? 55 : 28;
  if (pa.regime === 'partido_unico' && !G.p.partido) { filiar(pa.partidoRegime, true); G.p.rel = 34; G.p.reg = 55; }
  for (const k in pa.cal) { const c = pa.cal[k]; let t = c.a * 12 + c.m - 1; while (t <= G.t) t += c.p * 12; G.cal[k] = t; }
  const aj = k => !pa.uf ? 0 : k === 'seguranca' ? pa.uf[4] : ['economia', 'emprego', 'educacao', 'saude', 'infra'].includes(k) ? pa.uf[3] : 0;
  const mk = (nome, d) => { const base = {}; for (const k of IND_ORDEM) base[k] = clamp(pa.ind[k] + (d ? normal() * d + aj(k) : 0), 4, 96); return { nome, base: { ...base }, ind: { ...base }, ini: { ...base }, orc: Object.fromEntries(Object.keys(ORC).map(k => [k, 5])), imp: 5 }; };
  G.ent = { cidade: mk(cfg.cidade || esc(pa.cidades), 7), estado: mk(est, 5), nacao: mk(pa.nome, 0) };
  for (const n of NIVEIS) { if (!pa.casas[n]) { G.chefe[n] = null; continue; } sortearCasa(n); G.chefe[n] = comReais() ? chefeReal(n) : n === 'nacao' ? real(lerNome(REAIS[G.pais].lider, 'Chefia do governo'), { aprov: ri(42, 56), rel: ri(35, 55) }) : novoChefe(n); }
  if (comReais()) G.casas.nacao = bancadaReal();
  montarGovernoNPC();
  for (const m in MUNDO) if (m !== G.pais) G.rel[m] = pa.vizinhos.includes(m) ? ri(30, 65) : ri(42, 66);
  if (G.pais === 'ru') { G.rel.ua = 2; G.rel.us = 18; G.rel.pl = 10; }
  if (G.pais === 'in') G.rel.pk = 12; if (G.pais === 'kr' || G.pais === 'jp') G.rel.kp = 10; if (G.pais === 'cn') G.rel.tw = 14;
  G.pessoas = comReais() ? gentReal() : gentMundo();
  // no Brasil os políticos e os ministros dos tribunais são os reais; empresários, generais e jornalistas continuam inventados
  for (const t of TIPOS_PESSOA) { if (!comReais() && ['Líder de bancada', 'Cacique do partido'].includes(t[0])) continue; if (comReais() && ['Deputado influente', 'Prefeito vizinho', 'Líder de bancada', 'Cacique do partido', 'Juiz de tribunal superior'].includes(t[0])) continue; const x = pessoa({ p: sortearPartido().s, poder: ri(25, 90) }); x.papel = t[x.g === 'f' ? 1 : 0] || t[0]; G.pessoas.push(x); }
  G.ap = apMax();
  noticia(`${G.p.n} anuncia entrada na vida pública em ${G.ent.cidade.nome}.`, 1);
  noticia(`${G.chefe.nacao.n} (${G.chefe.nacao.p || 'sem partido'}) governa ${oPais()} com aprovação de ${Math.round(G.chefe.nacao.aprov)}%.`);
  G.serie.push(pop());
  abrir('abertura');
  return G;
}
function filiar(s, quieto) {
  const p = part(s), antigo = G.p.partido; G.p.partido = s; G.p.hier = 0; G.p.rel = clamp(38 - dist(G.p, p) * 0.1 + G.p.attr.art * 2, 12, 60); marcaPt();
  if (PA().partidoRegime && !quieto) G.p.reg = clamp(G.p.reg + (s === PA().partidoRegime ? 15 : -12));
  minhaCadeira(antigo);
}
function apMax() {
  if (G.pres) return 2;
  return 4 + (G.equipe.chefe ? 1 : 0) + (grau() >= 5 ? 1 : 0) - (G.p.estr > 85 ? 2 : G.p.estr > 70 ? 1 : 0);
}

// ---------- casas e governo NPC ----------
function sortearCasa(nivel) {
  const casa = PA().casas[nivel]; if (!casa) return;
  const total = casa[1]; let l = G.partidos.map(p => ({ s: p.s, w: p.f * Math.exp(normal() * 0.28 + (nivel === 'cidade' ? normal() * 0.3 : 0)) }));
  if (nivel === 'nacao' && PA().barreira) { const s = soma(l.map(x => x.w)); l = l.filter(x => x.w / s * 100 >= PA().barreira); }
  if (['us', 'gb', 'in'].includes(G.pais)) l.forEach(x => x.w = x.w ** 1.5);
  const s = soma(l.map(x => x.w)); const r = {}; let usado = 0;
  l.sort((a, b) => b.w - a.w).forEach(x => { const n = Math.min(Math.round(x.w / s * total), total - usado); if (n > 0) { r[x.s] = n; usado += n; } });
  r[l[0].s] += total - usado; G.casas[nivel] = r; minhaCadeira();
}
// nível da casa em que você tem cadeira (o Senado não entra: o jogo só mostra a câmara baixa)
const casaMinha = () => ehLeg() && G.cargo.id !== 'senador' && G.casas[meuNivel()] ? meuNivel() : null;
// quem tem mandato no Legislativo ocupa uma cadeira pelo seu partido; ela sai do partido antigo ou da maior bancada
function minhaCadeira(antigo) {
  const n = casaMinha(), s = G.p.partido; if (!n || !s) return; const c = G.casas[n];
  if (c[s] && !(antigo && antigo !== s)) return;
  const de = antigo && c[antigo] ? antigo : Object.keys(c).filter(k => k !== s).sort((a, b) => c[b] - c[a])[0]; if (!de) return;
  if (!--c[de]) delete c[de]; c[s] = (c[s] || 0) + 1;
}
const cadeiras = (nivel, s) => G.casas[nivel]?.[s] || 0;
const totalCasa = nivel => PA().casas[nivel][1];
function coalizaoPara(s) {
  const p = part(s), l = [s]; let n = cadeiras('nacao', s);
  for (const q of G.partidos.filter(x => x.s !== s).sort((a, b) => dist(a, p) - dist(b, p))) { if (n > totalCasa('nacao') * 0.52) break; if (cadeiras('nacao', q.s) && dist(q, p) < 95) { l.push(q.s); n += cadeiras('nacao', q.s); } }
  return l;
}
function montarGovernoNPC() { G.govcoal = G.chefe.nacao && part(G.chefe.nacao.p) ? coalizaoPara(G.chefe.nacao.p) : []; }
const noGoverno = () => G.p.partido && !ehChefe() && G.govcoal.includes(G.p.partido);

// ---------- mandato ----------
// o último mandato neste cargo ia até perto desta data? Vale também para quem renunciou antes do fim
function emendou(id, t) { const h = [...G.hist].reverse().find(x => x.id === id && x.ate); if (!h) return false; return (h.prev ?? h.de + (cargoDef(id)?.mandato || 48) * (G.seguidos[id] || 1)) > t - 6; }
// golpe, fuga ou troca de partido: o que estava nas urnas deixa de valer
function anulaUrnas() {
  const tinha = G.camp ? 'candidatura' : G.eleito ? 'posse' : ''; G.camp = null; G.eleito = null; G.promNova = null; G.fila = G.fila.filter(x => !/^(debate|camp_|promessas)/.test(x.ev)); return tinha;
}
const exilar = () => { G.exilio = true; anulaUrnas(); G.golpe = null; };
function largaCampanha() { if (!G.camp) return ''; const c = nomeCargo(G.camp.cargo); anulaUrnas(); noticia(`Sem o partido que a registrou, cai a candidatura de ${G.p.n} a ${c}.`, -1); return ` A sua candidatura a ${c} foi cancelada.`; }
function assumir(id, o = {}) {
  const d = cargoDef(id), ant = G.cargo?.id, mesmo = ant === id;
  if (G.cargo && !mesmo) sairDoCargo('assumiu outro cargo', true);
  G.mandatos[id] = (G.mandatos[id] || 0) + 1; G.seguidos[id] = mesmo || emendou(id, G.t) ? (G.seguidos[id] || 0) + 1 : 1; G.ultReeleicao = id;
  const ent = G.ent[d.nivel];
  G.cargo = { id, ini: G.t, fim: o.fim || G.t + (d.mandato || 9999), ini0: { ...(mesmo && G.cargo ? G.cargo.ini0 : ent.ind) }, pasta: o.pasta || null };
  if (!mesmo) G.hist.push({ id, de: G.t, ate: null, como: o.como || 'eleição' });
  const piso = { cidade: [90, 25, 6], estado: [95, 90, 30], nacao: [96, 95, d.chefe ? 100 : 40] }[d.nivel];
  NIVEIS.forEach((n, i) => G.p.fama[n] = Math.max(G.p.fama[n], piso[i] * (d.tipo === 'leg' && !d.chefe ? 0.62 : 0.85)));
  if (d.tipo === 'exec') {
    G.chefe[d.nivel] = null; if (!mesmo) G.gab = {};
    if (!mesmo || !G.coal.length) G.coal = G.p.partido ? (d.nivel === 'nacao' && !o.semCoal ? (o.coal || [G.p.partido]) : [G.p.partido]) : [];
    if (G.p.partido) part(G.p.partido).rel = Math.max(part(G.p.partido).rel, 75);
    for (const q of G.partidos) q.rel = clamp(q.rel + (q.s === G.p.partido ? 0 : 6 - dist(q, G.p) * 0.06));
    conquista('exec');
  }
  G.p.infl = clamp(G.p.infl + d.grau * 3); G.p.estr = clamp(G.p.estr + 5);
  minhaCadeira();
  if (d.chefe) { conquista('topo'); if (G.p.prov < 8 && G.p.rabo < 5) conquista('limpo'); if (meuPartido()?.meu) conquista('presidenteproprio'); }
  if (!mesmo) noticia(`${G.p.n} assume como ${nomeCargo(id)}.`, 1);
  G.camp = G.camp && G.camp.cargo === id ? null : G.camp;
  if (!mesmo && G.mem) for (const m of G.mem.filter(x => (x.w || 1) > 1 && x.p.cargo && x.p.cargo !== id).slice(0, 2)) m.em = Math.min(m.em, G.t + ri(4, 26)); // o cargo novo recebe contas do antigo
  ativarPromessas(id);
}
function sairDoCargo(motivo, quieto) {
  mudaCaixa();
  if (!G.cargo) return; const d = meuCargo(), id = G.cargo.id;
  if (/outro cargo|renúncia|fuga/.test(motivo)) julgarPromessas(true); else G.prom = null; // largar o cargo não apaga o que foi prometido
  const h = [...G.hist].reverse().find(x => x.id === id && !x.ate); if (h) { h.ate = G.t; h.fim = motivo; h.prev = G.cargo.fim; }
  if (d.tipo === 'exec') { G.chefe[d.nivel] = G.sucessor?.nivel === d.nivel ? G.sucessor.nv : novoChefe(d.nivel); G.sucessor = null; if (d.nivel === 'nacao') montarGovernoNPC(); G.gab = {}; G.coal = []; G.guerra = d.chefe ? null : G.guerra; }
  if (d.chefe) { G.queda = null; G.dit = null; G.exchefe = true; fimDecreto(); }
  if (d.tipo === 'exec' || d.tipo === 'leg') G.projs = G.projs.filter(p => p.autor !== 'eu');
  G.queda = null; G.cargo = null; G.balB = null;
  if (!quieto) noticia(`${G.p.n} deixa o cargo de ${nomeCargo(id)}: ${motivo}.`, -1);
}
function prender(meses, crime, o = {}) {
  sairDoCargo('prisão'); G.eleito = null; G.camp = null; G.golpe = null; G.exilio = false;
  G.pres = { ini: G.t, fim: G.t + meses, meses, crime, politica: !!o.politica }; if (!o.politica) G.ineleg = Math.max(G.ineleg, G.t + PA().inelegivel);
  G.proc = null; G.fundar = null; conquista('preso'); G.flags.prisoes = [...(G.flags.prisoes || []), crime]; noticia(`${G.p.n} é ${gen('preso', 'presa')} por ${crime}.`, -1);
}
function fimDeJogo(tipo, texto) { if (!G.fim) G.fim = { tipo, texto, t: G.t }; }

// ---------- tique mensal ----------
function avancarMes() {
  if (G.fim || G.fila.length) return;
  fechaResumo(); tickTrabalho(); G.t++; G.vistos.mes = 0;
  const p = G.p;
  if ((G.t % 12) === p.aniv) p.idade++;
  tickFinancas(); tickPessoa(); tickIndicadores(); tickCofre(); tickGrupos(); tickNPC();
  if (!G.pres && !G.exilio) { tickLegislativo(); tickQueda(); }
  tickJustica(); tickDitadura(); tickJunta(); tickGolpe(); tickGuerra(); tickCrime();
  tickMandato(); if (!G.fim) { tickCaminho(); tickEleicoes(); } if (!G.fim) tickEventos();
  for (const k in G.uso) { G.uso[k] *= 0.6; if (G.uso[k] < 0.15) delete G.uso[k]; }
  tickGestao(); tickMundo(); if (!G.fim) { tickPartido(); tickFieis(); tickRival(); tickMemoria(); }
  if (!G.fim) { tickTentacao(); tickPromessas(); tickPedido(); tickRotina(); tickCrise(); tickCPI(); tickGente(); tickPalacio(); tickSala(); tickLegado(); } paraResumo();
  G.ap = G.apIni = apMax(); G.serie.push(Math.round(pop() * 10) / 10); if (G.serie.length > 240) G.serie.shift();
  if (media(G.ent.nacao) - soma(Object.values(G.ent.nacao.ini)) / 11 > 15 && G.exchefe !== undefined || (ehChefe() && media(G.ent.nacao) - soma(Object.values(G.ent.nacao.ini)) / 11 > 15)) conquista('milagre');
}
const tickFinancas = () => tickContas(); // dinheiro.js
function tickPessoa() {
  const p = G.p;
  p.estr = clamp(p.estr - 4 + grau() * 0.45 + (G.guerra ? 3 : 0) + (G.queda ? 3 : 0) + (G.proc ? 1.5 : 0));
  p.saude = clamp(p.saude - (p.estr > 75 ? 0.9 : 0) - Math.max(0, p.idade - 55) * 0.012 + (p.estr < 35 ? 0.25 : 0), 0, 100 - Math.max(0, p.idade - 45) * 0.6);
  p.susp = clamp(p.susp - 1.1); p.prov = clamp(p.prov - 0.22); p.infl = clamp(p.infl + (grau() * 2.2 + 8 + p.hier * 5 + p.attr.art * 2 - p.infl) * 0.025);
  const c = meuCargo(), piso = !c ? [0, 0, 0] : { cidade: [80, 18, 3], estado: [85, 80, 22], nacao: [88, 84, c.chefe ? 98 : 34] }[c.nivel].map(x => x * (c.tipo === 'leg' ? 0.65 : 1));
  NIVEIS.forEach((n, i) => { const a = p.fama[n]; p.fama[n] = clamp(a < piso[i] ? a + (piso[i] - a) * 0.08 : a - (a - piso[i]) * 0.009); });
  const risco = Math.max(0, p.idade - 66) * 0.022 + Math.max(0, 28 - p.saude) * 0.13;
  if (chance(risco)) abrir('doenca', { grave: p.saude < 22 || p.idade > 82 });
  if (p.partido && p.rel > 45) p.rel -= 0.15;
}
const efic = ent => 0.62 + ent.ind.integridade / 140;
function tickIndicadores() {
  for (const n of NIVEIS) {
    const e = G.ent[n], meu = ehExec() && meuNivel() === n, b = e.base, i = e.ind, o = e.orc, q = efic(e);
    const g = k => { let v = (o[k] - 5) * 4.2; if (v > 0) v *= q; return v; };
    const m = {}; // bônus de ministros
    if (meu) { for (const pas in PASTAS) { const x = G.gab[pas]; const v = x ? (x.comp - 50) * 0.16 : -3; for (const k of PASTAS[pas][1]) m[k] = (m[k] || 0) + v; if (x && x.hon < 35) m.integridade = (m.integridade || 0) - 2; } const h = (G.p.attr.ges - 2) * 1.8; for (const k of IND_ORDEM) m[k] = (m[k] || 0) + h; m.integridade = (m.integridade || 0) - G.p.rabo * 0.12 - G.p.prov * 0.08 + (G.p.integ - 50) * 0.08; }
    const a = {};
    a.economia = b.economia + (5 - e.imp) * 2.6 + (i.infra - b.infra) * 0.18 + (i.educacao - b.educacao) * 0.15 + (i.seguranca - b.seguranca) * 0.12 + (i.integridade - b.integridade) * 0.14 + (i.contas - 45) * 0.12 - G.sanc * 0.35 - (G.guerra && n === 'nacao' ? 9 : 0);
    a.emprego = b.emprego + (i.economia - b.economia) * 0.6 + g('infra') * 0.25 + g('maquina') * 0.2;
    a.educacao = b.educacao + g('educacao'); a.saude = b.saude + g('saude') + g('ambiente') * 0.15; a.seguranca = b.seguranca + g('seguranca') + (i.igualdade - b.igualdade) * 0.15 + (i.emprego - b.emprego) * 0.1;
    a.infra = b.infra + g('infra'); a.igualdade = b.igualdade + g('social') + (e.imp - 5) * 0.8 + (i.emprego - b.emprego) * 0.2; a.ambiente = b.ambiente + g('ambiente') - Math.max(0, g('infra')) * 0.15;
    a.integridade = b.integridade - Math.max(0, o.maquina - 5) * 1.2; a.liberdade = b.liberdade; a.contas = i.contas;
    for (const k of IND_ORDEM) { if (k === 'contas') continue; const al = clamp(a[k] + (m[k] || 0), 1, 98); i[k] = clamp(i[k] + (al - i[k]) * 0.045 + normal() * 0.35, 1, 99); }
    const gasto = soma(Object.keys(ORC).filter(k => n === 'nacao' || k !== 'militar').map(k => o[k] - 5));
    i.contas = clamp(i.contas + (e.imp - 5) * 0.75 - gasto * 0.17 + (i.economia - b.economia) * 0.05 + (b.contas - i.contas) * 0.015 + (m.contas || 0) * 0.06 - (G.guerra && n === 'nacao' ? 0.9 : 0) + normal() * 0.25, 0, 100);
    if (!meu && (G.t % 12) === 0) { const ch = G.chefe[n]; for (const k in o) o[k] = clamp(o[k] + Math.round(normal() * 0.8), 3, 7); if (i.contas < 30) { e.imp = 6; } else e.imp = clamp(e.imp + Math.round(normal() * 0.6), 4, 6); }
  }
  G.sanc = Math.max(0, G.sanc - 0.35);
}
function tickGrupos() {
  const p = G.p, exec = ehExec(), e = G.ent[meuNivel()], trab = gruposTrab();
  for (const k in GRUPOS) {
    let al = baseGrupo(k); const g = GRUPOS[k];
    if (exec) {
      const ini = G.cargo.ini0; al += clamp(soma(g[4].map(i => (e.ind[i] - ini[i]) * 1.5 + (e.ind[i] - 50) * 0.14)) / g[4].length, -28, 34);
      al -= (e.imp - 5) * (k === 'emp' ? 3.2 : k === 'media' ? 2.2 : 0.8);
      if (k === 'serv') al += (e.orc.maquina - 5) * 4; if (k === 'pobres') al += (e.orc.social - 5) * 2.5; if (k === 'mil' && meuNivel() === 'nacao') al += (e.orc.militar - 5) * 5;
      if (e.ind.contas < 20) al -= 6;
    }
    al += gruposPt(k) + trab + entregaGr(k); al -= p.susp * 0.16; al += (p.integ - 55) * 0.12;
    p.gr[k] = clamp(p.gr[k] + (al - p.gr[k]) * (exec ? 0.06 : 0.042) + normal() * 0.4);
  }
}
function tickNPC() {
  for (const n of NIVEIS) { const c = G.chefe[n]; if (!c) continue; const e = G.ent[n]; c.aprov = clamp(c.aprov + (42 + (e.ind.economia - e.base.economia) * 1.2 - c.aprov) * 0.05 + normal() * 1.8, 6, 88); }
  if (ehExec()) for (const q of G.partidos) { const alvo = q.s === G.p.partido ? 82 : clamp(46 - dist(q, G.p) * 0.12 + (pop() - 45) * 0.5 + (G.coal.includes(q.s) ? 22 : 0) + (Object.values(G.gab).some(x => x.p === q.s) ? 8 : 0)); q.rel = clamp(q.rel + (alvo - q.rel) * 0.06 + normal() * 0.6); }
  for (const x of G.pessoas) x.rel = clamp(x.rel + (45 - x.rel) * 0.008);
  const tot = soma(G.partidos.map(p => p.f)); if (tot) G.partidos.forEach(p => p.f = p.f / tot * 100);
}
function tickMandato() {
  if (G.eleito && (G.exilio || G.pres || G.regime === 'ditadura' && !G.dit)) { noticia(`${G.p.n} não toma posse como ${nomeCargo(G.eleito.id)}.`, -1); G.eleito = null; }
  if (G.eleito && G.t >= G.eleito.em) { const e = G.eleito; G.eleito = null; assumir(e.id); abrir('posse', { id: e.id }); }
  else if (G.cargo && G.t >= G.cargo.fim && !G.dit) {
    const d = meuCargo(); if (d.via === 'maioria' && d.chefe) { G.cargo.fim = G.t + 12; return; }
    if (d.via === 'partido') { G.cargo.fim = G.t + 60; return; }
    const id = G.cargo.id; sairDoCargo('fim do mandato'); abrir('fim_mandato', { id }); G.camLivre = true;
  }
  if (G.pres && G.t >= G.pres.fim) { G.pres = null; abrir('solto'); }
}
function tickEventos() {
  if (G.fila.length) return;
  if (chance(G.exilio ? 25 : governa() ? 40 : 58)) sortearEvento();
}

// ---------- salvar ----------
const CHAVE = 'palanque_save'; // nome antigo do jogo: mudar apagaria os jogos salvos
function salvar(slot = 'auto') { try { localStorage.setItem(`${CHAVE}_${slot}`, JSON.stringify({ G, ultId, em: Date.now() })); return true; } catch (e) { return false; } }
function lerSave(slot) { try { return JSON.parse(localStorage.getItem(`${CHAVE}_${slot}`)); } catch (e) { return null; } }
function carregar(slot) { const s = lerSave(slot); if (!s) return false; G = s.G; ultId = s.ultId; atualizarSave(); return true; }
// carreiras salvas antes de um partido entrar no jogo passam a tê-lo (as cadeiras vêm na próxima eleição)
function atualizarSave() {
  if (G.flags.poderes && !ehChefe()) fimDecreto();
  if (G.exilio) anulaUrnas();
  for (const x of G.fila) if (x.ev === 'cobranca' && !x.p?.l) x.ev = 'crime_cobra'; // nome repetido em versões antigas
  registrarLeis(); obraAntiga();
  for (const m in MUNDO) if (m !== G.pais) G.rel[m] ??= ri(42, 66);
  minhaCadeira();
  G.p.mand ??= G.pres || G.exilio ? 0 : porte()[0] * 3; G.p.fundo ??= 0; if (G.pais !== 'br') return;
  // as facções inventadas dão lugar às reais do estado, na mesma ordem e com a mesma relação com você
  if (!G.crime.fac.some(f => PA().crime.some(c => c[0] === f.n))) G.crime.fac = PA().crime.map(([n, poder], i) => ({ n, poder, rel: G.crime.fac[i]?.rel || 0 }));
  for (const o of PA().partidos) { const p = part(o.s); if (!p) { if (!G.fundidos?.includes(o.s)) G.partidos.push({ ...o, rel: ri(32, 50) }); } else if (!p.meu) { p.num = o.num; p.cor = o.cor; if (!(G.p.hier === 4 && G.p.partido === p.s)) { p.e = o.e; p.c = o.c; } } }
}
