import { expect, it } from "vitest";
import { reconhecerAbertura } from "./buscaPorAbertura";
import { montarEntradas, numerosDaSerie } from "./entradas";
import { paraItemDaBusca, todasAsPartidas } from "./indice";

const itens = todasAsPartidas().map(paraItemDaBusca);

it("as 6 entradas da home têm o destino e a contagem da página", () => {
  expect(montarEntradas().map((e) => [e.nome, e.href, e.partidas])).toEqual([
    ["Siciliana", "/aberturas/siciliana/#partidas", 266],
    ["Escocesa", "/aberturas/escocesa/#partidas", 95],
    ["Caro-Kann", "/aberturas/caro-kann/#partidas", 83],
    ["Francesa", "/aberturas/francesa/#partidas", 76],
    ["Londres", "/aberturas/londres/#partidas", 51],
    ["Alapin", "/aberturas/siciliana/?sistema=alapin#partidas", 47],
  ]);
});

it("a contagem é a mesma da busca pelo nome, e cada tabuleiro é diferente", () => {
  const entradas = montarEntradas();
  for (const e of entradas) expect(reconhecerAbertura(e.nome, itens)?.itens.length, e.nome).toBe(e.partidas);
  expect(new Set(entradas.map((e) => e.posicao)).size).toBe(entradas.length);
});

it("os números da apresentação vêm das partidas", () => {
  expect(numerosDaSerie()).toEqual({ partidas: 1546, comVideo: 1520, comMinuto: 1515 });
});
