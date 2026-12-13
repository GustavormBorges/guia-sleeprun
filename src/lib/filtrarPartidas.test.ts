import { describe, expect, it } from "vitest";
import type { Partida } from "./dados";
import { filtrarPartidas, normalizar } from "./busca";

const partida = (abertura: string, adversario = "fulano"): Partida => ({
  linkPartida: "https://www.chess.com/game/live/1",
  linkVideo: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
  abertura,
  adversario,
  ratingKrikor: 500,
  ratingAdversario: 400,
  precisaoKrikor: 90,
  precisaoAdversario: 80,
  data: "1/1/2024",
});

describe("filtrarPartidas (busca da temporada)", () => {
  const partidas = [partida("Sicilian Defense Smith Morra Gambit"), partida("Ruy Lopez Opening Berlin Defense")];
  const buscar = (termo: string, titulo = "Um título qualquer") =>
    filtrarPartidas(partidas, titulo, normalizar(termo), "", "").map((p) => p.abertura);

  it("acha pelo nome da família em português", () => {
    expect(buscar("Siciliana")).toEqual(["Sicilian Defense Smith Morra Gambit"]);
  });

  it("acha várias palavras fora de ordem", () => {
    expect(buscar("berlin ruy")).toEqual(["Ruy Lopez Opening Berlin Defense"]);
  });

  it("palavras do título valem para as partidas do episódio", () => {
    expect(buscar("mate ruy", "Um MATE incrível")).toEqual(["Ruy Lopez Opening Berlin Defense"]);
  });

  it("filtra pela cor do Krikor", () => {
    const comCor = [
      { ...partida("Sicilian Defense"), cor: "brancas" as const },
      { ...partida("Ruy Lopez Opening"), cor: "pretas" as const },
      partida("Italian Game"),
    ];
    const cores = (cor: string) => filtrarPartidas(comCor, "", "", "", "", cor).map((p) => p.abertura);
    expect(cores("brancas")).toEqual(["Sicilian Defense"]);
    expect(cores("pretas")).toEqual(["Ruy Lopez Opening"]);
    expect(cores("")).toHaveLength(3);
  });
});
