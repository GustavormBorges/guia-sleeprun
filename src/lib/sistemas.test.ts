import { describe, expect, it } from "vitest";
import { idDaVariacao } from "./busca";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "./indice";
import { FECHADAS } from "./fechadas";
import { SISTEMAS } from "./sistemas";

const familias = estatisticasPorFamilia(todasAsPartidas(FECHADAS));
const familia = (slug: string) => familias.find((e) => e.familia.slug === slug)!;

/** [total, Krikor de brancas, Krikor de pretas], como aprovado na etapa 3. */
const APROVADO: Record<string, Record<string, [number, number, number]>> = {
  siciliana: {
    alapin: [47, 25, 22],
    fechada: [17, 4, 13],
    bowdler: [16, 1, 15],
    "smith-morra": [14, 0, 14],
    antiga: [13, 0, 13],
    najdorf: [12, 4, 8],
    sveshnikov: [12, 1, 11],
    "rossolimo-moscou": [11, 6, 5],
    "dragao-hiperacelerado": [11, 1, 10],
    "siciliana-e6": [11, 2, 9],
    mcdonnell: [10, 0, 10],
    "dragao-acelerado": [10, 5, 5],
    dragao: [8, 7, 1],
    "quatro-cavalos": [8, 2, 6],
    "taimanov-kan": [6, 4, 2],
    chekhover: [5, 2, 3],
    classica: [5, 4, 1],
    okelly: [5, 5, 0],
    scheveningen: [4, 2, 2],
    outras: [41, 13, 28],
  },
  "caro-kann": {
    avanco: [33, 22, 11],
    troca: [9, 1, 8],
    classica: [8, 2, 6],
    hillbilly: [7, 0, 7],
    panov: [6, 4, 2],
    "dois-cavalos": [3, 0, 3],
    outras: [17, 4, 13],
  },
  francesa: {
    avanco: [20, 10, 10],
    cavalo: [10, 0, 10],
    troca: [9, 0, 9],
    winawer: [6, 6, 0],
    "ataque-indio": [5, 4, 1],
    classica: [5, 5, 0],
    rubinstein: [3, 3, 0],
    tarrasch: [3, 2, 1],
    outras: [15, 6, 9],
  },
  "gambito-da-dama": {
    aceito: [19, 18, 1],
    eslava: [19, 16, 3],
    "recusado-e6": [16, 9, 7],
    troca: [13, 11, 2],
    marshall: [9, 9, 0],
    "defesas-raras": [9, 8, 1],
    "semi-eslava": [6, 4, 2],
    tarrasch: [3, 2, 1],
    outras: [3, 3, 0],
  },
  flancos: {
    "inglesa-e5": [34, 32, 2],
    "inglesa-simetrica": [13, 7, 6],
    reti: [13, 8, 5],
    "inglesa-cf6": [11, 7, 4],
    "inglesa-outras": [11, 9, 2],
    bird: [10, 2, 8],
    "inglesa-d5": [8, 8, 0],
    larsen: [8, 1, 7],
    "fianchetto-do-rei": [6, 1, 5],
    polonesa: [4, 0, 4],
    outras: [3, 0, 3],
  },
  "peao-da-dama": {
    "cavalo-c3": [26, 0, 26],
    "respostas-raras": [17, 17, 0],
    colle: [14, 6, 8],
    englund: [14, 13, 1],
    "bispo-g5": [11, 1, 10],
    "van-t-kruijs": [9, 0, 9],
    nimzowitsch: [7, 7, 0],
    owen: [6, 6, 0],
    blackmar: [4, 0, 4],
    outras: [17, 2, 15],
  },
  escocesa: {
    "captura-em-d4": [36, 36, 0],
    classica: [16, 16, 0],
    gambito: [6, 4, 2],
    steinitz: [5, 5, 0],
    mieses: [4, 4, 0],
    outras: [28, 27, 1],
  },
  "india-do-rei": {
    "india-do-rei": [24, 4, 20],
    "indio-bf4": [20, 11, 9],
    "indio-cf3": [11, 1, 10],
    "india-classica": [7, 5, 2],
    "india-fianchetto": [6, 5, 1],
    "indio-c4": [6, 3, 3],
    "india-antiga": [4, 4, 0],
    outras: [14, 2, 12],
  },
};
const TOTAIS: Record<string, number> = {
  siciliana: 266,
  "caro-kann": 83,
  francesa: 76,
  "gambito-da-dama": 97,
  flancos: 121,
  "peao-da-dama": 125,
  escocesa: 95,
  "india-do-rei": 92,
};

describe.each(Object.entries(APROVADO))("sistemas de %s", (slug, aprovado) => {
  const e = familia(slug);

  it("têm os totais e a divisão por cor aprovados", () => {
    expect(Object.fromEntries(e.grupos.map((g) => [g.id, [g.partidas, g.brancas, g.pretas]]))).toEqual(aprovado);
  });

  it("somam o total da família, e cada um é a soma das suas variações", () => {
    const somar = (l: Array<{ partidas: number }>) => l.reduce((s, x) => s + x.partidas, 0);
    expect(somar(e.grupos)).toBe(TOTAIS[slug]);
    expect(somar(e.grupos)).toBe(e.partidas.length);
    for (const g of e.grupos) {
      expect(somar(g.variacoes), g.id).toBe(g.partidas);
      expect(g.brancas + g.pretas, g.id).toBe(g.partidas);
      expect(g.placar.total, g.id).toBe(g.partidas);
    }
  });

  it("não repetem variação, e o filtro da lista mostra o número da tabela", () => {
    const ids = e.grupos.flatMap((g) => g.variacoes.map((v) => v.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(e.variacoes.length);
    for (const g of e.grupos) {
      const doGrupo = new Set(g.variacoes.map((v) => v.id));
      const lista = e.partidas.map(paraItemDaBusca).filter((i) => doGrupo.has(idDaVariacao(i.a)));
      expect(lista, g.id).toHaveLength(g.partidas);
    }
  });

  it("nenhuma partida cabe em dois sistemas", () => {
    for (const p of e.partidas) {
      const casam = SISTEMAS[slug].filter(([regra]) => regra.test(p.aberturaLimpa));
      expect(casam.length, p.aberturaLimpa).toBeLessThanOrEqual(1);
    }
  });

  it("'Outras linhas' vem por último", () => {
    expect(e.grupos.at(-1)?.id).toBe("outras");
  });
});

it("a Alapin inclui a Adiada e deixa de fora a formação do Smith-Morra", () => {
  const originais = familia("siciliana").grupos.find((g) => g.id === "alapin")!.variacoes.flatMap((v) => v.originais);
  expect(originais).toContain("Sicilian Defense Delayed Alapin Variation");
  expect(originais).not.toContain("Sicilian Defense Smith Morra Gambit Declined Alapin Formation");
  expect(originais).toHaveLength(6);
});

it("'Outras linhas' separa nomes genéricos de linhas raras", () => {
  const contar = (slug: string, generica: boolean) =>
    familia(slug).grupos.at(-1)!.variacoes.filter((v) => v.generica === generica).reduce((s, v) => s + v.partidas, 0);
  expect([contar("siciliana", true), contar("siciliana", false)]).toEqual([26, 15]);
  expect([contar("caro-kann", true), contar("caro-kann", false)]).toEqual([13, 4]);
});

it("as outras famílias continuam sem sistemas", () => {
  expect(familias.filter((e) => e.grupos.length > 0).map((e) => e.familia.slug).toSorted()).toEqual(Object.keys(TOTAIS).toSorted());
});
