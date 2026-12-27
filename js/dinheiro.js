'use strict';
// Dinheiro em contas separadas, em milhares: p.din (bolso), p.mand (caixa do mandato), p.fundo (fundo eleitoral, dinheiro público), p.caixa (doações de campanha) e p.cx2 (o que ninguém vê).
// G.ext guarda o mês em andamento e G.extAnt o mês fechado. No Brasil, cada governo tem um cofre em milhões (G.ent[n].tes), e o indicador "contas" sai dele.
const CONTAS = { din: 'Seu bolso', mand: 'Caixa do mandato', fundo: 'Fundo eleitoral', caixa: 'Doações de campanha', cx2: 'Caixa dois' };
// por cargo: o que entra por mês no caixa do mandato, preço de uma campanha de imagem e preço de um grande ato
const PORTE = { sem: [4, 12, 7], ver: [8, 24, 13], pref: [14, 40, 22], dest: [20, 60, 34], dfed: [30, 90, 50], sen: [38, 110, 62], gov: [45, 130, 75], min: [50, 150, 85], pres: [90, 260, 150] };
function porte() { const c = meuCargo(); if (!c) return PORTE.sem; if (c.tipo === 'min') return PORTE.min; if (c.nivel === 'cidade') return c.tipo === 'leg' ? PORTE.ver : PORTE.pref; if (c.nivel === 'estado') return c.tipo === 'leg' ? PORTE.dest : PORTE.gov; return c.tipo === 'leg' ? c.grau >= 6 ? PORTE.sen : PORTE.dfed : PORTE.pres; }
const doBolso = v => Math.round(v * { cidade: 1, estado: 1.6, nacao: 2.2 }[alvoNivel()]); // gasto pessoal cresce devagar, como o salário

// ---------- extrato ----------
const saldos = () => Object.fromEntries(Object.keys(CONTAS).map(k => [k, G.p[k] || 0]));
function lanca(conta, t, v) { if (!v) return; G.ext ??= { l: [], ini: saldos() }; const x = G.ext.l.find(y => y[0] === conta && y[1] === t); if (x) x[2] += v; else G.ext.l.push([conta, t, v]); }
function mexeConta(conta, t, v) { G.p[conta] = (G.p[conta] || 0) + v; lanca(conta, t, v); }
function completa(e) { const s = saldos(), l = e.l.map(x => x.slice()); for (const k in CONTAS) { const d = s[k] - (e.ini[k] || 0) - soma(l.filter(x => x[0] === k).map(x => x[2])); if (Math.abs(d) >= 0.5) l.push([k, 'Decisões e acontecimentos', d]); } return { l, ini: e.ini, fim: s, t: G.t }; }
function fechaExtrato() { if (G.ext) G.extAnt = completa(G.ext); G.ext = { l: [], ini: saldos() }; }
// o mês: salário, casa, equipe, juros e o que entra no caixa do mandato
const LIMITE_DIVIDA = () => 60 + (meuCargo()?.sal || 5) * 20; // daqui em diante ninguém mais empresta
function tickContas() {
  const p = G.p, c = meuCargo(); p.mand ??= 0; p.fundo ??= 0; fechaExtrato(); if (G.camp) G.campT = G.t;
  if (c) mexeConta('din', 'Salário', c.sal); else if (!G.pres) mexeConta('din', 'Trabalho da profissão', 5);
  mexeConta('din', 'Casa e contas', -(3 + (c ? c.sal * 0.35 : 0) + Math.max(0, p.din) * 0.0004 + Math.max(0, p.din - 600) * 0.002));
  for (const f in G.equipe) mexeConta('din', 'Equipe pessoal', -G.equipe[f].sal);
  if (p.din < 0 && p.din > -LIMITE_DIVIDA() && !(G.semJuros > G.t)) mexeConta('din', 'Juros da dívida', p.din * 0.015);
  if (p.din < -40 && Object.keys(G.equipe).length) { const f = esc(Object.keys(G.equipe)); noticia(`${G.equipe[f].n} pede as contas por salário atrasado.`, -1); delete G.equipe[f]; }
  if (!G.camp && p.fundo > 0) mexeConta('fundo', 'Sobra devolvida ao Tesouro', -p.fundo);
  if (G.pres || G.exilio) { if (p.mand) mexeConta('mand', 'Conta fechada', -p.mand); return; }
  const [e, im] = porte(); if (c) mexeConta('mand', 'Verba do cargo', e * 0.5); if (p.partido) mexeConta('mand', 'Repasse do partido', e * (c ? 0.25 : 0.7) * (0.4 + p.rel / 85) + (p.hier === 4 && meuPartido() ? meuPartido().f * 0.6 : 0)); mexeConta('mand', 'Pequenas doações', e * (c ? 0.25 : 0.7) * (0.4 + p.fama[alvoNivel()] / 80));
  const teto = im * 5; if (p.mand > teto) mexeConta('mand', 'Sobra devolvida', teto - p.mand);
  if (p.din < -(20 + (c?.sal || 5) * 1.2) && !(G.vistos.credor > G.t) && !G.fila.length && chance(16)) { G.vistos.credor = G.t + 9; abrir('dv_credor', {}); }
}
// quem troca de cargo não leva a verba do cargo
function mudaCaixa() { const p = G.p; if ((p.mand || 0) > 0) mexeConta('mand', 'Verba devolvida ao deixar o cargo', -p.mand * 0.5); }

// ---------- campanha ----------
const temFundo = () => G.pais === 'br';
function abreFundo(id) {
  if (!temFundo() || !G.p.partido) return ''; const c = cargoDef(id), q = meuPartido(), v = Math.max(2, Math.round(c.custo * clamp(0.05 + clamp(q.f / 14, 0, 1.4) * 0.05 + G.p.rel / 100 * 0.06 + G.p.hier * 0.01 + (G.cargo ? 0.02 : 0), 0.05, 0.24)));
  G.p.fundo = 0; mexeConta('fundo', 'Parte do fundo eleitoral', v); return ` O partido reservou ${din(v)} do fundo eleitoral para você. O que sobrar volta para o Tesouro.`;
}
function fechaCampanha() {
  const p = G.p, f = Math.round(p.fundo || 0), d = Math.round(p.caixa); if (!temFundo()) { mexeConta('caixa', 'Contas da eleição', -p.caixa * 0.8); return; }
  if (f > 0) mexeConta('fundo', 'Sobra devolvida ao Tesouro', -p.fundo); p.fundo = 0; if (d > 0) { mexeConta('caixa', 'Sobra entregue ao partido', -p.caixa); if (p.partido) p.rel = clamp(p.rel + clamp(d / 60, 0.5, 4)); } p.caixa = 0;
  if (f + d > 0) (G.resumoFeito ??= []).push({ tit: 'As contas da campanha fecharam', op: 'É a lei', txt: `${f > 0 ? `${din(f)} do fundo eleitoral voltaram para o Tesouro. ` : ''}${d > 0 ? `${din(d)} de doações foram para o partido, que agradeceu.` : ''}`, chips: [], eu: true });
}
// aviso antes de a campanha comer o seu dinheiro
function avisoBolso(k) {
  const a = ACOES[k], e = a?.camp && !a.pt && estadoAcao(k); if (!e?.ok || !e.custo) return ''; const falta = Math.round(e.custo - (G.p.fundo || 0) - G.p.caixa - G.p.cx2); return falta > 0 ? `O dinheiro da campanha não chega. ${din(falta)} sairiam do seu bolso, onde há ${din(G.p.din)}.` : '';
}

// ---------- ganhar dinheiro: as portas abrem aos poucos ----------
const famaMax = () => Math.max(...NIVEIS.map(n => G.p.fama[n])), solta = () => !G.pres && !G.exilio;
Object.assign(ACOES.evento, { conta: 'mand', custo: () => porte()[2] }); Object.assign(ACOES.anuncio, { conta: 'mand', custo: () => porte()[1] }); Object.assign(ACOES.jantar, { conta: 'mand', custo: () => Math.max(1, Math.round(porte()[1] * 0.08)) });
ACOES.caridade.custo = () => doBolso(12); ACOES.investigar.custo = () => doBolso(14); ACOES.rv_investigar.custo = () => doBolso(14);
Object.assign(ACOES, {
  trabalhar: { cat: 'dinheiro', n: 'Trabalhar na sua profissão', d: 'Rende pouco, é honesto e todo mundo entende.', cond: () => !solta() || G.cargo && !(meuCargo().tipo === 'leg' && meuNivel() === 'cidade') ? null : true, f: () => { ef({ din: Math.round(rende('trabalhar', 7)), estr: 3, gr: { trab: 0.5 } }); return 'Um mês de serviço normal. Três pessoas pediram foto, uma pediu desconto.'; } },
  jantar_doa: { cat: 'dinheiro', n: 'Jantar com doadores', d: 'Pouca comida e muito aperto de mão. O dinheiro é legal, os pedidos vêm depois.', cond: () => !solta() ? null : grau() >= 3 || 'Abre com um cargo no estado.', f: () => { const v = Math.round(rende('jantar_doa', porte()[0] * 1.6 * (0.6 + G.p.gr.emp / 125) * (1 + comp('tesoureiro') / 200))); ef({ [G.camp ? 'caixa' : 'mand']: G.camp ? Math.max(v, Math.round(rende('jantar_doa', custoCamp(0.09)))) : v, integ: -1, gr: { emp: 1, pobres: -1 } }); return 'Serviram três folhas e um camarão. Cada camarão rendeu muito.'; } },
  verba_pt: { cat: 'dinheiro', n: 'Pedir verba à direção', d: 'Quem está na direção do partido alcança a chave do cofre.', cond: () => !solta() || !G.p.partido || G.camp ? null : G.p.hier >= 2 || 'Abre com um posto na direção do partido.', f: () => { ef({ mand: Math.round(rende('verba_pt', porte()[0] * (0.7 + G.p.rel / 90))), rel: -3 }); return 'Liberaram uma parte, com recibo em três vias e cara feia.'; } },
  livro: { cat: 'dinheiro', n: 'Escrever um livro', d: 'Um a cada três anos. Paga bem e deixa a sua versão da história.', ap: 2, cond: () => G.exilio ? null : famaMax() >= 50 || G.hist.some(h => h.fim === 'fim do mandato') ? descansa('livro') : 'Abre com fama 50 ou ao terminar um mandato.', f: () => { marcaVisto('livro', 36); ef({ din: Math.round(30 + G.p.fama.nacao * 1.4 + famaMax() * 0.3), fama: 3, estr: 5 }); return 'Duzentas páginas e onze fotos suas olhando para o horizonte. Vendeu.'; } },
  renegociar: { cat: 'dinheiro', n: 'Renegociar a dívida', d: 'Para os juros por um ano e corta um pedaço. O nome fica um pouco sujo.', cond: () => G.p.din < -10 && !G.pres ? descansa('reneg') : null, f: () => { marcaVisto('reneg', 18); G.semJuros = G.t + 12; ef({ din: Math.round(-G.p.din * 0.2), integ: -1, estr: -4 }); return 'O gerente ofereceu café e depois a caneta. Os juros param por um ano.'; } },
  repasse: { cat: 'governo', n: 'Pedir repasse', d: 'Dinheiro de quem governa acima de você. Vale ser amigo.', cond: () => G.pais === 'br' && ehExec() && !G.dit && meuNivel() !== 'nacao' ? descansa('repasse') : null, f: () => { marcaVisto('repasse', 8); const n = meuNivel(), g = G.chefe[n === 'cidade' ? 'estado' : 'nacao'], ok = chance(chRepasse()); if (!ok) { ef({ infl: -3, estr: 3 }); return `${g?.n || 'O governo'} mandou dizer que está em reunião. Desde terça.`; } ef({ ind: { contas: n === 'cidade' ? 6 : 4 }, infl: -1 }); return `${g?.n || 'O governo'} liberou o dinheiro e quer aparecer na placa.`; } },
});
const chRepasse = () => { const g = G.chefe[meuNivel() === 'cidade' ? 'estado' : 'nacao']; return clamp((g?.rel ?? 40) * 0.8 + (g?.p && g.p === G.p.partido ? 25 : 0) + G.p.attr.art * 4 + G.p.infl * 0.15, 8, 90); };
{
  const d = ACOES.doacao, f0 = d.f, c0 = d.cond, p = ACOES.palestra, c1 = p.cond;
  d.n = 'Pedir pequenas doações'; d.d = 'Dinheiro limpo, de muita gente. Fora da campanha, vai para o caixa do mandato.'; d.cond = () => { const c = c0(); return c === true && !G.camp && famaMax() < 15 ? 'Abre com fama 15.' : c; };
  d.f = a => { if (G.camp) return f0(a); ef({ mand: Math.max(2, Math.round(rende('doacao', porte()[0] * 0.8 * (0.5 + famaMax() / 90) * (1 + comp('tesoureiro') / 200)))) }); return 'Muita gente deu pouco. A lista de nomes ficou maior do que o valor.'; };
  p.cond = () => { const c = c1(); return c === true && famaMax() < 30 ? 'Abre com fama 30.' : c; };
}
EV.dv_credor = { cena: 'cafe', dado: () => ({}), tit: () => 'O homem para quem você deve', txt: () => `Ele sabe quanto você deve: ${din(Math.max(1, -G.p.din))}. Pediu um café e disse que amigos resolvem essas coisas sem banco.`, op: () => [
  ['Aceitar o favor que ele propõe', () => { ef({ din: Math.round(Math.max(20, -G.p.din * 0.7)), prov: 7, integ: -5, infl: -2 }); G.flags.divida = (G.flags.divida || 0) + 1; return 'A dívida quase sumiu. No lugar dela ficou um número de telefone.'; }, 'some a dívida; você passa a dever um favor, com rastro'],
  ['Pagar em prestações', () => { G.semJuros = G.t + 12; ef({ din: -4, infl: -2, estr: 4 }); return 'Doze parcelas, assinadas na mesa. Ele guardou a caneta, que era sua.'; }, 'os juros param por um ano; mês apertado e orgulho ferido'],
  ['Vender o carro', () => { aplicaDec({ din: 38, estr: 3, lc: { casa: -5 }, gr: { trab: 1 } }, {}); return 'Você foi de ônibus para casa. Alguém filmou e gostou.'; }, 'baixa a dívida; a família reclama']] };

// ---------- o cofre do governo (só no Brasil), em milhões ----------
const receitaBase = n => { const u = UFS[G.ent.estado?.nome]; return n === 'nacao' ? 190000 : n === 'estado' ? Math.round(900 * Math.pow((u?.[2] || 40) / 24, 2.5)) : u?.[5][0] === G.ent.cidade.nome ? 420 : 65; };
const PONTO = 0.03; // um ponto do indicador vale 3% da receita de um mês
const temCofre = () => G.pais === 'br';
const mi = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1000 ? `${s}R$ ${num(a / 1000, a < 100000 ? 1 : 0)} bi` : `${s}R$ ${num(a, a < 10 ? 1 : 0)} mi`; };
// tudo o que mexe no indicador vira dinheiro no cofre, e o indicador é lido do saldo
function acertaCofre(n) {
  const e = G.ent[n]; if (!temCofre() || !e) return null; const b = receitaBase(n), pt = b * PONTO;
  if (!e.tes || !Number.isFinite(e.tes.saldo)) e.tes = { saldo: e.ind.contas * pt, ult: e.ind.contas }; else e.tes.saldo += (e.ind.contas - e.tes.ult) * pt;
  e.tes.saldo = clamp(e.tes.saldo, 0, 100 * pt); e.tes.ult = e.ind.contas = clamp(e.tes.saldo / pt); return e.tes;
}
function tickCofre() { if (!temCofre()) return; for (const n of NIVEIS) { const antes = G.ent[n].tes?.mes ?? G.ent[n].ind.contas, t = acertaCofre(n); if (t) { t.d = G.ent[n].ind.contas - antes; t.mes = G.ent[n].ind.contas; } } }
function contasGoverno(n) {
  const e = G.ent[n], t = acertaCofre(n), b = receitaBase(n), gasto = soma(Object.keys(ORC).filter(k => n === 'nacao' || k !== 'militar').map(k => e.orc[k] - 5));
  const rec = b * (1 + (e.imp - 5) * 0.75 * PONTO + (e.ind.economia - e.base.economia) * 0.05 * PONTO), esco = b * (0.14 + gasto * 0.17 * PONTO), obr = b * 0.86; return { rec, obr, livre: rec - obr, esco, sobra: rec - obr - esco, saldo: t.saldo, d: (t.d || 0) * b * PONTO };
}
const chipContas = (v, n) => { if (temCofre() && ehExec() && n === meuNivel()) CHIPS.push({ t: 'Cofre do governo', x: `${v > 0 ? '+' : ''}${mi(v * receitaBase(n) * PONTO)}`, bom: v > 0 }); else chip(IND.contas, v); };

// ---------- telas ----------
function painelCofre() {
  if (!temCofre() || !ehExec()) return ''; const n = meuNivel(), c = contasGoverno(n), l = (t, v, k = '') => `<div class="lin ent"><span>${t}</span><b class="num ${k}">${mi(v)}</b></div>`;
  return `<div class="painel cofre"><h2>O cofre ${n === 'cidade' ? 'da cidade' : n === 'estado' ? 'do estado' : 'do país'}: ${mi(c.saldo)}</h2><p class="mut">Por mês, a maior parte já tem dono: salários, aposentadorias e o mínimo de saúde e escola. Você só decide sobre a parte livre.</p>${l('Entra', c.rec)}${l('Já tem dono', -c.obr)}${l('Parte livre', c.livre)}${l('O seu orçamento usa', -c.esco)}${l(c.sobra < 0 ? 'Falta no mês' : 'Sobra no mês', c.sobra, c.sobra < 0 ? 'ruim' : 'bom')}${c.saldo < receitaBase(n) * 0.6 ? '<p><b class="ruim">O cofre está quase vazio.</b> Corte gastos, suba impostos ou peça repasse.</p>' : ''}<p class="mut peq">Esse dinheiro é do governo e nunca vai para o seu bolso.</p></div>`;
}
function telaGrana() {
  const at = completa(G.ext || { l: [], ini: saldos() }), an = G.extAnt, usa = { din: 'Casa, equipe, estudo, saúde.', mand: 'Atos, campanha de imagem, jantares. Serve para governar e aparecer.', fundo: 'Dinheiro público. Só vale na eleição, e a sobra volta.', caixa: 'Só vale na eleição.' + (temFundo() ? ' A sobra vai para o partido.' : ''), cx2: 'Ninguém sabe. Ainda.' };
  const bloco = k => { const v = G.p[k] || 0, l = [...(an?.l || []).filter(x => x[0] === k)]; if (!v && !l.length && !['din', 'mand'].includes(k)) return ''; return `<div class="conta"><div class="lin ent"><h3>${CONTAS[k]}</h3><b class="num ${v < 0 ? 'ruim' : ''}">${din(v)}</b></div><p class="mut peq">${usa[k]}</p>${l.length ? l.sort((a, b) => b[2] - a[2]).map(x => `<div class="lin ent peq"><span>${x[1]}</span><span class="num ${x[2] < 0 ? 'ruim' : 'bom'}">${x[2] > 0 ? '+' : ''}${din(x[2])}</span></div>`).join('') : ''}</div>`; };
  const agora = at.l.filter(x => Math.abs(x[2]) >= 0.5); return `<p>${an ? 'O que entrou e saiu no último mês:' : 'O extrato aparece quando o primeiro mês fechar.'}</p>${Object.keys(CONTAS).map(bloco).join('')}${agora.length ? `<details><summary>Neste mês, até agora</summary>${agora.map(x => `<div class="lin ent peq"><span>${CONTAS[x[0]]}: ${x[1]}</span><span class="num">${x[2] > 0 ? '+' : ''}${din(x[2])}</span></div>`).join('')}</details>` : ''}${G.p.din < 0 ? `<p><b class="ruim">Você está devendo.</b> ${G.semJuros > G.t ? 'Os juros estão parados.' : 'A dívida cresce com juros.'} Dá para renegociar em Agenda, Dinheiro.</p>` : ''}`;
}
