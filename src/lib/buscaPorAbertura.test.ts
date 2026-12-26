import { describe, expect, it } from "vitest";
import { APELIDOS_DAS_FAMILIAS, APELIDOS_DOS_SISTEMAS } from "./apelidos";
import { aberturaSugerida, buscarPartidas, foraDaContagem, palavras, reconhecerAbertura } from "./buscaPorAbertura";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "./indice";
import { FECHADAS } from "./fechadas";
import { SISTEMAS } from "./sistemas";

const partidas = todasAsPartidas(FECHADAS);
const itens = partidas.map(paraItemDaBusca);
const familias = estatisticasPorFamilia(partidas);

function buscar(termo: string, base = itens) {
  const r = reconhecerAbertura(termo, base);
  if (!r) return undefined;
  const f = foraDaContagem(termo, r, base);
  return { ...r, total: r.itens.length, fora: [f.nome.length, f.titulo.length, f.adversario.length], listas: [r.itens, f.nome, f.titulo, f.adversario] };
}

/** termo, nível, principal, [outras com esse nome, título, adversário]: a tabela aprovada na etapa 5. */
const APROVADO: Array<[string, string, number, [number, number, number]]> = [
  ["alapin", "sistema", 47, [3, 0, 0]],
  ["caro kann", "familia", 83, [0, 3, 0]],
  ["Caro-Kann", "familia", 83, [0, 3, 0]],
  ["carokann", "familia", 83, [0, 3, 0]],
  ["siciliana", "familia", 266, [17, 4, 0]],
  ["najdorf", "sistema", 12, [0, 2, 0]],
  ["francesa", "familia", 76, [10, 2, 0]],
  ["french", "familia", 76, [14, 0, 0]],
  ["dragão", "sistema", 29, [2, 0, 0]],
  ["dragão acelerado", "sistema", 10, [0, 0, 0]],
  ["quatro cavalos", "familia", 55, [10, 0, 0]],
  ["dois cavalos", "nome", 12, [0, 0, 0]],
  ["londres", "familia", 51, [1, 0, 0]],
  ["italiana", "familia", 28, [12, 0, 0]],
  ["inglesa", "abertura", 77, [3, 3, 0]],
  ["eslava", "abertura", 23, [4, 0, 0]],
  ["réti", "abertura", 15, [1, 0, 0]],
  ["moderna", "abertura", 20, [62, 0, 0]],
  ["peão da dama", "abertura", 93, [0, 0, 0]],
  ["clássica", "nome", 87, [0, 1, 0]],
  ["clássico", "nome", 87, [0, 1, 0]],
  ["siciliana fechada", "sistema", 17, [0, 0, 0]],
  ["caro kann avanço", "sistema", 33, [0, 0, 0]],
  ["siciliana quatro cavalos", "sistema", 8, [0, 0, 0]],
  ["siciliana alapin", "sistema", 47, [1, 0, 0]],
  ["francesa avanço", "sistema", 20, [6, 0, 0]],
  ["francesa troca", "sistema", 9, [0, 0, 0]],
  ["francesa winawer", "sistema", 6, [0, 0, 0]],
  ["francesa tarrasch", "sistema", 3, [0, 0, 0]],
  ["francesa ataque índio do rei", "nome", 5, [0, 0, 0]],
];

describe("busca pela classificação", () => {
  it.each(APROVADO)("%s: %s com %i partidas", (termo, nivel, total, fora) => {
    expect(buscar(termo)).toMatchObject({ nivel, total, fora });
  });

  it("nenhuma partida aparece duas vezes", () => {
    for (const [termo] of [...APROVADO, ["dragon"], ["steinitz"], ["troca"], ["clássica"]]) {
      const todas = buscar(termo as string)!.listas.flat();
      expect(new Set(todas).size, String(termo)).toBe(todas.length);
    }
  });

  it("dragão soma os três sistemas", () => {
    expect(buscar("dragão")!.sistemas?.toSorted()).toEqual(["dragao", "dragao-acelerado", "dragao-hiperacelerado"]);
  });

  it("peão da dama se divide por família", () => {
    const porFamilia = Object.groupBy(buscar("peão da dama")!.itens, (i) => i.f);
    expect(Object.values(porFamilia).map((l) => l!.length).toSorted((a, b) => b - a)).toEqual([73, 20]);
    expect(itens.filter((i) => i.f === "peao-da-dama")).toHaveLength(125);
  });

  it("os filtros valem para o principal e para o que fica fora", () => {
    const alapin = buscar("alapin")!;
    const contar = (passa: (i: (typeof itens)[number]) => boolean) => [
      alapin.listas[0].filter(passa).length,
      alapin.listas.slice(1).flat().filter(passa).length,
    ];
    expect(contar((i) => i.c === "b")).toEqual([25, 1]);
    expect(contar((i) => i.c === "p")).toEqual([22, 2]);
    expect(contar((i) => i.r === "d")).toEqual([3, 0]);
    expect(contar((i) => i.f === "gambito-da-dama")).toEqual([0, 1]);
  });

  it("dentro da página de uma família, só entram partidas dela", () => {
    const siciliana = itens.filter((i) => i.f === "siciliana");
    expect(buscar("alapin", siciliana)).toMatchObject({ total: 47, fora: [1, 0, 0] });
    expect(buscar("francesa", siciliana)).toMatchObject({ familia: "francesa", total: 0, fora: [9, 1, 0] });
  });
});

describe("apelidos", () => {
  it("de família dão o total da página", () => {
    for (const [slug, nomes] of Object.entries(APELIDOS_DAS_FAMILIAS)) {
      const total = familias.find((e) => e.familia.slug === slug)!.partidas.length;
      for (const n of nomes.filter((x) => !["bispo", "bishop"].includes(x))) expect(buscar(n)?.total, n).toBe(total);
    }
  });

  it("o nome de cada família, como está na tela, também", () => {
    for (const e of familias) expect(buscar(e.familia.nome)?.total, e.familia.nome).toBe(e.partidas.length);
  });

  it("de sistema, junto da família, dão o total da página", () => {
    for (const [slug, sistemas] of Object.entries(APELIDOS_DOS_SISTEMAS)) {
      const { grupos } = familias.find((e) => e.familia.slug === slug)!;
      // O Ataque Índio do Rei da Francesa não tem apelido: a busca acha as mesmas partidas pelo nome.
      const ids = SISTEMAS[slug].map(([, s]) => s.id).filter((id) => id !== "ataque-indio");
      expect(Object.keys(sistemas).toSorted()).toEqual(ids.toSorted());
      for (const [id, { nomes }] of Object.entries(sistemas)) {
        for (const n of nomes) {
          const total = ["dragao", "dragon"].includes(n) ? 29 : grupos.find((g) => g.id === id)!.partidas;
          expect(buscar(`${APELIDOS_DAS_FAMILIAS[slug][0]} ${n}`)?.total, `${slug} ${n}`).toBe(total);
        }
      }
    }
  });

  it("já estão limpos", () => {
    const todos = [
      ...Object.values(APELIDOS_DAS_FAMILIAS).flat(),
      ...Object.values(APELIDOS_DOS_SISTEMAS).flatMap((s) => Object.values(s).flatMap((x) => x.nomes)),
    ];
    for (const n of todos) expect(palavras(n).join(" ")).toBe(n);
  });

  it.each([
    ["CARO KANN", 83],
    ["Sicilian Defense", 266],
    ["O'Kelly", 5],
    ["okelly", 5],
    ["Petrov's Defense", 68],
    ["king's gambit", 15],
    ["dragon", 29],
    ["defesa índia do rei", 37],
    ["ataque índia do rei", 14],
  ])("aceita %s", (termo, total) => {
    expect(buscar(termo)?.total).toBe(total);
  });
});

describe("nome completo de variação", () => {
  it("sempre acha as partidas dela, e avisa quando abre um grupo maior", () => {
    for (const e of familias) {
      for (const v of e.variacoes) {
        const r = buscar(v.nome);
        expect(r?.itens.filter((i) => i.a === v.nome && i.f === e.familia.slug).length, v.nome).toBe(v.partidas);
        if (r!.total > v.partidas) {
          expect(r!.variacaoExata, v.nome).toEqual({ familia: e.familia.slug, nome: v.nome, itens: v.partidas });
        } else expect(r!.variacaoExata, v.nome).toBeUndefined();
      }
    }
    // São 544 buscas completas: a máquina do GitHub leva bem mais que a de desenvolvimento.
  }, 30_000);

  it("Defesa Siciliana Alapin abre o sistema e oferece a linha", () => {
    expect(buscar("Defesa Siciliana Alapin")).toMatchObject({ total: 47, variacaoExata: { itens: 33 } });
    expect(buscar("alapin")!.variacaoExata).toBeUndefined();
  });
});

describe("texto livre", () => {
  it.each(["bispo", "torre", "rei", "mate", "sacrificio", "sicil", "alapin mate", "Levy007", "Pilnik", "defesa", "e4", "7", "", " "])(
    "%s não vira abertura",
    (termo) => {
      expect(reconhecerAbertura(termo, itens)).toBeUndefined();
    },
  );

  it("sugere a abertura de uma palavra comum, e a sugestão é reconhecida", () => {
    expect(aberturaSugerida("bispo")).toBe("Abertura do Bispo");
    expect(aberturaSugerida("mate")).toBeUndefined();
    for (const p of ["bispo", "torre", "rei", "dama", "peão", "cavalo", "centro"]) {
      expect(buscar(aberturaSugerida(p)!)?.total, p).toBeGreaterThan(0);
    }
    expect(buscar("Abertura do Bispo")?.total).toBe(21);
  });
});

describe("busca da temporada", () => {
  const naTemporada = (termo: string) => {
    const achadas = buscarPartidas(termo, itens).itens;
    return [1, 2, 3, 4, 5, 6, 7].map((t) => achadas.filter((i) => i.t === t).length);
  };

  // A temporada recorta o resultado da busca geral, então a soma das 7 é sempre a página da abertura.
  it.each([
    ["alapin", [1, 5, 8, 9, 5, 5, 14], 47],
    ["carokann", [8, 15, 11, 15, 16, 10, 8], 83],
    ["escocesa", [2, 2, 3, 7, 3, 40, 38], 95],
    ["eslava", [3, 3, 5, 2, 10, 0, 0], 23],
    ["inglesa", [9, 16, 12, 18, 21, 0, 1], 77],
    ["espanhola", [3, 4, 3, 17, 11, 2, 2], 42],
  ])("%s por temporada soma a contagem geral", (termo, porTemporada, total) => {
    expect(naTemporada(termo)).toEqual(porTemporada);
    expect(porTemporada.reduce((s, n) => s + n, 0)).toBe(total);
  });

  it("texto livre ignora a abertura, e busca vazia traz tudo", () => {
    const livre = buscarPartidas("alapin", itens, true);
    expect(livre.itens).toHaveLength(50);
    expect([livre.abertura, livre.fora]).toEqual([undefined, undefined]);
    expect(buscarPartidas(" ", itens).itens).toHaveLength(1546);
  });
});
