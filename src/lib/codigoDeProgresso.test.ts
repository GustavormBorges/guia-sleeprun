import { describe, expect, it } from "vitest";
import { codificarProgresso, decodificarProgresso } from "./codigoDeProgresso";

const lista = (n: number, vistos: (i: number) => boolean) =>
  Array.from({ length: n }, (_, i) => vistos(i));

describe("código de progresso", () => {
  it("ida e volta dão a mesma lista", () => {
    const casos = [
      lista(1213, () => false),
      lista(1213, () => true),
      lista(1213, (i) => i < 152),
      lista(1213, (i) => i % 3 === 0),
      lista(10, (i) => i === 9),
    ];
    for (const vistos of casos) {
      expect(
        decodificarProgresso(codificarProgresso(vistos), vistos.length),
      ).toEqual(vistos);
    }
  });

  it("quem assiste em ordem tem um código curtinho", () => {
    expect(
      codificarProgresso(lista(1213, (i) => i < 152)).replace(/-/g, "").length,
    ).toBeLessThanOrEqual(5);
  });

  it("aceita minúsculas, espaços e letras parecidas", () => {
    const vistos = lista(300, (i) => i > 20 && i < 250);
    const codigo = codificarProgresso(vistos);
    const baguncado = ` ${codigo.toLowerCase().replace(/-/g, " ").replace(/1/g, "l")} `;
    expect(decodificarProgresso(baguncado, 300)).toEqual(vistos);
  });

  it("recusa código inválido", () => {
    expect(decodificarProgresso("3ABC", 10)).toBeNull();
    expect(decodificarProgresso("2U", 10)).toBeNull();
    expect(decodificarProgresso("2Z", 10)).toBeNull();
  });

  it("ainda lê o código antigo, de vídeos", () => {
    expect(decodificarProgresso("102", 3, "1")).toEqual([true, true, false]);
    expect(decodificarProgresso("102", 3)).toBeNull();
  });

  it("vídeos novos no fim não quebram códigos antigos", () => {
    const antigos = lista(100, (i) => i < 40);
    const lido = decodificarProgresso(codificarProgresso(antigos), 120);
    expect(lido?.slice(0, 100)).toEqual(antigos);
    expect(lido?.slice(100).every((v) => !v)).toBe(true);
  });
});
