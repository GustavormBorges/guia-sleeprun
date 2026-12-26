import { readFileSync } from "node:fs";
import path from "node:path";
import { chaveData } from "./busca";
import { TEMPORADAS } from "./temporadas";
import { carregarConteudo, idDoVideo, type Conteudo } from "./conteudo";
import { carregarInicios, type RegistroNoVideo } from "./inicios";
import {
  carregarResultados,
  idDaPartida,
  type Cor,
  type InfoDaPartida,
  type Resultado,
} from "./resultados";

/** Como a partida aparece no vídeo ligado a ela; cada partida cai em uma só. */
export type SituacaoNoVideo = "minuto" | "video-proprio" | "em-andamento" | "nao-aparece" | "sem-video";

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
  /** Cor do Krikor e resultado, vindos do Chess.com (ausentes se a partida não foi coletada). */
  cor?: Cor;
  resultado?: Resultado;
  /** Segundo do vídeo em que a partida começa, quando foi achado com segurança. */
  inicio?: number;
  /** O minuto leva à análise: a partida em si não foi gravada. */
  analise?: boolean;
  /** Ausente só em vídeo de várias partidas ainda não conferido. */
  situacao?: SituacaoNoVideo;
};

export type Episodio = {
  /** Número do episódio no YouTube quando há conteúdo; senão, a posição na planilha. */
  numero: number;
  linkVideo: string;
  partidas: Partida[];
  /** Título e resumo do episódio, quando a temporada já tem conteúdo. */
  conteudo?: Conteudo;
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

export { TEMPORADAS };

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

export function agruparEpisodios(partidas: Partida[]): Episodio[] {
  const porVideo = new Map<string, Partida[]>();
  for (const p of partidas) {
    const lista = porVideo.get(p.linkVideo) ?? [];
    lista.push(p);
    porVideo.set(p.linkVideo, lista);
  }
  // As partidas sem vídeo na série (link vazio) formam um grupo à parte, sempre no fim.
  const semVideo = porVideo.get("");
  porVideo.delete("");
  const episodios = [...porVideo.entries()].map(([linkVideo, lista], i) => ({
    numero: i + 1,
    linkVideo,
    partidas: lista,
  }));
  if (semVideo) {
    episodios.push({ numero: episodios.length + 1, linkVideo: "", partidas: semVideo });
  }
  return episodios;
}

/** Quantos episódios têm vídeo (o grupo das partidas sem vídeo na série não conta). */
export function contarVideos(episodios: { linkVideo: string }[]): number {
  return episodios.filter((ep) => ep.linkVideo !== "").length;
}

/** Cabeçalho da planilha → campo de `Partida`. A ordem das colunas no CSV não importa. */
const COLUNAS = {
  "LINK DA PARTIDA": "linkPartida",
  "LINK DO VIDEO": "linkVideo",
  ABERTURA: "abertura",
  "NOME ADVERSARIO": "adversario",
  "RATING KRIKOR": "ratingKrikor",
  "RATING ADVERSARIO": "ratingAdversario",
  "PRECISAO KRIKOR": "precisaoKrikor",
  "PRECISAO ADVERSARIO": "precisaoAdversario",
  DATA: "data",
} as const;

type Campo = (typeof COLUNAS)[keyof typeof COLUNAS];

function normalizarCabecalho(texto: string): string {
  return texto
    .replace(/^\uFEFF/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

/** Descobre em qual posição do CSV está cada campo; falha se faltar alguma coluna. */
function posicoesDasColunas(cabecalho: string[]): Record<Campo, number> {
  const posicoes: Partial<Record<Campo, number>> = {};
  cabecalho.forEach((nome, i) => {
    const campo = COLUNAS[normalizarCabecalho(nome) as keyof typeof COLUNAS];
    if (campo && posicoes[campo] === undefined) posicoes[campo] = i;
  });
  const faltando = Object.entries(COLUNAS)
    .filter(([, campo]) => posicoes[campo] === undefined)
    .map(([nome]) => nome);
  if (faltando.length > 0) {
    throw new Error(`CSV sem as colunas: ${faltando.join(", ")}`);
  }
  return posicoes as Record<Campo, number>;
}

export function lerPartidas(csv: string): Partida[] {
  const [cabecalho = [], ...linhas] = parseCsv(csv);
  const pos = posicoesDasColunas(cabecalho);
  return linhas
    .filter((l) => (l[pos.linkPartida] ?? "").startsWith("http"))
    .map((l) => ({
      linkPartida: l[pos.linkPartida],
      linkVideo: l[pos.linkVideo] ?? "",
      abertura: l[pos.abertura] ?? "",
      adversario: l[pos.adversario] ?? "",
      ratingKrikor: numeroOuNulo(l[pos.ratingKrikor]),
      ratingAdversario: numeroOuNulo(l[pos.ratingAdversario]),
      precisaoKrikor: numeroOuNulo(l[pos.precisaoKrikor]),
      precisaoAdversario: numeroOuNulo(l[pos.precisaoAdversario]),
      data: l[pos.data] ?? "",
    }));
}

/** Partidas de 3 minutos da T3: o rating delas é o de blitz, outra escala, e distorce as faixas. */
const BLITZ = new Set(["68932857857", "69291484409", "69291578233", "71958961787"]);

const ratingsDaSerie = (partidas: Partida[]) =>
  partidas
    .filter((p) => !BLITZ.has(idDaPartida(p.linkPartida) ?? ""))
    .map((p) => p.ratingKrikor)
    .filter((r): r is number => r !== null);

export function montarTemporada(numero: number, partidas: Partida[]): Temporada {
  const ratings = ratingsDaSerie(partidas);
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

/** Rating do Krikor num episódio ou em qualquer grupo de partidas ("1049–1057", ou um número só); vazio se não houver. */
export function faixaDeRating(ep: Pick<Episodio, "partidas">): string {
  const r = ratingsDaSerie(ep.partidas);
  if (r.length === 0) return "";
  const min = Math.min(...r);
  const max = Math.max(...r);
  return min === max ? String(min) : `${min}–${max}`;
}

/**
 * Junta o conteúdo aos episódios pelo id do vídeo e ordena pelo número do episódio.
 * Um vídeo de fora da série (fora da playlist, episódio bônus) não tem número: fica logo depois do
 * vídeo que o antecede na planilha. As partidas sem vídeo na série ficam no fim.
 */
export function juntarConteudo(
  episodios: Episodio[],
  conteudo: Map<string, Conteudo>,
): Episodio[] {
  if (conteudo.size === 0) return episodios;
  let chaveAnterior = 0;
  return episodios
    .map((ep) => {
      if (ep.linkVideo === "") return { chave: Infinity, ep };
      const c = conteudo.get(idDoVideo(ep.linkVideo) ?? "");
      const chave = c?.foraDaSerie ? chaveAnterior + 0.5 : (c?.num ?? ep.numero);
      chaveAnterior = chave;
      return { chave, ep: c ? { ...ep, numero: c.num, conteudo: c } : ep };
    })
    .sort((a, b) => a.chave - b.chave)
    .map(({ ep }) => ep);
}

/** Acrescenta cor e resultado às partidas que constam em `resultados`. */
export function juntarResultados(
  partidas: Partida[],
  resultados: Map<string, InfoDaPartida>,
): Partida[] {
  if (resultados.size === 0) return partidas;
  return partidas.map((p) => {
    const info = resultados.get(idDaPartida(p.linkPartida) ?? "");
    return info ? { ...p, ...info } : p;
  });
}

/**
 * Acrescenta o segundo em que cada partida começa e a situação dela no vídeo. Um registro conferido
 * em outro vídeo é ignorado: melhor ficar sem minuto do que abrir no lugar errado.
 */
export function juntarInicios(partidas: Partida[], registros: Map<string, RegistroNoVideo>): Partida[] {
  const porVideo = new Map<string, number>();
  for (const p of partidas) porVideo.set(p.linkVideo, (porVideo.get(p.linkVideo) ?? 0) + 1);
  return partidas.map((p): Partida => {
    if (p.linkVideo === "") return { ...p, situacao: "sem-video" };
    const registro = registros.get(idDaPartida(p.linkPartida) ?? "");
    if (registro && registro.video === idDoVideo(p.linkVideo)) {
      return "segundo" in registro
        ? { ...p, inicio: registro.segundo, analise: registro.analise, situacao: "minuto" }
        : { ...p, situacao: registro.situacao };
    }
    return porVideo.get(p.linkVideo) === 1 ? { ...p, situacao: "video-proprio" } : p;
  });
}

export function carregarTemporada(numero: number): Temporada {
  const arquivo = path.join(process.cwd(), "dados", `temporada_${numero}.csv`);
  const partidas = juntarInicios(
    juntarResultados(lerPartidas(readFileSync(arquivo, "utf-8")), carregarResultados()),
    carregarInicios(),
  );
  const temporada = montarTemporada(numero, partidas);
  return {
    ...temporada,
    episodios: juntarConteudo(temporada.episodios, carregarConteudo(numero)),
  };
}

export function carregarTemporadas(): Temporada[] {
  return TEMPORADAS.map((n) => carregarTemporada(n));
}
