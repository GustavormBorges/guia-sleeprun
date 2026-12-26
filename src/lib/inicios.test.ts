import { describe, expect, it } from "vitest";
import { idDoVideo } from "./conteudo";
import { carregarTemporadas, juntarInicios, type Partida } from "./dados";
import { FECHADAS } from "./fechadas";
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

const A = "aaaaaaaaaaa";
const B = "bbbbbbbbbbb";

describe("juntarInicios", () => {
  it("dá a cada partida o minuto ou a situação dela no vídeo", () => {
    const partidas = [partida(1, A), partida(2, A), partida(3, A), partida(4, B), { ...partida(5, ""), linkVideo: "" }];
    const r = juntarInicios(
      partidas,
      new Map([
        ["1", { video: A, situacao: "em-andamento" as const }],
        ["2", { video: A, segundo: 95 }],
      ]),
    );
    expect(r.map((p) => p.situacao)).toEqual(["em-andamento", "minuto", undefined, "video-proprio", "sem-video"]);
    expect(r.map((p) => p.inicio)).toEqual([undefined, 95, undefined, undefined, undefined]);
  });

  it("ignora o minuto conferido em outro vídeo", () => {
    const [p] = juntarInicios([partida(1, B)], new Map([["1", { video: A, segundo: 95 }]]));
    expect(p.inicio).toBeUndefined();
    expect(p.situacao).toBe("video-proprio");
  });
});

describe("dados/inicios-das-partidas.json", () => {
  const inicios = carregarInicios();
  const partidas = carregarTemporadas().flatMap((t) => t.episodios.flatMap((e) => e.partidas));

  it("cada registro é de uma partida da planilha, no mesmo vídeo em que foi conferido", () => {
    const videoDaPartida = new Map(partidas.map((p) => [idDaPartida(p.linkPartida), idDoVideo(p.linkVideo)]));
    for (const [id, registro] of inicios) {
      expect(videoDaPartida.get(id), `partida ${id}: trocou de vídeo ou saiu da planilha`).toBe(registro.video);
      if ("segundo" in registro) {
        expect(Number.isInteger(registro.segundo) && registro.segundo >= 0, `partida ${id}`).toBe(true);
      } else expect(["em-andamento", "nao-aparece"], `partida ${id}`).toContain(registro.situacao);
    }
  });

  it("toda partida cai em uma situação, e só em uma", () => {
    const fechadas = FECHADAS.flatMap((t) => t.episodios.flatMap((e) => e.partidas));
    const contagem: Record<string, number> = {};
    for (const p of fechadas) contagem[p.situacao ?? "sem situação"] = (contagem[p.situacao ?? "sem situação"] ?? 0) + 1;
    expect(contagem).toEqual({ minuto: 1515, "em-andamento": 5, "sem-video": 26 });
    expect(fechadas).toHaveLength(1546);
    for (const p of partidas) expect(p.inicio !== undefined, p.linkPartida).toBe(p.situacao === "minuto");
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
