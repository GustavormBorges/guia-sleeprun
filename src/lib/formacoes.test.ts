import { describe, expect, it } from "vitest";
import { idDaVariacao } from "./busca";
import { escolherLinha, formacoesDaAbertura, formacoesDosCapitulos, lancesDaPartida } from "./formacoes";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";
import { FECHADAS } from "./fechadas";
import { carregarLinhas } from "./linhasDeAbertura";
import { lerPosicao, posicoesDosLances } from "./tabuleiro";

const familias = estatisticasPorFamilia(todasAsPartidas());

describe("posicoesDosLances", () => {
  it("chega às mesmas posições que o python-chess nas linhas clássicas", () => {
    for (const l of Object.values(carregarLinhas()).flat()) expect(posicoesDosLances(l.lances, l.movimentos), l.nome).toEqual(l.posicoes);
  });

  it("en passant, roque grande e promoção", () => {
    const passant = posicoesDosLances(["e4", "a6", "e5", "d5", "exd6"], ["e2e4", "a7a6", "e4e5", "d7d5", "e5d6"]);
    expect(passant.at(-1)).toBe("rnbqkbnr/1pp1pppp/p2P4/8/8/8/PPPP1PPP/RNBQKBNR");
    expect(posicoesDosLances(["O-O-O"], ["e8c8"]).at(-1)?.split("/")[0]).toBe("1nkr1bnr");
    expect(posicoesDosLances(["bxa8=Q"], ["b7a8q"]).at(-1)?.startsWith("q")).toBe(true);
  });
});

describe("escolherLinha", () => {
  const partida = (...lances: string[]) => lances.map((l) => `${l}:a1a2`);
  const longa = (prefixo: string, n = 16) => partida(...Array.from({ length: n }, (_, i) => `${prefixo}${i}`));

  it("fica com a sequência repetida, e não com a partida solta", () => {
    expect(escolherLinha([longa("x"), longa("r"), longa("r")])).toMatchObject({ origem: "dominante", apoio: 2, linha: longa("r") });
  });

  it("uma partida só, e partida que acabou antes do 7º lance", () => {
    expect(escolherLinha([longa("x")]).origem).toBe("unica");
    expect(escolherLinha([longa("x", 5), longa("y", 7)])).toMatchObject({ origem: "curta", linha: longa("y", 7) });
  });

  it("não termina no meio de uma troca", () => {
    const troca = [...longa("x", 15), "Bxc3:a5c3", "bxc3:b2c3"];
    expect(escolherLinha([troca]).linha).toHaveLength(15);
  });
});

describe("formações dos capítulos", () => {
  it("todo capítulo e toda variação têm formação, sempre o começo de uma partida dali", () => {
    for (const e of familias) {
      const formacoes = new Map(formacoesDosCapitulos(e).map((f) => [f.formacao.id, f.formacao]));
      expect(formacoes.size).toBe(e.grupos.length + e.variacoes.length);
      for (const [prefixo, alvos] of [["s", e.grupos], ["v", e.variacoes]] as const) {
        for (const a of alvos) {
          const f = formacoes.get(`${prefixo}:${a.id}`);
          expect(f, `${e.familia.slug} ${a.id}`).toBeDefined();
          const comeco = f?.lances.map((l, i) => `${l}:${f.movimentos[i]}`).join(" ") ?? "";
          const ids = "variacoes" in a ? a.variacoes.map((v) => v.id) : [a.id];
          const dali = e.partidas.filter((p) => ids.includes(idDaVariacao(p.aberturaTraduzida)));
          expect(dali.some((p) => lancesDaPartida(p.linkPartida).join(" ").startsWith(comeco)), a.nome).toBe(true);
          for (const p of posicoesDosLances(f?.lances ?? [], f?.movimentos ?? [])) {
            expect(lerPosicao(p).filter((c) => c === "K" || c === "k"), a.nome).toHaveLength(2);
          }
        }
      }
    }
  });

  it("a cobertura documentada em docs/architecture.md", () => {
    const conta: Record<string, number> = {};
    for (const f of estatisticasPorFamilia(todasAsPartidas(FECHADAS)).flatMap(formacoesDosCapitulos)) {
      const chave = `${f.formacao.tipo} ${f.origem}`;
      conta[chave] = (conta[chave] ?? 0) + 1;
    }
    expect(conta).toMatchInlineSnapshot(`
      {
        "capitulo curta": 4,
        "capitulo dominante": 20,
        "capitulo representativa": 156,
        "capitulo unica": 135,
        "variacao curta": 4,
        "variacao dominante": 12,
        "variacao representativa": 149,
        "variacao unica": 146,
      }
    `);
  });

  it("no seletor, nenhum nome se repete dentro do mesmo grupo", () => {
    for (const e of familias) {
      const nomes = formacoesDaAbertura(e).map((f) => `${f.tipo} ${f.curto}`);
      expect(new Set(nomes).size, e.familia.slug).toBe(nomes.length);
    }
  });
});
