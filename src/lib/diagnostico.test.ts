import { describe, expect, it } from "vitest";
import type { PartidaDaPessoa } from "./chessCom";
import { diagnosticar } from "./diagnostico";
import { paraItemDaBusca, todasAsPartidas } from "./indice";
import type { Cor, Resultado } from "./placar";
import type { Motivo } from "./revisao";
import { sistemaDaAbertura } from "./sistemas";
import { chaveDaPartida } from "./vistos";

const INDICE = todasAsPartidas().map(paraItemDaBusca);
const ALAPIN = "Alapin Sicilian Defense 2...Nc6";
const ESCOCESA = "Scotch Game 3...exd4 4.Nxd4 Nf6";
const LONDRES = "Queens Pawn Opening Accelerated London System 2...Nf6";

/** Partidas da mais nova para a mais velha. */
const jogar = (...lista: Array<[string, Cor, Resultado]>): PartidaDaPessoa[] =>
  lista.map(([abertura, cor, resultado], i) => ({ link: `https://www.chess.com/game/live/${i}`, abertura, cor, resultado, fim: 1000 - i, como: "", lances: [], movimentos: [] }));
const analisar = (partidas: PartidaDaPessoa[], vistos: string[] = [], revisao: Array<[string, Motivo]> = []) =>
  diagnosticar(partidas, INDICE, new Set(vistos), new Map(revisao));
const resumo = (d: ReturnType<typeof analisar>) => d.indicacoes.map((i) => `${i.abertura.familia.slug} ${i.item.c}`);

const DEZ = jogar(
  [ESCOCESA, "brancas", "vitoria"],
  [ALAPIN, "pretas", "derrota"],
  [LONDRES, "pretas", "derrota"],
  [ALAPIN, "pretas", "derrota"],
  [ESCOCESA, "brancas", "vitoria"],
  [ALAPIN, "pretas", "vitoria"],
  [LONDRES, "pretas", "vitoria"],
  [ALAPIN, "pretas", "empate"],
  [ESCOCESA, "brancas", "vitoria"],
  ["Caro Kann Defense Advance Variation", "brancas", "derrota"],
);

describe("diagnosticar", () => {
  it("soma por abertura e cor, com a derrota em dobro, e desempata por derrotas", () => {
    const d = analisar(DEZ);
    expect(d.placar).toEqual({ vitorias: 5, derrotas: 4, empates: 1, total: 10 });
    expect(d.jogadas.map((j) => [j.familia.slug, j.cor, j.partidas.length, j.pontos])).toEqual([
      ["siciliana", "pretas", 4, 6],
      ["escocesa", "brancas", 3, 3],
      ["londres", "pretas", 2, 3],
      ["caro-kann", "brancas", 1, 2],
    ]);
    expect(d.derrotas.map((j) => j.familia.slug)).toEqual(["siciliana", "londres", "caro-kann"]);
    expect(resumo(d)).toEqual(["siciliana p", "londres p", "escocesa b"]);
  });

  it("empatando pontos e derrotas, vem a jogada mais recentemente", () => {
    expect(resumo(analisar(jogar([ESCOCESA, "brancas", "vitoria"], [ALAPIN, "pretas", "vitoria"]))).slice(0, 2)).toEqual(["escocesa b", "siciliana p"]);
  });

  it("indica o mesmo sistema da pessoa, sempre com o minuto, e o link abre nele", () => {
    const [primeira] = analisar(DEZ).indicacoes;
    expect(sistemaDaAbertura("siciliana", primeira.item.ao)?.id).toBe("alapin");
    expect(primeira.href).toBe("/aberturas/siciliana/?sistema=alapin&c=p#partidas");
    for (const { item } of analisar(DEZ).indicacoes) expect(item.vi && item.ini !== undefined).toBeTruthy();
  });

  it("com uma abertura só, dá três episódios diferentes dela", () => {
    const { indicacoes } = analisar(jogar([ALAPIN, "brancas", "derrota"]));
    expect(new Set(indicacoes.map(({ item }) => `${item.t}-${item.e}`)).size).toBe(3);
    expect(indicacoes.every(({ item }) => item.f === "siciliana" && item.c === "b")).toBe(true);
  });

  it("pula a partida vista e põe na frente a marcada para rever, mesmo já vista", () => {
    const id = chaveDaPartida(analisar(DEZ).indicacoes[0].item.lp);
    expect(chaveDaPartida(analisar(DEZ, [id]).indicacoes[0].item.lp)).not.toBe(id);
    const [primeira] = analisar(DEZ, [id], [[id, "confuso"]]).indicacoes;
    expect([chaveDaPartida(primeira.item.lp), primeira.paraRever]).toEqual([id, true]);
  });

  it("com tudo visto, não indica nada", () => {
    expect(analisar(DEZ, INDICE.map((i) => chaveDaPartida(i.lp))).indicacoes).toEqual([]);
  });

  it("não força encaixe: abertura desconhecida ou sem o Krikor nessa cor fica sem episódio", () => {
    const d = analisar(jogar(["Undefined", "brancas", "derrota"], ["", "pretas", "vitoria"], ["Philidor Defense", "pretas", "derrota"]));
    expect(d.jogadas.map((j) => [j.familia.slug, j.noGuia])).toEqual([["outras", 0], ["outras", 0], ["philidor", 0]]);
    expect(d.indicacoes).toEqual([]);
  });

  it.each([5, 10, 25])("com %i partidas, o total e as aberturas batem", (n) => {
    const d = analisar(Array.from({ length: n }, (_, i) => ({ ...DEZ[i % 10], fim: 1000 - i })));
    expect([d.total, d.jogadas.reduce((s, j) => s + j.partidas.length, 0), d.indicacoes.length]).toEqual([n, n, 3]);
  });
});
