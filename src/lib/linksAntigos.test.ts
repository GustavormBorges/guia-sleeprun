import { describe, expect, it } from "vitest";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { FECHADAS } from "./fechadas";
import { VARIACOES_DIVIDIDAS, VARIACOES_QUE_MUDARAM, familiaAtualDaVariacao } from "./linksAntigos";

const familias = estatisticasPorFamilia(todasAsPartidas(FECHADAS));
const variacao = (familia: string, id: string) =>
  familias.find((e) => e.familia.slug === familia)?.variacoes.find((v) => v.id === id);

describe("links antigos de variação", () => {
  const links = [...VARIACOES_QUE_MUDARAM].map(([antigo, atual]) => [...antigo.split("/"), atual]);

  it("são os 35 nomes das primeiras mudanças e os 23 da divisão de gambitos-raros", () => {
    expect(links).toHaveLength(58);
    expect(links.reduce((s, [, id, atual]) => s + (variacao(atual, id)?.partidas ?? 0), 0)).toBe(114);
  });

  it.each(links)("%s?v=%s abre em %s", (antiga, id, atual) => {
    expect(antiga === "gambitos-raros" || familias.some((e) => e.familia.slug === antiga), "a página antiga ainda existe").toBe(true);
    expect(familiaAtualDaVariacao(antiga, id)).toBe(atual);
    expect(variacao(atual, id)?.partidas).toBeGreaterThan(0);
    expect(variacao(antiga, id), "não pode continuar na família antiga").toBeUndefined();
  });

  it("nenhuma variação atual é redirecionada", () => {
    for (const e of familias) {
      for (const v of e.variacoes) expect(familiaAtualDaVariacao(e.familia.slug, v.id), v.id).toBeUndefined();
    }
  });

  it.each([
    ["escocesa", 26, 36, 62],
    ["india-do-rei", 10, 20, 30],
  ])("%s: a variação dividida soma o que o link antigo mostrava", (familia, fica, sai, antes) => {
    const d = VARIACOES_DIVIDIDAS[familia];
    expect([variacao(familia, d.variacao)?.partidas, variacao(familia, d.separada)?.partidas]).toEqual([fica, sai]);
    expect(fica + sai).toBe(antes);
    expect(familias.find((e) => e.familia.slug === familia)!.grupos.some((g) => g.id === d.conjunto.id)).toBe(false);
  });

  it("variação desconhecida ou ausente não tem destino", () => {
    expect(familiaAtualDaVariacao("siciliana", "nao-existe")).toBeUndefined();
    expect(familiaAtualDaVariacao("siciliana", null)).toBeUndefined();
  });
});
