import { describe, expect, it } from "vitest";
import { carregarConteudo, idDoVideo } from "./conteudo";
import { carregarTemporada } from "./dados";

describe("idDoVideo", () => {
  it("extrai o id de links do YouTube", () => {
    expect(idDoVideo("https://www.youtube.com/watch?v=XSG-A8ugz14")).toBe("XSG-A8ugz14");
    expect(idDoVideo("https://www.youtube.com/watch?v=XSG-A8ugz14&t=5s")).toBe("XSG-A8ugz14");
  });

  it("devolve null quando não há id", () => {
    expect(idDoVideo("https://www.chess.com/game/live/1")).toBeNull();
  });
});

/** Temporadas com conteúdo e quantos episódios cada uma tem no YouTube. A T2 ainda não entrou. */
const COM_CONTEUDO: Record<number, number> = { 1: 112, 3: 206, 4: 271, 5: 158, 6: 169, 7: 104 };

describe.each(Object.entries(COM_CONTEUDO).map(([n, total]) => [Number(n), total]))(
  "conteúdo da temporada %i (%i episódios)",
  (n, total) => {
    const conteudo = carregarConteudo(n);
    const temporada = carregarTemporada(n);

    it("tem um resumo para cada vídeo da planilha, e nenhum a mais", () => {
      expect(conteudo.size).toBe(temporada.episodios.length);
      for (const ep of temporada.episodios) {
        expect(ep.conteudo, `vídeo ${ep.linkVideo} sem resumo`).toBeDefined();
      }
    });

    it("numera os episódios de 1 ao total, em ordem", () => {
      expect(temporada.episodios.map((ep) => ep.numero)).toEqual(
        Array.from({ length: total }, (_, i) => i + 1),
      );
    });

    it("todo resumo tem título, listas e fases preenchidos", () => {
      for (const c of conteudo.values()) {
        expect(c.titulo.trim()).not.toBe("");
        expect(c.titulo).not.toMatch(/sleeprun\s*S\d+E\d+/i);
        for (const lista of [c.regrasDeOuro, c.errosDoAdversario, c.padroes]) {
          expect(lista.length).toBeGreaterThan(0);
        }
        expect(c.fases.abertura).not.toBe("");
        expect(c.fases.meioJogo).not.toBe("");
        expect(c.fases.final).not.toBe("");
      }
    });

    it("não guarda ratings do guia (o site usa os da planilha)", () => {
      for (const c of conteudo.values()) {
        expect(Object.keys(c)).not.toContain("ratingInicial");
        expect(Object.keys(c)).not.toContain("faixa");
      }
    });
  },
);

describe("ordem dos episódios da temporada 6", () => {
  it("coloca o episódio 122 antes do 123, como no YouTube", () => {
    const titulos = carregarTemporada(6)
      .episodios.slice(121, 123)
      .map((ep) => ep.conteudo?.titulo);
    expect(titulos[0]).toMatch(/^Precisão de ENGINE/);
    expect(titulos[1]).toMatch(/^Jogo de XADREZ com 13 movimentos/);
  });
});

describe("temporadas sem conteúdo", () => {
  it("mantêm a numeração pela posição na planilha", () => {
    const t = carregarTemporada(2);
    expect(t.episodios[0].numero).toBe(1);
    expect(t.episodios.every((ep) => ep.conteudo === undefined)).toBe(true);
  });
});
