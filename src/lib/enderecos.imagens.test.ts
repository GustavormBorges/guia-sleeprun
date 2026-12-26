import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FAMILIAS } from "./aberturas";
import { imagemDaTemporada } from "./enderecos";
import { carregarTemporadas, contarVideos } from "./dados";
import { placar } from "./placar";
import { duracaoDaTemporada, duracaoTotal } from "./duracao";
import { formatarTimer } from "./timer";

it("toda abertura tem imagem de compartilhamento", () => {
  expect(FAMILIAS.filter((f) => !existsSync(`public/og/abertura-${f.slug}.png`)).map((f) => f.slug)).toEqual([]);
});

// Os números desenhados nos PNG estão em dados/numeros-das-imagens.json, escrito pelo mesmo script que os desenha.
// Se um teste falhar, rode `pnpm build && node scripts/imagens-das-temporadas.mjs`, não edite o arquivo.
const desenhado = JSON.parse(readFileSync("dados/numeros-das-imagens.json", "utf-8")) as Record<string, string>;
const REFACA = "imagem desatualizada: pnpm build && node scripts/imagens-das-temporadas.mjs";

it("a imagem da home mostra os números atuais", () => {
  const temporadas = carregarTemporadas();
  const partidas = temporadas.reduce((soma, t) => soma + t.totalPartidas, 0);
  const min = Math.min(...temporadas.map((t) => t.ratingMin ?? Infinity));
  const max = Math.max(...temporadas.map((t) => t.ratingMax ?? 0));
  const atual = `${partidas} partidas em ${temporadas.length} temporadas, ${formatarTimer(duracaoTotal())} de vídeo, do rating ${min} ao ${max}`;
  expect(desenhado.home, REFACA).toBe(atual);
  expect(readFileSync("src/app/opengraph-image.alt.txt", "utf-8").trim()).toBe(`Guia SleepReRun, não oficial: ${atual}`);
});

it("as imagens das temporadas mostram os números atuais", () => {
  for (const t of carregarTemporadas()) {
    const p = placar(t.episodios.flatMap((e) => e.partidas));
    expect(desenhado[`T${t.numero}`], REFACA).toBe(
      `${t.primeiraData} a ${t.ultimaData}, de ${t.ratingMin} a ${t.ratingMax}, ${formatarTimer(duracaoDaTemporada(t.numero))}, ${t.totalPartidas} em ${contarVideos(t.episodios)} vídeos, ${p.vitorias}V ${p.empates}E ${p.derrotas}D`,
    );
    expect(existsSync(`public${imagemDaTemporada(t.numero).url.replace("/guia-sleeprun", "")}`), `T${t.numero} sem imagem`).toBe(true);
  }
});
