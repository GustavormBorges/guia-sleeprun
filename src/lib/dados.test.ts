import { describe, expect, it } from "vitest";
import {
  TEMPORADAS,
  agruparEpisodios,
  contarVideos,
  carregarTemporada,
  lerPartidas,
  parseCsv,
} from "./dados";

describe("parseCsv", () => {
  it("lê campos com aspas, vírgulas e aspas duplas", () => {
    expect(parseCsv('a,"b,c","d ""e"""\n1,2,3\n')).toEqual([
      ["a", "b,c", 'd "e"'],
      ["1", "2", "3"],
    ]);
  });
});

describe("lerPartidas e agruparEpisodios", () => {
  const csv = [
    "LINK DA PARTIDA,LINK DO VÍDEO,ABERTURA,NOME ADVERSÁRIO,RATING KRIKOR,RATING ADVERSÁRIO,PRECISÃO KRIKOR,PRECISÃO ADVERSÁRIO,DATA",
    "https://www.chess.com/game/live/1,https://youtu.be/a,Abertura A,x,500,400,90,80,3/4/2021",
    "https://www.chess.com/game/live/2,https://youtu.be/a,Abertura B,y,510,,95,,3/4/2021",
    "https://www.chess.com/game/live/3,https://youtu.be/b,Abertura C,z,520,450,,,4/4/2021",
    ",,,,,,,,",
  ].join("\n");

  it("ignora linhas sem link de partida e trata números vazios", () => {
    const partidas = lerPartidas(csv);
    expect(partidas).toHaveLength(3);
    expect(partidas[1].ratingAdversario).toBeNull();
    expect(partidas[2].precisaoKrikor).toBeNull();
  });

  it("lê as colunas pelo nome do cabeçalho, em qualquer ordem", () => {
    const embaralhado = [
      "DATA,NOME ADVERSÁRIO,LINK DO VÍDEO,LINK DA PARTIDA,PRECISÃO ADVERSÁRIO,ABERTURA,RATING KRIKOR,RATING ADVERSÁRIO,PRECISÃO KRIKOR",
      "3/4/2021,x,https://youtu.be/a,https://www.chess.com/game/live/1,80,Abertura A,500,400,90",
    ].join("\n");
    expect(lerPartidas(embaralhado)[0]).toEqual({
      linkPartida: "https://www.chess.com/game/live/1",
      linkVideo: "https://youtu.be/a",
      abertura: "Abertura A",
      adversario: "x",
      ratingKrikor: 500,
      ratingAdversario: 400,
      precisaoKrikor: 90,
      precisaoAdversario: 80,
      data: "3/4/2021",
    });
  });

  it("falha, dizendo quais, quando falta uma coluna", () => {
    const semData = "LINK DA PARTIDA,LINK DO VÍDEO,ABERTURA\nhttps://a,https://b,c";
    expect(() => lerPartidas(semData)).toThrow(/NOME ADVERSARIO.*DATA/);
  });

  it("agrupa partidas por vídeo mantendo a ordem", () => {
    const episodios = agruparEpisodios(lerPartidas(csv));
    expect(episodios.map((e) => e.partidas.length)).toEqual([2, 1]);
    expect(episodios.map((e) => e.numero)).toEqual([1, 2]);
  });

  it("põe as partidas sem vídeo num grupo no fim, que não conta como vídeo", () => {
    const linhas = [
      "https://www.chess.com/game/live/1,,A,x,500,400,90,80,3/4/2021",
      "https://www.chess.com/game/live/2,https://youtu.be/a,A,x,500,400,90,80,3/4/2021",
      "https://www.chess.com/game/live/3,,A,x,500,400,90,80,3/4/2021",
    ];
    const cab = "LINK DA PARTIDA,LINK DO VÍDEO,ABERTURA,NOME ADVERSÁRIO,RATING KRIKOR,RATING ADVERSÁRIO,PRECISÃO KRIKOR,PRECISÃO ADVERSÁRIO,DATA";
    const episodios = agruparEpisodios(lerPartidas([cab, ...linhas].join("\n")));
    expect(episodios.map((e) => e.linkVideo)).toEqual(["https://youtu.be/a", ""]);
    expect(episodios[1].partidas.length).toBe(2);
    expect(contarVideos(episodios)).toBe(1);
  });
});

describe("dados reais", () => {
  const esperado: Record<number, number> = {
    1: 120,
    2: 226,
    3: 219,
    4: 304,
    5: 247,
    6: 226,
    7: 204,
  };

  it.each(TEMPORADAS)("temporada %i tem todas as partidas e vídeos", (n) => {
    const t = carregarTemporada(n);
    if (n in esperado) expect(t.totalPartidas).toBe(esperado[n]);
    expect(t.episodios.length).toBeGreaterThan(0);
    for (const ep of t.episodios) {
      // Só o grupo das partidas sem vídeo na série tem o link vazio, e fica no fim.
      if (ep.linkVideo === "") expect(ep).toBe(t.episodios[t.episodios.length - 1]);
      else expect(ep.linkVideo).toMatch(/^https:\/\//);
    }
  });

  it("nenhuma partida aparece duas vezes", () => {
    const links = TEMPORADAS.flatMap((n) =>
      carregarTemporada(n).episodios.flatMap((ep) => ep.partidas.map((p) => p.linkPartida)),
    );
    expect(new Set(links).size).toBe(links.length);
  });

  it.each(TEMPORADAS)("temporada %i tem nome do adversário em toda partida", (n) => {
    for (const ep of carregarTemporada(n).episodios) {
      for (const p of ep.partidas) {
        expect(p.adversario).not.toBe("");
        expect(Number.isNaN(Number(p.adversario))).toBe(true);
      }
    }
  });

  it.each(TEMPORADAS)("temporada %i tem datas no formato d/m/aaaa", (n) => {
    const t = carregarTemporada(n);
    for (const ep of t.episodios) {
      for (const p of ep.partidas) {
        expect(p.data).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
      }
    }
    expect(t.primeiraData).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
    expect(t.ultimaData).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
  });
});
