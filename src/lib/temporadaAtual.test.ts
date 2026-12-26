import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { carregarTemporada } from "./dados";
import { duracaoDoVideo } from "./duracao";
import { familiaDaAbertura } from "./aberturas";
import { ordemDosVideos } from "./ordemDosVideos";
import { TEMPORADAS } from "./temporadas";
import { chaveDaPartida } from "./vistos";

const lances = JSON.parse(readFileSync("dados/lances-das-partidas.json", "utf-8")) as Record<string, string>;

it("o app instalado guarda todas as temporadas", () => {
  expect(readFileSync("public/sw.js", "utf-8")).toContain(`...[${TEMPORADAS.join(", ")}].map`);
});

// Da T8 em diante, `scripts/episodio-novo.py` só grava o que provou: nada entra pela metade.
it.each(TEMPORADAS.slice(7))("temporada %i: toda partida está completa", (n) => {
  const novas = new Set(ordemDosVideos().novas);
  const { episodios } = carregarTemporada(n);
  expect(episodios.map((ep) => ep.numero), "episódio faltando ou repetido").toEqual(episodios.map((_, i) => i + 1));
  for (const ep of episodios) {
    expect(ep.conteudo?.titulo, `episódio ${ep.numero} sem título`).toBeTruthy();
    expect(duracaoDoVideo(ep.linkVideo)).toBeGreaterThan(60);
    for (const p of ep.partidas) {
      const id = chaveDaPartida(p.linkPartida);
      expect(p.situacao, `partida ${id} sem minuto: rode scripts/episodio-novo.py`).toBe("minuto");
      expect(p.inicio).toBeLessThan(duracaoDoVideo(ep.linkVideo));
      expect(p.cor && p.resultado, `partida ${id} sem cor ou resultado`).toBeTruthy();
      expect(p.ratingKrikor && p.ratingAdversario, `partida ${id} sem rating`).toBeTruthy();
      expect(familiaDaAbertura(p.abertura).slug, `partida ${id}: abertura "${p.abertura}" sem família em aberturas.ts`).not.toBe("outras");
      expect(lances[id], `partida ${id} sem lances: rode scripts/lances-das-partidas.py`).toBeTruthy();
      expect(novas.has(id), `partida ${id} fora de dados/partidas-novas.json: o código de transferência mudaria`).toBe(true);
    }
  }
});
