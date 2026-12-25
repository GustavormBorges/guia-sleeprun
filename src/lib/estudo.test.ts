import { describe, expect, it } from "vitest";
import { lerEstudo, type Estudo } from "./estudo";

const alapin: Estudo = { href: "/aberturas/siciliana/?sistema=alapin&c=b", nome: "Alapin (2.c3)", cor: "b", partidas: ["1", "2"] };

describe("lerEstudo", () => {
  it("devolve o que foi guardado", () => {
    expect(lerEstudo(JSON.stringify(alapin))).toEqual(alapin);
  });

  it.each([
    ["nada", null],
    ["texto estragado", "{"],
    ["outro formato", '["a"]'],
    ["endereço de fora", JSON.stringify({ ...alapin, href: "https://exemplo.com/" })],
    ["sem partidas", JSON.stringify({ ...alapin, partidas: [] })],
  ])("%s conta como nenhum estudo", (_, guardado) => {
    expect(lerEstudo(guardado)).toBeNull();
  });
});
