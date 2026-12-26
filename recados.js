'use strict';
/* Recados e chat de cada rádio. Tudo inventado: pessoas, perfis e conversas são fictícios.
   Em `chat`: papo (conversa solta), som (música nova, usa {m} e {a}), ad (comercial), dona (a locução), volta (resposta ao ouvinte). */
const COMUNIDADE={
 boleto:{
  recados:[
   ['@dorme.no.beat','Acordou no refrão de outra música','Achei que era uma faixa de quarenta minutos. Era a geladeira.'],
   ['@segunda.via','Já imprimiu, já perdeu','Coloco baixinho para abrir a fatura. A fatura continua alta.'],
   ['@cafe.requentado','Terceira xícara da mesma garrafa','O chiado do disco me acalma. O do meu notebook, não.'],
   ['@foco.em.nada','Usa técnica de produtividade para o cochilo','Vinte e cinco minutos de foco, cinco de pausa. Estou na pausa desde quinta.'],
   ['@parcela.12.de.10','Matemática não é o forte','Dona Lurdes falou “respira” e eu respirei. Ela cobrou.'],
   ['@home.office.no.sofa','Câmera desligada por motivos estéticos','Meu gato dormiu, meu filho dormiu, a reunião dormiu. Obrigado, rádio.'],
   ['@limite.emocional','Também estourado','É a trilha perfeita para olhar pela janela como quem tem um plano.']],
  chat:{
   papo:['alguém mais fingindo que está no trabalho?','abri o app do banco sem querer, me abracem','essa batida tem o ritmo exato do meu desânimo','meu gato ronrona no mesmo tempo da música','estou nos “só mais cinco minutos” desde as duas','o café acabou. a tarefa, não','paguei um boleto hoje. nasceram dois','quem está estudando levanta a mão. a outra segura o celular','a janela está aberta e eu também estou indo embora','meu chefe entrou no chat? disfarça','fiz uma planilha para organizar as outras planilhas','hoje eu rendi muito: rendi à preguiça','o vizinho está ouvindo a mesma rádio, ou é a parede que é fina','vou dormir cedo hoje. disse isso ontem às três','débito automático é o único que lembra de mim','se eu fechar o olho é para sentir melhor o grave'],
   som:['“{m}” chegou na hora certa. já o meu salário…','{a} entende o meu cansaço','anotando “{m}” no verso da conta de luz','“{m}” tem cheiro de café e prazo vencido','essa do {a} dá para dormir em qualquer posição'],
   ad:['o comercial me ofereceu dinheiro. foi o meu sonho mais curto','{a}? já caí nessa e indiquei para um amigo','abaixa que o anúncio acordou o gato'],
   dona:['Boa noite, meus devedores. Ninguém sai antes do refrão.','Anotei o nome de quem está cochilando.','Quem elogiar a música ganha um dia de carência.','Aqui o juro é composto e a batida também.'],
   volta:['{v} falou tudo e ainda não venceu','{v} chegou agora? puxa uma almofada','{v} concordo, mas com sono','anotado, {v}. na mesma folha das dívidas','{v}, você digita bem para quem está trabalhando','{v} li isso no ritmo da música e ficou bonito']}},
 gratiluz:{
  recados:[
   ['@cha.de.sumico','Some e chama de retiro','Ouvi descalça na grama. Era grama sintética, mas a intenção era orgânica.'],
   ['@vela.aromatica','Cheira a lavanda e a prejuízo','Acendi sete velas para entrar no clima. O clima entrou no seguro da casa.'],
   ['@silencio.interior','Tem um grupo só para isso','A rádio me ensinou a escutar. Agora escuto a obra do vizinho com muito amor.'],
   ['@horta.na.sacada','Colheu um manjericão em 2022','Toco violão para as plantas. A samambaia pediu transferência.'],
   ['@mantra.do.pix','Repete a chave até acreditar','Mestra Clara disse para eu deixar ir. Deixei. Era o último ônibus.'],
   ['@yoga.de.pijama','Invertida só no sofá','Fiz a postura da criança e a criança pediu a postura de volta.'],
   ['@sol.em.libra','Lua no cheque especial','Chorei, sorri e agradeci. Tudo antes de achar vaga no estacionamento.']],
  chat:{
   papo:['bom dia para quem já agradeceu hoje. agradeçam de novo','estou em paz, só não me liguem','meu incenso apagou e levou a energia junto','respirei fundo e engasguei com o chá','alguém tem um cristal para internet lenta?','estou vivendo o agora, porque o depois tem conta','fiz meditação guiada e errei o caminho','minha planta está mais zen do que eu. acho que morreu','larguei o açúcar. ele está bem, eu não','violão assim dá vontade de ter uma varanda','perdoei todo mundo hoje. amanhã eu reviso a lista','a lua está linda, o aluguel também está nas alturas','tirei os sapatos para ouvir melhor','hoje só aceito energia boa e boleto baixo','abracei uma árvore e ela pediu espaço','meu terapeuta me indicou a rádio e desligou o telefone'],
   som:['“{m}” me fez abraçar o travesseiro','{a} toca e o meu ombro desce sozinho','coloquei “{m}” para a samambaia. ela reagiu','“{m}” é praticamente um chá','que dedilhado, {a}. perdoei até o síndico'],
   ad:['respeitem o intervalo, ele também está em processo','{a} falou direto com a minha criança interior. ela pediu desconto','agradeço ao comercial por ser breve'],
   dona:['Inspirem. Soltem. Quem não soltou, paga multa.','Sinto uma energia linda neste chat. E um pouco de fritura.','Gratidão a quem está em silêncio. Aos demais, também, com esforço.','Hoje o mantra é: “eu não preciso responder agora”.'],
   volta:['{v} que luz. diminui um pouco','{v} sinto que você precisava dizer isso','{v} acolho a sua mensagem e devolvo um abraço','gratidão, {v}. é o que tem para hoje','{v} isso foi o seu eu superior ou o corretor?','{v} chega mais, a roda é grande e a fogueira é proibida']}},
 tetano:{
  recados:[
   ['@tres.acordes','Conhece dois','Toquei junto o programa inteiro. O condomínio marcou assembleia.'],
   ['@fio.desencapado','Conserta com fita e fé','Meu rádio deu choque no refrão. Achei que fazia parte do arranjo.'],
   ['@bis.sem.publico','Pediu para si mesmo','Pulei tão alto que hoje sou o vizinho de cima e o de baixo.'],
   ['@camiseta.preta','Tem doze, todas iguais','Kid Ferrugem disse “aumenta”. O alto-falante disse “chega”.'],
   ['@baqueta.emprestada','Nunca devolveu','Fiz bateria no painel do carro. O airbag aplaudiu.'],
   ['@afinado.por.acaso','Aconteceu uma vez','Montei uma banda por causa desta rádio. Desmontei por causa do baixista.'],
   ['@vacina.em.dia','A única responsável do grupo','Vim pelo indie, fiquei pelo perigo elétrico.']],
  chat:{
   papo:['AUMENTA','o síndico já interfonou, estamos no caminho certo','procuro baterista. e bateria','minha guitarra só tem quatro cordas, mas tem atitude','quem mais está fazendo solo no cabo da vassoura?','o vizinho bateu na parede e entrou no tempo','ensaio hoje na garagem. tragam a garagem','alguém achou uma palheta? é a verde. ou a outra verde','minha banda acabou antes do nome','senti um choque. de emoção ou do microfone','rouco desde ontem e nem cantei','meu amplificador está com cheiro de carreira solo','se tiver refrão eu grito, se não tiver eu grito também','a fita isolante é o quinto integrante','troquei de roupa: tirei a camiseta preta e pus a camiseta preta','quem disse que o rock morreu não conhece a minha instalação elétrica'],
   som:['“{m}” BATE DEMAIS','{a} deveria tocar na minha garagem. cabem três pessoas','esse refrão de “{m}” vai morar na minha cabeça sem pagar aluguel','já aprendi “{m}” inteira no ar-condicionado','quem é {a} e por que eu não estou na banda?'],
   ad:['{a} patrocina o meu próximo acidente','comercial com volume de show, eu respeito','vou aproveitar o intervalo para trocar o fusível'],
   dona:['Fala, galera! Se sentir cheiro de queimado, é o show.','Quem está sem fio terra levanta a mão. Devagar.','Toquei essa no ensaio. A luz da rua apagou.','Aumenta aí, mas não encosta em nada de metal.'],
   volta:['{v} ISSO','{v} está na banda. qual instrumento? não importa','{v} gritou por escrito, respeito','alguém dá um microfone para {v}. um seco','{v} vou usar isso de letra, créditos nunca','{v} o síndico leu e não gostou']}},
 marginal:{
  recados:[
   ['@seta.ligada','Desde o mês passado','Dei três voltas no quarteirão para a música acabar. Já estou na sétima.'],
   ['@gps.recalculando','Também na vida pessoal','A rádio disse “siga em frente”. Era uma rua sem saída, mas com ótimo grave.'],
   ['@posto.24h','Conhece todos os frentistas','O sintetizador entrou junto com a luz da reserva. Coisa de cinema.'],
   ['@insulfilm.da.alma','Não se vê nada por dentro','Otávio Neblina falou da chuva e choveu. Agora falem de dinheiro.'],
   ['@faixa.da.esquerda','Devagar e convicta','Ouvi parada no semáforo. Abriu, fechou, abriu, fechou. Valeu cada buzina.'],
   ['@carona.sem.rumo','Só foi para acompanhar','Entrei no carro errado, mas estava tocando a rádio certa. Fiquei.'],
   ['@neblina.baixa','Farol alto, autoestima baixa','Dancei house na praça de pedágio. A cancela dançou também.']],
  chat:{
   papo:['parado no posto, digitando com o carro desligado','a cidade está vazia e eu também, mas com estilo','passei do meu prédio de propósito','quem mais só sai de casa pela trilha sonora?','essa hora o semáforo pisca no ritmo','o banco do carona está ouvindo comigo. não tem ninguém nele','café de posto e sintetizador: jantar completo','minha rua fica melhor com grave','coloquei óculos escuros à noite. bati no portão','o frentista perguntou se eu estava bem. respondi com um solo','estacionei longe para a música durar','chuva no vidro, neon na poça, multa no correio','nunca fui a essa boate, mas já estou com saudade','o elevador do meu prédio merecia essa trilha','quatro da manhã é o meu horário comercial','dirigi até o fim da avenida. era a garagem'],
   som:['“{m}” pede túnel','{a} deixou a minha cozinha com cara de pista','“{m}” com a luz apagada é outra coisa','começou “{m}” e o meu abajur virou neon','{a} fez isso pensando em mim no posto, certeza'],
   ad:['{a} me ganhou na primeira frase e me perdeu no preço','intervalo é o pedágio da madrugada','até o comercial tem farol de neblina'],
   dona:['Boa noite, passageiros. O destino é opcional.','Vejo uma luz no fim do túnel. É a do painel.','Quem estiver dirigindo larga o chat. A música eu seguro.','A noite é longa. A vaga é que é apertada.'],
   volta:['{v} essa eu li com reverb','{v} encosta aí, tem café','{v} falou bonito, parece placa de estrada','boa, {v}. segue o fluxo','{v} a madrugada concorda com você','{v} mandou essa e sumiu na neblina']}}
};
ESTACOES.forEach(e=>Object.assign(e,{chat:COMUNIDADE[e.id].chat,recados:[...COMUNIDADE[e.id].recados,...e.recados]}));
