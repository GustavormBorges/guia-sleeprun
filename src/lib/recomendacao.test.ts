import { describe, expect, it } from "vitest";
import { idDaVariacao } from "./busca";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "./indice";
import { capituloDaPartida, recomendar } from "./recomendacao";
import { chaveDaPartida } from "./vistos";

const familias = estatisticasPorFamilia(todasAsPartidas());
const siciliana = familias.find((e) => e.familia.slug === "siciliana")!.partidas.map(paraItemDaBusca).filter((i) => !i.sv);
const id = (i: (typeof siciliana)[number]) => chaveDaPartida(i.lp);
const alapin = siciliana.filter((i) => capituloDaPartida(i).id === "alapin");

describe("recomendar", () => {
  it("sem nada visto, começa pela primeira da lista", () => {
    expect(recomendar(siciliana, new Set())?.proxima).toBe(siciliana[0]);
  });

  it("fica no capítulo da última partida vista, na ordem da lista, e conta as que faltam nele", () => {
    const r = recomendar(siciliana, new Set([id(siciliana.find((i) => capituloDaPartida(i).id !== "alapin")!), id(alapin[3])]));
    expect(r).toEqual({ proxima: alapin[0], capitulo: "Alapin (2.c3)", faltam: alapin.length - 1 });
  });

  it("nunca recomenda partida vista enquanto houver outra pendente", () => {
    const vistos = new Set<string>();
    for (let n = siciliana.length; n > 0; n--) {
      const r = recomendar(siciliana, vistos)!;
      expect(vistos.has(id(r.proxima))).toBe(false);
      vistos.add(id(r.proxima));
    }
    expect(recomendar(siciliana, vistos)).toBeNull();
  });

  it("com o capítulo completo, passa para outro com partida pendente", () => {
    const r = recomendar(siciliana, new Set(alapin.map(id)))!;
    expect(r.capitulo).not.toBe("Alapin (2.c3)");
    expect(r.proxima).toBe(siciliana.find((i) => capituloDaPartida(i).id !== "alapin"));
  });

  it("vistas de outra abertura e lista vazia não atrapalham", () => {
    expect(recomendar(siciliana, new Set(["1"]))?.proxima).toBe(siciliana[0]);
    expect(recomendar([], new Set(["1"]))).toBeNull();
  });
});

it("o capítulo de cada partida é o mesmo da página da abertura", () => {
  for (const e of familias) {
    for (const p of e.partidas.map(paraItemDaBusca)) {
      const v = idDaVariacao(p.a);
      const daPagina = e.grupos.length > 0 ? e.grupos.find((g) => g.variacoes.some((x) => x.id === v))?.id : v;
      expect(capituloDaPartida(p).id, p.lp).toBe(daPagina);
    }
  }
});
