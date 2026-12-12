import { beforeEach, describe, expect, it } from "vitest";
import {
  guardarFiltros,
  guardarRolagem,
  origemDe,
  pedirRestauracao,
  registrarRota,
  rolagemParaRestaurar,
  rotuloDaOrigem,
} from "./rotas";

class ArmazenamentoFalso {
  private dados = new Map<string, string>();
  getItem(chave: string) {
    return this.dados.get(chave) ?? null;
  }
  setItem(chave: string, valor: string) {
    this.dados.set(chave, valor);
  }
}

beforeEach(() => {
  Object.assign(globalThis, { sessionStorage: new ArmazenamentoFalso() });
});

const EP = "/temporada/3/episodio/14/";

describe("origemDe", () => {
  it("volta para a busca com os filtros que ela tinha", () => {
    registrarRota("/busca/", false);
    guardarFiltros("/busca/", "?f=italiana&c=b");
    registrarRota(EP, false);
    expect(origemDe(EP)).toEqual({ rota: "/busca/", href: "/busca/?f=italiana&c=b" });
  });

  it("sem filtros guardados volta para a página pelo caminho", () => {
    registrarRota("/aberturas/", false);
    registrarRota(EP, false);
    expect(origemDe(EP)).toEqual({ rota: "/aberturas/", href: "/aberturas/" });
  });

  it("pular entre episódios não apaga a origem", () => {
    registrarRota("/busca/", false);
    registrarRota(EP, false);
    registrarRota("/temporada/3/episodio/15/", false);
    expect(origemDe("/temporada/3/episodio/15/")?.rota).toBe("/busca/");
  });

  it("ignora a página de créditos e a própria página", () => {
    registrarRota("/falas/", false);
    registrarRota("/creditos/", false);
    registrarRota(EP, false);
    registrarRota(EP, false);
    expect(origemDe(EP)?.rota).toBe("/falas/");
  });

  it("não há origem quando a pessoa chegou direto no episódio", () => {
    registrarRota(EP, false);
    expect(origemDe(EP)).toBeNull();
  });
});

describe("rolagem", () => {
  it("só devolve a rolagem quando a volta foi pedida, e uma vez só", () => {
    guardarRolagem("/busca/", 1234.6);
    expect(rolagemParaRestaurar("/busca/")).toBeNull();
    pedirRestauracao();
    expect(rolagemParaRestaurar("/busca/")).toBe(1235);
    expect(rolagemParaRestaurar("/busca/")).toBeNull();
  });
});

describe("rotuloDaOrigem", () => {
  it("nomeia cada tipo de página", () => {
    expect(rotuloDaOrigem("/busca/")).toBe("a busca");
    expect(rotuloDaOrigem("/aberturas/")).toBe("as aberturas");
    expect(rotuloDaOrigem("/aberturas/siciliana/")).toBe("a abertura");
    expect(rotuloDaOrigem("/falas/")).toBe("a busca nas falas");
    expect(rotuloDaOrigem("/temporada/4/")).toBe("a temporada 4");
    expect(rotuloDaOrigem("/")).toBe("o início");
  });
});
