import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FAMILIAS } from "./aberturas";
import { carregarTemporadas, contarVideos } from "./dados";
import { placar } from "./placar";
import { duracaoDaTemporada, duracaoTotal } from "./duracao";
import { formatarTimer } from "./timer";

it("toda abertura tem imagem de compartilhamento", () => {
  expect(FAMILIAS.filter((f) => !existsSync(`public/og/abertura-${f.slug}.png`)).map((f) => f.slug)).toEqual([]);
});

// Os números abaixo estão desenhados nos PNG: se um teste falhar, refaça a imagem antes de mudar o texto.
it("a imagem da home mostra os números atuais", () => {
  const temporadas = carregarTemporadas();
  const partidas = temporadas.reduce((soma, t) => soma + t.totalPartidas, 0);
  const min = Math.min(...temporadas.map((t) => t.ratingMin ?? Infinity));
  const max = Math.max(...temporadas.map((t) => t.ratingMax ?? 0));
  expect(readFileSync("src/app/opengraph-image.alt.txt", "utf-8").trim()).toBe(
    `Guia SleepReRun, não oficial: ${partidas} partidas em ${temporadas.length} temporadas, ${formatarTimer(duracaoTotal())} de vídeo, do rating ${min} ao ${max}`,
  );
});

it("as imagens das temporadas mostram os números atuais", () => {
  const linhas = carregarTemporadas().map((t) => {
    const p = placar(t.episodios.flatMap((e) => e.partidas));
    return `T${t.numero} ${t.primeiraData} a ${t.ultimaData}, de ${t.ratingMin} a ${t.ratingMax}, ${formatarTimer(duracaoDaTemporada(t.numero))}, ${t.totalPartidas} em ${contarVideos(t.episodios)} vídeos, ${p.vitorias}V ${p.empates}E ${p.derrotas}D`;
  });
  expect(linhas).toEqual([
    "T1 3/4/2021 a 27/7/2021, de 590 a 2204, 44:44:13, 120 em 112 vídeos, 117V 0E 3D",
    "T2 2/8/2021 a 7/6/2022, de 409 a 2207, 62:45:13, 226 em 194 vídeos, 221V 1E 4D",
    "T3 20/6/2022 a 15/4/2023, de 410 a 2222, 76:56:38, 219 em 206 vídeos, 218V 0E 1D",
    "T4 19/4/2023 a 5/3/2024, de 408 a 2539, 142:37:48, 304 em 271 vídeos, 286V 8E 10D",
    "T5 6/3/2024 a 15/8/2024, de 408 a 2364, 93:20:20, 247 em 160 vídeos, 246V 0E 1D",
    "T6 20/8/2024 a 21/7/2025, de 408 a 2200, 80:37:49, 226 em 169 vídeos, 225V 0E 1D",
    "T7 23/7/2025 a 21/10/2026, de 408 a 2118, 57:12:37, 204 em 104 vídeos, 202V 0E 2D",
  ]);
});
