// Joga sozinho centenas de carreiras em todos os países para achar travamentos e desequilíbrios.
// Uso: node testes/simular.js [partidas por país] [países separados por vírgula]
const vm = require('vm'), fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'js');
const ctx = vm.createContext({ console, process, localStorage: { setItem() { }, getItem() { return null; } } });
let src = ['paises', 'partidos', 'politicos', 'mundo', 'nucleo', 'leis', 'eleicoes', 'acoes', 'poder', 'debate', 'eventos', 'partido', 'cobranca', 'trajetoria', 'rival', 'cidade', 'autoria', 'campanha', 'rotina', 'sala', 'gente', 'cpi', 'casos', 'derrota', 'conduta', 'palacio', 'legado', 'tentacao', 'precos', 'resumo', 'dinheiro', 'arte'].map(f => fs.readFileSync(path.join(dir, f + '.js'), 'utf8')).join('\n');
src += `
const telaResultado=()=>'',telaVotacao=()=>'',telaParlamento=()=>'',barraVoto=()=>'';
function checar(o,cam='G'){for(const k in o){const v=o[k];if(typeof v==='number'&&!Number.isFinite(v))throw new Error('número inválido em '+cam+'.'+k);if(v&&typeof v==='object')checar(v,cam+'.'+k);}}
function bot(pais,estilo){
  const pa=PAISES[pais];const or=esc(Object.keys(ORIGENS));const e=ri(-60,60),c=ri(-60,60);
  const ps=pa.partidos.filter(p=>p.f>8).sort((a,b)=>dist(a,{e,c})-dist(b,{e,c}));
  novoJogo({dif:+process.argv[4]||1.1,pais,nome:'Teste',g:chance(50)?'m':'f',idade:ri(25,45),e,c,origem:or,partido:estilo==='indep'?null:pa.partidoRegime&&estilo!=='oposicao'?pa.partidoRegime:ps[0].s,visual:null});
  const ini=JSON.stringify(G).length; let topo=0,tTopo=null;
  for(let m=0;m<12*45&&!G.fim;m++){
    let n=0; while(G.fila.length&&n++<40){const it=G.fila[0],ev=EV[it.ev];if(!ev)throw new Error('evento '+it.ev);const t=ev.tit(it.p)+ev.txt(it.p)+(ev.cena||'');if(/undefined|NaN|null|\\[object/.test(t))throw new Error('texto '+it.ev+': '+t);const op=ev.op(it.p);for(const o of op)if(/undefined|NaN/.test(o[0]+(o[2]||'')))throw new Error('op '+it.ev+o[0]);let i=ri(0,op.length-1);if(estilo!=='caos'&&estilo!=='corrupto'){const bons=op.map((o,j)=>j).filter(j=>!/ilegal|corrup|crime|nepot/i.test(op[j][2]||'')&&!/fugir|suborn|desist|sair do pa|renunciar|demitir-se|abandonar a|comprar|segredo|pagar$|aceitar a prata/i.test(op[j][0]));if(bons.length)i=esc(bons);if(it.ev==='coalizao')i=0;}else if(estilo==='corrupto'&&/^tt_/.test(it.ev))i=0;if(estilo==='golpe'&&it.ev==='tt_quartel')i=0;vist[it.ev]=(vist[it.ev]||0)+1;const r=escolher(i);if(r&&r.txt&&/undefined|NaN|\\[object/.test(r.txt))throw new Error('res '+it.ev+': '+r.txt);if(G.fim)break;}
    if(G.fim)break;
    // candidatura: melhor cargo possível
    if(!G.camp&&!G.eleito&&!G.pres&&!G.exilio){const ops=cargos().filter(c=>(c.grau>grau()||G.cargo?.id===c.id)&&podeCandidatar(c).ok&&!(G.uso['prim_'+c.id]>0)).sort((a,b)=>b.grau-a.grau);for(const c of ops){const f=forcaJogador(c,75);if(f>(c.prop?c.prop*1.0:1.25)||G.cargo?.id===c.id){candidatar(c.id);break;}}}
    if(!G.p.partido&&PA().indep==='nao'&&G.regime!=='ditadura')PARTIDO.entrar(ps[0].s);
    let g=0; while(G.ap>0&&g++<12&&!G.fim&&!G.fila.length){
      let r=null;
      if(G.queda&&chance(80)){r=DEFESA[esc(['discurso','negociar','ruas'])]();}
      else if(G.dit&&chance(50)&&estilo!=='caos'){r=acaoDitador(esc(['soldo','pao','culto','censura']));}
      else if(estilo==='golpe'&&G.golpe&&chance(70)){r=!G.golpe?null:chGolpe()>45?GOLPE.executar():GOLPE.eixo(esc(Object.keys(GOLPE_EIXOS)));}
      else if(G.p.partido&&G.p.hier<4&&(PA().parlamentar?chance(30):chance(12))){r=PARTIDO.chSubir()>45?PARTIDO.subir():PARTIDO.militar();}
      else if(estilo==='fundador'&&!G.dit&&!meuPartido()?.meu&&grau()>=2&&PA().fundar.risco!=='proibido'&&chance(50)){r=G.fundar?PARTIDO.coletar(false):PARTIDO.iniciar({n:'Partido Teste',s:'TST',cor:'#123456'});}
      else if((ehLeg()||ehExec())&&chance(14)){const l=Object.keys(LEIS).filter(k=>podePropor(k)===true&&!LEIS[k].abuso);if(l.length){const x=esc(l);CHIPS=[];G.ap--;r={txt:propor(x)};}}
      else if(ehChefe()&&estilo==='guerra'&&chance(50)){const a=esc(PA().vizinhos);r=G.guerra?(G.guerra.tat=esc(Object.keys(TATICAS)),chance(50)?GUERRA.paz():GUERRA.discurso()):chance(50)?DIPLO.provocar(a):DIPLO.guerra(a);}
      else if(estilo==='corrupto'&&chance(30)){r=acaoSombra(esc(['combater','denunciar']),0);}
      else { const pt=chance(12);let ids=Object.keys(ACOES).filter(k=>{if(ACOES[k].pt&&!pt)return false;const e=estadoAcao(k);return e&&e.ok&&!ACOES[k].perigo&&k!=='dissolver'&&k!=='fugir'&&(estilo==='corrupto'||estilo==='caos'||!ACOES[k].mal);});
        if(estilo!=='caos'){ if(G.p.estr>62)ids=ids.filter(k=>k==='descansar').concat(ids.length?[]:ids); else if(G.camp&&chance(75)){const cc=ids.filter(k=>ACOES[k].cat==='campanha'||k==='doacao');if(cc.length)ids=cc;} else if(ids.includes('ministerio')&&chance(25))ids=['ministerio']; else if(ids.includes('promocao')&&chance(40)&&!(G.uso.promocao>0.5))ids=['promocao']; }
        if(!ids.length)break; const id=esc(ids),a=ACOES[id];let arg;if(a.esc){const l=a.esc();if(!l.length){G.ap--;continue;}arg=l[ri(0,l.length-1)].v;} r=agir(id,arg); usos[id]=(usos[id]||0)+1; }
      if(r&&/undefined|NaN|\\[object/.test((r.tit||'')+r.txt))throw new Error('ação: '+r.txt);
      if(!r)G.ap--;
    }
    if(ehExec()&&chance(15)){for(const k in PASTAS)if(!G.gab[k])nomear(k,candidatosPasta()[0]);}
    if(ehExec()&&chance(20)){const e=G.ent[meuNivel()];if(e.ind.contas<30){e.imp=6;e.orc.maquina=3;}else{e.orc.educacao=6;e.orc.saude=6;}}
    if(!G.equipe.advogado&&G.p.din>150)contratar('advogado',candidatosEquipe('advogado')[0]);
    if(!G.equipe.chefe&&G.p.din>250)contratar('chefe',candidatosEquipe('chefe')[0]);
    if(grau()>topo){topo=grau();if(topo>=8){tTopo=(G.t-G.t0)/12;}}
    avancarMes(); if(m%24===0)checar(G);
  }
  checar(G); const l=legado(); if(m0<20){cena(esc(['noite','posse','urna','debate','tanque','protesto','chuva','cela','plenario','justica','']));retrato(G.pessoas[0]);m0++;}
  return{pr:G.flags.prisoes||[],pop:pop(),nac:media(G.ent.nacao)-soma(Object.values(G.ent.nacao.ini))/11,topo,tTopo,fim:G.fim?.tipo||'vivo',conq:G.conq,min:G.conq.length,l,anos:(G.t-G.t0)/12};
}
const vist={},usos={};let m0=0;const N=+process.argv[2]||8;const est=['normal','normal','corrupto','golpe','fundador','guerra','caos','oposicao','indep'];let falhas=0;const cq={};
const R0=[];const T0=Date.now();const so=process.argv[3]?process.argv[3].split(','):Object.keys(PAISES);for(const p of so){const R=[];for(let i=0;i<N;i++){const s=est[i%est.length];try{const r=bot(p,s);r.s=s;R.push(r);R0.push(r);r.conq.forEach(c=>cq[c]=(cq[c]||0)+1);}catch(e){falhas++;if(falhas<9)console.log('FALHA',p,s,e.stack.split('\\n').slice(0,5).join(' | '));}}
 const g=k=>R.filter(r=>r.topo>=k).length; const t=R.filter(r=>r.tTopo); console.log(p.padEnd(3),'cargo1+',g(1),'2+',g(2),'4+',g(4),'topo',g(8),'/',R.length,'anos até topo',t.length?(soma(t.map(r=>r.tTopo))/t.length).toFixed(1):'-','pop',(soma(R.map(r=>r.pop))/R.length).toFixed(0),'Δpaís',(soma(R.map(r=>r.nac))/R.length).toFixed(1),'| fins:',JSON.stringify(R.reduce((a,r)=>(a[r.fim]=(a[r.fim]||0)+1,a),{})));}
console.log('segundos',(Date.now()-T0)/1000);const nn=R0.filter(r=>r.s==='normal');const tt=R0.filter(r=>r.tTopo).map(r=>r.tTopo);console.log('topo em até 12 anos',tt.filter(x=>x<=12).length,'20 anos',tt.filter(x=>x<=20).length,'30 anos',tt.filter(x=>x<=30).length,'de',R0.length);console.log('estilo normal: topo',nn.filter(r=>r.topo>=8).length+'/'+nn.length,'prisões:',JSON.stringify(nn.flatMap(r=>r.pr).reduce((a,c)=>(a[c]=(a[c]||0)+1,a),{})));console.log('conquistas',JSON.stringify(cq));console.log('eventos nunca vistos:',Object.keys(EV).filter(k=>!vist[k]&&k!=='junta').join(', '));console.log('ações nunca usadas:',Object.keys(ACOES).filter(k=>!usos[k]).join(', '));console.log('falhas',falhas);process.exitCode=falhas?1:0;
`;
vm.runInContext(src, ctx, { filename: 'jogo.js' });
