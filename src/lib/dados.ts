import { readFileSync } from "node:fs";
import path from "node:path";

export type Partida = {
  linkPartida: string;
  linkVideo: string;
  abertura: string;
  adversario: string;
  ratingKrikor: number | null;
  ratingAdversario: number | null;
  precisaoKrikor: number | null;
  precisaoAdversario: number | null;
  data: string;
};

export type Episodio = {
  numero: number;
  linkVideo: string;
  partidas: Partida[];
};

export type Temporada = {
  numero: number;
  episodios: Episodio[];
  totalPartidas: number;
  ratingMin: number | null;
  ratingMax: number | null;
  primeiraData: string;
  ultimaData: string;
};

export const TEMPORADAS = [1, 2, 3, 4, 5, 6, 7] as const;

/** Lê CSV com suporte a aspas, vírgulas e quebras de linha dentro de campos. */
export function parseCsv(texto: string): string[][] {
  const linhas: string[][] = [];
  let campo = "";
  let linha: string[] = [];
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') {
        aspas = false;
      } else {
        campo += c;
      }
    } else if (c === '"') {
      aspas = true;
    } else if (c === ",") {
      linha.push(campo);
      campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo);
      campo = "";
      linhas.push(linha);
      linha = [];
    } else {
      campo += c;
    }
  }
  if (campo !== "" || linha.length > 0) {
    linha.push(campo);
    linhas.push(linha);
  }
  return linhas;
}

function numeroOuNulo(valor: string | undefined): number | null {
  if (valor === undefined || valor.trim() === "") return null;
  const n = Number(valor.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Converte "d/m/aaaa" em um número comparável (aaaammdd). */
function chaveData(data: string): number {
  const [d, m, a] = data.split("/").map(Number);
  return a * 10000 + m * 100 + d;
}

export function agruparEpisodios(partidas: Partida[]): Episodio[] {
  const porVideo = new Map<string, Partida[]>();
  for (const p of partidas) {
    const lista = porVideo.get(p.linkVideo) ?? [];
    lista.push(p);
    porVideo.set(p.linkVideo, lista);
  }
  return [...porVideo.entries()].map(([linkVideo, lista], i) => ({
    numero: i + 1,
    linkVideo,
    partidas: lista,
  }));
}

export function lerPartidas(csv: string): Partida[] {
  const [, ...linhas] = parseCsv(csv);
  return linhas
    .filter((l) => (l[0] ?? "").startsWith("http"))
    .map((l) => ({
      linkPartida: l[0],
      linkVideo: l[1] ?? "",
      abertura: l[2] ?? "",
      adversario: l[3] ?? "",
      ratingKrikor: numeroOuNulo(l[4]),
      ratingAdversario: numeroOuNulo(l[5]),
      precisaoKrikor: numeroOuNulo(l[6]),
      precisaoAdversario: numeroOuNulo(l[7]),
      data: l[8] ?? "",
    }));
}

export function montarTemporada(numero: number, partidas: Partida[]): Temporada {
  const ratings = partidas
    .map((p) => p.ratingKrikor)
    .filter((r): r is number => r !== null);
  const datas = partidas
    .map((p) => p.data)
    .filter(Boolean)
    .sort((a, b) => chaveData(a) - chaveData(b));
  return {
    numero,
    episodios: agruparEpisodios(partidas),
    totalPartidas: partidas.length,
    ratingMin: ratings.length ? Math.min(...ratings) : null,
    ratingMax: ratings.length ? Math.max(...ratings) : null,
    primeiraData: datas[0] ?? "",
    ultimaData: datas[datas.length - 1] ?? "",
  };
}

export function carregarTemporada(numero: number): Temporada {
  const arquivo = path.join(process.cwd(), "dados", `temporada_${numero}.csv`);
  return montarTemporada(numero, lerPartidas(readFileSync(arquivo, "utf-8")));
}

export function carregarTemporadas(): Temporada[] {
  return TEMPORADAS.map((n) => carregarTemporada(n));
}
