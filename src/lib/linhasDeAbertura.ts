import { readFileSync } from "node:fs";
import path from "node:path";
import type { LinhaDeAbertura } from "./tabuleiro";

let memoizado: Record<string, LinhaDeAbertura[]> | null = null;

/** Todas as linhas, por família (`dados/linhas-de-abertura.json`, só no build). */
export function carregarLinhas(): Record<string, LinhaDeAbertura[]> {
  memoizado ??= JSON.parse(
    readFileSync(path.join(process.cwd(), "dados", "linhas-de-abertura.json"), "utf-8"),
  ) as Record<string, LinhaDeAbertura[]>;
  return memoizado;
}

/** Linhas de uma família (vazio se não houver, como em "Outras aberturas"). */
export function linhasDaFamilia(slug: string): LinhaDeAbertura[] {
  return carregarLinhas()[slug] ?? [];
}
