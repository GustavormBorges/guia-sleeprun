import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Cor, Resultado } from "./placar";

export { aproveitamento, placar } from "./placar";
export type { Cor, Placar, Resultado } from "./placar";

export type InfoDaPartida = { cor: Cor; resultado: Resultado };

const COR: Record<string, Cor> = { B: "brancas", P: "pretas" };
const RESULTADO: Record<string, Resultado> = { V: "vitoria", D: "derrota", E: "empate" };

/** Id numérico da partida no Chess.com ("…/game/live/108818161244"). */
export function idDaPartida(link: string): string | null {
  return /\/game\/\w+\/(\d+)/.exec(link)?.[1] ?? null;
}

/** "PV" = Krikor de pretas e venceu; "BD" = de brancas e perdeu; "BE" = brancas e empate. */
export function decodificar(codigo: string): InfoDaPartida | null {
  const cor = COR[codigo[0] ?? ""];
  const resultado = RESULTADO[codigo[1] ?? ""];
  return cor && resultado ? { cor, resultado } : null;
}

/** Lê `dados/resultados.json` (id da partida → código). Sem o arquivo, devolve um mapa vazio. */
export function carregarResultados(): Map<string, InfoDaPartida> {
  const arquivo = path.join(process.cwd(), "dados", "resultados.json");
  const mapa = new Map<string, InfoDaPartida>();
  if (!existsSync(arquivo)) return mapa;
  const bruto = JSON.parse(readFileSync(arquivo, "utf-8")) as Record<string, string>;
  for (const [id, codigo] of Object.entries(bruto)) {
    const info = decodificar(codigo);
    if (info) mapa.set(id, info);
  }
  return mapa;
}
