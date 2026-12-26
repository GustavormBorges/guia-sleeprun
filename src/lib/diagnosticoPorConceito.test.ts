import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AnaliseDaPartida } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import { PAGINA_DO_CONCEITO, type ConceitoDoErro } from "./conceitoDoErro";
import { conceitosDaRegra } from "./conceitos";
import { diagnosticar } from "./diagnostico";
import { agruparConceitos, combinar } from "./diagnosticoPorConceito";
import { paraItemDaBusca, todasAsPartidas } from "./indice";
import { licoesDe, TODAS_AS_LICOES } from "./licoesDosConceitos";
import type { Motivo } from "./revisao";
import { chaveDaPartida } from "./vistos";

const INDICE = todasAsPartidas().map(paraItemDaBusca);
const nova = (i: number, abertura = "Scotch Game 3...exd4 4.Nxd4 Nf6"): PartidaDaPessoa => ({ link: `${i}`, abertura, cor: "brancas", resultado: "derrota", como: "", fim: 100 - i, lances: [], movimentos: [] });
const PARTIDAS = [nova(0), nova(1, "Caro Kann Defense Advance Variation"), nova(2, "Alapin Sicilian Defense 2...Nc6")];
const GARFO: ConceitoDoErro = { tatica: "garfo", sofreu: true };
const PENDURADA: ConceitoDoErro = { tatica: "pendurada", sofreu: true };
/** Os erros de cada partida: conceito e quanto custou. */
const analises = (...lista: Array<Array<[ConceitoDoErro | null, number]>>) => (p: PartidaDaPessoa): AnaliseDaPartida | undefined => {
  const erros = lista[Number(p.link)];
  return erros && { virada: null, final: 10, erros: erros.map(([conceito, queda], i) => ({ passo: i * 2 + 1, antes: { cp: 0 }, depois: { cp: -500 }, queda, melhor: "a2a3", conceito })) };
};
const base = (vistos: string[] = []) => diagnosticar(PARTIDAS, INDICE, new Set(vistos), new Map()).indicacoes;
const juntar = (de: ReturnType<typeof analises>, vistos: string[] = [], revisao: Array<[string, Motivo]> = []) =>
  combinar(base(vistos), agruparConceitos(PARTIDAS, de), INDICE, new Set(vistos), new Map(revisao));
const idDa = (l: { t: number; e: number }) => chaveDaPartida(INDICE.find((i) => i.t === l.t && i.e === l.e)!.lp);

describe("agruparConceitos", () => {
  it("conta partidas, não erros, e deixa de fora o que não foi classificado nem analisado", () => {
    const grupos = agruparConceitos(PARTIDAS, analises([[PENDURADA, 60], [PENDURADA, 50], [null, 90]], [[GARFO, 20]], [[GARFO, 30]]));
    expect(grupos.map((g) => [g.tatica, g.partidas, g.vezes.length])).toEqual([["garfo", 2, 2], ["pendurada", 1, 2]]);
    expect(grupos[0].vezes[0].erro.queda).toBe(30);
    expect(agruparConceitos(PARTIDAS, () => undefined)).toEqual([]);
  });
  it("no empate, vem o que mais custou", () => {
    expect(agruparConceitos(PARTIDAS, analises([[PENDURADA, 20]], [[GARFO, 40]])).map((g) => g.tatica)).toEqual(["garfo", "pendurada"]);
  });
});

describe("combinar", () => {
  it("sem conceito, a recomendação por abertura fica idêntica", () => {
    expect(juntar(analises([[null, 40]]))).toEqual(base());
  });
  it("com conceito, são duas aberturas e uma lição, em episódios diferentes", () => {
    const r = juntar(analises([[GARFO, 40]]));
    expect(r.slice(0, 2)).toEqual(base().slice(0, 2));
    expect(r).toHaveLength(3);
    expect(r[2]).toMatchObject({ href: "/conceitos/garfos/", licao: licoesDe(GARFO)[0] });
    expect(new Set(r.map((i) => `${i.item.t}-${i.item.e}`)).size).toBe(3);
  });
  it("pula lição já vista, põe a marcada para rever na frente, e sem lição nova volta às aberturas", () => {
    const ids = licoesDe(GARFO).map(idDa);
    expect(juntar(analises([[GARFO, 40]]), [ids[0]])[2]).toMatchObject({ licao: licoesDe(GARFO)[1] });
    expect(juntar(analises([[GARFO, 40]]), [ids[3]], [[ids[3], "rever"]])[2]).toMatchObject({ licao: licoesDe(GARFO)[3], paraRever: true });
    expect(juntar(analises([[GARFO, 40]]), ids)).toEqual(base(ids));
  });
  it("abertura sem episódio: os conceitos completam", () => {
    const r = combinar([], agruparConceitos(PARTIDAS, analises([[GARFO, 40], [PENDURADA, 30]])), INDICE, new Set(), new Map());
    expect(r).toHaveLength(3);
  });
});

it("toda lição existe no resumo do episódio, que tem uma partida só e o minuto dela", () => {
  for (const l of TODAS_AS_LICOES) {
    const resumos = JSON.parse(readFileSync(`dados/conteudo/temporada_${l.t}.json`, "utf8")) as Record<string, { num: number; regrasDeOuro: string[] }>;
    expect(Object.values(resumos).find((r) => r.num === l.e)?.regrasDeOuro, `T${l.t}E${l.e}`).toContain(l.texto);
    const itens = INDICE.filter((i) => i.t === l.t && i.e === l.e);
    expect(itens, `T${l.t}E${l.e}`).toHaveLength(1);
    expect(itens[0].vi && itens[0].ini !== undefined && !itens[0].an, `T${l.t}E${l.e}`).toBe(true);
  }
});

it("toda lição recomendada está na página de Conceitos do erro que ela ensina, menos duas que só dizem 'ataque descoberto' depois do começo", () => {
  const taticas = Object.keys(PAGINA_DO_CONCEITO) as ConceitoDoErro["tatica"][];
  const fora = taticas.flatMap((tatica) =>
    [true, false].flatMap((sofreu) =>
      licoesDe({ tatica, sofreu })
        .filter((l) => !conceitosDaRegra(l.texto).some((a) => a.slug === PAGINA_DO_CONCEITO[tatica]))
        .map((l) => `${tatica} T${l.t}E${l.e}`),
    ),
  );
  expect([...new Set(fora)]).toEqual(["descoberto T6E67", "descoberto T3E152"]);
});
