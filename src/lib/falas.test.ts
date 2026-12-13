import { describe, expect, it } from "vitest";
import {
  buscarNoEpisodio,
  consultaDaBusca,
  formatarTempo,
  indexar,
  linkDaPartida,
  segundoDaPartida,
  linkNoMinuto,
  padraoDeDestaque,
  partirParaDestaque,
  recortar,
  type Trecho,
} from "./falas";

const TRECHOS: Trecho[] = [
  [0, "E aí pessoal, hoje vamos jogar contra a Defesa Siciliana"],
  [20, "e eu vou desenvolver as peças rapidamente, o cavalo"],
  [40, "vai para f3 e o bispo para c4, deixa eu ver"],
  [60, "olha o garfo de cavalo aqui, que lance bonito"],
];

describe("consultaDaBusca", () => {
  it("ignora palavras de ligação e termos de uma letra", () => {
    expect(consultaDaBusca("garfo de cavalo").palavras).toEqual(["garfo", "cavalo"]);
    expect(consultaDaBusca("a e").palavras).toEqual([]);
  });

  it("mantém tudo na frase exata", () => {
    expect(consultaDaBusca("garfo de cavalo", true)).toEqual({
      palavras: ["garfo", "de", "cavalo"],
      exata: true,
    });
  });

  it("se só sobrarem palavras de ligação, usa elas mesmas", () => {
    expect(consultaDaBusca("de que").palavras).toEqual(["de", "que"]);
  });
});

describe("buscarNoEpisodio", () => {
  const ep = indexar(TRECHOS);
  const buscar = (texto: string, exata = false) =>
    buscarNoEpisodio(ep, consultaDaBusca(texto, exata)).map((a) => a.segundos);

  it("acha sem diferenciar acento nem caixa", () => {
    expect(buscar("siciliana")).toEqual([0]);
    expect(buscar("PEÇAS")).toEqual([20]);
  });

  it("acha pelo começo da palavra, mas não no meio dela", () => {
    expect(buscar("cavalos")).toEqual([]);
    expect(buscar("cavalo")).toEqual([20, 60]);
    expect(buscar("esenvolver")).toEqual([]); // no meio da palavra não vale
    expect(buscar("desenv")).toEqual([20]);
  });

  it("exige todas as palavras", () => {
    expect(buscar("garfo cavalo")).toEqual([60]);
    expect(buscar("garfo torre")).toEqual([]);
  });

  it("no modo exato exige a frase junta e na ordem", () => {
    expect(buscar("garfo de cavalo", true)).toEqual([60]);
    expect(buscar("cavalo de garfo", true)).toEqual([]);
  });

  it("acha palavras separadas pelo corte entre dois trechos, sem repetir o achado", () => {
    expect(buscar("rapidamente cavalo bispo")).toEqual([20]);
    expect(buscar("cavalo vai").filter((s) => s === 20)).toHaveLength(1);
  });

  it("acha frase exata que atravessa o corte", () => {
    expect(buscar("cavalo vai para", true)).toEqual([20]);
  });

  it("não acha nada sem palavras úteis", () => {
    expect(buscarNoEpisodio(ep, { palavras: [], exata: false })).toEqual([]);
  });
});

describe("destaque", () => {
  it("marca a palavra inteira com ou sem acento, só no começo de palavra", () => {
    const padrao = padraoDeDestaque(consultaDaBusca("peca").palavras);
    const partes = partirParaDestaque("as peças e a peça, não a especial", padrao);
    expect(partes.filter((p) => p.destaque).map((p) => p.texto)).toEqual(["peças", "peça"]);
    expect(partes.map((p) => p.texto).join("")).toBe("as peças e a peça, não a especial");
  });

  it("sem busca devolve o texto inteiro", () => {
    expect(partirParaDestaque("oi", null)).toEqual([{ texto: "oi", destaque: false }]);
  });
});

describe("recortar", () => {
  const longo = `${"palavra ".repeat(60)}garfo ${"outra ".repeat(60)}`;

  it("mantém textos curtos", () => {
    expect(recortar("texto curto", null)).toBe("texto curto");
  });

  it("recorta em volta do achado e marca o corte com reticências", () => {
    const r = recortar(longo, padraoDeDestaque(["garfo"]), 120);
    expect(r).toContain("garfo");
    expect(r.length).toBeLessThanOrEqual(130);
    expect(r.startsWith("… ")).toBe(true);
    expect(r.endsWith(" …")).toBe(true);
  });
});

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
