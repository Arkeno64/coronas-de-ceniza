// Casas rivales de la IA para el ranking (Emiliano 2026-12-22). Se carga solo al abrir el ranking.
// Son personajes del juego, no jugadores: van siempre con la marca IA, sin número de puesto, sin premios
// y sin sumarse a ninguna cifra de jugadores. No se guardan en la base: el puntaje sale de una cuenta fija
// por casa y semana, así todos ven lo mismo.
// Formato de cada línea: Nombre|historia en español|English story|história em português
(function () {
  const RAW = {
    aldric: `Belmare|Guardan la llave de una puerta de Valcorona que ya nadie recuerda dónde está.|They keep the key to a gate in Valcorona that nobody can find anymore.|Guardam a chave de um portão de Valcorona que ninguém mais sabe onde fica.
Corvane|Su abuelo cargó solo en Cien Hogueras. El caballo volvió; él también, a pie.|Their grandfather charged alone at the Hundred Bonfires. The horse came back; so did he, on foot.|O avô atacou sozinho nas Cem Fogueiras. O cavalo voltou; ele também, a pé.
Dorvell|Pagan sus deudas en trigo y sus ofensas en acero.|They pay their debts in wheat and their insults in steel.|Pagam as dívidas em trigo e as ofensas em aço.
Estermont|Sirvieron la mesa de Aldemar IV la noche en que enfermó, y nadie les cree.|They served Aldemar IV's table the night he fell ill, and nobody believes them.|Serviram a mesa de Aldemar IV na noite em que ele adoeceu, e ninguém acredita neles.
Falkenor|Crían halcones que solo obedecen a las mujeres de la casa.|They breed falcons that obey only the women of the house.|Criam falcões que só obedecem às mulheres da casa.
Gaudric|Perdieron su castillo a los dados y lo recuperaron con el mismo par.|They lost their castle at dice and won it back with the same pair.|Perderam o castelo nos dados e o recuperaram com o mesmo par.
Hartmoor|Vigilan la vieja cerca de Kethar y cada año encuentran un poste menos.|They watch the old Kethar fence, and every year one more post is missing.|Vigiam a velha cerca de Kethar e a cada ano falta mais um poste.
Isenward|Tienen un juramento escrito para cada ocasión, incluso para romper otros.|They have a written oath for every occasion, even for breaking the others.|Têm um juramento escrito para cada ocasião, até para quebrar os outros.
Jorlane|Campesinos hasta que un rey perdido durmió en su granero.|They were farmers until a lost king slept in their barn.|Eram camponeses até que um rei perdido dormiu no celeiro deles.
Kestrane|Su torre es la más alta de las Marcas porque la del vecino era alta.|Their tower is the tallest in the Marches because the neighbor's was tall.|A torre deles é a mais alta das Marcas porque a do vizinho era alta.
Lorwick|Enseñan a sus hijos a montar antes que a caminar.|They teach their children to ride before they can walk.|Ensinam os filhos a cavalgar antes de andar.
Merrowin|Llevan tres inviernos de luto por el rey y ya no saben cómo dejarlo.|They have mourned the king for three winters and no longer know how to stop.|Estão de luto pelo rei há três invernos e já não sabem como parar.
Norvane|Su escudo tiene una mancha que juran que es vino.|There is a stain on their shield that they swear is wine.|O escudo deles tem uma mancha que juram ser vinho.
Osmere|Dieron cuatro mariscales a la corona y ninguno murió en su cama.|They gave the crown four marshals, and none died in bed.|Deram quatro marechais à coroa, e nenhum morreu na cama.
Pellimar|Copian a mano cada tratado, por si el original se quema.|They copy every treaty by hand, in case the original burns.|Copiam cada tratado à mão, caso o original queime.
Quillane|Heraldos de oficio: saben el nombre de todos y el secreto de la mitad.|Heralds by trade: they know everyone's name and half of their secrets.|Arautos de ofício: sabem o nome de todos e o segredo da metade.
Ravenholt|Alimentan a los cuervos del campo de batalla y los cuervos les avisan.|They feed the battlefield crows, and the crows warn them.|Alimentam os corvos do campo de batalha, e os corvos os avisam.
Sommerane|Celebran la cosecha tan fuerte que una vez espantaron a un ejército.|They celebrate the harvest so loudly that they once scared off an army.|Festejam a colheita tão alto que uma vez espantaram um exército.
Tarrowby|Construyeron un puente y cobran peaje hasta a sus primos.|They built a bridge and charge a toll even to their cousins.|Construíram uma ponte e cobram pedágio até dos primos.
Ulverane|Descienden de un escudero que se puso la armadura equivocada y ganó.|They descend from a squire who put on the wrong armor and won.|Descendem de um escudeiro que vestiu a armadura errada e venceu.
Vaudrey|Nunca atacan de noche. Lo consideran de mala educación.|They never attack at night. They consider it bad manners.|Nunca atacam à noite. Consideram falta de educação.
Westerlyn|Reclaman el trono por una boda de hace seis generaciones.|They claim the throne through a wedding six generations ago.|Reivindicam o trono por um casamento de seis gerações atrás.
Yarrowmont|Sus boticarios curaron la peste del vado y se quedaron con el vado.|Their apothecaries cured the plague at the ford and kept the ford.|Seus boticários curaram a peste do vau e ficaram com o vau.
Ashcombe|Su aldea quedó del lado malo de la ceniza y la recuperaron casa por casa.|Their village ended up on the wrong side of the ash; they took it back house by house.|A aldeia ficou do lado ruim da cinza, e eles a retomaram casa por casa.
Brightmoor|Encienden un faro en plena llanura para los jinetes perdidos.|They light a beacon in the middle of the plain for lost riders.|Acendem um farol no meio da planície para os cavaleiros perdidos.
Celdane|Bordan en su estandarte cada victoria, y ya arrastra por el suelo.|They stitch every victory onto their banner, and it now drags on the ground.|Bordam cada vitória no estandarte, que já arrasta no chão.
Dunmarrow|Custodian un grano de sal que, según dicen, es el del primer juramento.|They guard a grain of salt said to be the one from the first oath.|Guardam um grão de sal que dizem ser o do primeiro juramento.`,
    varn: `Agravane|Secaron un pantano entero y todavía sueñan con el agua.|They drained an entire swamp and still dream of the water.|Secaram um pântano inteiro e ainda sonham com a água.
Bracken|Marchan con botas prestadas y vuelven con botas nuevas.|They march in borrowed boots and come home in new ones.|Marcham com botas emprestadas e voltam com botas novas.
Cardomar|Su jabalí de guerra se llama Paciencia, y no la tiene.|Their war boar is called Patience, and has none.|O javali de guerra deles se chama Paciência, e não tem nenhuma.
Drummond Vega|Tocan el tambor antes de cada batalla para dar tiempo a rendirse.|They beat the drum before every battle to leave time for surrender.|Tocam o tambor antes de cada batalha para dar tempo de rendição.
Eskarne|Se arrodillaron ante Aldric una vez, y tienen la fecha marcada.|They knelt to Aldric once, and they have the date marked.|Ajoelharam-se diante de Aldric uma vez, e têm a data marcada.
Fenwarren|Sus campos dan dos cosechas; la segunda es de huesos de troll.|Their fields give two harvests; the second is troll bones.|Seus campos dão duas colheitas; a segunda é de ossos de troll.
Grimwade|Cruzaron Grumvald a pie y ninguno cuenta lo que vio.|They crossed Grumvald on foot, and none of them say what they saw.|Atravessaram Grumvald a pé, e nenhum conta o que viu.
Hollister|Molineros enriquecidos: su harina alimentó a los dos bandos.|Millers who grew rich: their flour fed both sides.|Moleiros enriquecidos: sua farinha alimentou os dois lados.
Ironmere|Hunden sus espadas en el lago al firmar la paz. El lago está lleno.|They sink their swords in the lake when they sign a peace. The lake is full.|Afundam as espadas no lago ao assinar a paz. O lago está cheio.
Jarrowen|El primogénito hereda la casa; el segundo hereda la guerra.|The firstborn inherits the house; the second inherits the war.|O primogênito herda a casa; o segundo herda a guerra.
Kerrigold|Apuestan a todo y casi siempre a sí mismos.|They bet on everything, and nearly always on themselves.|Apostam em tudo, e quase sempre em si mesmos.
Lodebar|Desviaron un río para no compartirlo.|They diverted a river so they would not have to share it.|Desviaram um rio para não ter que dividi-lo.
Mordaine|Guardan rencor en un libro, con índice.|They keep their grudges in a book, with an index.|Guardam os rancores em um livro, com índice.
Nettlemere|Plantan ortigas alrededor del castillo y las llaman foso.|They plant nettles around the castle and call it a moat.|Plantam urtigas ao redor do castelo e chamam de fosso.
Orrindale|Un troll les perdonó la vida, y mandan pan al pantano cada invierno.|A troll spared their lives, and they send bread to the swamp every winter.|Um troll poupou a vida deles, e todo inverno mandam pão ao pântano.
Pikestaff|Inventaron una formación que solo ellos entienden.|They invented a formation that only they understand.|Inventaram uma formação que só eles entendem.
Quarrel|Tienen tres versiones de cada pleito y las tres les dan la razón.|They have three versions of every dispute, and all three prove them right.|Têm três versões de cada disputa, e as três lhes dão razão.
Redwyne|Su vino tinto firmó más alianzas que sus embajadores.|Their red wine has sealed more alliances than their envoys.|O vinho tinto deles selou mais alianças que os embaixadores.
Skarholt|Abren sus puertas a los desertores y no hacen preguntas.|They open their gates to deserters and ask no questions.|Abrem os portões aos desertores e não fazem perguntas.
Thornebury|Resistieron un sitio de dos años comiendo solo cebolla.|They held out through a two-year siege eating nothing but onions.|Resistiram a um cerco de dois anos comendo só cebola.
Umberlow|Perdieron el nombre en una guerra y se pusieron el del enemigo.|They lost their name in a war and took the enemy's.|Perderam o nome em uma guerra e adotaram o do inimigo.
Varkesh|Domadores de jabalíes, con pocas manos completas en la familia.|Boar tamers, with few complete hands left in the family.|Domadores de javalis, com poucas mãos inteiras na família.
Wexmoor|Cavan túneles bajo castillos ajenos por si algún día los visitan.|They dig tunnels under other people's castles in case they ever visit.|Cavam túneis sob castelos alheios, caso um dia façam uma visita.
Bramblecross|Su puente cayó tres veces y siempre con el enemigo encima.|Their bridge has fallen three times, always with the enemy on it.|A ponte deles caiu três vezes, sempre com o inimigo em cima.
Coldacre|Labraron tierra que nadie quería y ahora la quieren todos.|They plowed land nobody wanted, and now everyone wants it.|Lavraram uma terra que ninguém queria, e agora todos querem.
Dagmarsh|Conocen los caminos del pantano y cobran por decir cuál no hunde.|They know the swamp paths and charge to say which one won't sink.|Conhecem os caminhos do pântano e cobram para dizer qual não afunda.
Eastrow|Cumplen cien años de lealtad y ninguno de entusiasmo.|They have a hundred years of loyalty and not one of enthusiasm.|Completam cem anos de lealdade e nenhum de entusiasmo.`,
    thalyr: `Aelindor|Tardan un año en decidir una guerra y una mañana en ganarla.|They take a year to decide on a war and a morning to win it.|Levam um ano para decidir uma guerra e uma manhã para vencê-la.
Brethil|Su arco más viejo se cortó antes de que existiera Valcorona.|Their oldest bow was cut before Valcorona existed.|Seu arco mais antigo foi cortado antes de Valcorona existir.
Caladwen|Una de sus ancianas cuenta la Primera Ceniza en primera persona.|One of their elders tells the First Ash in the first person.|Uma de suas anciãs conta a Primeira Cinza em primeira pessoa.
Daerlin|Graban una marca en un árbol por cada promesa que otros rompen.|They carve a mark on a tree for every promise others break.|Gravam uma marca em uma árvore por cada promessa que outros quebram.
Elarion|Mandan flechas sin punta como primer aviso. Solo hay un aviso.|They send blunt arrows as a first warning. There is only one warning.|Mandam flechas sem ponta como primeiro aviso. Só há um aviso.
Faelwyn|Hablan con la niebla de Silvaren y aseguran que contesta.|They talk to the Silvaren mist and claim it answers.|Falam com a névoa de Silvaren e garantem que ela responde.
Galadhen|Ningún hacha entró en su valle en trescientos años.|No axe has entered their valley in three hundred years.|Nenhum machado entrou em seu vale em trezentos anos.
Haldoren|Cazan de noche, sin luna y sin errar.|They hunt at night, with no moon and no misses.|Caçam à noite, sem lua e sem errar.
Ithilwe|Estudian venenos para probar que el rey murió de uno.|They study poisons to prove that the king died of one.|Estudam venenos para provar que o rei morreu de um.
Jaelis|Adoptaron a un niño humano y hoy es su general.|They adopted a human child, who is now their general.|Adotaram uma criança humana, que hoje é seu general.
Kaelthir|Sus ciervos eligen al jinete, y rechazaron a dos príncipes.|Their stags choose the rider, and have turned down two princes.|Seus cervos escolhem o cavaleiro, e já recusaram dois príncipes.
Laurethil|Escriben la historia en hojas y cada otoño vuelven a empezar.|They write history on leaves and start again every autumn.|Escrevem a história em folhas e recomeçam a cada outono.
Mirelas|Nadie vio nunca su castillo, y ellos no lo aclaran.|Nobody has ever seen their castle, and they won't explain.|Ninguém nunca viu o castelo deles, e eles não explicam.
Naerys|Cantan antes de disparar. El enemigo suele quedarse a escuchar.|They sing before they shoot. The enemy tends to stay and listen.|Cantam antes de atirar. O inimigo costuma ficar para ouvir.
Orodel|Guardan silencio desde la muerte de Aldemar; solo hablan en el consejo.|They have kept silent since Aldemar died, speaking only in council.|Guardam silêncio desde a morte de Aldemar; só falam no conselho.
Pelothien|Plantaron un bosque para esconder un camino y perdieron el camino.|They planted a forest to hide a road and lost the road.|Plantaram um bosque para esconder um caminho e perderam o caminho.
Quelanor|Prestaron una flecha en Cien Hogueras y siguen esperando que la devuelvan.|They lent an arrow at the Hundred Bonfires and are still waiting to get it back.|Emprestaram uma flecha nas Cem Fogueiras e ainda esperam a devolução.
Rhovaniel|Leen huellas de tres días como si fueran cartas.|They read three-day-old tracks as if they were letters.|Leem rastros de três dias como se fossem cartas.
Silmaren|Visten de gris todo el año, y en otoño desaparecen.|They wear gray all year, and in autumn they vanish.|Vestem cinza o ano todo, e no outono desaparecem.
Tathariel|Curan a los heridos de ambos lados y recuerdan todas las caras.|They heal the wounded of both sides and remember every face.|Curam os feridos dos dois lados e lembram de todos os rostos.
Ulmendil|Su árbol fundador está vivo y tiene voto en la familia.|Their founding tree is alive and has a vote in the family.|A árvore fundadora está viva e tem voto na família.
Vaelora|Rechazaron una corona porque pesaba más que un arco.|They refused a crown because it weighed more than a bow.|Recusaram uma coroa porque pesava mais que um arco.
Wynthal|Sus exploradores vieron la ceniza moverse antes que nadie.|Their scouts saw the ash move before anyone else.|Seus batedores viram a cinza se mover antes de todos.
Yavandir|Reparten semillas entre los vencidos, para que no guarden rencor.|They give seeds to the defeated, so they won't hold a grudge.|Distribuem sementes aos vencidos, para que não guardem rancor.
Zelithar|Exiliados del consejo por decir la verdad en voz alta.|Exiled from the council for telling the truth out loud.|Exilados do conselho por dizer a verdade em voz alta.
Ithrane|Entrenan con los ojos vendados y discuten del mismo modo.|They train blindfolded and argue the same way.|Treinam de olhos vendados e discutem do mesmo jeito.`,
    eldwen: `Alderwin|Venden madera de sauce que, según ellos, no arde. Casi nunca arde.|They sell willow wood that, they say, does not burn. It almost never does.|Vendem madeira de salgueiro que, segundo eles, não queima. Quase nunca queima.
Briarlea|Firmaron la paz con todos sus vecinos y duermen con el arco al lado.|They made peace with all their neighbors and sleep beside their bows.|Fizeram a paz com todos os vizinhos e dormem com o arco ao lado.
Cirwen|Dejan miel en la ventana para las hadas y nunca les falta suerte.|They leave honey on the sill for the fairies and never lack for luck.|Deixam mel na janela para as fadas e nunca lhes falta sorte.
Dellamar|Navegan ríos que no figuran en ningún mapa.|They sail rivers that appear on no map.|Navegam rios que não aparecem em nenhum mapa.
Elmarie|Una vez cambiaron un castillo por un puente, y salieron ganando.|They once traded a castle for a bridge, and came out ahead.|Uma vez trocaram um castelo por uma ponte, e saíram ganhando.
Fernhollow|Sus casas cuelgan de los árboles y bajan solo para comerciar.|Their houses hang from the trees, and they come down only to trade.|Suas casas pendem das árvores, e só descem para negociar.
Glimmermere|Pescan de noche con faroles y a veces pescan secretos.|They fish at night with lanterns and sometimes catch secrets.|Pescam à noite com lanternas e às vezes pescam segredos.
Hazelorn|Tallan un juguete por cada niño que huye de la guerra.|They carve a toy for every child who flees the war.|Entalham um brinquedo para cada criança que foge da guerra.
Irisden|Tiñen telas de un azul que nadie logró copiar.|They dye cloth a blue nobody has managed to copy.|Tingem tecidos de um azul que ninguém conseguiu copiar.
Junivere|Cada invierno invitan a cenar a su peor enemigo.|Every winter they invite their worst enemy to dinner.|Todo inverno convidam seu pior inimigo para jantar.
Kelmora|Saben qué heredero susurran las hadas, y no piensan decirlo.|They know which heir the fairies whisper about, and do not plan to say.|Sabem de qual herdeiro as fadas sussurram, e não pretendem contar.
Lindorel|Bajaron los brazos en una batalla y el río peleó por ellos.|They lowered their arms in a battle and the river fought for them.|Baixaram as armas em uma batalha e o rio lutou por eles.
Mosswyn|Van tan despacio a la guerra que a veces llegan a la paz.|They go to war so slowly that they sometimes arrive at the peace.|Vão tão devagar à guerra que às vezes chegam na paz.
Nymeral|Dicen tener sangre de hada. Brumalia no confirma ni desmiente.|They claim fairy blood. Brumalia neither confirms nor denies it.|Dizem ter sangue de fada. Brumalia não confirma nem desmente.
Oakenrill|Midieron el reino a pasos y se quedaron con lo que sobraba.|They measured the kingdom in steps and kept what was left over.|Mediram o reino em passos e ficaram com o que sobrou.
Petalwyn|Sus jardines esconden la mejor armería del sur.|Their gardens hide the finest armory in the south.|Seus jardins escondem o melhor arsenal do sul.
Quenrith|Llevan la cuenta de los árboles talados y mandan la factura.|They keep count of the felled trees and send the bill.|Contam as árvores derrubadas e mandam a conta.
Rosmere|Perdieron una guerra por una rosa y volverían a hacerlo.|They lost a war over a rose and would do it again.|Perderam uma guerra por uma rosa e fariam de novo.
Sallowbrook|Sus barcazas llevan grano de ida y espías de vuelta.|Their barges carry grain on the way out and spies on the way back.|Suas barcaças levam grãos na ida e espiões na volta.
Tansywell|Boticarios del sauce: curan la fiebre y a veces la provocan.|Willow apothecaries: they cure fever, and sometimes cause it.|Boticários do salgueiro: curam a febre e às vezes a provocam.
Undermere|Mudaron su aldea al centro del lago para no pagar impuestos.|They moved their village to the middle of the lake to avoid taxes.|Mudaram a aldeia para o meio do lago para não pagar impostos.
Vesperlyn|Cierran sus tratos al atardecer, cuando nadie ve bien la letra chica.|They close their deals at dusk, when nobody can read the fine print.|Fecham negócios ao entardecer, quando ninguém lê as letras miúdas.
Willowmarch|Dos primas gobiernan juntas y no se hablan desde hace diez años.|Two cousins rule together and have not spoken for ten years.|Duas primas governam juntas e não se falam há dez anos.
Yewdale|Sus arqueros practican con manzanas y comen muy bien.|Their archers practice on apples and eat very well.|Seus arqueiros treinam com maçãs e comem muito bem.
Amberlyn|Encontraron ámbar con una chispa de ceniza dentro, y todavía late.|They found amber with a spark of ash inside, and it still pulses.|Encontraram âmbar com uma faísca de cinza dentro, e ainda pulsa.
Brookhaven|Refugiaron a tres reyes caídos y cobraron alquiler a los tres.|They sheltered three fallen kings and charged all three rent.|Abrigaram três reis caídos e cobraram aluguel dos três.`,
    khardun: `Angrund|Su puerta mide veinte codos y la llave la carga un burro.|Their gate is twenty cubits tall, and a donkey carries the key.|O portão deles tem vinte côvados, e um burro carrega a chave.
Barakzul|Cavaron tan hondo que oyeron roncar a la montaña.|They dug so deep that they heard the mountain snore.|Cavaram tão fundo que ouviram a montanha roncar.
Cragfist|Resuelven las herencias a puñetazos, con árbitro.|They settle inheritances with fists and a referee.|Resolvem as heranças a socos, com árbitro.
Dolgrim|Jamás abandonaron una muralla, ni siquiera las que ya no existen.|They never abandoned a wall, not even the ones that no longer exist.|Nunca abandonaram uma muralha, nem mesmo as que já não existem.
Eberstone|Prestan dinero a los reyes y guardan sus coronas de garantía.|They lend money to kings and keep their crowns as collateral.|Emprestam dinheiro aos reis e guardam suas coroas como garantia.
Furnheim|Su cerveza fermenta nueve años; sus venganzas, diez.|Their beer ferments for nine years; their revenge, ten.|Sua cerveja fermenta nove anos; suas vinganças, dez.
Gorrundar|Un gigante de Hrimgard puso la primera piedra de su casa y quiere cobrarla.|A giant of Hrimgard laid the first stone of their home and wants payment.|Um gigante de Hrimgard pôs a primeira pedra da casa e quer receber por ela.
Hammerdeep|Golpean el yunque a medianoche para que la montaña sepa que siguen ahí.|They strike the anvil at midnight so the mountain knows they are still there.|Batem na bigorna à meia-noite para a montanha saber que ainda estão ali.
Irkanzar|Tallan los nombres de sus muertos en el techo, para que todos miren arriba.|They carve the names of their dead on the ceiling, so everyone looks up.|Entalham os nomes dos mortos no teto, para que todos olhem para cima.
Jorgrund|Perdieron una batalla hace ochenta años y siguen discutiendo de quién fue la culpa.|They lost a battle eighty years ago and still argue about whose fault it was.|Perderam uma batalha há oitenta anos e ainda discutem de quem foi a culpa.
Kazgrim|Su barba más larga tiene escudero propio.|Their longest beard has a squire of its own.|A barba mais longa da família tem escudeiro próprio.
Lodestar|Encontraron una piedra que siempre señala al norte, donde no hay nada bueno.|They found a stone that always points north, where nothing good is.|Encontraram uma pedra que sempre aponta para o norte, onde não há nada de bom.
Murgath|Sellaron una mina por algo que vieron, y la vigilan por turnos.|They sealed a mine because of something they saw, and guard it in shifts.|Selaram uma mina por algo que viram, e a vigiam em turnos.
Nordrak|Bajan del monte una vez al año, y el valle entero cierra las ventanas.|They come down the mountain once a year, and the whole valley shuts its windows.|Descem da montanha uma vez por ano, e o vale inteiro fecha as janelas.
Oredelve|Pagaron un rescate con oro falso y todavía se ríen.|They paid a ransom in fake gold and are still laughing.|Pagaram um resgate com ouro falso e ainda estão rindo.
Pyrekeld|Mantienen encendida una de las cien hogueras de Valcorona.|They keep one of the hundred bonfires of Valcorona burning.|Mantêm acesa uma das cem fogueiras de Valcorona.
Runehall|Saben leer las runas viejas y se niegan a decir qué anuncian.|They can read the old runes and refuse to say what they foretell.|Sabem ler as runas antigas e se recusam a dizer o que anunciam.
Stoutmar|Sus sitios duran lo que dura el queso.|Their sieges last as long as the cheese does.|Seus cercos duram enquanto durar o queijo.
Thrumgar|Se comunican de valle en valle con cuernos y con insultos.|They communicate from valley to valley with horns and insults.|Comunicam-se de vale em vale com trompas e insultos.
Uldrakin|Nunca cierran un trato sin romper antes una jarra.|They never close a deal without breaking a mug first.|Nunca fecham um negócio sem antes quebrar uma caneca.
Vondrak|Excavaron un salón para mil invitados y nunca invitaron a nadie.|They carved a hall for a thousand guests and never invited anyone.|Escavaram um salão para mil convidados e nunca convidaram ninguém.
Wulfgrat|Comparten la cueva con lobos y nadie sabe quién manda.|They share the cave with wolves, and nobody knows who is in charge.|Dividem a caverna com lobos, e ninguém sabe quem manda.
Ysgard Kol|Cruzaron el glaciar para pedir perdón a los gigantes. No los recibieron.|They crossed the glacier to ask the giants' forgiveness. They were not received.|Atravessaram a geleira para pedir perdão aos gigantes. Não foram recebidos.
Zarkund|Cuentan las piedras de su muralla cada noche. Falta una.|They count the stones of their wall every night. One is missing.|Contam as pedras da muralha toda noite. Falta uma.
Brondehelm|Heredan el mismo casco desde hace siete generaciones, con las mismas abolladuras.|They have passed down the same helmet for seven generations, dents included.|Herdam o mesmo elmo há sete gerações, com os mesmos amassados.
Deepcairn|Entierran sus tesoros con mapas falsos para divertirse.|They bury their treasure with false maps, for fun.|Enterram seus tesouros com mapas falsos, por diversão.`,
    durnhal: `Ashanvil|Forjan con brasas de la propia ceniza, contra todos los consejos.|They forge with embers from the ash itself, against all advice.|Forjam com brasas da própria cinza, contra todos os conselhos.
Brazgul|Su martillo mayor pesa tanto que nadie lo robó nunca.|Their great hammer is so heavy that nobody has ever stolen it.|O martelo maior deles pesa tanto que ninguém jamais o roubou.
Cindermaw|Vieron caer la primera torre frente a Umbral y levantaron dos.|They saw the first tower fall to Umbral and built two.|Viram cair a primeira torre diante de Umbral e ergueram duas.
Duskhammer|Trabajan de noche porque de día vigilan la frontera.|They work at night because by day they watch the border.|Trabalham à noite porque de dia vigiam a fronteira.
Embergard|Una chispa de su forja encendió una guerra. Pidieron disculpas.|A spark from their forge lit a war. They apologized.|Uma faísca da forja acendeu uma guerra. Pediram desculpas.
Forgewyn|Ponen el nombre del enemigo en la espada, por cortesía.|They put the enemy's name on the sword, out of courtesy.|Gravam o nome do inimigo na espada, por cortesia.
Gravelbane|Escuchan a los gnomos bajo el suelo y golpean tres veces para saludar.|They hear the gnomes under the floor and knock three times to say hello.|Ouvem os gnomos sob o chão e batem três vezes para cumprimentar.
Holdfast|Su lema tiene una sola palabra, y ya la están diciendo.|Their motto is a single word, and you just read it.|O lema deles é uma palavra só, e é o próprio nome.
Ironvale|Venden armas a todos y armaduras solo a los amigos.|They sell weapons to everyone and armor only to friends.|Vendem armas a todos e armaduras só aos amigos.
Jotrek|Un herrero de la casa vio la llave del Cerrojo y la dibujó de memoria. Mal.|A smith of the house saw the Lock's key and drew it from memory. Badly.|Um ferreiro da casa viu a chave do Ferrolho e a desenhou de memória. Mal.
Kilnmoor|Hornean pan y espadas en el mismo horno.|They bake bread and swords in the same oven.|Assam pão e espadas no mesmo forno.
Lavarund|Construyeron su salón junto a un volcán porque la leña es cara.|They built their hall beside a volcano because firewood is expensive.|Construíram o salão ao lado de um vulcão porque a lenha é cara.
Morgrat|Cada viuda de la casa recibe un hacha y un voto.|Every widow of the house receives an axe and a vote.|Cada viúva da casa recebe um machado e um voto.
Nailbrand|Hicieron los clavos de todos los barcos de Myrr y aún no les pagaron.|They made the nails for every ship in Myrr and still have not been paid.|Fizeram os pregos de todos os navios de Myrr e ainda não receberam.
Oxhelm|Entraron en combate con un buey y salieron con dos.|They went into battle with one ox and came out with two.|Entraram em combate com um boi e saíram com dois.
Pickarren|Encontraron una galería gnoma con las luces todavía encendidas.|They found a gnome gallery with the lights still on.|Encontraram uma galeria gnoma com as luzes ainda acesas.
Quernstone|Muelen piedra, grano y paciencia.|They grind stone, grain and patience.|Moem pedra, grãos e paciência.
Rustmantle|Llevan la armadura oxidada a propósito: dicen que asusta más.|They wear rusty armor on purpose: they say it is scarier.|Usam armadura enferrujada de propósito: dizem que assusta mais.
Slagmount|Levantaron una muralla con las sobras de la fundición.|They raised a wall out of foundry leftovers.|Ergueram uma muralha com as sobras da fundição.
Tongrim|Sus aprendices tardan veinte años en tocar el oro.|Their apprentices wait twenty years before touching gold.|Seus aprendizes levam vinte anos para tocar no ouro.
Urngard|Guardan ceniza en urnas y la pesan cada mes. Pesa más.|They keep ash in urns and weigh it every month. It gets heavier.|Guardam cinza em urnas e a pesam todo mês. Está mais pesada.
Vulkarn|Prometieron acabar con Umbral antes de afeitarse. Van por la segunda generación.|They swore to finish Umbral before shaving. They are on the second generation.|Prometeram acabar com Umbral antes de se barbear. Já estão na segunda geração.
Whetstone|Afilan la espada en la mesa mientras negocian.|They sharpen their swords at the table while negotiating.|Afiam a espada à mesa enquanto negociam.
Yoremead|Cuentan la misma historia cada noche y nadie se atreve a corregirla.|They tell the same story every night, and nobody dares correct it.|Contam a mesma história toda noite, e ninguém se atreve a corrigir.
Bellowmar|El fuelle de su forja se oye a tres valles de distancia.|Their forge bellows can be heard three valleys away.|O fole da forja deles se ouve a três vales de distância.
Coalhart|Dieron su última carretilla de carbón a un pueblo helado, y el pueblo los sigue.|They gave their last cart of coal to a freezing town, and the town follows them.|Deram o último carrinho de carvão a uma aldeia congelada, e a aldeia os segue.`,
    myrr: `Amaranto|Su fortuna empezó con una perla y terminó con una flota.|Their fortune began with a pearl and ended up as a fleet.|Sua fortuna começou com uma pérola e virou uma frota.
Bellacosta|Venden mapas del tesoro y siguen de lejos a quien los compra.|They sell treasure maps and follow the buyer from a distance.|Vendem mapas do tesouro e seguem de longe quem os compra.
Corsaro|Cambian de bandera según el viento, y tienen cuarenta.|They change flags with the wind, and own forty.|Trocam de bandeira conforme o vento, e têm quarenta.
Dorantis|Aseguran barcos contra piratas y también son los piratas.|They insure ships against pirates, and they are also the pirates.|Fazem seguro de navios contra piratas e também são os piratas.
Esmerald|Pusieron precio al trono y nadie les dijo que era caro.|They put a price on the throne, and nobody told them it was high.|Puseram preço no trono, e ninguém disse que era caro.
Fiorenza|Sus banquetes duran tres días; las cuentas, tres años.|Their banquets last three days; the bills, three years.|Seus banquetes duram três dias; as contas, três anos.
Galvanti|Un abuelo vendió la misma isla a cuatro príncipes.|A grandfather sold the same island to four princes.|Um avô vendeu a mesma ilha a quatro príncipes.
Halcione|Leen el cielo mejor que los contratos.|They read the sky better than contracts.|Leem o céu melhor do que os contratos.
Imperia|Tienen un palco en el puerto para ver llegar sus ganancias.|They keep a box at the harbor to watch their profits come in.|Têm um camarote no porto para ver seus lucros chegarem.
Jacaranda|Trajeron una flor de ultramar y ahora huele a ella media ciudad.|They brought a flower from overseas, and now half the city smells of it.|Trouxeram uma flor de além-mar, e agora meia cidade tem seu perfume.
Lucarno|Sus faroles guían a los barcos al puerto, casi siempre.|Their lanterns guide ships to port, almost always.|Suas lanternas guiam os navios ao porto, quase sempre.
Marchetti Sal|Controlan la sal, y sin sal no hay juramento que valga.|They control the salt, and without salt no oath counts.|Controlam o sal, e sem sal nenhum juramento vale.
Nerolina|Devolvieron una perla a Nerath y desde entonces no pierden un barco.|They returned a pearl to Nerath and have not lost a ship since.|Devolveram uma pérola a Nerath e desde então não perdem um navio.
Oltremar|Vieron tierra más allá del mapa y no se la contaron a nadie gratis.|They saw land beyond the map and told no one for free.|Viram terra além do mapa e não contaram de graça a ninguém.
Portavento|Apuestan en las tormentas y casi siempre aciertan.|They bet on storms and are nearly always right.|Apostam nas tempestades e quase sempre acertam.
Quintavalle|El quinto hijo siempre se escapa al mar, y siempre vuelve rico.|The fifth child always runs away to sea, and always returns rich.|O quinto filho sempre foge para o mar, e sempre volta rico.
Rivamonte|Compraron una guerra perdida y la revendieron ganada.|They bought a lost war and resold it won.|Compraram uma guerra perdida e a revenderam vencida.
Serravento|Sus velas moradas se ven a un día de distancia, por vanidad.|Their purple sails can be seen a day away, out of vanity.|Suas velas roxas são vistas a um dia de distância, por vaidade.
Tramontana|Cruzaron el paso del norte en invierno por una apuesta de tres monedas.|They crossed the northern pass in winter over a three-coin bet.|Cruzaram o passo do norte no inverno por uma aposta de três moedas.
Umbertine|Nunca mienten en un contrato: solo lo escriben muy pequeño.|They never lie in a contract: they just write it very small.|Nunca mentem em um contrato: só escrevem bem pequeno.
Valperla|La abuela dirige la casa desde un sillón y nadie la vio dormir.|The grandmother runs the house from an armchair, and nobody has seen her sleep.|A avó comanda a casa de uma poltrona, e ninguém a viu dormir.
Zafirel|Pagan a los poetas para que hablen bien de ellos y a los demás para que callen.|They pay poets to speak well of them and everyone else to keep quiet.|Pagam os poetas para falar bem deles e os demais para calar.
Argentara|Acuñaron una moneda propia y ahora la aceptan sus enemigos.|They minted their own coin, and now their enemies accept it.|Cunharam a própria moeda, e agora seus inimigos a aceitam.
Brisamar|Perdieron todo en un naufragio menos el buen humor.|They lost everything in a shipwreck except their good humor.|Perderam tudo em um naufrágio, menos o bom humor.
Castellmar|Su castillo está en un muelle, y con marea alta es un barco.|Their castle sits on a pier, and at high tide it is a ship.|O castelo deles fica em um cais, e na maré alta é um navio.
Doradel|Doraron el casco de su nave y la hundió el peso.|They gilded their ship's hull, and the weight sank it.|Douraram o casco do navio, e o peso o afundou.`,
    saltmar: `Anchorage|Echaron el ancla en una isla por una noche y ya van cien años.|They dropped anchor at an island for one night, a hundred years ago.|Lançaram âncora em uma ilha por uma noite, e já faz cem anos.
Barnacle|Su barco es tan viejo que ya casi todo es percebes.|Their ship is so old that it is mostly barnacles by now.|O navio deles é tão velho que já é quase todo de cracas.
Crestfall|Surfearon una ola gigante hasta el patio de un castillo enemigo.|They rode a giant wave into the courtyard of an enemy castle.|Pegaram uma onda gigante até o pátio de um castelo inimigo.
Driftwyn|Construyen con madera de naufragios y conocen el nombre de cada barco.|They build with shipwreck timber and know every ship's name.|Constroem com madeira de naufrágios e sabem o nome de cada navio.
Ebbtide|Atacan con la bajamar, cuando el enemigo no puede zarpar.|They attack at low tide, when the enemy cannot set sail.|Atacam na maré baixa, quando o inimigo não pode zarpar.
Foamgard|Bautizan a sus hijos en alta mar y con mal tiempo.|They baptize their children on the high seas, in bad weather.|Batizam os filhos em alto-mar e com mau tempo.
Gullrock|Las gaviotas de su isla roban sombreros y ellos los venden.|The gulls of their island steal hats, and they sell them.|As gaivotas da ilha roubam chapéus, e eles os vendem.
Harrowsea|Vieron al leviatán dos veces y las dos les guiñó un ojo.|They have seen the leviathan twice, and both times it winked.|Viram o leviatã duas vezes, e nas duas ele piscou para eles.
Islemoor|Tienen una isla por hijo y siguen buscando islas.|They have one island per child and are still looking for islands.|Têm uma ilha por filho e continuam procurando ilhas.
Jettison|Tiran la carga antes que a un marinero. Por eso son pobres y queridos.|They throw the cargo overboard before a sailor. That is why they are poor and loved.|Jogam a carga ao mar antes de um marinheiro. Por isso são pobres e queridos.
Kelpwarden|Cultivan algas y aseguran que saben bien.|They farm seaweed and insist it tastes good.|Cultivam algas e garantem que são gostosas.
Lanternreef|Encienden luces en los arrecifes para salvar barcos, y algunos les dejan propina.|They light lamps on the reefs to save ships, and some leave a tip.|Acendem luzes nos recifes para salvar navios, e alguns deixam gorjeta.
Mistral|Navegan sin mapa porque el abuelo lo usó para envolver pescado.|They sail without a map because grandfather used it to wrap fish.|Navegam sem mapa porque o avô o usou para embrulhar peixe.
Northswell|Remaron hasta el hielo y volvieron con un oso.|They rowed to the ice and came back with a bear.|Remaram até o gelo e voltaram com um urso.
Oarbreaker|Rompen un remo cuando prometen no volver a rendirse.|They break an oar when they swear never to surrender again.|Quebram um remo quando prometem nunca mais se render.
Pearlhook|Una tritona les enseñó a bucear y les prohibió contar dónde.|A merwoman taught them to dive and forbade them to say where.|Uma tritã os ensinou a mergulhar e os proibiu de contar onde.
Quayside|Nacieron en un muelle y todavía no pagaron el amarre.|They were born on a dock and still have not paid the mooring fee.|Nasceram em um cais e ainda não pagaram a atracação.
Riptide|Pelean de espaldas al mar porque confían más en él que en nadie.|They fight with their backs to the sea because they trust it more than anyone.|Lutam de costas para o mar porque confiam mais nele do que em qualquer um.
Stormhaven|Abren el puerto en las tormentas, incluso a sus enemigos.|They open their harbor in storms, even to their enemies.|Abrem o porto nas tempestades, até para os inimigos.
Tidewatch|Anotan cada marea desde hace un siglo. La última no encaja.|They have logged every tide for a century. The latest one doesn't fit.|Anotam cada maré há um século. A última não se encaixa.
Undertow|Nadie los ve acercarse: solo se nota que falta un barco.|Nobody sees them coming: you just notice a ship is missing.|Ninguém os vê chegar: só se nota que falta um navio.
Vastreef|Conocen un paso entre los arrecifes y llevan la cuenta de quién no.|They know a passage through the reefs and keep count of those who don't.|Conhecem uma passagem entre os recifes e contam quem não conhece.
Wavecrest|Eligen capitán a quien cocina mejor.|They choose the best cook as captain.|Escolhem como capitão quem cozinha melhor.
Brinehold|Conservan todo en sal: el pescado, las cartas y los rencores.|They preserve everything in salt: fish, letters and grudges.|Conservam tudo em sal: o peixe, as cartas e os rancores.
Corallis|Se casan siempre en la playa, y siempre llueve.|They always marry on the beach, and it always rains.|Sempre se casam na praia, e sempre chove.
Deepmoor|Bajaron una soga para medir el fondo y algo la ató.|They lowered a rope to measure the bottom, and something tied it.|Desceram uma corda para medir o fundo, e algo a amarrou.`
  };
  const TOTAL = 210; // jugadores + casas: por cada jugador que termina una partida se retira una casa
  const WEEKS = 12;  // el puntaje de una casa es la suma de sus últimas 12 semanas
  const LI = window.LANG === 'en' ? 2 : window.LANG === 'pt' ? 3 : 1;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ h >>> 16) >>> 0; };
  const rnd = s => hash(s) / 4294967296;

  const ALL = [];
  for (const realm in RAW) for (const l of RAW[realm].split('\n')) { const c = l.split('|'); ALL.push({ id: c[0], realm, story: c[LI] || c[1] }); }
  // orden fijo mezclado: reparte la fuerza entre los reinos y decide quién se retira primero
  ALL.sort((a, b) => hash('orden' + a.id) - hash('orden' + b.id));
  // fuerza = puntos medios por semana: muchas casas chicas, pocas grandes (de ~3 a ~110)
  ALL.map((h, i) => [rnd('fuerza' + h.id), h]).sort((a, b) => a[0] - b[0]).forEach(([, h], i) => { h.pow = 3 * Math.pow(37, i / (ALL.length - 1)); });

  // semanas de lunes a domingo, en hora de Argentina como el resto del ranking (el día 0 de Unix fue jueves)
  const dayOf = t => Math.floor((t - 3 * 3600e3) / 864e5), weekOf = d => Math.floor((d + 3) / 7);
  const gain = (h, w) => Math.max(1, Math.round(h.pow * (0.35 + 1.3 * rnd(h.id + ':' + w))));
  function points(h, view, now) {
    const w = weekOf(dayOf(now)); let from = w - WEEKS + 1;
    if (view === 'season_leaderboard') { const d = new Date(now - 3 * 3600e3); from = weekOf(Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 864e5)); }
    let s = 0; for (let i = from; i <= w; i++) s += gain(h, i); return s;
  }

  // escudo propio: esmalte, partición y figura salen del nombre
  const COL = { aldric: '#2a4e8c', varn: '#922c2c', thalyr: '#3d6b46', eldwen: '#2f7f74', khardun: '#6b5a48', durnhal: '#a4562a', myrr: '#763884', saltmar: '#2b7391' };
  const ALT = ['#e8dcc0', '#d9a441', '#2a2420', '#b9bcc2'];
  const PART = ['', 'M12 1H22V13Q22 21 12 26Z', 'M2 1H22V11H2Z', 'M2 1H22L2 21Z', 'M9 1H15V25L12 26L9 25Z', 'M2 9H22V15H2Z', 'M2 18L12 8L22 18V23L12 13L2 23Z', 'M2 1H12V12H2ZM12 12H22Q22 21 12 26Z'];
  const FIG = ['M12 6l1.8 4 4.2.4-3.2 2.8 1 4.2L12 15.2 8.200 17.400l1-4.200L6 10.400l4.200-.4z', 'M10.700 6h2.600v4.700H18v2.600h-4.700V19h-2.600v-5.700H6v-2.600h4.700z', 'M12 6l5 6.500-5 6.500-5-6.500z', 'M6.500 17V9l3 3L12 7l2.500 5 3-3v8z', 'M7 7h2v2h2V7h2v2h2V7h2v11H7z', 'M14.500 6.500a6 6 0 1 0 0 11.500 7 7 0 0 1 0-11.500z', 'M12 5.500l2 9h2.500v1.700h-3.600V19h-1.800v-2.800H7.500v-1.700H10z', 'M12 6a6 6 0 1 0 .01 0zm0 3a3 3 0 1 1-.01 0z'];
  const lum = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
  function crest(h) {
    const k = hash('escudo' + h.id), a = COL[h.realm], b = ALT[k % 4], part = PART[(k >>> 3) % PART.length];
    const f = !part || lum(b) < 90 ? '#f0d9a0' : '#1d1610';
    return `<svg class="hcrest" viewBox="0 0 24 28" aria-hidden="true"><path fill="${a}" d="M2 1H22V13Q22 21 12 26Q2 21 2 13Z"/><path fill="${b}" d="${part || 'M0 0'}"/><path fill="${f}" stroke="${f === '#1d1610' ? '#f0d9a0' : '#1d1610'}" stroke-width=".7" d="${FIG[(k >>> 7) % FIG.length]}"/><path fill="none" stroke="#c99a45" stroke-width="1.4" d="M2 1H22V13Q22 21 12 26Q2 21 2 13Z"/></svg>`;
  }

  // players = jugadores reales con alguna partida terminada
  window.CASAS = {
    list(view, players, now) {
      now = now || Date.now(); const w = weekOf(dayOf(now));
      return ALL.slice(0, Math.max(0, TOTAL - (players || 0))).map(h => ({ ai: 1, id: h.id, realm: h.realm, story: h.story, score: points(h, view, now), week: gain(h, w) })).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
    },
    crest
  };
})();
