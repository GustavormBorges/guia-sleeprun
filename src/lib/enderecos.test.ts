import { describe, expect, it } from "vitest";
import { caminhosDoSite } from "./enderecos";
import { TEMPORADAS } from "./temporadas";

describe("caminhosDoSite", () => {
  const caminhos = caminhosDoSite();

  it("não repete caminho e todos terminam em barra", () => {
    expect(new Set(caminhos).size).toBe(caminhos.length);
    for (const c of caminhos) expect(c.startsWith("/") && c.endsWith("/"), c).toBe(true);
  });

  it("tem as páginas principais, as temporadas e os episódios", () => {
    for (const c of ["/", "/busca/", "/aberturas/", "/conceitos/", "/creditos/", "/minhas-partidas/", "/revisao/", "/temporada/", ...TEMPORADAS.map((n) => `/temporada/${n}/`)]) {
      expect(caminhos).toContain(c);
    }
    expect(caminhos.filter((c) => c.includes("/episodio/")).length).toBeGreaterThan(1000);
  });

  it("não inclui a curva, que saiu do site", () => {
    expect(caminhos.some((c) => c.includes("curva"))).toBe(false);
  });
});
