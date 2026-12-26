// As partidas públicas de uma pessoa, pedidas pelo navegador dela direto ao Chess.com (sem senha e sem servidor nosso).
// Documentação: https://www.chess.com/news/view/published-data-api. Um pedido por vez, como ela recomenda.

import { lerLances, type Lances } from "./lances";
import type { Cor, Resultado } from "./placar";

const API = "https://api.chess.com/pub/player";
/** Meses com partidas a abrir, no máximo: basta para 25 partidas sem baixar anos de quem joga pouco. */
const MESES = 12;
const ESPERA = 20_000;
const POSICAO_INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";

export const QUANTIDADES = [5, 10, 25] as const;
export type Quantidade = (typeof QUANTIDADES)[number];

/** Uma partida da pessoa, com os lances para o tabuleiro e a análise. */
export type PartidaDaPessoa = Lances & {
  link: string;
  cor: Cor;
  resultado: Resultado;
  /** Nome do Chess.com como na planilha do Guia ("Sicilian Defense Alapin Variation"); vazio se não veio. */
  abertura: string;
  /** Como acabou: "xeque-mate", "no tempo". Vazio quando o Chess.com manda um motivo que não conhecemos. */
  como: string;
  /** Quando acabou, em segundos. */
  fim: number;
};

export type Falha = "nome-invalido" | "nao-encontrado" | "sem-partidas" | "muitos-pedidos" | "rede";
export type Busca = { partidas: PartidaDaPessoa[] } | { falha: Falha };

type Lado = { username: string; result: string };
type PartidaDaApi = { pgn?: string; tcn?: string; url: string; end_time: number; rules: string; initial_setup?: string; eco?: string; white: Lado; black: Lado };

const COMO_ACABOU: Record<string, string> = {
  checkmated: "xeque-mate",
  resigned: "desistência",
  timeout: "no tempo",
  abandoned: "abandono",
  agreed: "acordo",
  repetition: "repetição",
  stalemate: "afogamento",
  insufficient: "falta de peças",
  "50move": "50 lances",
  timevsinsufficient: "falta de peças",
};

/** O nome como o Chess.com o usa no endereço, ou null se não pode ser um nome de lá. */
export function limparNome(digitado: string): string | null {
  const nome = digitado.trim().replace(/^@/, "").toLowerCase();
  return /^[a-z0-9_-]{1,50}$/.test(nome) ? nome : null;
}

/** O nome da abertura escrito como na planilha (a mesma conta de scripts/episodio-novo.py), para a classificação ser uma só. */
const nomeDaAbertura = (eco: string | undefined) => (eco?.split("/").pop() ?? "").replace(/[-\s]+/g, " ").trim();

/** Null no que não é xadrez comum da posição inicial (960, outras variantes, posições montadas) e na partida cancelada. */
export function lerPartida(j: PartidaDaApi, nome: string): PartidaDaPessoa | null {
  if (j.rules !== "chess" || (j.initial_setup && !j.initial_setup.startsWith(POSICAO_INICIAL))) return null;
  const deBrancas = j.white.username.toLowerCase() === nome;
  const [eu, outro] = deBrancas ? [j.white, j.black] : [j.black, j.white];
  if (eu.result === "aborted") return null;
  return {
    link: j.url,
    cor: deBrancas ? "brancas" : "pretas",
    resultado: eu.result === "win" ? "vitoria" : outro.result === "win" ? "derrota" : "empate",
    abertura: nomeDaAbertura(j.eco),
    como: COMO_ACABOU[eu.result === "win" ? outro.result : eu.result] ?? "",
    fim: j.end_time,
    ...lerLances(j),
  };
}

class Recusa extends Error {
  constructor(readonly falha: Falha) {
    super(falha);
  }
}

async function pedir<T>(caminho: string): Promise<T> {
  // Sem cabeçalho próprio: o navegador perguntaria antes (preflight) e o pedido poderia ser recusado.
  const r = await fetch(`${API}/${caminho}`, { credentials: "omit", signal: AbortSignal.timeout(ESPERA) });
  if (r.status === 404 || r.status === 410) throw new Recusa("nao-encontrado");
  if (r.status === 429) throw new Recusa("muitos-pedidos");
  if (!r.ok) throw new Recusa("rede");
  return r.json() as Promise<T>;
}

/** As últimas partidas, da mais nova para a mais velha. Pode vir menos que `quantidade`. */
export async function buscarNoChessCom(digitado: string, quantidade: Quantidade): Promise<Busca> {
  const nome = limparNome(digitado);
  if (!nome) return { falha: "nome-invalido" };
  try {
    const { archives } = await pedir<{ archives: string[] }>(`${nome}/games/archives`);
    const meses = archives.flatMap((a) => /\d{4}\/\d{2}$/.exec(a)?.[0] ?? []).sort().reverse();
    const partidas: PartidaDaPessoa[] = [];
    for (const mes of meses.slice(0, MESES)) {
      const { games } = await pedir<{ games: PartidaDaApi[] }>(`${nome}/games/${mes}`);
      partidas.push(...games.flatMap((j) => lerPartida(j, nome) ?? []).sort((a, b) => b.fim - a.fim));
      if (partidas.length >= quantidade) break;
    }
    return partidas.length > 0 ? { partidas: partidas.slice(0, quantidade) } : { falha: "sem-partidas" };
  } catch (e) {
    return { falha: e instanceof Recusa ? e.falha : "rede" };
  }
}
