import { describe, expect, it } from "vitest";
import {
  dadosDaCurva,
  dominio,
  montarCurva,
  pontoMaisProximo,
  proximoPeloTeclado,
  type Area,
  type PontoDaCurva,
} from "./curva";
import { todasAsPartidas } from "./indice";

const AREA: Area = { largura: 400, altura: 300, esquerda: 40, direita: 10, topo: 20, base: 30 };
const ponto = (t: number, o: number, rk: number): PontoDaCurva => ({
  t,
  e: 1,
  o,
  rk,
  ra: 500,
  v: "fulano",
  a: "Jogo Escocês",
  rs: true,
  fs: false,
});

describe("dadosDaCurva", () => {
  const partidas = todasAsPartidas();
  const { pontos, titulos } = dadosDaCurva(partidas);

  it("tem uma partida por ponto, sem rating nulo, numerada dentro da temporada", () => {
    expect(pontos.length).toBe(partidas.filter((p) => p.ratingKrikor !== null).length);
    for (let t = 1; t <= 7; t++) {
      const daTemporada = pontos.filter((p) => p.t === t);
      expect(daTemporada.map((p) => p.o)).toEqual(daTemporada.map((_, i) => i + 1));
    }
  });

  it("guarda o título de cada episódio uma vez só e a abertura em português", () => {
    expect(Object.keys(titulos).length).toBeGreaterThan(100);
    expect(pontos.some((p) => p.a === "Jogo Escocês")).toBe(true);
  });
});

describe("dominio", () => {
  it("vai do menor ao maior rating com folga, em centenas", () => {
    expect(dominio([432, 1287])).toEqual([300, 1400]);
    expect(dominio([])).toEqual([400, 800]);
  });
});

describe("montarCurva", () => {
  const pontos = [ponto(1, 1, 450), ponto(1, 2, 900), ponto(2, 1, 1300), ponto(2, 2, 1700)];
  const curva = montarCurva(pontos, AREA);

  it("põe os pontos de ponta a ponta e o rating maior mais alto", () => {
    expect(curva.pontos[0].x).toBe(AREA.esquerda);
    expect(curva.pontos.at(-1)!.x).toBe(AREA.largura - AREA.direita);
    expect(curva.pontos[3].y).toBeLessThan(curva.pontos[0].y);
  });

  it("não liga uma temporada à outra e marca onde começa a seguinte", () => {
    expect(curva.linhas).toHaveLength(2);
    expect(curva.divisorias.map((d) => d.temporada)).toEqual([2]);
  });

  it("mostra as quatro faixas recortadas pelo domínio, sem buracos", () => {
    expect(curva.faixas.map((f) => f.id)).toEqual(["400-800", "800-1200", "1200-1600", "1600+"]);
    const fundo = AREA.altura - AREA.base;
    expect(curva.faixas[0].y + curva.faixas[0].altura).toBeCloseTo(fundo);
    expect(curva.faixas.at(-1)!.y).toBeCloseTo(AREA.topo);
    for (let i = 1; i < curva.faixas.length; i++) {
      expect(curva.faixas[i].y + curva.faixas[i].altura).toBeCloseTo(curva.faixas[i - 1].y);
    }
  });

  it("só mostra as faixas que o domínio alcança", () => {
    const so = montarCurva([ponto(1, 1, 500), ponto(1, 2, 700)], AREA);
    expect(so.faixas.map((f) => f.id)).toEqual(["400-800"]);
    expect(so.divisorias).toEqual([]);
  });

  it("centraliza um ponto sozinho", () => {
    expect(montarCurva([ponto(1, 1, 500)], AREA).pontos[0].x).toBe(AREA.esquerda + (400 - 50) / 2);
  });
});

describe("navegação", () => {
  it("acha o ponto mais perto do mouse", () => {
    expect(pontoMaisProximo([10, 50, 90], 62)).toBe(1);
    expect(pontoMaisProximo([10, 50, 90], 200)).toBe(2);
  });

  it("move com as setas sem passar das pontas", () => {
    expect(proximoPeloTeclado("ArrowRight", 3, 10)).toBe(4);
    expect(proximoPeloTeclado("ArrowLeft", 0, 10)).toBe(0);
    expect(proximoPeloTeclado("End", 3, 10)).toBe(9);
    expect(proximoPeloTeclado("a", 3, 10)).toBeNull();
  });
});
