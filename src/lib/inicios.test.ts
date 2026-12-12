import { describe, expect, it } from "vitest";
import { carregarTemporadas, juntarInicios, type Partida } from "./dados";
import { carregarInicios } from "./inicios";
import { idDaPartida } from "./resultados";

const partida = (id: number, video: string): Partida => ({
  linkPartida: `https://www.chess.com/game/live/${id}`,
  linkVideo: `https://www.youtube.com/watch?v=${video}`,
  abertura: "",
  adversario: "",
  ratingKrikor: null,
  ratingAdversario: null,
  precisaoKrikor: null,
  precisaoAdversario: null,
  data: "",
});

describe("juntarInicios", () => {
  it("acrescenta o início só às partidas que constam no mapa", () => {
    const partidas = [partida(1, "a"), partida(2, "a")];
    const r = juntarInicios(partidas, new Map([["2", 95]]));
    expect(r[0].inicio).toBeUndefined();
    expect(r[1].inicio).toBe(95);
  });

  it("sem mapa, devolve as mesmas partidas", () => {
    const partidas = [partida(1, "a")];
    expect(juntarInicios(partidas, new Map())).toBe(partidas);
  });
});

describe("dados/inicios-das-partidas.json", () => {
  const inicios = carregarInicios();
  const partidas = carregarTemporadas().flatMap((t) => t.episodios.flatMap((e) => e.partidas));

  it("só tem partidas que existem nas planilhas, com segundos inteiros", () => {
    const ids = new Set(partidas.map((p) => idDaPartida(p.linkPartida)));
    for (const [id, segundos] of inicios) {
      expect(ids.has(id), `partida ${id}`).toBe(true);
      expect(Number.isInteger(segundos), `partida ${id}`).toBe(true);
    }
  });

  it("só marca partidas de vídeos com mais de uma partida", () => {
    const porVideo = new Map<string, number>();
    for (const p of partidas) porVideo.set(p.linkVideo, (porVideo.get(p.linkVideo) ?? 0) + 1);
    for (const p of partidas) {
      if (p.inicio !== undefined) expect(porVideo.get(p.linkVideo)).toBeGreaterThan(1);
    }
  });

  it("no mesmo vídeo, as partidas começam na ordem em que foram jogadas", () => {
    const porVideo = new Map<string, Array<{ id: number; inicio: number }>>();
    for (const p of partidas) {
      if (p.inicio === undefined) continue;
      const lista = porVideo.get(p.linkVideo) ?? [];
      lista.push({ id: Number(idDaPartida(p.linkPartida)), inicio: p.inicio });
      porVideo.set(p.linkVideo, lista);
    }
    for (const [video, lista] of porVideo) {
      const porId = [...lista].sort((a, b) => a.id - b.id);
      const inicios = porId.map((x) => x.inicio);
      expect(inicios, video).toEqual([...inicios].sort((a, b) => a - b));
    }
  });
});
