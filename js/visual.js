'use strict';
// Só aparência: ícones, santinho, jornal, urna eletrônica, painel de votação, confete e animações. Não muda nenhuma regra do jogo.

const ICONES = {
  mesa: 'M3 11h18M5 11v9M19 11v9M8 11V6h8v5M12 6V3', agenda: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3M13 14h3M8 17h3', urna: 'M3 11h18v10H3zM7 11l2-8h6l2 8M9 11h6M10 6l1.5 1.5L14.5 5', bandeira: 'M5 21V3M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0',
  lei: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 15h7M9 18h4', palacio: 'M3 21h18M4 9h16L12 3zM6 9v9M10 9v9M14 9v9M18 9v9M4 18h16', mapa: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 6.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', globo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',
  pessoas: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c0-8 13-8 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14c2.500 1 3.500 3 3.500 6', olho: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', estrela: 'M12 3l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.8z',
  coracao: 'M12 20C4 14 3 10 3 8a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 8c0 2-1 6-9 12z', megafone: 'M3 10v4h4l10 5V5L7 10zM20 9v6M7 14l1.500 6H11l-1-5', aperto: 'M2 8l5-2 5 3 5-3 5 2M2 15l3 1 5 4 3-1 6-5M9 11l3-2 7 6M22 14l-3 1', escudo: 'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6zM8.500 12l2.500 2.500 4.500-5', raio: 'M13 2L5 14h6l-1 8 9-12h-6z', pulso: 'M2 12h5l2-6 4 12 3-8 1.500 2H22',
  carteira: 'M3 6h15v3M3 6v13h18V9H3M16 14h2', moedas: 'M9 5c4 0 6 1 6 2.500S13 10 9 10 3 9 3 7.500 5 5 9 5M3 7.500v8C3 17 5 18 9 18M15 7.500V10M15 11c4 0 6 1 6 2.500S19 16 15 16s-6-1-6-2.500S11 11 15 11M9 13.500v5c0 1.500 2 2.500 6 2.500s6-1 6-2.500v-5', mala: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18M12 12v3', pino: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM9 9h6M12 6v6', cartaz: 'M4 3h16v10H4zM12 13v8M8 7h8M8 10h5', microfone: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8',
  celular: 'M7 2h10v20H7zM11 18.500h2M10 7.500l4 2.500-4 2.500z', tv: 'M3 7h18v12H3zM8 3l4 4 4-4M7 22h10', taca: 'M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8M7.500 7h9', maisum: 'M10 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M3 20c0-8 14-8 14 0M19 6v6M16 9h6', telefone: 'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2', lupa: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.500 14.500L21 21', pasta: 'M3 5h7l2 3h9v12H3zM3 11h18', martelo: 'M4 9l5-5 6 6-5 5zM12 12l8 8M3 21h9', quebra: 'M4 8h5c-2-5 5-5 3 0h5v5c5-2 5 5 0 3v5H4z', porta: 'M5 21V3h11v18M3 21h18M12.500 12v1.500M16 6h3v15', grafico: 'M3 21h18M4 16l5-6 4 3 7-9M15 4h5v5',
  gota: 'M12 3c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12zM9 15a3 3 0 0 0 3 3', lua: 'M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z', casa: 'M3 11l9-8 9 8M5 9.500V21h14V9.500M12 18.500c-3-2-3.500-3.500-3.500-4.500a1.800 1.800 0 0 1 3.500-.6 1.800 1.800 0 0 1 3.500.6c0 1-.5 2.500-3.500 4.500z', livro: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', cruz: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', presente: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C7 8 7 3 9.500 3S12 8 12 8s0-5 2.500-5S17 8 12 8', fogo: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 2-5 1-10z', balanca: 'M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5.500zM20 7l-2.500 7H23zM1.500 14c1 2.500 4.500 2.500 5.500 0M17.500 14c1 2.500 4.500 2.500 5.500 0', carta: 'M3 5h18v14H3zM3 6l9 7 9-7',
  aviao: 'M21 4L3 11l6 3 3 7 3-5 M9 14l12-10', elo: 'M10 14a4 4 0 0 1 0-5.500l3-3a4 4 0 0 1 5.500 5.500L17 12.500M14 10a4 4 0 0 1 0 5.500l-3 3A4 4 0 0 1 5.500 13L7 11.500', folha: 'M5 20C4 8 10 4 20 4c1 11-4 16-13 14M5 20c2-6 5-8 9-10', cadeado: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2', trofeu: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v4M8 21h8M9 19h6', estrada: 'M8 3L3 21M16 3l5 18M12 4v3M12 11v3M12 18v3', xis: 'M5 5l14 14M19 5L5 19', certo: 'M4 12.500l5.500 5.500L20 6.500', grade: 'M4 3v18M9 3v18M15 3v18M20 3v18M2 7h20M2 17h20', seta: 'M4 12h15M13 6l6 6-6 6', fila: 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5',
};
const ico = (k, t = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><path d="${ICONES[k] || ICONES.estrela}"/></svg>`;
const ICO_ABA = { gabinete: 'mesa', agenda: 'agenda', eleicoes: 'urna', partido: 'bandeira', congresso: 'lei', governo: 'palacio', pais: 'mapa', mundo: 'globo', pessoas: 'pessoas', sombras: 'olho', carreira: 'trofeu' };
const ICO_CAT = { campanha: 'megafone', rua: 'pino', midia: 'microfone', bastidor: 'aperto', governo: 'palacio', dinheiro: 'moedas', pessoal: 'casa', cadeia: 'grade', exilio: 'aviao', partido: 'bandeira', rival: 'raio', caminho: 'pino' };
const ICO_ACAO = {
  c_porta: 'porta', c_comicio: 'megafone', c_tv: 'tv', c_redes: 'celular', c_alianca: 'elo', c_difamar: 'raio', c_compra: 'moedas', c_fundo: 'bandeira', corpo: 'pino', causa: 'coracao', evento: 'megafone', protesto: 'cartaz', atender: 'fila', caso: 'telefone', entrevista: 'microfone', redes: 'celular', anuncio: 'tv', atacar: 'raio', jantar: 'taca', contato: 'maisum', favor: 'telefone', investigar: 'lupa', dossie: 'pasta', ministerio: 'mala', censura: 'cartaz', promocao: 'estrela', elogio: 'megafone', fiscalizar: 'lupa',
  obra: 'martelo', emendas: 'moedas', base: 'quebra', pasta: 'lei', mutirao: 'martelo', dissolver: 'urna', bomba: 'fogo', arbitro: 'balanca', renunciar: 'porta', prefeitura_rua: 'casa', doacao: 'presente', palestra: 'grafico', desvio: 'mala', lavar: 'gota', devolver: 'carteira', descansar: 'lua', familia: 'casa', estudar: 'livro', medico: 'cruz', caridade: 'presente', provas: 'fogo', defesa: 'balanca', carta: 'carta', recurso: 'balanca', comportamento: 'livro', fugir: 'porta', governoexilio: 'globo', voltar: 'aviao', rv_atacar: 'raio', rv_tregua: 'aperto', rv_investigar: 'lupa', pt_filiar: 'maisum', pt_bairro: 'martelo', pt_curso: 'livro', pt_diretorio: 'casa', pt_caravana: 'estrada', pt_alas: 'elo', pt_tv: 'tv', pt_vaquinha: 'moedas', pt_etica: 'balanca', pt_bancada: 'pessoas', pt_fusao: 'quebra',
};
const ICO_IND = { economia: 'grafico', emprego: 'mala', educacao: 'livro', saude: 'cruz', seguranca: 'escudo', infra: 'estrada', igualdade: 'balanca', ambiente: 'folha', integridade: 'lupa', liberdade: 'megafone', contas: 'moedas', social: 'balanca' };
const icoCargo = d => ico({ exec: 'mesa', leg: 'lei', min: 'mala', estado: 'estrela' }[d.tipo] || (d.via === 'voto' ? 'urna' : 'estrela'), 20);
const luzCor = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11; };

// ---------- santinho: quem você é, no canto da tela ----------
function santinho() {
  const p = G.p, q = part(p.partido), c = q?.cor || '#4a5560', claro = luzCor(c) > 135, h = pop() > 57 && p.estr < 70 ? 1 : pop() < 36 || p.estr > 80 ? -1 : 0, preso = !!G.pres;
  return `<div class="santo" style="--pc:${preso ? '#6a6f70' : c};--pt:${claro && !preso ? '#14181b' : '#fff'}"><div class="raios"></div>${retrato({ visual: p.visual, g: p.g, idade: p.idade, humor: h }, 138, 'none')}<div class="dados"><h3>${p.n}</h3><p>${situacao()}</p></div>${q?.num ? `<b class="numero">${q.num}</b>` : ''}<div class="faixa"><span>${p.partido ? tagP(p.partido) : 'Independente'}</span><span>${p.idade} anos</span></div></div>`;
}

// ---------- jornal ----------
const FOTO_NEWS = [[/pres[oa]\b|prisão|cadeia/i, 'cela'], [/guerra|golpe|tanque/i, 'tanque'], [/debate/i, 'debate'], [/crise|protest|greve/i, 'protesto'], [/investig|processo|condena|tribunal|acusa/i, 'justica'], [/assume|eleit[oa]\b|vence a|posse/i, 'palanque'], [/projeto|\blei\b|comissão|câmara|senado/i, 'plenario'], [/eleiç|candidat|urnas|pesquisa/i, 'urna']];
function jornalHtml() {
  const l = G.news.slice(0, 9), a = l.find(x => x.tom && G.t - x.t < 3) || l[0], r = l.filter(x => x !== a), foto = a && FOTO_NEWS.find(f => f[0].test(a.x)); if (!a) return '';
  return `<article class="papel"><header><h3>${PA().jornal}</h3><p><span>${G.ent.cidade.nome}</span><span>${maiusc(data())}</span><span>Edição ${num(G.t - G.t0 + 1)}</span></p></header>
  <div class="capa ${foto ? '' : 'so'}">${foto ? `<div class="foto">${cena(foto[1])}</div>` : ''}<div><time>${dataCurta(a.t)}</time><h4 class="t${a.tom}">${a.x}</h4></div></div>${r.length ? `<ul>${r.map(x => `<li><time>${dataCurta(x.t)}</time><span class="t${x.tom}">${x.x}</span></li>`).join('')}</ul>` : ''}</article>`;
}
const folhinha = t => { const [m, a] = dataCurta(t).split('/'); return `<span class="folha"><b>${m}</b><i>${a}</i></span>`; };

// ---------- urna e painel de votação ----------
const rostoDe = x => x.eu ? retrato({ ...G.p }, 40) : (y => y ? retrato(y, 40) : iniciais(x, 40))(G.pessoas.find(y => y.n === x.n) || (rv()?.n === x.n ? rv() : null));
const urnaHtml = (dentro, ganhou) => `<div class="urnae"><div class="visor">${dentro}<b class="fim ${ganhou ? '' : 'nao'}">${ganhou ? gen('ELEITO', 'ELEITA') : 'FIM'}</b></div>${G.pais === 'br' ? `<div class="teclas" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<i>${n}</i>`).join('')}<u>BRANCO</u><u class="co">CORRIGE</u><u class="cf">CONFIRMA</u></div>` : ''}</div>`;
const placarVoto = (casa, sim, nao, q) => { const t = sim + nao || 1; return `<div class="painele"><span>${casa}</span><div><b class="s">${num(sim)}<small>SIM</small></b><b class="n">${num(nao)}<small>NÃO</small></b></div><div class="fio"><i style="width:${sim / t * 100}%"></i><em style="left:${q * 100}%"></em></div><span>${q > 0.5 ? `Precisava de ${pct(q * 100)}` : 'Maioria simples'}</span></div>`; };

// ---------- quem está falando em cada situação ----------
function quemFala(ev, p) {
  if (!p?.n || !G || ev === 'cpi_fim' || !/^(gv_|ge_|fa_|cpi_|heranca)/.test(ev)) return null;
  const x = p.papel && G.elenco?.[p.papel] || p.k && G.gab?.[p.k] || [G.fam?.par, ...(G.fam?.filhos || [])].find(y => y?.n === p.n) || { n: p.n, g: p.g, v: soma([...p.n].map(c => c.charCodeAt(0))), idade: 48 };
  return x.idade !== undefined && x.idade < 14 && !x.real ? null : x;
}
const cenaDe = (ev, p, e) => ev === 'crise' || ev === 'crise_fim' ? cenaCrise(p) : ev === 'resultado' ? (p.r.ganhou ? 'palanque' : 'noite') : e.cena ?? (/^gv_/.test(ev) ? 'gabinete' : /^fa_/.test(ev) ? 'casa' : /^ge_/.test(ev) ? 'cafe' : /^(dd_|cv_|ci_)/.test(ev) ? 'rua' : null);

// ---------- movimento ----------
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function confete() {
  if (parado()) return; const d = document.createElement('div'), t = TEMA[G?.pais || 'br'], c = [t[0], t[1], '#fff', part(G?.p.partido)?.cor || '#3a7ab0']; d.className = 'confete'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 4]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--g:${Math.round(Math.random() * 900 - 450)}deg;--x:${Math.round(Math.random() * 160 - 80)}px"></i>`).join(''); document.body.append(d); setTimeout(() => d.remove(), 5200);
}
// compara os medidores com os do desenho anterior: a barra anda e o número mostra quanto mudou
function animaMedidores() {
  if (!G) return; const l = [...document.querySelectorAll('[data-m]')], novo = {}, velho = U._med?.nome === G.p.n ? U._med.v : null, an = !parado();
  for (const el of l) { const k = el.dataset.m, v = +el.dataset.v; novo[k] = v; const a = velho?.[k]; if (a === undefined || a === v) continue; const i = el.querySelector('.barra i'), b = el.querySelector('b'), bom = (v > a) !== el.hasAttribute('data-inv'); if (an && i) i.animate([{ width: clamp(a) + '%' }, { width: clamp(v) + '%' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }); if (b) b.insertAdjacentHTML('beforebegin', `<em class="dl ${bom ? '' : 'x'}">${v > a ? '+' : '−'}${Math.abs(v - a)}</em>`); }
  if (l.length) U._med = { nome: G.p.n, v: novo };
}
