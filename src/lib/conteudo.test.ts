import { describe, expect, it } from "vitest";
import { carregarConteudo, idDoVideo, temResumo } from "./conteudo";
import { carregarTemporada, juntarConteudo, faixaDeRating } from "./dados";

describe("idDoVideo", () => {
  it("extrai o id de links do YouTube", () => {
    expect(idDoVideo("https://www.youtube.com/watch?v=XSG-A8ugz14")).toBe("XSG-A8ugz14");
    expect(idDoVideo("https://www.youtube.com/watch?v=XSG-A8ugz14&t=5s")).toBe("XSG-A8ugz14");
  });

  it("devolve null quando não há id", () => {
    expect(idDoVideo("https://www.chess.com/game/live/1")).toBeNull();
  });
});

/** Temporadas com conteúdo e quantos episódios cada uma tem no YouTube. */
const COM_CONTEUDO: Record<number, number> = {
  1: 112,
  2: 192,
  3: 206,
  4: 271,
  5: 160,
  6: 169,
  7: 104,
};
// A temporada em andamento é conferida em temporadaAtual.test.ts: o resumo pode chegar depois do vídeo.

/** Episódios que o guia de referência não cobre: entram só com título. */
const SEM_RESUMO = new Set(["RYSHNV6mb4U", "79HZ3F6nV_s", "qqNxfVPfofA", "-ZiiNYYBTw0", "eObxrWhgEO0", "Uk9U1itCFUI"]);

describe.each(Object.entries(COM_CONTEUDO).map(([n, total]) => [Number(n), total]))(
  "conteúdo da temporada %i (%i episódios)",
  (n, total) => {
    const conteudo = carregarConteudo(n);
    // O grupo das partidas sem vídeo na série (link vazio) não é um episódio.
    const videos = carregarTemporada(n).episodios.filter((ep) => ep.linkVideo !== "");

    it("tem um resumo para cada vídeo da planilha, e nenhum a mais", () => {
      expect(conteudo.size).toBe(videos.length);
      for (const ep of videos) {
        expect(ep.conteudo, `vídeo ${ep.linkVideo} sem resumo`).toBeDefined();
      }
    });

    it("numera os episódios de 1 ao total, em ordem", () => {
      const daSerie = videos.filter((ep) => !ep.conteudo?.foraDaSerie);
      expect(daSerie.map((ep) => ep.numero)).toEqual(
        Array.from({ length: total }, (_, i) => i + 1),
      );
    });

    it("todo resumo tem título, listas e fases preenchidos", () => {
      for (const c of conteudo.values()) {
        expect(c.titulo.trim()).not.toBe("");
        expect(c.titulo).not.toMatch(/sleeprun\s*S\d+E\d+/i);
        if (c.foraDaSerie || SEM_RESUMO.has(c.id)) continue;
        expect(temResumo(c), `episódio ${c.num} sem resumo`).toBe(true);
        for (const lista of [c.regrasDeOuro, c.errosDoAdversario, c.padroes]) {
          expect(lista.length).toBeGreaterThan(0);
        }
        expect(c.fases?.abertura).not.toBe("");
        expect(c.fases?.meioJogo).not.toBe("");
        expect(c.fases?.final).not.toBe("");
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

describe("temporada 2", () => {
  const episodios = carregarTemporada(2).episodios;

  it("lista os 4 episódios que o guia não tem, só com título e sem página de resumo", () => {
    for (const num of [54, 57, 178, 179]) {
      const ep = episodios.find((x) => x.numero === num);
      expect(ep?.conteudo?.titulo, `episódio ${num}`).toBeTruthy();
      expect(temResumo(ep?.conteudo)).toBe(false);
    }
  });

  it("deixa o vídeo fora da playlist logo depois do episódio 186, sem número", () => {
    const i = episodios.findIndex((x) => x.conteudo?.foraDaSerie);
    expect(i).toBeGreaterThan(0);
    expect(episodios[i - 1].numero).toBe(186);
    expect(episodios[i + 1].numero).toBe(187);
    expect(temResumo(episodios[i].conteudo)).toBe(false);
  });
});

it("o episódio bônus fecha a T2, e as partidas de 3 minutos não entram na faixa de rating da T3", () => {
  const comVideo = carregarTemporada(2).episodios.filter((ep) => ep.linkVideo !== "");
  expect(comVideo).toHaveLength(194);
  expect(comVideo.at(-1)?.conteudo?.foraDaSerie).toBe("Episódio bônus");
  const t3 = carregarTemporada(3);
  const faixa = (video: string) => faixaDeRating(t3.episodios.filter((ep) => ep.linkVideo.endsWith(video))[0]);
  expect(["mLBw5Fs6Jag", "WC2yzR_3PLk", "h0ynjXbMVcs"].map(faixa)).toEqual(["1653", "1708", "1981"]);
  expect([t3.ratingMin, t3.ratingMax]).toEqual([410, 2222]);
});

describe("juntarConteudo", () => {
  it("sem conteúdo, devolve os episódios como estão (numeração pela planilha)", () => {
    const eps = carregarTemporada(7).episodios.map((ep) => ({
      ...ep,
      conteudo: undefined,
    }));
    expect(juntarConteudo(eps, new Map())).toBe(eps);
  });
});
