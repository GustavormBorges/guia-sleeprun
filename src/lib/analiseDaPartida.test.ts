import { describe, expect, it, vi } from "vitest";
import { acharVirada, analisarPartida, chance } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import { descreverValor, lancePorExtenso, resumoDaPartida } from "./explicarErro";
import type { Motor, Valor } from "./motor";

/** O valor, em centésimos de peão, que dá essa chance. */
const cpDa = (c: number) => Math.round(-Math.log(100 / c - 1) / 0.00368208);

/** Joga e2e4 e7e5 g1f3 b8c6: `rapida` e `funda` são a chance das brancas em cada posição. `melhor` é o lance do motor. */
function motorCom(rapida: number[], funda = rapida, melhor = "a2a3") {
  const analisar = vi.fn((movimentos: string[], nos: number) => {
    const i = movimentos.length;
    const cp = cpDa((nos > 100_000 ? funda : rapida)[i] ?? 50);
    return Promise.resolve([{ valor: { cp: i % 2 === 0 ? cp : -cp }, lances: Array<string>(8).fill(i % 2 === 0 ? melhor : "a7a6") }]);
  });
  return { analisar, novaPartida: () => Promise.resolve(), encerrar: () => {} } satisfies Motor;
}
const partida = (p: Partial<PartidaDaPessoa> = {}): PartidaDaPessoa => ({
  link: "x", abertura: "", cor: "brancas", resultado: "derrota", como: "", fim: 1,
  lances: ["e4", "e5", "Nf3", "Nc6"], movimentos: ["e2e4", "e7e5", "g1f3", "b8c6"], ...p,
});
// O conceito tem teste próprio; aqui as linhas são de mentira e não servem para jogar no tabuleiro.
vi.mock("./conceitoDoErro", () => ({ classificarErro: () => null }));

describe("chance", () => {
  it("é simétrica, limitada, e mate vale como posição ganha", () => {
    expect(chance({ cp: 0 })).toBe(50);
    expect(chance({ cp: 300 }) + chance({ cp: -300 })).toBeCloseTo(100);
    expect(chance({ mate: 3 })).toBe(chance({ cp: 5000 }));
    expect(chance({ mate: 0 })).toBe(chance({ cp: -5000 }));
  });
});

describe("acharVirada", () => {
  const brancas = (i: number) => i % 2 === 0;
  it("é o lance que mais custou depois da última vez em que a pessoa estava viva", () => {
    expect(acharVirada([50, 50, 48, 47, 46, 10, 10], brancas)).toBe(5);
    // Errou no 1, o adversário devolveu, e a derrota veio no 5.
    expect(acharVirada([60, 20, 55, 55, 50, 12, 10], brancas)).toBe(5);
  });
  it("não inventa: final não perdida, queda pequena ou nunca esteve viva", () => {
    expect(acharVirada([50, 20, 60, 60, 40], brancas)).toBeNull();
    expect(acharVirada([50, 44, 44, 34, 34, 25, 25], brancas)).toBeNull();
    expect(acharVirada([40, 20, 10], brancas)).toBeNull();
    expect(acharVirada([50], brancas)).toBeNull();
  });
});

describe("analisarPartida", () => {
  it("erro só com 15 pontos nas duas passadas", async () => {
    const erros = async (rapida: number[], funda?: number[]) => (await analisarPartida(partida(), motorCom(rapida, funda))).erros.map((e) => e.passo);
    expect(await erros([50, 50, 50, 34, 34])).toEqual([3]);
    expect(await erros([50, 50, 50, 36, 36])).toEqual([]);
    expect(await erros([50, 50, 50, 30, 30], [50, 50, 50, 40, 40])).toEqual([]);
  });

  it("não aponta em posição já perdida, nem quando segue ganha, nem o lance que o motor também faria", async () => {
    expect((await analisarPartida(partida(), motorCom([28, 28, 28, 5, 5]))).erros).toEqual([]);
    expect((await analisarPartida(partida(), motorCom([95, 95, 95, 75, 75]))).erros).toEqual([]);
    expect((await analisarPartida(partida(), motorCom([50, 50, 50, 10, 10], undefined, "g1f3"))).erros).toEqual([]);
  });

  it("de pretas, a conta é a mesma vista do outro lado, e erro do adversário não é dela", async () => {
    const chances = [50, 50, 90, 90, 90];
    const a = await analisarPartida(partida({ cor: "pretas" }), motorCom(chances));
    expect(a).toMatchObject({ virada: 2, erros: [{ passo: 2 }] });
    expect(a.final).toBeCloseTo(10, 0);
    expect((await analisarPartida(partida(), motorCom(chances))).erros).toEqual([]);
  });

  it("a virada só existe na derrota", async () => {
    const chances = [50, 50, 50, 10, 10];
    expect((await analisarPartida(partida(), motorCom(chances))).virada).toBe(3);
    expect((await analisarPartida(partida({ resultado: "vitoria" }), motorCom(chances))).virada).toBeNull();
  });

  it("partida curtíssima não quebra", async () => {
    expect(await analisarPartida(partida({ lances: ["e4"], movimentos: ["e2e4"] }), motorCom([50, 50]))).toMatchObject({ virada: null, erros: [] });
  });
});

describe("explicarErro", () => {
  it("diz o lance por extenso", () => {
    const inicio = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
    expect(lancePorExtenso(inicio, "g1f3")).toBe("cavalo de g1 para f3");
    expect(lancePorExtenso("r3k3/1P6/8/3pP3/8/8/8/4K2R", "e1g1")).toBe("roque pequeno");
    expect(lancePorExtenso("r3k3/1P6/8/3pP3/8/8/8/4K2R", "e8c8")).toBe("roque grande");
    expect(lancePorExtenso("r3k3/1P6/8/3pP3/8/8/8/4K2R", "e5d6")).toBe("peão de e5 captura em d6");
    expect(lancePorExtenso("r3k3/1P6/8/3pP3/8/8/8/4K2R", "b7a8q")).toBe("peão de b7 captura em a8, virando dama");
  });

  it("descreve o valor para a pessoa, sem número do motor", () => {
    const textos = [{ cp: 900 }, { cp: 300 }, { cp: 100 }, { cp: 0 }, { cp: -100 }, { cp: -300 }, { cp: -900 }, { mate: 2 }, { mate: -1 }].map((v) => descreverValor(v as Valor));
    expect(new Set(textos).size).toBe(9);
    expect(textos[3]).toBe("posição equilibrada");
  });

  it("a derrota no relógio com posição boa não vira culpa do tabuleiro", () => {
    expect(resumoDaPartida(partida(), { virada: null, erros: [], final: 80 })).toBe("A posição final não estava perdida");
    expect(resumoDaPartida(partida(), { virada: null, erros: [], final: 10 })).toBe("Sem uma virada clara: a posição foi ficando difícil");
    expect(resumoDaPartida(partida(), { virada: 45, erros: [], final: 5 })).toBe("Virou no lance 23");
    expect(resumoDaPartida(partida({ resultado: "vitoria" }), { virada: null, erros: [], final: 90 })).toBe("Nenhum erro claro seu");
  });
});
