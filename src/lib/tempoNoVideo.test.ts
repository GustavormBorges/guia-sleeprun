import { describe, expect, it } from "vitest";
import { formatarTempo, linkDaPartida, linkNoMinuto, segundoDaPartida } from "./tempoNoVideo";

describe("tempo", () => {
  it("formata minutos e horas", () => {
    expect(formatarTempo(754)).toBe("12:34");
    expect(formatarTempo(3725)).toBe("1:02:05");
    expect(formatarTempo(5)).toBe("0:05");
  });

  it("monta o link do YouTube 3 segundos antes", () => {
    expect(linkNoMinuto("https://www.youtube.com/watch?v=abc", 100)).toBe(
      "https://www.youtube.com/watch?v=abc&t=97s",
    );
    expect(linkNoMinuto("https://www.youtube.com/watch?v=abc", 1)).toBe(
      "https://www.youtube.com/watch?v=abc&t=0s",
    );
  });

  it("leva ao começo da partida, 5 segundos antes do primeiro lance", () => {
    expect(linkDaPartida("https://www.youtube.com/watch?v=abc", 125)).toBe(
      "https://www.youtube.com/watch?v=abc&t=120s",
    );
    expect(linkDaPartida("https://www.youtube.com/watch?v=abc", 3)).toBe(
      "https://www.youtube.com/watch?v=abc&t=0s",
    );
  });

  it("dá o segundo em que o player deve abrir, sem passar de 0", () => {
    expect(segundoDaPartida(125)).toBe(120);
    expect(segundoDaPartida(3)).toBe(0);
  });
});
