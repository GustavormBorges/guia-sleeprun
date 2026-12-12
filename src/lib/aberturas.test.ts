import { describe, expect, it } from "vitest";
import { FAMILIAS, familiaDaAbertura, nomeSemLances } from "./aberturas";
import { todasAsPartidas } from "./indice";

describe("nomeSemLances", () => {
  it("tira os lances no fim do nome", () => {
    expect(nomeSemLances("Van t Kruijs Opening 1...e5")).toBe("Van t Kruijs Opening");
    expect(nomeSemLances("Scotch Game 3.Nf3")).toBe("Scotch Game");
    expect(nomeSemLances("Caro Kann Defense Advance Tal Variation...6.Qxd3 e6")).toBe(
      "Caro Kann Defense Advance Tal Variation",
    );
  });

  it("mantém números que fazem parte do nome", () => {
    expect(nomeSemLances("Caro Kann Defense Advance Short Variation with 4 Nf3")).toBe(
      "Caro Kann Defense Advance Short Variation with 4 Nf3",
    );
    expect(nomeSemLances("Caro Kann Defense Advance Short Variation with 4 Nf3...e6")).toBe(
      "Caro Kann Defense Advance Short Variation with 4 Nf3",
    );
  });
});

describe("familiaDaAbertura", () => {
  it.each([
    ["Alapin Sicilian Defense", "siciliana"],
    ["Sicilian Defense Smith Morra Gambit", "siciliana"],
    ["Indian Game East Indian London System", "londres"],
    ["Four Knights Game Scotch Variation Accepted", "quatro-cavalos"],
    ["Bishops Opening Berlin Defense", "bispo"],
    ["Scotch Game Classical Variation", "escocesa"],
    ["Kings Indian Defense Normal Variation", "india-do-rei"],
    ["Petrovs Defense Classical Cozio Attack", "petrov"],
    ["Slav Defense Modern Three Knights Variation", "gambito-da-dama"],
    ["Three Knights Opening", "viena"],
    // "slav" e "nimzo" não podem pegar "Yugoslav" e "Nimzowitsch".
    ["Kings Indian Attack Yugoslav Variation", "ataque-india-do-rei"],
    ["Kings Indian Defense Fianchetto Yugoslav Panno System", "india-do-rei"],
    ["Semi Slav Defense Meran Variation", "gambito-da-dama"],
    ["Nimzowitsch Defense Declined", "peao-da-dama"],
    ["Nimzowitsch Larsen Attack Modern Variation", "flancos"],
    ["Nimzo Indian Defense Kmoch Variation", "nimzo-catala"],
    ["Queens Indian Defense Fianchetto Nimzowitsch Variation", "nimzo-catala"],
  ])("%s fica em %s", (nome, slug) => {
    expect(familiaDaAbertura(nome).slug).toBe(slug);
  });

  it("tem slugs únicos", () => {
    const slugs = FAMILIAS.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("classifica quase todas as partidas da planilha fora de 'Outras aberturas'", () => {
    const todas = todasAsPartidas();
    const outras = todas.filter((p) => p.familia.slug === "outras");
    expect(todas.length).toBe(1546);
    expect(outras.length).toBeLessThanOrEqual(3);
  });
});
