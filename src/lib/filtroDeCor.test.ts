import { describe, expect, it } from "vitest";
import { contarPorCor, corDoEndereco, passaNosFiltros, type Filtros } from "./busca";
import { foraDaContagem, reconhecerAbertura } from "./buscaPorAbertura";
import { paraItemDaBusca, todasAsPartidas } from "./indice";
import { FECHADAS } from "./fechadas";
import { sistemaDaAbertura } from "./sistemas";

const itens = todasAsPartidas(FECHADAS).map(paraItemDaBusca);
const siciliana = itens.filter((i) => i.f === "siciliana");
const doSistema = (id: string) => siciliana.filter((i) => sistemaDaAbertura(i.f, i.ao)?.id === id);
const semFiltro: Filtros = { temporada: "", familia: "", variacao: "", resultado: "", cor: "" };
const contar = (lista: typeof itens, filtros: Partial<Filtros> = {}) => {
  const c = contarPorCor(lista, { ...semFiltro, ...filtros });
  return [c[""], c.b, c.p];
};

describe("contagem do seletor de cor", () => {
  it("na página da Siciliana e com o sistema Alapin", () => {
    expect(contar(siciliana)).toEqual([266, 88, 178]);
    expect(contar(doSistema("alapin"))).toEqual([47, 25, 22]);
  });

  it("na busca, conta só o resultado principal", () => {
    const alapin = reconhecerAbertura("alapin", itens)!;
    expect(contar(alapin.itens)).toEqual([47, 25, 22]);
    expect(contar(reconhecerAbertura("siciliana", itens)!.itens)).toEqual([266, 88, 178]);
    expect(contar(Object.values(foraDaContagem("alapin", alapin, itens)).flat())).toEqual([3, 1, 2]);
  });

  it("não muda com a cor escolhida, e cada número é o tamanho da lista daquela cor", () => {
    const alapin = doSistema("alapin");
    for (const cor of ["", "b", "p"] as const) {
      expect(contar(alapin, { cor })).toEqual([47, 25, 22]);
      const n = alapin.filter((i) => passaNosFiltros(i, { ...semFiltro, cor })).length;
      expect(n).toBe(contarPorCor(alapin, semFiltro)[cor]);
    }
  });

  it("acompanha os outros filtros e mostra o zero", () => {
    expect(contar(siciliana, { variacao: "defesa-siciliana-alapin" })).toEqual([33, 15, 18]);
    expect(contar(doSistema("alapin"), { resultado: "d" })).toEqual([3, 0, 3]);
    expect(contar(doSistema("okelly"))).toEqual([5, 5, 0]);
    expect(contar(doSistema("mcdonnell"))).toEqual([10, 0, 10]);
    expect(contar(itens, { familia: "caro-kann" })).toEqual([83, 33, 50]);
  });

  it("as duas cores somam o total: nenhuma partida está sem cor", () => {
    const [todas, brancas, pretas] = contar(itens);
    expect(todas).toBe(1546);
    expect(brancas + pretas).toBe(todas);
  });
});

it("link antigo com cor continua valendo, e valor inválido é todas", () => {
  const ler = (busca: string) => corDoEndereco(new URLSearchParams(busca));
  expect([ler("c=b"), ler("sistema=alapin&c=p"), ler("q=alapin"), ler("c=x"), ler("c=")]).toEqual(["b", "p", "", "", ""]);
  // Endereços da página de temporada até 2026-12-25.
  expect([ler("c=brancas"), ler("c=pretas")]).toEqual(["b", "p"]);
});

it("clássico e clássica são a mesma busca", () => {
  const lista = (termo: string) => reconhecerAbertura(termo, itens)!.itens;
  expect(lista("clássico")).toEqual(lista("clássica"));
  expect(new Set(lista("clássica").map((i) => i.lp)).size).toBe(lista("clássica").length);
});
