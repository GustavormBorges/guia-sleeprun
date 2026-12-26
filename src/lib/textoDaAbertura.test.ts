import { describe, expect, it } from "vitest";
import { FAMILIAS_APRESENTADAS, SISTEMAS_APRESENTADOS, caminhosDosSistemas } from "./apresentacoes";
import { URL_DO_SITE, caminhosDoSite, canonico } from "./enderecos";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { sistemaDaAbertura } from "./sistemas";
import { dadosEstruturados, textoDaAbertura, textoDaFamilia } from "./textoDaAbertura";

const familias = estatisticasPorFamilia(todasAsPartidas());
const daFamilia = (slug: string) => familias.find((e) => e.familia.slug === slug)!;
const textos = [
  ...familias.filter((e) => e.familia.slug !== "outras").map((e) => ({ id: e.familia.slug, partidas: e.partidas, texto: textoDaFamilia(e.familia.slug, e.partidas)! })),
  ...Object.entries(SISTEMAS_APRESENTADOS).flatMap(([f, sistemas]) =>
    Object.entries(sistemas).map(([s, a]) => {
      const partidas = daFamilia(f).partidas.filter((p) => sistemaDaAbertura(f, p.aberturaLimpa)?.id === s);
      return { id: `${f}/${s}`, partidas, texto: textoDaAbertura(a, partidas) };
    }),
  ),
];

describe("páginas de abertura para a busca", () => {
  it("toda família tem apresentação, menos 'Outras aberturas'", () => {
    expect(familias.map((e) => e.familia.slug).filter((s) => !Object.hasOwn(FAMILIAS_APRESENTADAS, s))).toEqual(["outras"]);
  });

  it("sistema com página tem 10 partidas ou mais, e nenhum endereço publicado some", () => {
    for (const t of textos.filter((x) => x.id.includes("/"))) expect(t.partidas.length, t.id).toBeGreaterThanOrEqual(10);
    expect(caminhosDosSistemas()).toHaveLength(31);
    const caminhos = caminhosDoSite();
    for (const c of caminhosDosSistemas()) expect(caminhos).toContain(c);
    expect(caminhos).not.toContain("/aberturas/outras/");
  });

  it("título, descrição e apresentação não se repetem e cabem na busca", () => {
    for (const campo of ["titulo", "descricao", "sobre"] as const) expect(new Set(textos.map((t) => t.texto[campo])).size).toBe(textos.length);
    for (const { id, texto } of textos) {
      expect(texto.titulo.length, id).toBeLessThanOrEqual(66);
      expect(texto.descricao.length, id).toBeLessThanOrEqual(260);
    }
  });

  it("não promete curso, não vende e não se diz oficial", () => {
    for (const { id, texto } of textos) {
      const tudo = `${texto.titulo} ${texto.descricao} ${texto.sobre} ${texto.numeros}`.replace(/não oficial/g, "");
      expect(tudo, id).not.toMatch(/\bcurso|oficial|compre|garant|aulas?\b/i);
      expect(texto.descricao).toContain("não oficial");
    }
  });

  it("os números do texto são os das partidas", () => {
    for (const { id, partidas, texto } of textos) {
      expect(texto.numeros, id).toContain(`O Guia tem ${partidas.length} partidas`);
      expect(texto.faixas.reduce((s, f) => s + f.partidas, 0), id).toBe(partidas.filter((p) => p.ratingKrikor !== null).length);
    }
  });

  it("diz o lado certo", () => {
    const de = (id: string) => textos.find((t) => t.id === id)!.texto;
    expect(de("siciliana/alapin").titulo).toBe("Siciliana Alapin (2.c3): como jogar e jogar contra");
    expect(de("siciliana/smith-morra").titulo).toBe("Como jogar contra a Siciliana com 2.d4 (e o Smith-Morra)");
    expect(de("escocesa").numeros).toContain("92 jogando de brancas e 3 jogando contra, de pretas");
  });

  it("endereço canônico e dados estruturados usam o endereço do site", () => {
    expect(canonico("/aberturas/siciliana/").canonical).toBe(`${URL_DO_SITE}/aberturas/siciliana/`);
    const d = dadosEstruturados(textos[0].texto, 266, [["Aberturas", "/aberturas/"], ["Defesa Siciliana", "/aberturas/siciliana/"]]);
    expect(d["@graph"][0].url).toBe(`${URL_DO_SITE}/aberturas/siciliana/`);
  });
});
