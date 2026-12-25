import { nomeSemLances } from "./aberturas";
import { lanceEmPortugues } from "./tabuleiro";

/**
 * Traduz para o português o nome de abertura da planilha (nome do Chess.com, em inglês),
 * só para exibição. O nome é lido em trechos que terminam num substantivo (Defense,
 * Variation, Attack...): o substantivo vai para a frente e os modificadores vêm depois,
 * em ordem inversa e com o gênero dele ("Alapin Sicilian Defense" vira "Defesa Siciliana
 * Alapin"). Palavras fora do glossário ficam como estão (nomes próprios e termos ainda
 * sem tradução). Trechos são separados por vírgula, como os dois-pontos do Chess.com.
 */

type Genero = "m" | "f";
type Item =
  | { t: "nucleo"; pt: string; g: Genero }
  | { t: "adj"; m: string; f: string }
  | { t: "estado"; m: string; f: string }
  | { t: "de"; pt: string }
  | { t: "prefixo"; pt: string }
  | { t: "nome"; pt: string };

const nucleo = (pt: string, g: Genero): Item => ({ t: "nucleo", pt, g });
const adj = (m: string, f = m): Item => ({ t: "adj", m, f });
const estado = (m: string, f: string): Item => ({ t: "estado", m, f });
const de = (pt: string): Item => ({ t: "de", pt });
const nome = (pt: string): Item => ({ t: "nome", pt });

const GLOSSARIO: Record<string, Item> = {
  // Substantivos que fecham um trecho
  Defense: nucleo("Defesa", "f"),
  Attack: nucleo("Ataque", "m"),
  Gambit: nucleo("Gambito", "m"),
  Countergambit: nucleo("Contragambito", "m"),
  Counterattack: nucleo("Contra-ataque", "m"),
  Variation: nucleo("Variação", "f"),
  Variations: nucleo("Variações", "f"),
  Line: nucleo("Linha", "f"),
  "Main Line": nucleo("Linha Principal", "f"),
  System: nucleo("Sistema", "m"),
  Opening: nucleo("Abertura", "f"),
  Game: nucleo("Jogo", "m"),
  "Giuoco Piano Game": nucleo("Giuoco Piano", "m"),
  Formation: nucleo("Formação", "f"),
  Invitation: nucleo("Convite", "m"),
  Trap: nucleo("Armadilha", "f"),
  Tango: nucleo("Tango", "m"),
  "Move Order": nucleo("Ordem de Lances", "f"),
  // Estados: se vêm logo depois de um trecho, concordam com ele ("Gambito da Dama Recusado")
  Accepted: estado("Aceito", "Aceita"),
  "Fully Accepted": estado("Totalmente Aceito", "Totalmente Aceita"),
  Declined: estado("Recusado", "Recusada"),
  Open: estado("Aberto", "Aberta"),
  Closed: estado("Fechado", "Fechada"),
  // Adjetivos
  Sicilian: adj("Siciliano", "Siciliana"),
  French: adj("Francês", "Francesa"),
  Scandinavian: adj("Escandinavo", "Escandinava"),
  Italian: adj("Italiano", "Italiana"),
  Spanish: adj("Espanhol", "Espanhola"),
  Scotch: adj("Escocês", "Escocesa"),
  English: adj("Inglês", "Inglesa"),
  Dutch: adj("Holandês", "Holandesa"),
  Danish: adj("Dinamarquês", "Dinamarquesa"),
  Polish: adj("Polonês", "Polonesa"),
  Hungarian: adj("Húngaro", "Húngara"),
  Russian: adj("Russo", "Russa"),
  Czech: adj("Tcheco", "Tcheca"),
  Yugoslav: adj("Iugoslavo", "Iugoslava"),
  Argentine: adj("Argentino", "Argentina"),
  Portuguese: adj("Português", "Portuguesa"),
  Mediterranean: adj("Mediterrâneo", "Mediterrânea"),
  Baltic: adj("Báltico", "Báltica"),
  Austrian: adj("Austríaco", "Austríaca"),
  Latvian: adj("Letão", "Letã"),
  Catalan: adj("Catalão", "Catalã"),
  Slav: adj("Eslavo", "Eslava"),
  Indian: adj("Índio", "Índia"),
  "East Indian": adj("Índio Oriental", "Índia Oriental"),
  Vienna: adj("Vienense"),
  Classical: adj("Clássico", "Clássica"),
  Modern: adj("Moderno", "Moderna"),
  Normal: adj("Normal"),
  Old: adj("Antigo", "Antiga"),
  Symmetrical: adj("Simétrico", "Simétrica"),
  "Ultra Symmetrical": adj("Ultrassimétrico", "Ultrassimétrica"),
  Reversed: adj("Invertido", "Invertida"),
  Accelerated: adj("Acelerado", "Acelerada"),
  Hyperaccelerated: adj("Hiperacelerado", "Hiperacelerada"),
  Delayed: adj("Adiado", "Adiada"),
  Deferred: adj("Adiado", "Adiada"),
  Traditional: adj("Tradicional"),
  Quiet: adj("Tranquilo", "Tranquila"),
  Improved: adj("Melhorado", "Melhorada"),
  Orthodox: adj("Ortodoxo", "Ortodoxa"),
  Positional: adj("Posicional"),
  Standard: adj("Padrão"),
  Original: adj("Original"),
  Central: adj("Central"),
  Hybrid: adj("Híbrido", "Híbrida"),
  Double: adj("Duplo", "Dupla"),
  // Complementos invariáveis ("do Rei", "da Troca")
  Kings: de("do Rei"),
  King: de("do Rei"),
  Queens: de("da Dama"),
  Queen: de("da Dama"),
  Bishops: de("do Bispo"),
  Bishop: de("do Bispo"),
  Knight: de("do Cavalo"),
  Knights: de("dos Cavalos"),
  Pawn: de("do Peão"),
  Exchange: de("da Troca"),
  Advance: de("do Avanço"),
  Fianchetto: de("do Fianchetto"),
  Dragon: de("do Dragão"),
  Center: de("do Centro"),
  Wing: de("da Ala"),
  Retreat: de("do Recuo"),
  Castling: de("do Roque"),
  "Two Knights": de("dos Dois Cavalos"),
  "Three Knights": de("dos Três Cavalos"),
  "Four Knights": de("dos Quatro Cavalos"),
  "Black Knights": de("dos Cavalos Negros"),
  "Three Pawns": de("dos Três Peões"),
  "Poisoned Pawn": de("do Peão Envenenado"),
  "Pawn Push": de("do Avanço de Peão"),
  "Double Fianchetto": de("do Duplo Fianchetto"),
  "Accelerated Dragon": de("do Dragão Acelerado"),
  "Hyperaccelerated Dragon": de("do Dragão Hiperacelerado"),
  "Reversed Dragon": de("do Dragão Invertido"),
  "Reversed Sicilian": adj("Siciliano Invertido", "Siciliana Invertida"),
  "Symmetrical Center": de("do Centro Simétrico"),
  "Knight Sacrifice": de("do Sacrifício de Cavalo"),
  "Bishop Check": de("do Xeque de Bispo"),
  // Prefixos que se juntam à palavra seguinte com hífen ("Anti-Marshall", "Semi-Eslava")
  Anglo: { t: "prefixo", pt: "Anglo" },
  Anti: { t: "prefixo", pt: "Anti" },
  Neo: { t: "prefixo", pt: "Neo" },
  Nimzo: { t: "prefixo", pt: "Nimzo" },
  Bogo: { t: "prefixo", pt: "Bogo" },
  Semi: { t: "prefixo", pt: "Semi" },
  Pseudo: { t: "prefixo", pt: "Pseudo" },
  Ultra: { t: "prefixo", pt: "Ultra" },
  // Nomes próprios com grafia ou forma consagrada em português
  "Caro Kann": nome("Caro-Kann"),
  "Smith Morra": nome("Smith-Morra"),
  "Milner Barry": nome("Milner-Barry"),
  "Van t Kruijs": nome("Van't Kruijs"),
  "Fried Liver": nome("Fegatello"),
  "Kings Head": nome("King's Head"),
  "St George": nome("St. George"),
  "St Petersburg": nome("São Petersburgo"),
  OKelly: nome("O'Kelly"),
  Alekhines: nome("Alekhine"),
  Petrovs: nome("Petrov"),
  Birds: nome("Bird"),
  Owens: nome("Owen"),
  Reti: nome("Réti"),
  Grunfeld: nome("Grünfeld"),
  London: nome("Londres"),
  Berlin: nome("Berlim"),
  Leningrad: nome("Leningrado"),
  Stockholm: nome("Estocolmo"),
  Prague: nome("Praga"),
  Copenhagen: nome("Copenhague"),
  Venice: nome("Veneza"),
  Budapest: nome("Budapeste"),
  Elephant: nome("Elefante"),
  Undefined: nome("Indefinida"),
  and: nome("e"),
};

/** Maior quantidade de palavras de uma entrada do glossário. */
const MAX_PALAVRAS = Math.max(...Object.keys(GLOSSARIO).map((k) => k.split(" ").length));

/** Lê as palavras em itens, preferindo a entrada mais longa do glossário em cada posição. */
function lerItens(palavras: string[]): Item[] {
  const itens: Item[] = [];
  for (let i = 0; i < palavras.length; ) {
    let n = Math.min(MAX_PALAVRAS, palavras.length - i);
    while (n > 1 && !GLOSSARIO[palavras.slice(i, i + n).join(" ")]) n--;
    const item = GLOSSARIO[palavras.slice(i, i + n).join(" ")] ?? nome(palavras[i]);
    const anterior = itens.at(-1);
    if (anterior?.t === "prefixo" && (item.t === "adj" || item.t === "estado")) {
      itens[itens.length - 1] = adj(`${anterior.pt}-${item.m}`, `${anterior.pt}-${item.f}`);
    } else if (anterior?.t === "prefixo" && (item.t === "prefixo" || item.t === "nome")) {
      itens[itens.length - 1] = { t: item.t, pt: `${anterior.pt}-${item.pt}` }; // "Anti Nimzo Indian" vira "Anti-Nimzo-Índia"
    } else if (item.t === "nome" && anterior?.t === "nome") {
      itens[itens.length - 1] = nome(`${anterior.pt} ${item.pt}`); // nomes seguidos ficam juntos e na ordem
    } else {
      itens.push(item);
    }
    i += n;
  }
  return itens;
}

function emPortugues(item: Item, g: Genero): string {
  if (item.t === "adj" || item.t === "estado") return item[g];
  return item.pt;
}

/** Modificadores de um trecho, do último para o primeiro, no gênero do substantivo. */
const modificadores = (itens: Item[], g: Genero) => itens.toReversed().map((x) => emPortugues(x, g));

/** Lances dentro do nome, só na tela ("com 4 Nf3" vira "com 4 Cf3"): o id da variação usa o nome original. */
export const lancesEmPortugues = (nomeDaAbertura: string) =>
  nomeDaAbertura.replace(/\b[NRQK]x?[a-h][1-8]\b/g, lanceEmPortugues);

export function traduzirAbertura(abertura: string): string {
  const [principal, ...resto] = nomeSemLances(abertura)
    // O Chess.com chama o Gambito Evans de "Giuoco Piano Game Evans Accepted ...".
    .replace(/^Giuoco Piano Game Evans Accepted/, "Evans Gambit Accepted")
    .split(/\s+with\s+/);
  const trechos: string[] = [];
  let pendentes: Item[] = [];
  let genero: Genero = "f";

  const fecharSemNucleo = (fim: Item[]) => {
    const g = pendentes.every((x) => x.t === "nome") ? "m" : genero;
    trechos.push([...modificadores(pendentes, g), ...fim.map((x) => emPortugues(x, g))].join(" "));
    pendentes = [];
  };

  const itens = lerItens(principal.split(/\s+/).filter(Boolean));
  for (const [i, item] of itens.entries()) {
    if (item.t === "nucleo") {
      trechos.push([item.pt, ...modificadores(pendentes, item.g)].join(" "));
      genero = item.g;
      pendentes = [];
    } else if (item.t === "estado" && itens[i + 1]?.t !== "nucleo" && trechos.length > 0 && pendentes.length === 0) {
      trechos[trechos.length - 1] += ` ${item[genero]}`;
    } else if (item.t === "estado" && itens[i + 1]?.t !== "nucleo" && trechos.length > 0) {
      fecharSemNucleo([item]);
    } else {
      pendentes.push(item);
    }
  }
  if (pendentes.length > 0) fecharSemNucleo([]);
  const traducao = trechos.join(", ");
  return resto.length ? `${traducao} com ${resto.join(" with ")}` : traducao;
}

