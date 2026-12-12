import { describe, expect, it } from "vitest";
import { chaveData, combinaTodas, normalizar } from "./busca";

describe("normalizar", () => {
  it("tira acentos, caixa e pontuação", () => {
    expect(normalizar("  Caro-Kann Defense, 2.d4! ")).toBe("caro kann defense 2 d4");
    expect(normalizar("Gambito da Dâma")).toBe("gambito da dama");
  });
});

describe("combinaTodas", () => {
  it("acha 'Caro-Kann' em 'Caro Kann Defense' e o contrário", () => {
    expect(combinaTodas("Caro Kann Defense 2.d4", normalizar("Caro-Kann"))).toBe(true);
    expect(combinaTodas("Caro-Kann Defense", normalizar("caro kann"))).toBe(true);
  });

  it("não acha o que não está no texto", () => {
    expect(combinaTodas("Sicilian Defense", normalizar("Caro-Kann"))).toBe(false);
  });

  it("busca vazia combina com tudo", () => {
    expect(combinaTodas("qualquer coisa", normalizar(""))).toBe(true);
  });
});

describe("combinaTodas com várias palavras", () => {
  it("acha cada palavra em qualquer ordem e lugar", () => {
    expect(combinaTodas("Ruy Lopez Opening Berlin Defense", normalizar("berlin ruy"))).toBe(true);
    expect(combinaTodas("Ruy Lopez Opening Berlin Defense", normalizar("ruy najdorf"))).toBe(false);
  });
});

describe("chaveData", () => {
  it("ordena d/m/aaaa pela data de verdade", () => {
    expect(chaveData("20/8/2024")).toBe(20240820);
    expect(chaveData("1/12/2023")).toBeLessThan(chaveData("2/1/2024"));
  });
});
