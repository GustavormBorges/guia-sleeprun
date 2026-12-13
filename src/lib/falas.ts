import { normalizar } from "./busca";

/** Um trecho das legendas: [segundo em que começa, texto]. */
export type Trecho = [number, string];

/** Trechos de um vídeo com o texto já normalizado (sem acento, minúsculo), para buscar rápido. */
export type EpisodioIndexado = { trechos: Trecho[]; normalizados: string[] };

export type Achado = { segundos: number; texto: string };

export function indexar(trechos: Trecho[]): EpisodioIndexado {
  return { trechos, normalizados: trechos.map(([, texto]) => normalizar(texto)) };
}

/** Palavras de ligação que não ajudam a achar nada ("garfo de cavalo" busca "garfo" e "cavalo"). */
const PALAVRAS_DE_LIGACAO = new Set([
  "de", "do", "da", "dos", "das", "no", "na", "nos", "nas", "em", "um", "uma", "os", "as", "ao",
  "que", "pra", "por", "com", "se", "eu", "ele", "ela", "ja", "so", "mas", "tem", "ser", "foi",
]);

export type Consulta = {
  /** Palavras normalizadas. */
  palavras: string[];
  /** Frase exata: as palavras precisam aparecer juntas, nessa ordem. */
  exata: boolean;
};

/**
 * Palavras da busca, normalizadas. Sem "frase exata", palavras de ligação e termos de uma
 * letra são ignorados (só atrapalham), a menos que sobrem só elas.
 */
export function consultaDaBusca(busca: string, exata = false): Consulta {
  const todas = normalizar(busca)
    .split(" ")
    .filter((p) => p !== "");
  if (exata) return { palavras: todas, exata: true };
  const uteis = todas.filter((p) => p.length > 1 && !PALAVRAS_DE_LIGACAO.has(p));
  return { palavras: uteis.length > 0 ? uteis : todas.filter((p) => p.length > 1), exata: false };
}

/** A palavra (ou frase) aparece começando uma palavra do texto: "cavalo" acha "cavalos", mas "de" não acha "deixa". */
function aparece(texto: string, trecho: string): boolean {
  return ` ${texto}`.includes(` ${trecho}`);
}

/**
 * Trechos em que aparecem todas as palavras (ou a frase, no modo exato). A fala pode atravessar
 * o corte entre dois trechos das legendas, então também se testa cada trecho junto com o
 * seguinte, mas só quando nenhum dos dois acha sozinho (assim o achado não aparece duas vezes).
 */
export function buscarNoEpisodio(ep: EpisodioIndexado, consulta: Consulta): Achado[] {
  const { palavras, exata } = consulta;
  if (palavras.length === 0) return [];
  const frase = palavras.join(" ");
  const contem = (texto: string | undefined) =>
    texto !== undefined && (exata ? aparece(texto, frase) : palavras.every((p) => aparece(texto, p)));
  const achados: Achado[] = [];
  for (let i = 0; i < ep.normalizados.length; i++) {
    const direto = contem(ep.normalizados[i]);
    const cruzado =
      !direto &&
      !contem(ep.normalizados[i + 1]) &&
      contem(`${ep.normalizados[i]} ${ep.normalizados[i + 1] ?? ""}`);
    if (!direto && !cruzado) continue;
    const [segundos, texto] = ep.trechos[i];
    const proximo = cruzado ? ep.trechos[i + 1]?.[1] : undefined;
    achados.push({ segundos, texto: proximo ? `${texto} ${proximo}` : texto });
  }
  return achados;
}

const ACENTOS: Record<string, string> = {
  a: "aáàâãä",
  e: "eéèêë",
  i: "iíìîï",
  o: "oóòôõö",
  u: "uúùûü",
  c: "cç",
  n: "nñ",
};

/** Expressão que acha o começo das palavras no texto original, com ou sem acento. */
export function padraoDeDestaque(palavras: string[]): RegExp | null {
  if (palavras.length === 0) return null;
  const escapadas = palavras.map((p) =>
    [...p].map((letra) => (ACENTOS[letra] ? `[${ACENTOS[letra]}]` : letra)).join(""),
  );
  return new RegExp(`(?<![\\p{L}\\p{N}])(${escapadas.join("|")})[\\p{L}\\p{N}]*`, "giu");
}

/** Quebra o texto em pedaços, marcando os que são palavras da busca. */
export function partirParaDestaque(texto: string, padrao: RegExp | null): Array<{ texto: string; destaque: boolean }> {
  if (!padrao) return [{ texto, destaque: false }];
  const partes: Array<{ texto: string; destaque: boolean }> = [];
  let fim = 0;
  for (const m of texto.matchAll(padrao)) {
    const inicio = m.index ?? 0;
    if (inicio > fim) partes.push({ texto: texto.slice(fim, inicio), destaque: false });
    partes.push({ texto: m[0], destaque: true });
    fim = inicio + m[0].length;
  }
  if (fim < texto.length) partes.push({ texto: texto.slice(fim), destaque: false });
  return partes;
}

/** Recorta o texto em volta do primeiro achado, para mostrar só um pedaço curto. */
export function recortar(texto: string, padrao: RegExp | null, max = 260): string {
  if (texto.length <= max) return texto;
  const m = padrao ? new RegExp(padrao.source, padrao.flags.replace("g", "")).exec(texto) : null;
  const centro = m?.index ?? 0;
  let inicio = Math.max(0, centro - Math.floor(max * 0.35));
  let fim = Math.min(texto.length, inicio + max);
  inicio = Math.max(0, fim - max);
  // Não corta no meio de uma palavra.
  if (inicio > 0) inicio = texto.indexOf(" ", inicio) + 1 || inicio;
  if (fim < texto.length) fim = texto.lastIndexOf(" ", fim) > inicio ? texto.lastIndexOf(" ", fim) : fim;
  return `${inicio > 0 ? "… " : ""}${texto.slice(inicio, fim)}${fim < texto.length ? " …" : ""}`;
}

/** 754 → "12:34"; 3725 → "1:02:05". */
export function formatarTempo(segundos: number): string {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Link do YouTube no segundo indicado (3 s antes, para pegar o começo da frase). */
export function linkNoMinuto(linkVideo: string, segundos: number): string {
  const inicio = Math.max(0, segundos - 3);
  return `${linkVideo}${linkVideo.includes("?") ? "&" : "?"}t=${inicio}s`;
}

/** Segundos de folga antes do primeiro lance, para ver o tabuleiro sendo montado. */
export const FOLGA_DO_INICIO = 5;

/** Segundo do vídeo em que abrir para ver a partida (`inicio` é o segundo do primeiro lance). */
export function segundoDaPartida(inicio: number): number {
  return Math.max(0, Math.round(inicio) - FOLGA_DO_INICIO);
}

/** Link do YouTube no começo de uma partida (`inicio` é o segundo do primeiro lance). */
export function linkDaPartida(linkVideo: string, inicio: number): string {
  return `${linkVideo}${linkVideo.includes("?") ? "&" : "?"}t=${segundoDaPartida(inicio)}s`;
}
