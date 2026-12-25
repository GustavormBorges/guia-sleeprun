/**
 * Agrupa os nomes de abertura da planilha (nomes do Chess.com, em inglês, às vezes com
 * lances no fim) em famílias com nome em português. A primeira regra que combinar vale,
 * então a ordem importa: as mais específicas vêm antes.
 */

export type FamiliaDeAbertura = { slug: string; nome: string };

const REGRAS: Array<[RegExp, FamiliaDeAbertura]> = [
  [/london system/, { slug: "londres", nome: "Sistema Londres" }],
  // Siciliana é só 1.e4 c5: a "Siciliana Invertida" (1.c4 e5) é Inglesa e a "Sicilian Invitation" é Réti.
  [/^(?!english opening|reti opening).*sicilian/, { slug: "siciliana", nome: "Defesa Siciliana" }],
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
  [/grunfeld|benoni|budapest|blumenfeld/, { slug: "grunfeld-benoni", nome: "Grünfeld, Benoni e Budapeste" }],
  [/kings indian attack/, { slug: "ataque-india-do-rei", nome: "Ataque Índia do Rei" }],
  [/kings indian|indian game|old indian/, { slug: "india-do-rei", nome: "Defesa Índia do Rei e jogos índios" }],
  [/dutch|englund|elephant|latvian|staunton/, { slug: "gambitos-raros", nome: "Holandesa e gambitos de defesa" }],
  // "Queens Pawn Opening" é 1.d4, mesmo com English Defense ou Zukertort no nome: fica no Peão da Dama.
  [/^(?!queens pawn opening).*(?:english|reti|bird|larsen|zukertort|polish|sokolsky|anglo|fianchetto|ware opening|kadas|anderssen)/, { slug: "flancos", nome: "Inglesa, Réti e aberturas de flanco" }],
  [/trompowsky|veresov|torre|colle|blackmar|queens pawn|vant kruijs|van t kruijs|mieses|nimzowitsch|owen|st george|hungarian|grob|dunst|amar|clemenz|benko|saragossa/, { slug: "peao-da-dama", nome: "Peão da Dama e aberturas irregulares" }],
  [/kings pawn|wayward|ponziani|king s pawn|napoleon|portuguese|damiano|lopez|hippopotamus|leonardis|mengarini|lasker/, { slug: "peao-do-rei", nome: "Peão do Rei (outras)" }],
];

const OUTRAS: FamiliaDeAbertura = { slug: "outras", nome: "Outras aberturas" };

/** Remove os lances no fim do nome ("Van t Kruijs Opening 1...e5" vira "Van t Kruijs Opening"). */
export function nomeSemLances(abertura: string): string {
  return abertura
    .replace(/(?:\s+\d+)?\.{3}.*$/, "")
    .replace(/\s+\d+\.\S.*$/, "")
    .trim();
}

export function familiaDaAbertura(abertura: string): FamiliaDeAbertura {
  const nome = nomeSemLances(abertura).toLowerCase();
  for (const [regra, familia] of REGRAS) if (regra.test(nome)) return familia;
  return OUTRAS;
}

export const FAMILIAS: FamiliaDeAbertura[] = [...REGRAS.map(([, f]) => f), OUTRAS].filter(
  (f, i, todas) => todas.findIndex((x) => x.slug === f.slug) === i,
);
