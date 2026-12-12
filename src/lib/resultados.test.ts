import { describe, expect, it } from "vitest";
import { carregarTemporadas } from "./dados";
import { descreverPlacar } from "./placar";
import { aproveitamento, decodificar, idDaPartida, placar } from "./resultados";

describe("decodificar", () => {
  it("lê cor e resultado do ponto de vista do Krikor", () => {
    expect(decodificar("PV")).toEqual({ cor: "pretas", resultado: "vitoria" });
    expect(decodificar("BD")).toEqual({ cor: "brancas", resultado: "derrota" });
    expect(decodificar("BE")).toEqual({ cor: "brancas", resultado: "empate" });
  });

  it("recusa códigos inválidos", () => {
    expect(decodificar("XV")).toBeNull();
    expect(decodificar("B")).toBeNull();
    expect(decodificar("")).toBeNull();
  });
});

describe("idDaPartida", () => {
  it("extrai o id do link do Chess.com", () => {
    expect(idDaPartida("https://www.chess.com/game/live/108818161244")).toBe("108818161244");
    expect(idDaPartida("https://exemplo.com/")).toBeNull();
  });
});

describe("placar e aproveitamento", () => {
  it("conta vitórias, empates e derrotas e ignora partidas sem resultado", () => {
    const p = placar([
      { resultado: "vitoria" },
      { resultado: "vitoria" },
      { resultado: "empate" },
      { resultado: "derrota" },
      {},
    ]);
    expect(p).toEqual({ vitorias: 2, empates: 1, derrotas: 1, total: 4 });
    expect(aproveitamento(p)).toBe(63);
  });

  it("não inventa aproveitamento sem resultados", () => {
    expect(aproveitamento(placar([{}]))).toBeNull();
  });
});

describe("resultados coletados do Chess.com", () => {
  const partidas = carregarTemporadas().flatMap((t) => t.episodios.flatMap((e) => e.partidas));

  it("todas as 1546 partidas têm cor e resultado", () => {
    expect(partidas).toHaveLength(1546);
    expect(partidas.filter((p) => !p.cor || !p.resultado)).toEqual([]);
  });

  it("o placar da série bate com a coleta (1515 vitórias, 9 empates, 22 derrotas)", () => {
    expect(placar(partidas)).toEqual({ vitorias: 1515, empates: 9, derrotas: 22, total: 1546 });
  });

  it("o Krikor jogou quase metade das partidas com cada cor", () => {
    const brancas = partidas.filter((p) => p.cor === "brancas").length;
    expect(brancas).toBeGreaterThan(700);
    expect(brancas).toBeLessThan(850);
  });
});

describe("descreverPlacar", () => {
  it("usa o singular quando é um só", () => {
    expect(descreverPlacar({ vitorias: 225, empates: 0, derrotas: 1, total: 226 })).toBe(
      "225 vitórias, 0 empates e 1 derrota",
    );
  });
});
