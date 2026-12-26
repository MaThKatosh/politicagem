// Políticos e ministros de tribunais reais do Brasil, com os cargos conquistados em 2024 e 2026. Usados só quando o país é o Brasil.
// O que eles fazem no jogo é ficção: honestidade, segredos e escândalos são sorteados a cada carreira, iguais para todos.
// Fontes (dezembro de 2026): Congresso em Foco, Câmara dos Deputados, CNN Brasil, Jovem Pan, Agência Gov e Wikipédia.
// Formato: nome/partido, em ordem de votação nos deputados
const DEPUTADOS = {
  AC: 'Socorro Neri/PP|Dr. Fábio Rueda/UNIÃO|Coronel Ulysses/UNIÃO|Pedro Longo/MDB|Roberto Duarte/REP|Zé Adriano/PP|Perpétua Almeida/PCdoB|Júnior Betão/PL',
  AL: 'Alvinho Lira/PP|Delegado Fabio Costa/PP|Luciano Amaral/PSD|Rafael Brito/MDB|Isnaldo Bulhões Jr./MDB|Daniel Barbosa/PP|Marx Beltrão/UNIÃO|Julia Nunes/PSD|Gilvan Barros/PSDB',
  AM: 'Sargento Salazar/PL|Sidney Leite/PSD|Adail Filho/MDB|Fausto Jr/UNIÃO|Amom Mandel/REP|Saullo Vianna/MDB|Joana Darc/UNIÃO|Alfredo Nascimento/PL',
  AP: 'Felipe Show/UNIÃO|Josenildo/PDT|Aline Gurgel/UNIÃO|Marcio Serrão/UNIÃO|Vinicius Gurgel/PL|Dorinaldo Malafaia/PDT|Professora Marcivânia/PCdoB|Dra. Erica/PODE',
  BA: 'Pastor Sargento Isidório/AVANTE|Antonio Brito/PSD|Neto Carletto/AVANTE|Daniel Alencar/PSD|Lucas Reis/PT|Sandro Filho/PP|Ivoneide Caetano/PT|Doutora Raissa Soares/PL|Roberta Roma/PL|Gabriel Nunes/PSD|Jorge Solla/PT|Valmir Assunção/PT|Sergio Brito/PSD|Ricardo Maia/MDB|Diego Coronel/REP|Carlos Muniz/PSDB|Afonso Florence/PT|Elmar/UNIÃO|Olivia/PCdoB|Dal Barreto/UNIÃO|Adolfo Viana/PSDB|Daniel/PCdoB|Alice Portugal/PCdoB|Ditinho Avivip/UNIÃO|Claudio Cajado/PP|Leur Lomanto Junior/UNIÃO|Maria Marighella/PT|Joseildo/PT|João Bacelar/PL|Paulo Azi/UNIÃO|Capitão Alden/PL|Manuel Rocha/UNIÃO|Léo Prates/REP|Raimundo Costa/PSD|Mario Negromonte Jr/PSB|Márcio Marinho/REP|Charles Fernandes/PSD|Elmo Vaz/AVANTE|Felix Mendonça/PDT',
  CE: 'André Fernandes/PL|Tainah Marinho/PSB|Yury do Paredão/MDB|Giordanna Mano/PRD|Domingos Neto/PSD|Robério Monteiro/PSB|Moses Rodrigues/UNIÃO|Fernando Santana/PT|Idilvan/PSB|Dr. Acilon/PSB|Matheus Noronha/PL|Fernanda Pessoa/PSD|Célio Studart/PSD|Danilo Forte/PP|Raimundo Martins/PT|Erika Amorim/REP|Aj Albuquerque/PP|Nenen Coelho/MDB|Luisa Cela/PT|Dr Jaziel/PL|Emanuel Acrizio/SD|Carmelo Neto/PL',
  DF: 'Fábio Felix/PSOL|Rafael Prudente/MDB|Alberto Fraga/PL|Thiago Manzoni/PL|Julio Cesar/REP|Izalci Lucas/PL|Agnelo Queiroz/PT|Prof. Reginaldo Veras/PV',
  ES: 'Lucas Polese/PL|Jack Rocha/PT|Dr. Bruno Resende/UNIÃO|Gilson Daniel/PODE|Da Vitória/PP|Marcelo Santos/UNIÃO|João Coser/PT|Manu/PSB|Coronel Ramalho/REP|Lucas O Federal da Direita/PL',
  GO: 'Bruno Peixoto/UNIÃO|Delegada Adriana Accorsi/PT|Fred Rodrigues/PL|Flávia Morais/MDB|Magda Mofatto/PL|Lucas do Vale/PSD|Adriano do Baldy/PP|Daniel Agrobom/PSD|Jose Nelto/UNIÃO|Lucas Calil/PRD|Célio Silveira/MDB|Major Vitor Hugo/PL|Rubens Otoni/PT|Glaustin da Fokus/PODE|Marussa Boldrin/REP|Silvye Alves/UNIÃO|Fábio Sousa/PL',
  MA: 'Pedro Lucas Fernandes/UNIÃO|Iracema Vale/MDB|Vinicius Ferro/MDB|Fabiana Vilar/PL|Aldir Junior/PL|Amanda Gentil/PP|Larissa Dp/MDB|Erlanio Xavier/PDT|Juscelino Filho/PSDB|Hildo Rocha/MDB|Mariana Carvalho/PL|Junior Lourenço/MDB|Marreca Filho/PRD|Rubens Pereira Jr/PT|Josivaldo Jp/UNIÃO|Aluisio Mendes/REP|Dr. Orlando/PL|Márcio Jerry/PCdoB',
  MG: 'Nikolas Ferreira/PL|Ana Elisa/PT|Duda Salabert/PSOL|Reginaldo Lopes/PT|Rogério Correia/PT|Pinheirinho/PP|Zé Vitor/PL|Ana Pimentel/PT|Gleide Andrade/PT|Weliton Prado/PSD|Paulo Guedes/PT|Gleidson Azevedo/REP|Pedro Rousseff/PT|Bruno Farias/REP|Miguel Ângelo/PT|Diego Andrade/PSD|Dandara/PT|Lohanna/PV|Rodrigo de Castro/UNIÃO|Delegado Marcelo Freitas/UNIÃO|Fred Costa/PRD|Bella Gonçalves/PT|Gilberto Abramo/REP|Emidinho Madeira/PL|Newton Cardoso Jr/MDB|Dimas Fabiano/PP|Padre João/PT|Luis Tibé/AVANTE|Rafael Simões/UNIÃO|Samuel Viana/UNIÃO|Eros Biondini/PL|Vinicius Diniz/PL|Leonardo Monteiro/PT|André Janones/REDE|Nely Aquino/PODE|Igor Santos/PL|Paulo Abi-ackel/PSDB|Dr. Marcos Vinicius/PL|Greyce Elias/PL|Lafayette Andrada/PL|Dr. Frederico/PL|Caporezzo/PL|Rosangela Reis/PL|Marcelo Álvaro Antônio/PL|Duarte Júnior/PSB|Fabinho Ramalho/PL|Thiago Ganem/PL|Delegada Ione/PL|Rodrigo Tavares/PL|Lincoln Portela/PL|Subtenente Gonzaga/PL|Junio Amaral/PL|Sargento Mello-casal/PL',
  MS: 'Camila Jara/PT|Marcos Pollon/PL|Rose Modesto/UNIÃO|Mara Caseiro/PL|Rodolfo Nogueira/PL|Beto Pereira/REP|Isa Marcondes/REP|Dagoberto Nogueira/PP',
  MT: 'Coronel Fernanda/PL|Professora Rosa Neide/PT|Fábio Garcia/UNIÃO|Coronel Assis/PL|Virginia Mendes/UNIÃO|Juarez Costa/REP|Thiago Boava Hey Roy/PL|Coronel Roveri/PODE',
  PA: 'Delegado Caveira/PL|Jader Filho/MDB|Dra. Alessandra Haber/PODE|Júnior Ferrari/PSD|Renilce Nicodemos/MDB|Dilvanda Faro/PT|Priante/MDB|Andréia Siqueira/PSB|Joaquim Passarinho/PL|Lu Ogawa/PP|Adriano Coelho/MDB|Antonio Doido/MDB|Cassio Andrade/MDB|Airton Faleiro/PT|Rogerio Barra/PL|Raimundo Santos/PSD|Bob Fllay/PODE',
  PB: 'Cabo Gilberto Silva/PL|Aguinaldo Ribeiro/PP|Ricardo Coutinho/PT|Murilo Galdino/REP|Hugo Motta/REP|Wilson Santiago/REP|Ruy Carneiro/PODE|Gervásio Maia/PCdoB|Wellington Roberto/PSD|Dr. Damião/UNIÃO|George Morais/PL|Pollyanna/PP',
  PE: 'Pedro Campos/PSB|Jones Manoel/PSOL|Anderson Ferreira/PL|Marcelo Gouveia/PODE|Juliana de Chaparral/UNIÃO|Silvio Costa Filho/REP|Gilson Machado/PODE|Felipe Carreras/PSB|Lula da Fonte/PP|Rosa Amorim/PT|Carlos Veras/PT|Fernando Filho/UNIÃO|Gabriel Porto/PSB|Fernando Monteiro/PSD|Eduardo Moura/NOVO|Clarissa Tércio/PP|Iza Arruda/MDB|Eliane Soares/PSB|Guilherme Uchoa Junior/PSD|Waldemar Oliveira/AVANTE|Augusto Coutinho/REP|Clodoaldo Magalhães/PV|Thiago Medina/PL|Liana Cirne/PT|Ricardo Teobaldo/PODE',
  PI: 'Georgiano/PSD|Delegado Charles/PV|Castro Neto/MDB|Zé Santana/PT|Dr. Francisco/PT|Jadyel/REP|Julio Arcoverde/PP|Marcos Aurélio/MDB|Flávio Nogueira/PT|Wilson Martins/PSD',
  PR: 'Jeffrey Chiquini/NOVO|Guilherme Kilter/NOVO|Sargento Fahur/PL|Ana Júlia/PT|Beto Preto/PSD|Zeca Dirceu/PT|Rosangela Moro/PL|Aliel Machado/PV|Renato Freitas/PT|Delegado Matheus Laiola/UNIÃO|Pedro Lupion/REP|Felipe Francischini/PODE|Carol Dartora/PT|Paranhos/PSD|Ricardo Barros/PP|Leandre/PSD|Paulo Litro/UNIÃO|Toninho Wandscheer/PP|Da Costa do Perdeu Piá/PODE|Tião Medeiros/PP|Marcelo Belinati/PP|Arilson Chiorato/PT|Vermelho/PL|Sergio Souza/MDB|Henrique Mecabô/NOVO|Luizão Goulart/PSD|Newton Bonin/REP|Delegado Francischini/PL|Ricardo Arruda/PL|Paulo Martins/NOVO',
  RJ: 'Dr. Luizinho/PP|Rick Azevedo/PSOL|Lindbergh Farias/PT|Luciano Vieira/PSDB|Altineu Cortes/PL|Marcelo Freixo/PT|Sóstenes Cavalcante/PL|Antônio Rueda/UNIÃO|Anielle Franco/PT|General Pazuello/PL|Gutemberg Reis/MDB|Soraya Santos/PL|Aureo Ribeiro/SD|Delegado Felipe Curi/PP|Talíria Petrone/PSOL|Manoela Peres/PL|Dani Cunha/PL|Daniel Soranz/PSD|Julia de Castro/PL|Elias Jabbour/PCdoB|Diogo Balieiro Diniz/PL|Renan Ferreirinha/PSD|Rafael Satiê/PL|Glauber Braga/PSOL|Renato Cozzolino/PP|Fabiano Horta/PT|Chris Tonietto/PL|Poubel/PL|Wladimir Garotinho/PL|Douglas Gomes/PL|Luiz Lima/NOVO|Pastor Henrique Vieira/PSOL|Márcio Rezende/PSD|Jandira Feghali/PCdoB|Leniel Borel/PP|Luis Carlos Gomes/REP|Marcos Tavares/PDT|Diego Quaqua/PT|Marcio Ribeiro/PSD|Thiago Gagliasso/PL|Nísia Trindade/PT|Jorge Miranda/PL|Juninho do Pneu/PSDB|Marcelo Queiroz/PSDB|Bebeto/PP|Talita Galhardo/PSDB',
  RN: 'Natália Bonavides/PT|Nina/PL|Benes Leocádio/UNIÃO|Sargento Gonçalves/PL|General Girão/PL|Dr. Bernardo/PV|João Maia/PP|Thabatta Pimenta/PV',
  RO: 'Lucio Mosquini/PL|Coronel Chrisóstomo/PL|Thiago Flores/UNIÃO|Joliane Furia/PSD|Sofia Andrade/PL|Cristiane Lopes/PODE|Maurício Carvalho/UNIÃO|Dr. Jaime Gazola/PODE',
  RR: 'Marcos Jorge/REP|Ítalo Otávio/REP|Rodrigo Mesquita/PODE|Daniel Trindade/PL|Duda Ramos/PODE|Zé Haroldo Cathedral/UNIÃO|Joner Chagas/REP|Defensor Stélio Dener/UNIÃO',
  RS: 'Maurício Marcon/PL|Fernanda Melchionna/PSOL|Giovani Cherini/PL|Rony Gabriel/PODE|Alceu Moreira/MDB|Maria do Rosário/PT|Afonso Hamm/PP|Any Ortiz/PP|Pedro Westphalen/PP|Covatti Filho/PP|Osmar Terra/PL|Daiana Santos/PCdoB|Bohn Gass/PT|Danrlei/PSD|Marcelo Moraes/PL|Denise Pessôa/PT|Lucas Redecker/PSD|Marcon/PT|Jessé Sangalli/PL|Gustavo Victorino/REP|Valdeci Oliveira/PT|Diogo Siqueira/PL|Felipe Camozzato/NOVO|Pompeo de Mattos/PDT|Carlos Gomes/REP|Juvir Costella/MDB|Bibo Nunes/PL|Perondi/PL|Busato/UNIÃO|Sergio Zambiasi/PODE|Vilmar Zanchin/MDB',
  SC: 'Julia Zanatta/PL|Ana Paula Lima/PT|Professor Pedro Uczai/PT|Jair Renan Bolsonaro/PL|Sargento Lima/PL|Pezenti/MDB|Gilson Marques/NOVO|Giovana Mondardo/PCdoB|Julio Garcia/PSD|Daniela Reinehr/PL|Zé Milton/PP|Paulinha/PODE|Zé Trovão/PL|Ricardo Guidi/PL|Daniel Freitas/PL|Geovania de Sá/REP',
  SE: 'Yandra Moura/UNIÃO|Claudio Mitidieri/PSB|João Daniel/PT|Fábio Reis/PSD|Delegada Katarina/PSD|Icaro de Valmir/REP|Capitão Samuel/UNIÃO|Gustinho Ribeiro/PP',
  SP: 'Lucas Pavanato/PL|Erika Hilton/PSOL|Sâmia Bomfim/PSOL|Kim Kataguiri/MISSÃO|Tabata Amaral/PSB|Renato Bolsonaro/PL|Sargento Nantes/PP|Delegado Palumbo/PODE|Guilherme Cortez/PSOL|Mauricio Neves/PP|Marcio Alvino/PL|Professora Luciene Cavalcante/PSOL|Ana Carolina Oliveira/PODE|Baleia Rossi/MDB|Luna Zarattini/PT|Marina Helena/NOVO|Delegado Bruno Lima/PODE|Rosana Valle/PL|Renata Abreu/PODE|Marcos Pereira/REP|Luiz Philippe de Orleans e Bragança/PL|Guilherme Piai/REP|Igor Soares/PSD|Paulo Alexandre Barbosa/PSD|Felipe Becari/PODE|Thiago Surfista/PL|Alencar Santana/PT|Capitão Augusto/PL|Jilmar Tatto/PT|Celso Russomanno/REP|Thiago dos Reis/PT|Paulo Serra/PSDB|Sidney Cruz/MDB|João Cury/MDB|Luiz Fernando Machado/PL|Arlindo Chinaglia/PT|Pastor Marco Feliciano/PL|Ney Santos/REP|Carlos Zarattini/PT|Edinho Silva/PT|Nilto Tatto/PT|Natália Boulos/PSOL|Kiko Celeguim/PT|Motta/PL|Juliana Cardoso/PT|João Paulo Cunha/PT|Rodrigo Gambale/PODE|Dra. Sandra Tadeu/PL|Enrico Misasi/MDB|Coronel Telhada/PP|Paulo Freire/PL|Marcos Neves/PSD|Jonas Donizette/PSB|Miguel Lombardi/PL|Saulo Pedroso/PSD|Altair Moraes/REP|Jefferson Campos/PL|Carlos Sampaio/PSD|Maria Rosas/REP|Mario Frias/PL|Delegado Paulo Bilynskyj/PL|Carlos Bezerra Jr./PSD|Sirlange Manga/UNIÃO|Milton Leite Filho/UNIÃO|Adriana Ventura/NOVO|Eduardo Cury/PL|Wesley Cezar Lelinho/PL|Gil Diniz/PL|Edinho Araujo/PRD|Sônia Guajajara/PSOL',
  TO: 'Professora Janad Valcari/PP|Jair Farias/UNIÃO|Lucas Campelo/REP|Ricardo Ayres/REP|Fabio Vaz/REP|Filipe Martins/PL|Sandoval Cardoso/PODE|Iratã Abreu/PSDB',
};
const SENADORES = {
  AC: 'Alan Rick/REP|Mara Rocha/REP|Marcio Bittar/PL',
  AL: 'Arthur Lira/PP|Marina JHC/PSDB|Renan Filho/MDB',
  AM: 'Eduardo Braga/MDB|Cheila Moreira/PT|Plínio Valério/PSDB',
  AP: 'Davi Alcolumbre/UNIÃO|Lucas Barreto/PSD|Rayssa Furlan/PODE',
  BA: 'Jaques Wagner/PT|Otto Alencar/PSD|Rui Costa/PT',
  CE: 'Camilo Santana/PT|Cid Gomes/PSB|Luizianne Lins/REDE',
  DF: 'Bia Kicis/PL|Damares Alves/REP|Michelle Bolsonaro/PL',
  ES: 'Evair de Melo/REP|Magno Malta/PL|Renato Casagrande/PSB',
  GO: 'Gracinha Caiado/UNIÃO|Gustavo Gayer/PL|Wilder Morais/PL',
  MA: 'André Fufuca/PP|Lahesio Bonfim/NOVO|Lourdinha Pereira/PSB',
  MG: 'Alex Diniz/PL|Domingos Sávio/PL|Marília Campos/PT',
  MS: 'Capitão Contar/PL|Reinaldo Azambuja/PL|Tereza Cristina/PP',
  MT: 'José Medeiros/PL|Mauro Mendes/UNIÃO|Wellington Fagundes/PL',
  PA: 'Beto Faro/PT|Chicão/UNIÃO|Helder Barbalho/MDB',
  PB: 'Efraim Filho/PL|João Azevêdo/PSB|Veneziano Vital do Rêgo/MDB',
  PE: 'Humberto Costa/PT|Marília Arraes/PDT|Teresa Leitão/PT',
  PI: 'Júlio César/PSD|Jussara Lima/PSD|Marcelo Castro/MDB',
  PR: 'Deltan Dallagnol/NOVO|Filipe Barros/PL|Luis Felipe Cunha/UNIÃO',
  RJ: 'Carlos Jordy/PL|Carlos Portinho/PL|Romário/',
  RN: 'Rogério Marinho/PL|Samanda de Lula/PT|Styvenson Valentim/PODE',
  RO: 'Bruno Scheid/PL|Fernando Máximo/PL|Jaime Bagattoli/PL',
  RR: 'Dr. Hiran/PP|Nicoletti/PL|Teresa Surita/MDB',
  RS: 'Hamilton Mourão/REP|Marcel van Hattem/NOVO|Sanderson/PL',
  SC: 'Carlos Bolsonaro/PL|Caroline de Toni/PL|Jorge Seif/PL',
  SE: 'Alessandro Vieira/MDB|Laércio Oliveira/PP|Rogério Carvalho/PT',
  SP: 'André do Prado/PL|Guilherme Derrite/PP|Marcos Pontes/PL',
  TO: 'Alexandre Guimarães/MDB|Eduardo Gomes/PL|Professora Dorinha Seabra/UNIÃO',
};
// governadores que tomam posse em 2027; "!" marca quem já está no segundo mandato seguido
const GOVERNADORES = { AC: 'Mailza Assis/PP!', AL: 'JHC/PSDB', AM: 'Omar Aziz/PSD', AP: 'Dr. Furlan/PSD', BA: 'Jerônimo Rodrigues/PT!', CE: 'Elmano de Freitas/PT!', DF: 'Celina Leão/PP!', ES: 'Lorenzo Pazolini/REP', GO: 'Daniel Vilela/MDB!', MA: 'Eduardo Braide/PSD', MG: 'Cleitinho Azevedo/REP', MS: 'Eduardo Riedel/PP!', MT: 'Otaviano Pivetta/REP!', PA: 'Dr. Daniel Santos/PODE', PB: 'Lucas Ribeiro/PP!', PE: 'Raquel Lyra/PSD!', PI: 'Rafael Fonteles/PT!', PR: 'Sergio Moro/PL', RJ: 'Douglas Ruas/PL', RN: 'Cadu Xavier/PT', RO: 'Marcos Rogério/PL', RR: 'Arthur Henrique/PL', RS: 'Luciano Zucco/PL', SC: 'Jorginho Mello/PL!', SE: 'Fábio Mitidieri/PSD!', SP: 'Tarcísio de Freitas/REP!', TO: 'Vicentinho Júnior/PSDB' };
// quem disputou o governo em 2026 e perdeu: nomes fortes para as próximas eleições
const RIVAIS_GOV = { AC: 'Alan Rick/REP', AL: 'Renan Filho/MDB', AM: 'Professora Maria do Carmo/PL', AP: 'Clécio/', BA: 'ACM Neto/UNIÃO', CE: 'Ciro Gomes/PSDB', DF: 'Leandro Grass/PT', ES: 'Ricardo Ferraço/MDB', GO: 'Wilder Morais/PL', MA: 'Orleans Brandão/MDB', MG: 'Patrus Ananias/PT', MS: 'Fábio Trad/PT', MT: 'Wellington Fagundes/PL', PA: 'Hana Ghassan/MDB', PB: 'Efraim Filho/PL', PE: 'João Campos/PSB', PI: 'Joel Rodrigues/PP', PR: 'Sandro Alex/PSD', RJ: 'Eduardo Paes/PSD', RN: 'Allyson Bezerra/UNIÃO', RO: 'Adailton Fúria/PSD', RR: 'Soldado Sampaio/REP', RS: 'Juliana Brizola/PDT', SC: 'Gelson Merísio/PSB', SE: 'Valmir de Francisquinho/REP', SP: 'Fernando Haddad/PT', TO: 'Professora Dorinha Seabra/UNIÃO' };
const PREFEITOS = { 'Rio Branco': 'Alysson Bestene/PP', 'Maceió': 'Rodrigo Cunha/PODE', 'Macapá': 'Pedro DaLua/UNIÃO', 'Manaus': 'Renato Junior/AVANTE', 'Salvador': 'Bruno Reis/UNIÃO!', 'Fortaleza': 'Evandro Leitão/PT', 'Vitória': 'Cris Samorini/PP', 'Goiânia': 'Sandro Mabel/UNIÃO', 'São Luís': 'Esmênia Miranda/PSD', 'Cuiabá': 'Abilio Brunini/PL', 'Campo Grande': 'Adriane Lopes/PP!', 'Belo Horizonte': 'Álvaro Damião/UNIÃO', 'Belém': 'Igor Normando/PSDB', 'João Pessoa': 'Leo Bezerra/PSDB', 'Curitiba': 'Eduardo Pimentel/PSD', 'Recife': 'Victor Marques/PCdoB', 'Teresina': 'Silvio Mendes/UNIÃO', 'Rio de Janeiro': 'Eduardo Cavaliere/PSD', 'Natal': 'Paulinho Freire/UNIÃO', 'Porto Alegre': 'Sebastião Melo/MDB!', 'Porto Velho': 'Léo Moraes/PODE', 'Boa Vista': 'Marcelo Zeitoune/PL', 'Florianópolis': 'Topázio Neto/PODE!', 'São Paulo': 'Ricardo Nunes/MDB!', 'Aracaju': 'Emília Corrêa/REP', 'Palmas': 'Eduardo Siqueira Campos/PODE' };
const DIRIGENTES = { MDB: 'Baleia Rossi', PT: 'Edinho Silva', PP: 'Ciro Nogueira', PRD: 'Marcus Vinícius Neskau', PSDB: 'Aécio Neves', PDT: 'Carlos Lupi', 'UNIÃO': 'Antônio Rueda', PL: 'Valdemar Costa Neto', PODE: 'Renata Abreu', PSB: 'João Campos', REP: 'Marcos Pereira', PSD: 'Gilberto Kassab', CID: 'Roberto Freire', PCdoB: 'Luciana Santos', SD: 'Eurípedes Júnior', PV: 'José Luiz Penna', PSOL: 'Paula Coradi', AVANTE: 'Luis Tibé', MOBILIZA: 'Antonio Massarollo', AGIR: 'Daniel Tourinho', DC: 'João Caldas', PRTB: 'Leonardo Avalanche', NOVO: 'Eduardo Ribeiro', REDE: 'Paulo Lamac', DEMOCRATA: 'Suêd Haidar', 'MISSÃO': 'Renan Santos', UP: 'Léo Péricles', PSTU: 'Zé Maria', PCB: 'Edmilson Costa', PCO: 'Rui Costa Pimenta' };
const MINISTROS = [['Camilo Santana', 'PT', 'Casa Civil'], ['Gleisi Hoffmann', 'PT', 'Desenvolvimento Social'], ['Rui Costa', 'PT', 'Minas e Energia'], ['Guilherme Boulos', 'PT', 'Secretaria-Geral'], ['Geraldo Alckmin', 'PSB', 'vice-presidência e Segurança Pública'], ['Alexandre Padilha', 'PT', 'Saúde'], ['Luiz Marinho', 'PT', 'Trabalho'], ['Reginaldo Lopes', 'PT', 'Comunicação Social'], ['Benedita da Silva', 'PT', 'Pessoa Idosa'], ['Jack Rocha', 'PT', 'Igualdade Racial']];
// nomes nacionais por partido, na ordem em que o partido os lançaria à Presidência
const PRESIDENCIAVEIS = { PT: ['Fernando Haddad', 'Camilo Santana', 'Rui Costa', 'Gleisi Hoffmann'], PL: ['Flávio Bolsonaro', 'Michelle Bolsonaro', 'Rogério Marinho'], REP: ['Tarcísio de Freitas', 'Cleitinho Azevedo'], PSD: ['Ronaldo Caiado', 'Ratinho Júnior', 'Eduardo Leite'], NOVO: ['Romeu Zema', 'Deltan Dallagnol'], 'MISSÃO': ['Renan Santos', 'Kim Kataguiri'], AVANTE: ['Augusto Cury'], PSB: ['Geraldo Alckmin', 'João Campos'], 'UNIÃO': ['ACM Neto', 'Mauro Mendes'], PP: ['Tereza Cristina', 'Ciro Nogueira'], MDB: ['Renan Filho', 'Helder Barbalho'], PSOL: ['Erika Hilton', 'Sâmia Bomfim'], PSDB: ['Ciro Gomes', 'Aécio Neves'], PDT: ['Juliana Brizola', 'Carlos Lupi'], REDE: ['Marina Silva'], PODE: ['Renata Abreu', 'Styvenson Valentim'] };

// tribunais superiores (dezembro de 2026; havia uma cadeira vaga no STF e três no STJ)
const STF = ['Gilmar Mendes', 'Cármen Lúcia', 'Dias Toffoli', 'Luiz Fux', 'Edson Fachin', 'Alexandre de Moraes', 'Nunes Marques', 'André Mendonça', 'Cristiano Zanin', 'Flávio Dino'];
const STJ = ['Francisco Falcão', 'Nancy Andrighi', 'João Otávio de Noronha', 'Humberto Martins', 'Maria Thereza de Assis Moura', 'Herman Benjamin', 'Luis Felipe Salomão', 'Mauro Campbell Marques', 'Benedito Gonçalves', 'Raul Araújo', 'Isabel Gallotti', 'Antonio Carlos Ferreira', 'Ricardo Villas Bôas Cueva', 'Sebastião Reis Júnior', 'Marco Aurélio Bellizze', 'Sérgio Kukina', 'Moura Ribeiro', 'Regina Helena Costa', 'Rogerio Schietti Cruz', 'Gurgel de Faria', 'Reynaldo Soares da Fonseca', 'Ribeiro Dantas', 'Joel Ilan Paciornik', 'Messod Azulay Neto', 'Paulo Sérgio Domingues', 'Teodoro Silva Santos', 'Afrânio Vilela', 'Daniela Teixeira', 'Marluce Caldas', 'Carlos Pires Brandão'];

const comReais = () => G.pais === 'br';
const lerNome = (x, papel, uf) => { const [n, p] = x.replace('!', '').split('/'); return { n, p: p || null, papel, uf, fimCiclo: x.endsWith('!') }; };
const listaUF = (t, uf, papel) => (t[uf] || '').split('|').filter(Boolean).map(x => lerNome(x, `${{ 'Câmara': 'Câmara dos Deputados', Senado: 'Senado Federal' }[papel] || papel} (${uf})`, uf));
const siglaUF = () => UFS[G.uf || G.ent.estado?.nome]?.[0];
// uma pessoa real vira personagem do jogo; g fica vazio e os textos evitam flexionar
const real = (r, o = {}) => { const velho = G.pessoas?.find(x => x.real && x.n === r.n); return { ...pessoa({ ...(velho ? { hon: velho.hon, comp: velho.comp, rel: velho.rel } : {}), real: true, n: r.n, p: r.p, papel: r.papel, ...(r.fimCiclo ? { fimCiclo: true } : {}), ...o }), g: '' }; };
const ocupado = n => n === G.p.n || NIVEIS.some(k => G.chefe[k]?.n === n) || !!G.camp?.adv?.some(a => a.n === n);
// nomes reais de um partido para um cargo, do mais ao menos conhecido
function nomesReais(p, nivel, cargo) {
  if (!comReais()) return nivel === 'nacao' && cargo === 'presidente' ? politicosDe(p).filter(x => !ocupado(x.n) && !G.pessoas.some(y => y.real && y.n === x.n && y.p !== p)) : [];
  const uf = siglaUF(), dep = listaUF(DEPUTADOS, uf, 'Câmara').filter(x => x.p === p), sen = listaUF(SENADORES, uf, 'Senado').filter(x => x.p === p); let l = [];
  if (nivel === 'nacao' && !['depfed', 'senador'].includes(cargo)) l = [...(PRESIDENCIAVEIS[p] || []), DIRIGENTES[p]].filter(Boolean).map(n => ({ n, p, papel: 'Liderança nacional' }));
  else if (cargo === 'governador') l = [...listaUF(RIVAIS_GOV, uf, 'Ex-candidatura ao governo').filter(x => x.p === p), ...sen, ...dep.slice(0, 4)];
  else if (cargo === 'senador') l = [...sen, ...dep.slice(0, 4)];
  else if (cargo === 'depfed') l = dep;
  else if (cargo === 'prefeito' && PREFEITOS[G.ent.cidade?.nome]) l = dep.slice(0, 6);
  // quem mudou de partido durante a carreira não volta ao antigo
  return l.filter((x, i) => l.findIndex(y => y.n === x.n) === i && !ocupado(x.n) && !G.pessoas.some(y => y.real && y.n === x.n && y.p !== p));
}
function politico(p, nivel, cargo, o = {}) {
  const l = nomesReais(p, nivel, cargo); if (!l.length) return pessoa({ p, ...o });
  return real(l[Math.min(l.length - 1, Math.floor(Math.abs(normal()) * 1.1))], { ...o, p });
}
// governo e gente influente no começo da carreira
function chefeReal(nivel) {
  const uf = siglaUF(), r = nivel === 'nacao' ? { n: 'Lula', p: 'PT', papel: 'Presidência', fimCiclo: true } : nivel === 'estado' ? listaUF(GOVERNADORES, uf, 'Governo')[0] : PREFEITOS[G.ent.cidade.nome] && UFS[G.uf][5][0] === G.ent.cidade.nome ? lerNome(PREFEITOS[G.ent.cidade.nome], 'Prefeitura') : null;
  return r && r.n !== G.p.n ? real(r, { aprov: ri(42, 56), rel: G.p.partido === r.p ? 60 : ri(30, 50) }) : novoChefe(nivel);
}
function gentReal() {
  const uf = siglaUF(), dep = listaUF(DEPUTADOS, uf, 'Câmara'), l = [], por = (r, a, b) => { if (r && !ocupado(r.n) && !l.some(x => x.n === r.n)) l.push(real(r, { poder: ri(a, b) })); };
  if (G.p.partido) por({ n: DIRIGENTES[G.p.partido], p: G.p.partido, papel: 'Direção nacional do partido' }, 45, 75);
  listaUF(SENADORES, uf, 'Senado').forEach(r => por(r, 55, 85));
  por({ n: 'Hugo Motta', p: 'REP', papel: 'Câmara dos Deputados (PB)' }, 65, 90); por({ n: 'Davi Alcolumbre', p: 'UNIÃO', papel: 'Senado Federal (AP)' }, 65, 90);
  dep.filter(x => x.p === G.p.partido).slice(0, 2).forEach(r => por(r, 30, 65)); dep.slice(0, 2).forEach(r => por(r, 35, 70));
  const ms = [...MINISTROS]; for (let i = 0; i < 3; i++) { const [n, p, t] = ms.splice(ri(0, ms.length - 1), 1)[0]; por({ n, p, papel: `Ministério: ${t}` }, 50, 80); }
  for (const p of ['PL', 'PSD', 'REP', 'NOVO']) por({ n: PRESIDENCIAVEIS[p][0], p, papel: 'Liderança nacional' }, 50, 85);
  const stf = [...STF]; for (let i = 0; i < 2; i++) { const n = stf.splice(ri(0, stf.length - 1), 1)[0]; l.push(real({ n, p: null, papel: 'Supremo Tribunal Federal' }, { poder: ri(70, 92), toga: true })); }
  l.push(real({ n: esc(STJ), p: null, papel: 'Superior Tribunal de Justiça' }, { poder: ri(55, 78), toga: true }));
  por({ n: 'Jair Bolsonaro', p: 'PL', papel: 'Ex-presidente' }, 60, 85);
  return l;
}
// quem chega ao governo muda de papel na lista de gente influente, e volta ao antigo quando sai
function atualizarPapeis() {
  const chefia = comReais() ? 'Presidência' : 'Chefia do governo';
  for (const x of G.pessoas) if (x.real) { const n = NIVEIS.find(k => G.chefe[k]?.real && G.chefe[k].n === x.n); x.papel0 ??= x.papel; x.papel = n ? { cidade: 'Prefeitura', estado: 'Governo estadual', nacao: chefia }[n] : x.papel0; }
}
// onde você é julgado, pelo cargo que tem quando a investigação abre: STF, STJ, Tribunal de Justiça ou primeira instância
function foro() {
  const q = G.proc; if (!comReais() || !q || q.pol || G.regime !== 'democracia') return null;
  if (!q.foro) { const c = meuCargo(), t = !c ? null : c.nivel === 'nacao' ? 'STF' : c.id === 'governador' ? 'STJ' : c.id === 'prefeito' || c.id === 'depest' ? 'TJ' : null; q.foro = { t, r: t === 'STF' ? esc(STF) : t === 'STJ' ? esc(STJ) : null }; }
  return q.foro;
}
const ondeJulga = () => { const f = foro(); return !f ? 'O tribunal' : f.t === 'TJ' ? 'O Tribunal de Justiça' : f.t ? `O ${f.t}` : 'O juiz da primeira instância'; };
const relatoria = () => { const f = foro(); return f?.r ? ` A relatoria no ${f.t} é de ${f.r}.` : ''; };
// deputado federal qualquer, para assinar projetos
const autorReal = () => { const uf = esc(Object.keys(DEPUTADOS)), x = esc(listaUF(DEPUTADOS, uf, 'Câmara')); return x.n === G.p.n ? pessoa({}) : { n: `${x.n} (${x.p}-${uf})` }; };
const indicadoReal = p => { const l = G.cargo && meuNivel() !== 'nacao' ? listaUF(DEPUTADOS, siglaUF(), 'Câmara') : [...MINISTROS.map(m => ({ n: m[0], p: m[1], papel: 'Ministério' })), ...Object.keys(DEPUTADOS).flatMap(u => [...listaUF(SENADORES, u, 'Senado'), ...listaUF(DEPUTADOS, u, 'Câmara')])]; const m = l.filter(x => x.p === p && !ocupado(x.n) && !Object.values(G.gab).some(y => y.n === x.n)); return m.length ? real(esc(m), { comp: ri(20, 75) }) : null; };
const bancadaReal = () => { const r = {}; for (const u in DEPUTADOS) for (const x of listaUF(DEPUTADOS, u, '')) r[x.p] = (r[x.p] || 0) + 1; return r; };
