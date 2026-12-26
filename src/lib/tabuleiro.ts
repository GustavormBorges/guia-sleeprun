/** Uma linha de abertura: lances em notação algébrica e a posição depois de cada lance. */
export type LinhaDeAbertura = {
  nome: string;
  descricao: string;
  /** Lances em notação algébrica (SAN), brancas primeiro. */
  lances: string[];
  /** De onde para onde cada lance foi, como "e2e4". Mesmo tamanho de `lances`. */
  movimentos: string[];
  /** Posição das peças (primeiro campo do FEN) antes do 1º lance e depois de cada lance. */
  posicoes: string[];
};

/** Peça de uma casa: letra minúscula é preta, maiúscula é branca (p, n, b, r, q, k). */
export type Peca = string | null;

const PECAS = /^[pnbrqkPNBRQK]$/;

/**
 * Lê o primeiro campo do FEN e devolve as 64 casas, da 8ª fileira para a 1ª e de a para h
 * (índice 0 = a8, índice 63 = h1).
 */
export function lerPosicao(posicao: string): Peca[] {
  const casas: Peca[] = [];
  for (const fileira of posicao.split("/")) {
    for (const c of fileira) {
      if (PECAS.test(c)) casas.push(c);
      else casas.push(...Array<Peca>(Number(c)).fill(null));
    }
  }
  return casas;
}

/** Índice (0 a 63) de uma casa como "e4", no mesmo formato de `lerPosicao`. */
export function indiceDaCasa(casa: string): number {
  const coluna = casa.charCodeAt(0) - "a".charCodeAt(0);
  const fileira = Number(casa[1]);
  return (8 - fileira) * 8 + coluna;
}

/** As duas casas do lance de índice `passo` (1 = primeiro lance); vazio na posição inicial. */
export function casasDoLance(linha: Pick<LinhaDeAbertura, "movimentos">, passo: number): number[] {
  const m = linha.movimentos[passo - 1];
  return m ? [indiceDaCasa(m.slice(0, 2)), indiceDaCasa(m.slice(2, 4))] : [];
}

/** O lance que leva à posição `passo` capturou uma peça? (a casa de destino estava ocupada antes) */
export function capturou(posicoes: string[], passo: number, destino: number | undefined): boolean {
  const antes = posicoes[passo - 1];
  if (destino === undefined || antes === undefined) return false;
  return lerPosicao(antes)[destino] !== null;
}

export type SomDoLance = "lance" | "captura" | "xeque" | "promocao";

/** Qual som toca no lance que leva ao passo `passo`: promoção, xeque, captura ou lance comum. */
export function somDoLance(lances: string[], posicoes: string[], passo: number, destino: number | undefined): SomDoLance {
  const san = lances[passo - 1] ?? "";
  if (san.includes("=")) return "promocao";
  if (san.includes("+") || san.includes("#")) return "xeque";
  // O "x" pega o en passant, em que a casa de destino estava vazia.
  return san.includes("x") || capturou(posicoes, passo, destino) ? "captura" : "lance";
}

/** Anda `delta` passos sem sair de 0 (posição inicial) e `total` (último lance). */
export function andar(atual: number, delta: number, total: number): number {
  return Math.min(total, Math.max(0, atual + delta));
}

export type ParDeLances = { numero: number; brancas: { passo: number; san: string }; pretas?: { passo: number; san: string } };

/** Agrupa os lances em pares "1. e4 e5", com o passo de cada um (para pular até ele). */
export function paresDeLances(lances: string[]): ParDeLances[] {
  const pares: ParDeLances[] = [];
  for (let i = 0; i < lances.length; i += 2) {
    pares.push({
      numero: i / 2 + 1,
      brancas: { passo: i + 1, san: lances[i] },
      pretas: i + 1 < lances.length ? { passo: i + 2, san: lances[i + 1] } : undefined,
    });
  }
  return pares;
}

const LETRAS_EM_PORTUGUES: Record<string, string> = { N: "C", R: "T", Q: "D", K: "R" };

/** Lance em português: cavalo (C), torre (T), dama (D) e rei (R); o bispo continua B. */
export function lanceEmPortugues(san: string): string {
  return san.replace(/[NRQK]/g, (letra) => LETRAS_EM_PORTUGUES[letra]);
}

/** "3. Cf3" ou "3... Cc6": o lance dito em voz alta. */
export function rotuloDoLance(linha: Pick<LinhaDeAbertura, "lances">, passo: number): string {
  if (passo === 0) return "Posição inicial";
  const numero = Math.ceil(passo / 2);
  return `${numero}${passo % 2 === 1 ? "." : "..."} ${lanceEmPortugues(linha.lances[passo - 1])}`;
}

/** Primeiro campo do FEN a partir das 64 casas (o inverso de `lerPosicao`). */
export function escreverPosicao(casas: Peca[]): string {
  const fileiras = Array.from({ length: 8 }, (_, i) => casas.slice(i * 8, i * 8 + 8).map((c) => c ?? "1").join(""));
  return fileiras.join("/").replace(/1+/g, (vazias) => String(vazias.length));
}

/** A posição inicial e a de depois de cada lance. Confia nos lances, que já vêm conferidos (legais). */
export function posicoesDosLances(lances: string[], movimentos: string[]): string[] {
  const casas = lerPosicao("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR");
  const mover = (de: number, para: number) => {
    casas[para] = casas[de];
    casas[de] = null;
  };
  const posicoes = [escreverPosicao(casas)];
  movimentos.forEach((m, i) => {
    const [de, para] = [indiceDaCasa(m.slice(0, 2)), indiceDaCasa(m.slice(2, 4))];
    const peca = casas[de] ?? "";
    // Peão que captura em casa vazia: en passant, o peão tomado está na fileira de onde ele saiu.
    if (peca.toLowerCase() === "p" && de % 8 !== para % 8 && casas[para] === null) casas[Math.floor(de / 8) * 8 + (para % 8)] = null;
    mover(de, para);
    if (lances[i].startsWith("O-O-O")) mover(para - 2, para + 1);
    else if (lances[i].startsWith("O-O")) mover(para + 1, para - 1);
    if (m[4]) casas[para] = peca === "P" ? m[4].toUpperCase() : m[4];
    posicoes.push(escreverPosicao(casas));
  });
  return posicoes;
}
