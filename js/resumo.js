'use strict';
// Assuntos pequenos não abrem janela: vão para o resumo do mês (G.resumo), com as opções na própria linha.
// O que ficar sem resposta a equipe resolve na virada do mês, do jeito mais neutro, e conta o que fez (G.resumoFeito).
const PEQUENOS = new Set(('br_maioridade br_escala br_ia br_oito br_pecado br_policia pt_viral pt_fila pt_prefeitos pt_pedido pt_urnas gv_rel rival_provoca rival_escandalo rival_urnas vizinho telefonema ' +
  'dd_creche dd_poste dd_quadra dd_feira dd_ponte dd_esgoto dd_bar dd_loja dd_igreja dd_foto dd_cadeira dd_remedio dd_emprego dd_fabrica dd_aparelho dd_viatura dd_ent1 dd_ent2 dd_red1 dd_red2 dd_red3 dd_ato dd_prot dd_jan1 dd_jan2 dd_mut1 dd_obra1 ' +
  'gv_caixa gv_feirao gv_moeda gv_fila gv_vacina gv_universidade gv_benef gv_idosos gv_camelo gv_fechou gv_posto24 gv_dentista gv_animais gv_parto gv_uniforme gv_van gv_biblioteca gv_autismo gv_som gv_buracos gv_enterro gv_ciclovia gv_conselho gv_restaurante gv_creche_noite ' +
  'ge_ass1 ge_ass2 ge_ap1 ge_ap2 ge_ap3 ge_ap4 ge_rep1').split(' '));
const LINHAS_MES = 3;
const valeAinda = x => !!EV[x.ev]?.op && !(/^gv_/.test(x.ev) && !governa()) && !(/^pt_/.test(x.ev) && !G.p.partido) && !(/^ge_/.test(x.ev) && !ehExec() && !G.cargo);
function paraResumo() {
  if (!G.fila.some(x => PEQUENOS.has(x.ev))) return 0; const vai = G.fila.filter(x => PEQUENOS.has(x.ev)); G.fila = G.fila.filter(x => !PEQUENOS.has(x.ev));
  (G.resumo ??= []).push(...vai.map(x => ({ ev: x.ev, p: x.p }))); if (G.resumo.length > 6) G.resumo = G.resumo.slice(-6); return vai.length;
}
function anotaResumo(r, op, eu) { (G.resumoFeito ??= []).push({ tit: r.tit, op, txt: String(r.txt || ''), chips: eu ? r.chips : [], eu }); }
function resolverLinha(n, i, eu = true) {
  const it = G.resumo?.[n]; if (!it || eu && (G.fila.length || G.fim)) return null; const o = EV[it.ev].op(it.p)[i]; if (!o) return null;
  G.resumo.splice(n, 1); G.fila.unshift(it); const r = escolher(i); if (r) anotaResumo(r, o[0], eu); return r;
}
// a opção que menos mexe com as pessoas; crime, escândalo e compromisso novo nunca são escolha da equipe
function maisNeutra(it) {
  const os = EV[it.ev].op(it.p), ini = JSON.stringify(G), id0 = ultId; let mel = 0, mv = Infinity;
  const foto = () => { const p = G.p, e = G.cargo ? G.ent[meuNivel()].ind : {}; return { g: { ...p.gr }, l: [p.integ, p.infl, p.rel, p.estr, p.din / 4, p.caixa / 10, p.fama[alvoNivel()], ...Object.values(e).map(v => v * 1.5)], r: p.prov + p.susp + p.rabo + p.cx2, c: (G.casos || []).length, q: G.fila.length }; };
  os.forEach((o, i) => { let s = 0; for (let k = 0; k < 3; k++) { G = JSON.parse(ini); const a = foto(); try { EV[it.ev].op(it.p)[i][1](); } catch (e) { s += 999; } const b = foto(); for (const g in a.g) s += Math.abs(b.g[g] - a.g[g]); a.l.forEach((v, j) => s += Math.abs((b.l[j] || 0) - v)); s += Math.max(0, b.r - a.r) * 20 + (b.c > a.c ? 500 : 0) + (b.q > a.q ? 100 : 0); } if (/Corrupção|Crime/.test(o[2] || '')) s += 9999; if (s < mv) { mv = s; mel = i; } });
  G = JSON.parse(ini); ultId = id0; return mel;
}
function fechaResumo() {
  G.resumoFeito = []; if (!G.resumo?.length) return; if (G.pres || G.exilio || G.fim) { G.resumo = []; return; }
  for (let k = 0; k < LINHAS_MES && G.resumo.length; k++) { if (!valeAinda(G.resumo[0])) { G.resumo.shift(); continue; } const f = G.fila; G.fila = []; const c = CHIPS; resolverLinha(0, maisNeutra(G.resumo[0]), false); CHIPS = c; G.fila = f.concat(G.fila); }
}
function painelResumo() {
  if (G.pres || G.exilio || G.fim) return ''; const l = (G.resumo || []).filter(valeAinda).slice(0, LINHAS_MES), f = G.resumoFeito || []; if (!l.length && !f.length) return '';
  const da = f.filter(x => !x.eu), eu = f.filter(x => x.eu);
  return `<div class="painel resumo"><h2>Assuntos do mês</h2>${l.length ? `<p class="mut peq">São rápidos. O que você deixar, a equipe resolve sem fazer barulho.</p>` : ''}${l.map(x => { const n = G.resumo.indexOf(x), e = EV[x.ev]; return `<div class="linha-mes"><b>${e.tit(x.p)}</b><p>${e.txt(x.p)}</p><div class="ops-mes">${e.op(x.p).map((o, i) => `<button class="op" data-f="linha" data-x="${n}|${i}"><span>${o[0]}</span>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div></div>`; }).join('')}${eu.map(x => `<div class="feito"><b>${x.tit}</b> <span class="mut">${x.op}.</span><br>${x.txt}${chips(x.chips || [])}</div>`).join('')}${da.length ? `<details class="feito"><summary>A equipe resolveu ${pl(da.length, 'assunto', 'assuntos')} por você</summary>${da.map(x => `<p><b>${x.tit}</b> <span class="mut">${x.op}.</span> ${x.txt}</p>`).join('')}</details>` : ''}</div>`;
}
