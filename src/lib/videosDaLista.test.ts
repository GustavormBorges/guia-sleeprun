import { describe, expect, it } from "vitest";
import { paraItemDaBusca, todasAsPartidas } from "./indice";
import { rotuloDeMais, videosDosItens } from "./videosDaLista";

describe("lista de episódios", () => {
  const partidas = todasAsPartidas();
  const videos = videosDosItens(partidas.map(paraItemDaBusca));

  it("não perde nem repete partida ao agrupar", () => {
    const links = videos.flatMap((v) => v.partidas.map((p) => p.linkPartida));
    expect(new Set(links).size).toBe(partidas.length);
    expect(links).toHaveLength(partidas.length);
    expect(videos.every((v) => v.partidas.length === v.total)).toBe(true);
  });

  it("a faixa de rating é a do vídeo inteiro, mesmo com filtro", () => {
    const varias = videos.find((v) => v.total > 1 && v.faixaRating.includes("–"))!;
    const uma = partidas.find((p) => p.linkPartida === varias.partidas[0].linkPartida)!;
    expect(videosDosItens([paraItemDaBusca(uma)])[0]).toMatchObject({ faixaRating: varias.faixaRating, total: varias.total });
  });

  it("o botão diz quantos faltam", () => {
    expect(rotuloDeMais(254, 60)).toBe("Mostrar mais 60 (faltam 194 episódios)");
    expect(rotuloDeMais(100, 60)).toBe("Mostrar os últimos 40 episódios");
    expect(rotuloDeMais(61, 60)).toBe("Mostrar o último episódio");
  });
});
