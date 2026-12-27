# Politicagem, simulador de político

Para jogar: dois cliques em `Jogar Politicagem.bat` (ou em `index.html`). Não precisa de internet nem instalar nada. O jogo salva sozinho a cada mês no navegador, e há três espaços manuais no botão Salvar.

## Arquivos
- `js/paises.js`: os 15 países (partidos, cargos, calendário, regras, facções). Para criar um país novo, copie um bloco e ajuste, depois dê a ele uma bandeira e cores em `js/arte.js`.
  - Brasil: os 27 estados ficam em `UFS` (cadeiras da Assembleia, cidades, ajustes de desenvolvimento e segurança) e os 30 partidos em `partidos`. O Distrito Federal não tem prefeito nem vereador (`paisUF`).
- `js/partidos.js`: ficha dos 30 partidos brasileiros (ideias, origem, símbolo, federação e como cada um vota em cada lei). As fontes estão no topo do arquivo; os números de `voto` são uma estimativa a partir delas.
- `js/partido.js`: a vida do seu partido (apoio popular, militância, presença, união, bandeiras, cofre, fusões e acontecimentos). Para criar uma bandeira, acrescente uma linha em `BANDEIRAS`.
- `js/cidade.js`: leis, ações e acontecimentos do começo da carreira (sem cargo, vereador e prefeito).
- `js/tentacao.js`: os crimes. Nenhum fica em botão: cada um chega como proposta (`tt_...`) quando a situação pede, em `TENTA`. Aceitar aumenta a frequência dos convites; recusar diminui.
- `js/visual.js`: só aparência (ícones, santinho, jornal, urna, painel de votação, confete e animações). Os desenhos das cenas e dos rostos ficam em `js/arte.js`.
- `js/sala.js`: governar por decisões (a equipe traz o problema, o orçamento muda por trás), prioridades e crises em capítulos.
- `js/gente.js`: pessoas inventadas com memória (`G.elenco`) e a família (`G.fam`).
- `js/cpi.js`: comissão de investigação, delação e depoimento.
- `js/legado.js`: hora de parar, epílogo e herdeiro no mesmo mundo. `minhaHistoria` escolhe o que contar no fim; a imagem para baixar é feita por `imagemCarreira`, em `js/ui.js`.
- `js/rotina.js`: situações que surgem das ações do dia a dia, casos para resolver, o que cada público recebeu (`G.feito`) e o cansaço da repetição.
- `js/campanha.js`: a campanha eleitoral (temas, sete lugares, situações nas visitas e os movimentos do adversário).
- `js/autoria.js`: leis criadas pelo jogador (`AREAS`, `ALCANCE`, `PAGA`) e os pedidos do partido.
- `js/trajetoria.js`: eleitores fiéis, o que pesa em cada eleição e as escolhas que voltam anos depois. Para criar uma volta, ligue a opção em `ECOS` e escreva o acontecimento `eco_`.
- `js/casos.js`: casos novos da equipe, continuações (`SEQ`), relatórios, balanço do mandato (`balanco`) e consequências de governo que voltam anos depois.
- `js/derrota.js`: os quatro caminhos de quem perde o cargo (`CAMINHOS`), com ações, acontecimentos e o efeito na eleição seguinte (`heranCam`).
- `js/conduta.js`: o que você faz muda o que acontece com você. `CONDUTA` multiplica a chance de cada acontecimento.
- `js/palacio.js`: o jeito próprio do governador e do presidente, a marca do mandato (`MARCAS`) e os casos e crises de cada um.
- `js/precos.js`: o preço das opções que eram boas demais e as dicas de quem ganha e quem perde (`PRECOS`).
- `js/resumo.js`: os assuntos pequenos que vão para "Assuntos do mês" (`PEQUENOS`), em vez de abrir janela.
- `js/dinheiro.js`: contas separadas, extrato, preços por cargo (`PORTE`), fundo eleitoral, dívida e o cofre do governo.
- `js/rival.js`: o rival fixo (sempre inventado), as ações contra ele e os acontecimentos dele.
- `js/cobranca.js`: promessas, dedicação ao mandato e reação dos adversários. Os ajustes de cada dificuldade ficam em `porDif([tranquila, normal, implacável])`.
- `js/debate.js`: perguntas, rodadas e placar dos debates de campanha. Para criar uma pergunta, acrescente uma linha em `DEBATES`.
- `js/mundo.js`: os 197 países do mundo com quem comanda cada um, e os principais políticos dos outros 14 países jogáveis, por partido.
- `js/politicos.js`: políticos reais do Brasil (os 513 deputados e os senadores eleitos em 2026, governadores, prefeitos das capitais, ministros, dirigentes dos partidos e os ministros do STF e do STJ). Para trocar alguém, edite o nome ali. O que eles fazem no jogo é ficção: honestidade e escândalos são sorteados por carreira, com a mesma regra para todos. Empresários, generais e juízes de primeira instância são inventados. As facções reais de cada estado ficam em `FACCOES`, em `js/paises.js`, e as pautas reais são os eventos `br_` de `js/eventos.js`.
- As perguntas do questionário de ideias ficam em `IDEIAS`, em `js/ui.js`. Os talentos de cada origem ficam em `ORIGENS`, em `js/nucleo.js`, e crescem pela função `crescer`.
- `js/nucleo.js`: estado do jogo e o que acontece a cada mês.
- `js/leis.js`: projetos de lei e votações. `js/eleicoes.js`: candidaturas, apuração, coalizões e promoções.
- `js/acoes.js`: ações, partido, equipe e diplomacia. `js/poder.js`: justiça, impeachment, golpe, ditadura, guerra e crime.
- `js/eventos.js`: todos os acontecimentos com escolhas. É o lugar mais fácil para acrescentar conteúdo.
- `js/arte.js`: bandeiras, rostos e cenas. `js/ui.js` e `css/estilo.css`: telas.

## Testes (precisa do Node)
- `bash testes/tudo.sh 18`: joga centenas de carreiras sozinho e mostra o equilíbrio.
- `node testes/correcoes.js`: repete cada bug já corrigido e confere que não voltou.
- `node testes/carreira.js`: confere casos sem repetição, balanço do mandato, memória, caminhos da derrota e final.
- `node testes/conduta.js`: compara a vida de um honesto e de um corrupto, e confere se nenhum nome se repete entre os arquivos.
- `node testes/palacio.js`: confere governador, presidente e a marca do mandato.
- `node testes/resumo.js`: confere os assuntos do mês e o que a equipe resolve sozinha.
- `node testes/dinheiro.js`: confere se o extrato fecha, o fundo, a dívida e o cofre.
- `node testes/debate.js`: joga milhares de debates e mostra quem costuma ganhar.
- `node testes/partido.js`: mede quanto um partido cresce com e sem trabalho, e confere fusões e trocas de cadeira.
- `node testes/eventos.js 1/4` (até `4/4`): roda uma parte do teste de eventos; as quatro podem rodar ao mesmo tempo.
- `node testes/tentacao.js`: confere que nenhum crime está em botão e que cada proposta aparece na situação certa.
- `node testes/novidades.js`: confere decisões, crises (todos os caminhos), pessoas, família, CPI e herdeiros.
- `node testes/rotina.js`: confere as situações e os casos, e compara quem entrega com quem só aparece.
- `node testes/campanha.js`: confere a campanha e mede se jogar com estratégia vence mais do que repetir ou sortear.
- `node testes/autoria.js`: monta todas as combinações de leis próprias, leva a votação e confere os pedidos do partido.
- `node testes/trajetoria.js`: confere se o passado pesa nas eleições, a pesquisa, o rival e as escolhas que voltam.
- `node testes/cobranca.js`: confere promessas, dedicação e reação dos adversários.
- `node testes/riscos.js`: provoca cada tropeço das ações e confere textos, números e a frequência. Os riscos ficam em `RISCOS`, em `js/acoes.js`.
- `node testes/politicos.js`: confere os políticos reais nos 27 estados.
- `node testes/eventos.js`: testa todas as opções de todos os eventos.
