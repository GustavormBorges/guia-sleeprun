import { describe, expect, it } from "vitest";
import { FAMILIAS } from "./aberturas";
import { carregarLinhas } from "./linhasDeAbertura";
import {
  andar,
  capturou,
  somDoLance,
  casasDoLance,
  indiceDaCasa,
  lanceEmPortugues,
  lerPosicao,
  paresDeLances,
  rotuloDoLance,
  type LinhaDeAbertura,
} from "./tabuleiro";

const INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

describe("lerPosicao", () => {
  it("devolve 64 casas, de a8 até h1", () => {
    const casas = lerPosicao(INICIAL);
    expect(casas).toHaveLength(64);
    expect(casas[0]).toBe("r");
    expect(casas[4]).toBe("k");
    expect(casas[60]).toBe("K");
    expect(casas[63]).toBe("R");
    expect(casas[28]).toBeNull();
  });
});

describe("indiceDaCasa", () => {
  it("usa o mesmo formato de lerPosicao", () => {
    expect(indiceDaCasa("a8")).toBe(0);
    expect(indiceDaCasa("h1")).toBe(63);
    expect(indiceDaCasa("e2")).toBe(52);
    expect(lerPosicao(INICIAL)[indiceDaCasa("e2")]).toBe("P");
    expect(lerPosicao(INICIAL)[indiceDaCasa("g8")]).toBe("n");
  });
});

describe("navegação", () => {
  it("andar não passa dos limites", () => {
    expect(andar(0, -1, 5)).toBe(0);
    expect(andar(5, 1, 5)).toBe(5);
    expect(andar(2, 1, 5)).toBe(3);
  });

  it("agrupa os lances em pares, com o último possivelmente sozinho", () => {
    const pares = paresDeLances(["e4", "e5", "Nf3"]);
    expect(pares).toHaveLength(2);
    expect(pares[0].pretas?.passo).toBe(2);
    expect(pares[1].brancas).toEqual({ passo: 3, san: "Nf3" });
    expect(pares[1].pretas).toBeUndefined();
  });

  it("escreve os lances em português", () => {
    expect(lanceEmPortugues("Nf3")).toBe("Cf3");
    expect(lanceEmPortugues("Qxd8+")).toBe("Dxd8+");
    expect(lanceEmPortugues("Rae1")).toBe("Tae1");
    expect(lanceEmPortugues("Bxc3")).toBe("Bxc3");
    expect(lanceEmPortugues("O-O-O")).toBe("O-O-O");
    expect(lanceEmPortugues("Kxf7")).toBe("Rxf7");
  });
});

describe("rótulo e casas do lance", () => {
  const linha: LinhaDeAbertura = {
    nome: "x",
    descricao: "y",
    lances: ["e4", "e5", "Nf3"],
    movimentos: ["e2e4", "e7e5", "g1f3"],
    posicoes: [],
  };

  it("numera brancas com ponto e pretas com reticências", () => {
    expect(rotuloDoLance(linha, 0)).toBe("Posição inicial");
    expect(rotuloDoLance(linha, 1)).toBe("1. e4");
    expect(rotuloDoLance(linha, 2)).toBe("1... e5");
    expect(rotuloDoLance(linha, 3)).toBe("2. Cf3");
  });

  it("destaca origem e destino, e nada na posição inicial", () => {
    expect(casasDoLance(linha, 0)).toEqual([]);
    expect(casasDoLance(linha, 3)).toEqual([indiceDaCasa("g1"), indiceDaCasa("f3")]);
  });
});

describe("linhas de abertura (dados/linhas-de-abertura.json)", () => {
  const todas = carregarLinhas();

  it("toda família, menos 'Outras aberturas', tem ao menos uma linha, e não sobra linha sem família", () => {
    const slugs = FAMILIAS.map((f) => f.slug).filter((s) => s !== "outras");
    for (const slug of slugs) expect(todas[slug]?.length, slug).toBeGreaterThan(0);
    for (const slug of Object.keys(todas)) expect(slugs, slug).toContain(slug);
  });

  it("as listas têm o tamanho certo e cada posição tem 64 casas e os dois reis", () => {
    for (const [slug, linhas] of Object.entries(todas)) {
      for (const l of linhas) {
        const nome = `${slug}: ${l.nome}`;
        expect(l.lances.length, nome).toBeGreaterThan(5);
        expect(l.movimentos, nome).toHaveLength(l.lances.length);
        expect(l.posicoes, nome).toHaveLength(l.lances.length + 1);
        expect(l.posicoes[0], nome).toBe(INICIAL);
        for (const p of l.posicoes) {
          const casas = lerPosicao(p);
          expect(casas, nome).toHaveLength(64);
          expect(casas.filter((c) => c === "K"), nome).toHaveLength(1);
          expect(casas.filter((c) => c === "k"), nome).toHaveLength(1);
        }
      }
    }
  });

  it("a origem de cada lance estava ocupada e fica vazia depois; o destino fica ocupado", () => {
    for (const [slug, linhas] of Object.entries(todas)) {
      for (const l of linhas) {
        l.movimentos.forEach((m, i) => {
          const antes = lerPosicao(l.posicoes[i]);
          const depois = lerPosicao(l.posicoes[i + 1]);
          const nome = `${slug}: ${l.nome} lance ${i + 1}`;
          expect(antes[indiceDaCasa(m.slice(0, 2))], nome).not.toBeNull();
          expect(depois[indiceDaCasa(m.slice(0, 2))], nome).toBeNull();
          expect(depois[indiceDaCasa(m.slice(2, 4))], nome).not.toBeNull();
        });
      }
    }
  });

  it("os lances alternam entre brancas e pretas (a cor da peça que mexeu)", () => {
    for (const [slug, linhas] of Object.entries(todas)) {
      for (const l of linhas) {
        l.movimentos.forEach((m, i) => {
          const peca = lerPosicao(l.posicoes[i])[indiceDaCasa(m.slice(0, 2))] ?? "";
          const branca = peca === peca.toUpperCase();
          expect(branca, `${slug}: ${l.nome} lance ${i + 1}`).toBe(i % 2 === 0);
        });
      }
    }
  });
});

describe("capturou", () => {
  const inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
  const depoisDeE4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR";
  it("é falso quando a casa de destino estava vazia", () => {
    expect(capturou([inicial, depoisDeE4], 1, indiceDaCasa("e4"))).toBe(false);
  });
  it("é verdadeiro quando havia peça no destino", () => {
    expect(capturou([inicial, depoisDeE4], 1, indiceDaCasa("e2"))).toBe(true);
  });
  it("é falso sem lance (posição inicial)", () => {
    expect(capturou([inicial], 0, indiceDaCasa("e4"))).toBe(false);
  });
});

describe("somDoLance", () => {
  const inicial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
  const depoisDeE4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR";
  it("dá prioridade à promoção, depois ao xeque", () => {
    expect(somDoLance(["e8=Q+"], [inicial, depoisDeE4], 1, 0)).toBe("promocao");
    expect(somDoLance(["Bb5+"], [inicial, depoisDeE4], 1, indiceDaCasa("e4"))).toBe("xeque");
  });
  it("captura quando o destino estava ocupado, senão lance comum", () => {
    expect(somDoLance(["e4"], [inicial, depoisDeE4], 1, indiceDaCasa("e4"))).toBe("lance");
    expect(somDoLance(["exd7"], [inicial, depoisDeE4], 1, indiceDaCasa("e2"))).toBe("captura");
  });
});
