import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { carregarConteudo } from "./conteudo";
import { TEMPORADAS } from "./dados";

type Arquivo = Record<string, Array<[number, string]>>;

function ler(temporada: number): Arquivo {
  const arquivo = path.join(process.cwd(), "public", "transcricoes", `temporada_${temporada}.json`);
  return JSON.parse(readFileSync(arquivo, "utf-8")) as Arquivo;
}

/** Os 4 episódios da T2 que o guia de referência não cobre e a live de outro canal. */
const SEM_FALAS = new Set(["RYSHNV6mb4U", "79HZ3F6nV_s", "qqNxfVPfofA", "-ZiiNYYBTw0", "6Fs-3oSW-CA"]);

describe.each(TEMPORADAS)("falas da temporada %i", (temporada) => {
  const falas = ler(temporada);
  const conteudo = carregarConteudo(temporada);

  it("tem as falas de todo episódio que tem resumo", () => {
    const faltando = [...conteudo.values()]
      .filter((c) => !SEM_FALAS.has(c.id) && !(c.id in falas))
      .map((c) => c.num);
    expect(faltando).toEqual([]);
  });

  it("só tem vídeos conhecidos, com trechos [segundos, texto] em ordem", () => {
    for (const [id, trechos] of Object.entries(falas)) {
      expect(conteudo.has(id), `vídeo ${id} sem conteúdo`).toBe(true);
      expect(trechos.length).toBeGreaterThan(0);
      let anterior = -1;
      for (const [segundos, texto] of trechos) {
        expect(Number.isInteger(segundos)).toBe(true);
        expect(segundos).toBeGreaterThanOrEqual(anterior);
        expect(texto.trim()).not.toBe("");
        anterior = segundos;
      }
    }
  });
});
