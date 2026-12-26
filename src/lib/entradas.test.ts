import { expect, it } from "vitest";
import { reconhecerAbertura } from "./buscaPorAbertura";
import { TEMPORADAS, carregarTemporada } from "./dados";
import { montarEntradas, numerosDaSerie } from "./entradas";
import { paraItemDaBusca, todasAsPartidas } from "./indice";

const itens = todasAsPartidas().map(paraItemDaBusca);

it("as 6 entradas da home têm o destino certo", () => {
  expect(montarEntradas().map((e) => [e.nome, e.href])).toEqual([
    ["Siciliana", "/aberturas/siciliana/#partidas"],
    ["Escocesa", "/aberturas/escocesa/#partidas"],
    ["Caro-Kann", "/aberturas/caro-kann/#partidas"],
    ["Francesa", "/aberturas/francesa/#partidas"],
    ["Londres", "/aberturas/londres/#partidas"],
    ["Alapin", "/aberturas/siciliana/?sistema=alapin#partidas"],
  ]);
});

it("a contagem é a mesma da busca pelo nome, e cada tabuleiro é diferente", () => {
  const entradas = montarEntradas();
  for (const e of entradas) expect(reconhecerAbertura(e.nome, itens)?.itens.length, e.nome).toBe(e.partidas);
  expect(new Set(entradas.map((e) => e.posicao)).size).toBe(entradas.length);
});

it("os números da apresentação vêm das partidas", () => {
  // Até a T7: 1546, 1520 e 1515. Tudo o que entrou depois foi provado, então tem vídeo e minuto.
  const depois = TEMPORADAS.slice(7).reduce((soma, n) => soma + carregarTemporada(n).totalPartidas, 0);
  expect(numerosDaSerie()).toEqual({ partidas: 1546 + depois, comVideo: 1520 + depois, comMinuto: 1515 + depois });
});
