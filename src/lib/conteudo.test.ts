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

describe("conteúdo da temporada 6", () => {
  const conteudo = carregarConteudo(6);
  const temporada = carregarTemporada(6);

  it("tem um resumo para cada vídeo da planilha, e nenhum a mais", () => {
    expect(conteudo.size).toBe(temporada.episodios.length);
    for (const ep of temporada.episodios) {
      expect(ep.conteudo, `vídeo ${ep.linkVideo} sem resumo`).toBeDefined();
    }
  });

  it("numera os episódios de 1 a 169, em ordem", () => {
    expect(temporada.episodios.map((ep) => ep.numero)).toEqual(
      Array.from({ length: 169 }, (_, i) => i + 1),
    );
  });

  it("coloca o episódio 122 antes do 123, como no YouTube", () => {
    const titulos = temporada.episodios.slice(121, 123).map((ep) => ep.conteudo?.titulo);
    expect(titulos[0]).toMatch(/^Precisão de ENGINE/);
    expect(titulos[1]).toMatch(/^Jogo de XADREZ com 13 movimentos/);
  });

  it("todo resumo tem listas e fases preenchidas", () => {
    for (const c of conteudo.values()) {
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
});

describe("temporadas sem conteúdo", () => {
  it("mantêm a numeração pela posição na planilha", () => {
    const t = carregarTemporada(7);
    expect(t.episodios[0].numero).toBe(1);
    expect(t.episodios.every((ep) => ep.conteudo === undefined)).toBe(true);
  });
});
