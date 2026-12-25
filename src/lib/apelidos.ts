/**
 * Nomes e apelidos que a busca reconhece, em português e inglês, já limpos por `palavras`
 * (sem acento, hífen, apóstrofo nem "de/do/da"). Os números que cada um dá estão em buscaPorAbertura.test.ts.
 */

/** Só as famílias que são uma abertura. Nas que juntam várias ("Inglesa, Réti e..."), vale o nome da abertura. */
export const APELIDOS_DAS_FAMILIAS: Record<string, string[]> = {
  siciliana: ["siciliana", "sicilian"],
  "caro-kann": ["caro kann"],
  francesa: ["francesa", "french"],
  holandesa: ["holandesa", "dutch"],
  escocesa: ["escocesa", "escoces", "scotch"],
  petrov: ["petrov", "petrovs", "petroff", "russa", "russian"],
  "quatro-cavalos": ["quatro cavalos", "four knights"],
  londres: ["londres", "london"],
  "ruy-lopez": ["ruy lopez", "espanhola", "spanish"],
  escandinava: ["escandinava", "scandinavian"],
  philidor: ["philidor", "philidors"],
  italiana: ["italiana", "italiano", "italian"],
  viena: ["viena", "vienense", "vienna"],
  bispo: ["bispo", "bishops", "bishop"],
  alekhine: ["alekhine", "alekhines"],
  "gambito-do-rei": ["gambito rei", "kings gambit", "king gambit"],
  "ataque-india-do-rei": ["ataque india rei", "ataque indio rei", "kings indian attack"],
};

type ApelidosDoSistema = {
  nomes: string[];
  /** O nome sozinho serve a várias aberturas ("troca"): só vale junto da família ("caro kann troca"). */
  soComFamilia?: true;
};

export const APELIDOS_DOS_SISTEMAS: Record<string, Record<string, ApelidosDoSistema>> = {
  siciliana: {
    alapin: { nomes: ["alapin"] },
    fechada: { nomes: ["fechada", "closed"], soComFamilia: true },
    bowdler: { nomes: ["bowdler"] },
    "smith-morra": { nomes: ["smith morra", "morra"] },
    antiga: { nomes: ["antiga", "old"], soComFamilia: true },
    najdorf: { nomes: ["najdorf"] },
    sveshnikov: { nomes: ["sveshnikov", "pelikan"] },
    "rossolimo-moscou": { nomes: ["rossolimo", "moscou", "moscow", "canal"] },
    // "Dragão" sozinho são os três; o nome completo escolhe um.
    "dragao-hiperacelerado": { nomes: ["dragao hiperacelerado", "hyperaccelerated dragon", "dragao", "dragon"] },
    "siciliana-e6": { nomes: ["2 e6", "e6"], soComFamilia: true },
    mcdonnell: { nomes: ["mcdonnell", "grand prix"] },
    "dragao-acelerado": { nomes: ["dragao acelerado", "accelerated dragon", "dragao", "dragon"] },
    dragao: { nomes: ["dragao", "dragon"] },
    "quatro-cavalos": { nomes: ["quatro cavalos", "four knights"], soComFamilia: true },
    "taimanov-kan": { nomes: ["taimanov", "kan"] },
    chekhover: { nomes: ["chekhover"] },
    classica: { nomes: ["classica", "classical", "richter rauzer"], soComFamilia: true },
    okelly: { nomes: ["okelly"] },
    scheveningen: { nomes: ["scheveningen"] },
  },
  "caro-kann": {
    avanco: { nomes: ["avanco", "advance"], soComFamilia: true },
    troca: { nomes: ["troca", "exchange"], soComFamilia: true },
    classica: { nomes: ["classica", "classical"], soComFamilia: true },
    hillbilly: { nomes: ["hillbilly"] },
    panov: { nomes: ["panov"] },
    "dois-cavalos": { nomes: ["dois cavalos", "two knights"], soComFamilia: true },
  },
  francesa: {
    avanco: { nomes: ["avanco", "advance"], soComFamilia: true },
    cavalo: { nomes: ["cavalo", "knight"], soComFamilia: true },
    troca: { nomes: ["troca", "exchange"], soComFamilia: true },
    winawer: { nomes: ["winawer"], soComFamilia: true },
    // Ataque Índio do Rei fica sem apelido: roubaria a busca da família de mesmo nome.
    classica: { nomes: ["classica", "classical"], soComFamilia: true },
    rubinstein: { nomes: ["rubinstein"], soComFamilia: true },
    tarrasch: { nomes: ["tarrasch"], soComFamilia: true },
  },
  escocesa: {
    "captura-em-d4": { nomes: ["captura d4", "troca d4", "troca"], soComFamilia: true },
    classica: { nomes: ["classica", "classical"], soComFamilia: true },
    gambito: { nomes: ["gambito", "gambit", "goring"], soComFamilia: true },
    steinitz: { nomes: ["steinitz"], soComFamilia: true },
    mieses: { nomes: ["mieses", "schmidt mieses"], soComFamilia: true },
  },
};

/** Palavras que sozinhas não dizem uma abertura: a busca fica em texto livre e sugere a abertura, se houver. */
export const PALAVRAS_COMUNS: Record<string, string> = {
  bispo: "Abertura do Bispo",
  bishop: "Abertura do Bispo",
  torre: "Ataque Torre",
  rei: "Gambito do Rei",
  king: "Gambito do Rei",
  dama: "Gambito da Dama",
  queen: "Gambito da Dama",
  peao: "Peão da Dama",
  pawn: "Peão da Dama",
  cavalo: "Quatro Cavalos",
  cavalos: "Quatro Cavalos",
  knight: "Quatro Cavalos",
  knights: "Quatro Cavalos",
  centro: "Jogo do Centro",
  center: "Jogo do Centro",
  ...Object.fromEntries(
    (
      "rook gambito gambit aberto aberta fechado fechada open closed aceito aceita recusado recusada accepted declined " +
      "um dois tres quatro two three four principal main normal ordem order move tal ala wing anti ultra padrao formacao " +
      "monte invertido invertida tranquilo tranquila grande"
    )
      .split(" ")
      .map((p) => [p, ""]),
  ),
};
