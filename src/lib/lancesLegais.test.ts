import { describe, expect, it } from "vitest";
import { aplicar, lancesLegais, lerCasas, type Casas } from "./taticas";

/** Quantas sequências de `n` lances existem: a conta conhecida que prova um gerador de lances. */
function contar(casas: Casas, vez: "w" | "b", jogados: string[], n: number): number {
  const lances = lancesLegais(casas, vez, jogados);
  if (n === 1) return lances.length;
  return lances.reduce((s, l) => s + contar(aplicar(casas, l), vez === "w" ? "b" : "w", [...jogados, l], n - 1), 0);
}

describe("lancesLegais", () => {
  it("da posição inicial: 20, 400 e 8902", () => {
    const inicial = lerCasas("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR");
    expect([1, 2, 3].map((n) => contar(inicial, "w", [], n))).toEqual([20, 400, 8902]);
  });
  it("com roques dos dois lados, cravadas e en passant (posição Kiwipete): 48 e 2039", () => {
    const kiwipete = lerCasas("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R");
    expect([1, 2].map((n) => contar(kiwipete, "w", [], n))).toEqual([48, 2039]);
  });
  it("promoção tem quatro escolhas; torre que já saiu não roca", () => {
    expect(lancesLegais(lerCasas("8/P6k/8/8/8/8/8/K7"), "w", []).filter((l) => l.startsWith("a7"))).toEqual(["a7a8q", "a7a8r", "a7a8b", "a7a8n"]);
    const casas = lerCasas("4k3/8/8/8/8/8/8/R3K2R");
    expect(lancesLegais(casas, "w", [])).toEqual(expect.arrayContaining(["e1g1", "e1c1"]));
    expect(lancesLegais(casas, "w", ["h1h2", "e8d8", "h2h1", "d8e8"])).not.toContain("e1g1");
  });
});
