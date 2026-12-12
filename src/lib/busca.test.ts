import { describe, expect, it } from "vitest";
import { combina, normalizar } from "./busca";

describe("normalizar", () => {
  it("tira acentos, caixa e pontuação", () => {
    expect(normalizar("  Caro-Kann Defense, 2.d4! ")).toBe("caro kann defense 2 d4");
    expect(normalizar("Gambito da Dâma")).toBe("gambito da dama");
  });
});

describe("combina", () => {
  it("acha 'Caro-Kann' em 'Caro Kann Defense' e o contrário", () => {
    expect(combina("Caro Kann Defense 2.d4", normalizar("Caro-Kann"))).toBe(true);
    expect(combina("Caro-Kann Defense", normalizar("caro kann"))).toBe(true);
  });

  it("não acha o que não está no texto", () => {
    expect(combina("Sicilian Defense", normalizar("Caro-Kann"))).toBe(false);
  });

  it("busca vazia combina com tudo", () => {
    expect(combina("qualquer coisa", normalizar(""))).toBe(true);
  });
});
