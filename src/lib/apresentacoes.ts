import type { Cor } from "./placar";

/**
 * O que é cada abertura, em palavras próprias do Guia. Só ideias gerais: os números saem dos dados (textoDaAbertura.ts).
 * `lado` é quem escolhe a abertura (na Alapin, as brancas); sem ele, a página junta aberturas dos dois lados.
 */
export type Apresentacao = { artigo: "a" | "o" | "as"; nome: string; lado?: Cor; sobre: string };

const de = (lado: Cor | undefined, artigo: Apresentacao["artigo"], nome: string, sobre: string): Apresentacao => ({ artigo, nome, lado, sobre });
const B = "brancas";
const P = "pretas";

export const FAMILIAS_APRESENTADAS: Record<string, Apresentacao> = {
  siciliana: de(P, "a", "Defesa Siciliana", "As pretas respondem a 1.e4 com 1...c5 e brigam pela casa d4 sem repetir o lance das brancas. O jogo fica desequilibrado cedo: as brancas podem abrir o centro com Cf3 e d4 ou evitar a teoria com a Alapin, a Fechada e outras linhas."),
  "peao-da-dama": de(undefined, "as", "aberturas do Peão da Dama", "A maior parte começa com 1.d4 e não vira Gambito da Dama, Londres nem defesa índia: Veresov, Colle, Trompowsky, Torre e o Gambito Englund. A página junta também os começos irregulares dos dois lados, como 1.e3, 1.g4 e a Defesa Nimzowitsch (1.e4 Cc6)."),
  flancos: de(undefined, "as", "aberturas Inglesa, Réti e Bird", "As brancas deixam os peões centrais para depois e começam pelo lado: 1.c4 na Inglesa, 1.Cf3 na Réti, 1.f4 na Bird. O centro é controlado de longe, muitas vezes com um bispo em fianqueto."),
  "gambito-da-dama": de(B, "o", "Gambito da Dama", "Depois de 1.d4 d5 2.c4, as brancas pressionam d5 com o peão c. As pretas escolhem entre capturar (Aceito), defender com ...e6 (Recusado) ou defender com ...c6 (Eslava)."),
  escocesa: de(B, "a", "Abertura Escocesa", "As brancas abrem o centro já no terceiro lance: 1.e4 e5 2.Cf3 Cc6 3.d4. As peças saem rápido, e as pretas precisam decidir logo se trocam em d4, atacam o cavalo ou desenvolvem com ...Cf6."),
  "india-do-rei": de(undefined, "a", "Defesa Índia do Rei e os jogos índios", "Contra 1.d4, as pretas jogam 1...Cf6. Na Índia do Rei, montam ...g6, ...Bg7 e ...d6 e deixam as brancas ocuparem o centro, para atacá-lo depois. A página traz também os jogos índios em que as brancas não chegam a jogar c4."),
  "caro-kann": de(P, "a", "Defesa Caro-Kann", "As pretas preparam ...d5 com 1...c6. A estrutura costuma ser firme e, em muitas linhas, o bispo de c8 sai antes de ...e6. As brancas escolhem entre avançar, trocar em d5 ou manter a tensão."),
  francesa: de(P, "a", "Defesa Francesa", "As pretas jogam 1...e6 e logo ...d5. Quando as brancas avançam para e5, o centro fecha: elas têm espaço, e as pretas atacam a base da cadeia com ...c5. O bispo de c8 é a peça que mais custa a entrar no jogo."),
  petrov: de(P, "a", "Defesa Petrov", "Em vez de defender e5, as pretas contra-atacam e4: 1.e4 e5 2.Cf3 Cf6. O cuidado mais conhecido vem depois de 3.Cxe5: primeiro ...d6, para expulsar o cavalo, e só então ...Cxe4. Também é chamada de Defesa Russa."),
  "peao-do-rei": de(undefined, "as", "aberturas raras do Peão do Rei", "São as partidas de 1.e4, quase todas com 1...e5, que fogem das aberturas clássicas: a dama branca saindo cedo para h5 ou f3, defesas incomuns do peão de e5 e gambitos pouco vistos."),
  "quatro-cavalos": de(undefined, "o", "Jogo dos Quatro Cavalos", "Os dois lados desenvolvem os cavalos primeiro: 1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6. Daí as brancas escolhem o caminho: 4.d4 (Escocesa), 4.Bb5 (Espanhola) ou 4.Bc4 (Italiana)."),
  londres: de(B, "o", "Sistema Londres", "As brancas repetem quase sempre a mesma montagem: d4, Bf4, e3 e Cf3, muitas vezes com c3. Como ela serve contra muitas respostas das pretas, estudar o Londres é mais entender planos do que decorar lances."),
  "ruy-lopez": de(B, "a", "Ruy Lopez", "Com 1.e4 e5 2.Cf3 Cc6 3.Bb5, as brancas pressionam o cavalo que defende e5. As pretas podem perguntar ao bispo com 3...a6, atacar e4 com 3...Cf6 ou segurar o centro com ...d6. Também é chamada de Abertura Espanhola."),
  escandinava: de(P, "a", "Defesa Escandinava", "As pretas atacam e4 no primeiro lance: 1.e4 d5. Depois de 2.exd5 Dxd5, 3.Cc3 ganha um tempo em cima da dama. A discussão da abertura é se esse tempo pesa mais do que o desenvolvimento simples das pretas."),
  "pirc-moderna": de(P, "as", "Defesas Pirc e Moderna", "As pretas deixam as brancas ocuparem o centro e jogam ...g6, ...Bg7 e ...d6 para atacá-lo depois. Na Pirc, o cavalo sai cedo para f6; na Moderna, ele espera."),
  philidor: de(P, "a", "Defesa Philidor", "As pretas defendem e5 com um peão: 1.e4 e5 2.Cf3 d6. A posição é firme, mas o bispo de f8 fica preso atrás dele. As brancas ganham espaço com d4, e as pretas decidem se trocam em d4 ou seguram o centro."),
  "nimzo-catala": de(undefined, "as", "aberturas Nimzo, Índia da Dama e Catalã", "São as partidas de 1.d4 em que as pretas jogam ...Cf6 e ...e6. Contra 3.Cc3 vem a Nimzo-Índia, com ...Bb4; contra 3.Cf3, a Índia da Dama, com ...b6. Na Catalã, são as brancas que mudam o plano, com g3 e Bg2."),
  italiana: de(B, "a", "Abertura Italiana", "Com 1.e4 e5 2.Cf3 Cc6 3.Bc4, o bispo mira f7, o ponto mais fraco das pretas no começo. O jogo pode ser lento, com d3 e c3, ou aberto, como no Gambito Evans, em que as brancas entregam o peão b para ganhar tempo."),
  "grunfeld-benoni": de(P, "as", "Defesas Grünfeld, Benoni e Budapeste", "São três jeitos de contestar 1.d4 e 2.c4 sem montar uma parede: a Grünfeld ataca o centro com ...d5 depois de ...g6, a Benoni bate com ...c5 e o Gambito Budapeste joga ...e5 já no segundo lance."),
  viena: de(B, "a", "Abertura Viena", "Com 1.e4 e5 2.Cc3, as brancas defendem e4 e guardam a opção de jogar f4. A página traz também as partidas dos Três Cavalos, em que Cf3 e Cc3 saem juntos."),
  bispo: de(B, "a", "Abertura do Bispo", "Com 1.e4 e5 2.Bc4, o bispo sai antes do cavalo de g1. As brancas miram f7 e deixam o peão f livre para avançar. Muitas partidas acabam chegando a posições da Italiana ou da Viena."),
  centro: de(B, "o", "Jogo do Centro", "As brancas abrem o centro no segundo lance: 1.e4 e5 2.d4. Depois de 2...exd4, recapturar com a dama é o Jogo do Centro; oferecer mais com 3.c3 é o Gambito Dinamarquês, que troca peões por desenvolvimento."),
  alekhine: de(P, "a", "Defesa Alekhine", "Com 1.e4 Cf6, as pretas convidam os peões brancos a avançar em cima do cavalo. As brancas ganham espaço; as pretas tentam mostrar que esse centro avançou demais e virou alvo."),
  "gambito-do-rei": de(B, "o", "Gambito do Rei", "Com 1.e4 e5 2.f4, as brancas oferecem o peão f para tirar o peão de e5 do centro e abrir a coluna f. Em troca, o próprio rei fica mais exposto."),
  "ataque-india-do-rei": de(B, "o", "Ataque Índio do Rei", "É a montagem da Defesa Índia do Rei com as cores trocadas: Cf3, g3, Bg2, roque e d3, muitas vezes com e4 depois. As brancas usam o mesmo esquema contra várias respostas."),
  holandesa: de(P, "a", "Defesa Holandesa", "Contra 1.d4, as pretas jogam 1...f5: controlam e4 e já olham para a ala do rei. O preço é abrir a diagonal que leva ao próprio rei antes do roque."),
};

/** Sistemas com página própria: 10 partidas ou mais e um nome que alguém procuraria. Endereço publicado não sai daqui. */
export const SISTEMAS_APRESENTADOS: Record<string, Record<string, Apresentacao>> = {
  siciliana: {
    alapin: de(B, "a", "Siciliana Alapin (2.c3)", "Com 2.c3, as brancas preparam d4 para recapturar com um peão e ficar com o centro. As pretas costumam responder no próprio centro, com 2...d5 ou 2...Cf6, antes que ele se forme."),
    fechada: de(B, "a", "Siciliana Fechada (2.Cc3)", "Com 2.Cc3, as brancas deixam d4 de lado, e o centro abre mais tarde. A montagem clássica é g3, Bg2 e d3; nestas partidas, o bispo aparece mais em c4 ou b5."),
    bowdler: de(B, "o", "Ataque Bowdler da Siciliana (2.Bc4)", "Com 2.Bc4, o bispo mira f7 cedo. A resposta ...e6 fecha a diagonal e prepara ...d5, que ganha tempo em cima do bispo. É um lance comum de quem joga a Italiana e encontra 1...c5."),
    "smith-morra": de(B, "a", "Siciliana com 2.d4 (e o Smith-Morra)", "As brancas abrem o centro no segundo lance. Quase sempre recapturam em d4 com a dama, e ...Cc6 ganha um tempo atacando-a. A alternativa é o Gambito Smith-Morra, 3.c3, que dá um peão por desenvolvimento e colunas abertas."),
    antiga: de(P, "a", "Siciliana com ...Cc6 sem d4", "As pretas reforçam d4 com ...Cc6, e as brancas não abrem o centro na abertura. Na maior parte destas partidas, o bispo branco vai a c4, e as pretas respondem com ...e6 para fechar a diagonal."),
    najdorf: de(P, "a", "Siciliana Najdorf (5...a6)", "Na Siciliana Aberta, 5...a6 tira a casa b5 das peças brancas e prepara ...e5 ou ...b5. É um lance de espera com ideia: as pretas só definem o centro depois de ver o plano das brancas."),
    sveshnikov: de(P, "a", "Siciliana Sveshnikov (5...e5)", "As pretas jogam ...e5 no quinto lance e expulsam o cavalo de d4. Ficam com um buraco em d5 e um peão atrasado em d6; em troca, ganham peças ativas e jogo rápido."),
    "rossolimo-moscou": de(B, "a", "Siciliana Rossolimo e Moscou (3.Bb5)", "As brancas evitam a Siciliana Aberta com 3.Bb5. Contra 2...Cc6 é a Rossolimo, que ameaça trocar o cavalo; contra 2...d6 é a Moscou, com xeque."),
    "dragao-hiperacelerado": de(P, "o", "Dragão Hiperacelerado (2...g6)", "As pretas jogam ...g6 já no segundo lance e colocam o bispo em g7 antes de as brancas definirem o centro. O bispo na grande diagonal é o centro do plano."),
    mcdonnell: de(B, "o", "Ataque Grand Prix da Siciliana (f4)", "As brancas jogam f4 cedo e miram a ala do rei, com o cavalo em f3 e o bispo em c4 ou b5. As pretas costumam responder no centro, com ...d5, antes que o ataque se organize."),
    "dragao-acelerado": de(P, "o", "Dragão Acelerado (...g6 sem ...d6)", "As pretas fazem o fianqueto sem gastar um lance com ...d6, para tentar jogar ...d5 de uma vez. O outro lado da moeda é permitir a formação Maroczy, com peões brancos em c4 e e4."),
  },
  "peao-da-dama": {
    "cavalo-c3": de(B, "a", "linha com Cc3 (Jobava e Veresov)", "As brancas jogam d4 e Cc3 contra ...d5, com o peão c parado atrás do cavalo. Com Bf4 a seguir, é o Londres Jobava; com Bg5, a Veresov. O salto do cavalo para b5 é uma ideia comum quando o bispo está em f4."),
    colle: de(B, "o", "Sistema Colle e afins (Cf3)", "Contra ...d5, as brancas desenvolvem o cavalo de f3 e deixam o peão c para depois. No Colle, montam e3, Bd3 e c3 para preparar e4; no Zukertort, o bispo da dama sai por b2."),
    englund: de(P, "o", "Gambito Englund (1.d4 e5)", "As pretas entregam um peão no primeiro lance e contam com armadilhas. A mais conhecida usa ...De7 e ...Db4+ para atacar o bispo de f4 e o peão de b2 ao mesmo tempo. Com desenvolvimento calmo, as brancas ficam melhor."),
    "bispo-g5": de(B, "a", "linha com Bg5 (Trompowsky e Torre)", "As brancas levam o bispo a g5 cedo. Na Trompowsky, ele sai no segundo lance contra 1...Cf6; na Torre, depois de Cf3. Em geral, a ideia é incomodar o cavalo de f6 ou trocá-lo e mexer na estrutura das pretas."),
  },
  flancos: {
    "inglesa-e5": de(B, "a", "Abertura Inglesa contra 1...e5", "Depois de 1.c4 e5, o tabuleiro vira uma Siciliana de cores trocadas, com um tempo a mais para as brancas. Elas costumam pressionar d5 com Cc3, g3 e Bg2."),
    "inglesa-simetrica": de(B, "a", "Inglesa Simétrica (1...c5)", "As pretas copiam 1.c4 com 1...c5. A simetria raramente dura: o que decide é quem consegue jogar o avanço central primeiro, com d4 ou ...d5."),
    reti: de(B, "a", "Abertura Réti (1.Cf3)", "Com 1.Cf3, as brancas controlam o centro sem se comprometer. Contra 1...d5, o ataque com 2.c4 é a ideia que dá nome à abertura."),
    "inglesa-cf6": de(B, "a", "Inglesa contra 1...Cf6", "Depois de 1.c4 Cf6, os dois lados guardam a estrutura para depois. A partida pode virar uma defesa índia ou seguir por conta própria, com Cc3 e e4."),
    bird: de(B, "a", "Abertura Bird (1.f4)", "Com 1.f4, as brancas controlam e5 e jogam uma Holandesa de cores trocadas. As pretas podem reagir na hora com o Gambito From, 1...e5."),
  },
  "gambito-da-dama": {
    aceito: de(P, "o", "Gambito da Dama Aceito (2...dxc4)", "As pretas capturam em c4 e abrem mão do centro por um momento. Segurar o peão quase nunca compensa: o normal é devolvê-lo e buscar jogo livre com ...c5 ou ...e5."),
    eslava: de(P, "a", "Defesa Eslava (2...c6)", "As pretas defendem d5 com ...c6 e não trancam o bispo de c8. Capturar em c4 passa a ser uma ameaça de verdade, porque ...b5 pode segurar o peão."),
    "recusado-e6": de(P, "o", "Gambito da Dama Recusado (2...e6)", "As pretas seguram d5 com ...e6. A posição é sólida e fácil de entender, e o problema a resolver é o bispo de c8, que fica atrás dos próprios peões."),
    troca: de(B, "a", "Variação da Troca do Gambito da Dama", "As brancas trocam em d5 e definem a estrutura cedo. O plano mais conhecido é o ataque de minoria, com b4 e b5, para criar uma fraqueza na ala da dama das pretas."),
  },
  escocesa: {
    "captura-em-d4": de(B, "a", "Escocesa com troca em d4 (4...Cxd4)", "As pretas trocam os cavalos em d4, e a dama branca chega ao centro sem ser incomodada: o cavalo que a atacaria de c6 já saiu do tabuleiro. As brancas ficam com espaço e desenvolvimento simples."),
    classica: de(B, "a", "Escocesa Clássica (4...Bc5)", "As pretas atacam o cavalo de d4 com o bispo. As brancas o defendem com Be3, trocam em c6 ou recuam para b3 ganhando um tempo sobre o bispo."),
  },
  "india-do-rei": {
    "indio-bf4": de(B, "o", "Londres pelo Jogo Índio (Bf4)", "São partidas com a montagem do Londres, d4 e Bf4 contra ...Cf6, que o Chess.com classifica como Jogo Índio. As ideias são as mesmas: vale estudar junto com a página do Sistema Londres."),
    "indio-cf3": de(B, "o", "Jogo Índio com Cf3 (sem c4 no começo)", "Contra ...Cf6, as brancas jogam d4 e Cf3 e não avançam c4 nos primeiros lances; muitas vezes, o peão c vai só até c3. As pretas escolhem a montagem com calma, muitas vezes com ...g6 e o bispo em g7."),
  },
  "caro-kann": {
    avanco: de(B, "a", "Variação do Avanço da Caro-Kann (3.e5)", "As brancas ganham espaço com 3.e5. As pretas costumam tirar o bispo para f5 antes de fechar com ...e6 e, depois, atacar a base da cadeia com ...c5."),
  },
  francesa: {
    avanco: de(B, "a", "Variação do Avanço da Francesa (3.e5)", "As brancas fecham o centro com 3.e5. As pretas batem em d4 com ...c5, ...Cc6 e ...Db6; as brancas seguram esse ponto e usam o espaço na ala do rei."),
    cavalo: de(B, "a", "Francesa com 2.Cf3", "As brancas desenvolvem o cavalo antes de jogar d4. Depois de 2...d5, elas escolhem a estrutura: avançar para e5, trocar em d5 ou defender com Cc3."),
  },
};

/** Os sistemas de uma família que têm página própria. */
export const sistemasComPagina = (familia: string) => Object.keys(SISTEMAS_APRESENTADOS[familia] ?? {});
export const caminhoDoSistema = (familia: string, sistema: string) => `/aberturas/${familia}/${sistema}/`;
export const caminhosDosSistemas = () => Object.keys(SISTEMAS_APRESENTADOS).flatMap((f) => sistemasComPagina(f).map((s) => caminhoDoSistema(f, s)));
