/**
 * Agrupa os nomes de abertura da planilha (nomes do Chess.com, em inglês, às vezes com
 * lances no fim) em famílias com nome em português.
 *
 * 1. A família vem da abertura que encabeça o nome, que indica a ordem de lances de origem
 *    (PELO_INICIO, testada primeiro). Transpor depois não muda a família.
 * 2. Exceção: sistemas jogados contra quase tudo (Londres, Ataque Índio do Rei) ficam na família
 *    do sistema.
 * No resto vale a primeira palavra-chave de REGRAS que combinar: as mais específicas vêm antes.
 */

export type FamiliaDeAbertura = { slug: string; nome: string };

const REGRAS: Array<[RegExp, FamiliaDeAbertura]> = [
  [/london system|accelerated london/, { slug: "londres", nome: "Sistema Londres" }],
  [/sicilian/, { slug: "siciliana", nome: "Defesa Siciliana" }],
  [/caro kann/, { slug: "caro-kann", nome: "Defesa Caro-Kann" }],
  [/scandinavian|center counter/, { slug: "escandinava", nome: "Defesa Escandinava" }],
  [/alekhine/, { slug: "alekhine", nome: "Defesa Alekhine" }],
  [/pirc|modern defense|robatsch/, { slug: "pirc-moderna", nome: "Defesas Pirc e Moderna" }],
  [/four knights/, { slug: "quatro-cavalos", nome: "Jogo dos Quatro Cavalos" }],
  [/^three knights|vienna/, { slug: "viena", nome: "Abertura Viena e Três Cavalos" }],
  [/scotch/, { slug: "escocesa", nome: "Abertura Escocesa" }],
  [/giuoco|italian|evans|two knights|fried liver|jerome/, { slug: "italiana", nome: "Italiana e Gambito Evans" }],
  [/bishops opening/, { slug: "bispo", nome: "Abertura do Bispo" }],
  [/ruy lopez|spanish|berlin defense/, { slug: "ruy-lopez", nome: "Ruy Lopez" }],
  [/petrov/, { slug: "petrov", nome: "Defesa Petrov" }],
  [/philidor/, { slug: "philidor", nome: "Defesa Philidor" }],
  [/kings gambit|falkbeer|bishops gambit/, { slug: "gambito-do-rei", nome: "Gambito do Rei" }],
  [/center game|danish gambit|centre game/, { slug: "centro", nome: "Jogo do Centro e Gambito Dinamarquês" }],
  [/french/, { slug: "francesa", nome: "Defesa Francesa" }],
  [/queens gambit|\bslav\b|albin|chigorin defense|tarrasch/, { slug: "gambito-da-dama", nome: "Gambito da Dama e Eslava" }],
  [/nimzo indian|bogo|queens indian|catalan/, { slug: "nimzo-catala", nome: "Nimzo, Índia da Dama e Catalã" }],
  [/grunfeld|benoni|benko|budapest|blumenfeld/, { slug: "grunfeld-benoni", nome: "Grünfeld, Benoni e Budapeste" }],
  [/kings indian attack/, { slug: "ataque-india-do-rei", nome: "Ataque Índia do Rei" }],
  [/kings indian|indian game|old indian/, { slug: "india-do-rei", nome: "Defesa Índia do Rei e jogos índios" }],
  [/dutch/, { slug: "holandesa", nome: "Defesa Holandesa" }],
  [/english|reti|bird|larsen|zukertort|polish|sokolsky|anglo|fianchetto|ware opening|kadas|anderssen/, { slug: "flancos", nome: "Inglesa, Réti e aberturas de flanco" }],
  [/trompowsky|veresov|torre|colle|blackmar|queens pawn|vant kruijs|van t kruijs|mieses|nimzowitsch|owen|st george|hungarian|grob|dunst|amar|clemenz|saragossa/, { slug: "peao-da-dama", nome: "Peão da Dama e aberturas irregulares" }],
  [/kings pawn|wayward|ponziani|king s pawn|napoleon|portuguese|damiano|lopez|hippopotamus|leonardis|mengarini|lasker/, { slug: "peao-do-rei", nome: "Peão do Rei (outras)" }],
];

/** Aberturas cujo nome continua com a palavra-chave de outra família ("Scotch Game ... Modern Defense"). */
const PELO_INICIO: Array<[RegExp, string]> = [
  [/^(?:english|reti|birds) opening(?!.*kings indian attack)/, "flancos"],
  [/^scotch game/, "escocesa"],
  [/^kings gambit/, "gambito-do-rei"],
  [/^queens gambit/, "gambito-da-dama"],
  [/^alekhines defense/, "alekhine"],
  [/^french defense/, "francesa"],
  [/^tarrasch defense/, "gambito-da-dama"],
  [/^bishops opening/, "bispo"],
  [/^kings indian attack/, "ataque-india-do-rei"],
  [/^indian game(?!.*london)/, "india-do-rei"],
  [/^(?:englund gambit|torre attack|nimzowitsch defense|queens pawn opening(?!.*london))/, "peao-da-dama"],
];

const OUTRAS: FamiliaDeAbertura = { slug: "outras", nome: "Outras aberturas" };

/**
 * Dois nomes genéricos cujos lances, no fim do nome da planilha, já dizem o sistema. Sem isto, 56 partidas
 * ficariam em "Jogo Escocês" e "Jogo Índio" sem recorte.
 */
const REFINAMENTOS: Array<[RegExp, string]> = [
  [/^Scotch Game(?: 3\.{3}exd4 |\.{3})4\.Nxd4 Nxd4 5\.Qxd4/, "Scotch Game with Nxd4 Qxd4"],
  // shortcut: todo "Indian Game..." com o começo cortado é 2.Bf4 nos dados de hoje (12 de 12, conferido nos
  // lances); reconferir se entrarem partidas novas com esse nome.
  [/^Indian Game(?:\.{3}| 2\.Bf4)/, "Indian Game with Bf4"],
];

/** Remove os lances no fim do nome ("Van t Kruijs Opening 1...e5" vira "Van t Kruijs Opening"). */
export function nomeSemLances(abertura: string): string {
  const refinado = REFINAMENTOS.find(([regra]) => regra.test(abertura))?.[1];
  if (refinado) return refinado;
  return abertura
    .replace(/(?:\s+\d+)?\.{3}.*$/, "")
    .replace(/\s+\d+\.\S.*$/, "")
    .trim();
}

export function familiaDaAbertura(abertura: string): FamiliaDeAbertura {
  const nome = nomeSemLances(abertura).toLowerCase();
  const slug = PELO_INICIO.find(([regra]) => regra.test(nome))?.[1];
  if (slug) return FAMILIAS.find((f) => f.slug === slug) ?? OUTRAS;
  for (const [regra, familia] of REGRAS) if (regra.test(nome)) return familia;
  return OUTRAS;
}

export const FAMILIAS: FamiliaDeAbertura[] = [...REGRAS.map(([, f]) => f), OUTRAS].filter(
  (f, i, todas) => todas.findIndex((x) => x.slug === f.slug) === i,
);
