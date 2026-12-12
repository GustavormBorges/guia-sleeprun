import { describe, expect, it } from "vitest";
import { idDaVariacao } from "./busca";
import type { Partida, Temporada } from "./dados";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "./indice";

/** A mesma regra do filtro `v` da busca da família. */
const daVariacao = (itens: ReturnType<typeof paraItemDaBusca>[], id: string) =>
  itens.filter((i) => idDaVariacao(i.a) === id);

describe("variações de cada família", () => {
  const familias = estatisticasPorFamilia(todasAsPartidas());

  it("somam o total da família, sem partida repetida, e o filtro mostra o número da tabela", () => {
    for (const e of familias) {
      const itens = e.partidas.map(paraItemDaBusca);
      expect(e.variacoes.reduce((s, v) => s + v.partidas, 0)).toBe(e.partidas.length);
      const vistas = new Set<string>();
      for (const v of e.variacoes) {
        const filtradas = daVariacao(itens, v.id);
        expect(filtradas.length, `${e.familia.slug}: ${v.nome}`).toBe(v.partidas);
        for (const i of filtradas) {
          expect(vistas.has(i.lp)).toBe(false);
          vistas.add(i.lp);
        }
      }
      expect(vistas.size).toBe(e.partidas.length);
    }
  });

  it("têm identificadores e nomes únicos dentro da família", () => {
    for (const e of familias) {
      expect(new Set(e.variacoes.map((v) => v.id)).size).toBe(e.variacoes.length);
      expect(new Set(e.variacoes.map((v) => v.nome)).size).toBe(e.variacoes.length);
    }
  });

  it("filtra por igualdade exata, não pelo começo do nome", () => {
    const india = familias.find((e) => e.familia.slug === "india-do-rei")!;
    const itens = india.partidas.map(paraItemDaBusca);
    const base = india.variacoes.find((v) => v.nome === "Defesa Índia do Rei")!;
    expect(base.originais).toEqual(["Kings Indian Defense"]);
    expect(daVariacao(itens, base.id).every((i) => i.ao === "Kings Indian Defense")).toBe(true);
    expect(india.variacoes.some((v) => v.nome.startsWith("Defesa Índia do Rei,"))).toBe(true);
  });
});

describe("junção de nomes iguais em português", () => {
  const partida = (abertura: string, n: number): Partida => ({
    linkPartida: `https://www.chess.com/game/live/${n}`,
    linkVideo: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
    abertura,
    adversario: "fulano",
    ratingKrikor: 500,
    ratingAdversario: 400,
    precisaoKrikor: 90,
    precisaoAdversario: 80,
    data: "1/1/2024",
    resultado: n === 1 ? "vitoria" : "derrota",
  });
  const temporada: Temporada = {
    numero: 1,
    episodios: [
      {
        numero: 1,
        linkVideo: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
        partidas: [partida("Alekhines Defense", 1), partida("Alekhine Defense 2.e5", 2), partida("Alekhines Defense Hunt Variation", 3)],
      },
    ],
    totalPartidas: 3,
    ratingMin: 400,
    ratingMax: 500,
    primeiraData: "1/1/2024",
    ultimaData: "1/1/2024",
  };

  it("vira uma linha só, somando partidas e placar, e o filtro pega os dois originais", () => {
    const [alekhine] = estatisticasPorFamilia(todasAsPartidas([temporada]));
    const junta = alekhine.variacoes.find((v) => v.nome === "Defesa Alekhine")!;
    expect(junta.originais.toSorted()).toEqual(["Alekhine Defense", "Alekhines Defense"]);
    expect(junta.partidas).toBe(2);
    expect(junta.placar.vitorias + junta.placar.derrotas).toBe(2);
    expect(daVariacao(alekhine.partidas.map(paraItemDaBusca), junta.id)).toHaveLength(2);
  });
});
