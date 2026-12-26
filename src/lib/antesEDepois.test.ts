import { describe, expect, it } from "vitest";
import { antesEDepois, guardarResumo, resumir, type Comparacao, type PartidaNoResumo, type Resumo } from "./antesEDepois";

const partida = (fim: number, resto: Partial<PartidaNoResumo> = {}): PartidaNoResumo => ({ link: `${fim}`, fim, familia: "escocesa", cor: "brancas", resultado: "vitoria", conceitos: null, ...resto });
const resumo = (de: number, ate: number, resto: (fim: number) => Partial<PartidaNoResumo> = () => ({})): Resumo => ({ em: ate, partidas: Array.from({ length: ate - de + 1 }, (_, i) => partida(ate - i, resto(ate - i))) });

describe("antes e depois", () => {
  it("primeira vez: não há o que comparar", () => expect(antesEDepois([], resumo(1, 10))).toBeNull());
  it("mesmas partidas, ou mais antigas ao pedir 25, não contam como novas", () => {
    expect(antesEDepois([resumo(16, 25)], resumo(16, 25))).toEqual({ novas: 0 });
    expect(antesEDepois([resumo(16, 25)], resumo(1, 25))).toEqual({ novas: 0 });
  });
  it("menos de 5 novas: diz quantas há e não compara", () => expect(antesEDepois([resumo(1, 10)], resumo(5, 14))).toEqual({ novas: 4 }));
  it("só as novas entram no depois, por abertura e cor, com os dois tamanhos à vista", () => {
    const c = antesEDepois([resumo(1, 10, (f) => ({ resultado: f <= 3 ? "derrota" : "vitoria" }))], resumo(7, 16, (f) => (f > 14 ? { familia: "petrov", resultado: "derrota" } : {}))) as Comparacao;
    expect(c).toMatchObject({ antes: { partidas: 10, derrotas: 3 }, depois: { partidas: 6, derrotas: 2 }, ate: 10, conceitos: null });
    expect(c.aberturas).toEqual([
      { nome: "Abertura Escocesa", cor: "brancas", antes: { partidas: 10, derrotas: 3 }, depois: { partidas: 4, derrotas: 0 } },
      { nome: "Defesa Petrov", cor: "brancas", antes: { partidas: 0, derrotas: 0 }, depois: { partidas: 2, derrotas: 2 } },
    ]);
  });
  it("conceitos só com todas as partidas dos dois lados analisadas", () => {
    const antes = resumo(1, 5, (f) => ({ conceitos: f < 4 ? ["garfo"] : [] }));
    const depois = resumo(6, 10, (f) => ({ conceitos: f === 6 ? ["garfo", "mate"] : [] }));
    expect((antesEDepois([antes], depois) as Comparacao).conceitos).toEqual([{ tatica: "garfo", antes: 3, depois: 1 }, { tatica: "mate", antes: 0, depois: 1 }]);
    depois.partidas[0].conceitos = null;
    expect((antesEDepois([antes], depois) as Comparacao).conceitos).toBeNull();
  });
});

describe("guardarResumo", () => {
  it("o antes só anda com 5 novas, e ficam no máximo dois", () => {
    const [a, b, c] = [resumo(1, 10), resumo(5, 14), resumo(10, 19)];
    expect(guardarResumo([], a)).toEqual([a]);
    expect(guardarResumo([a], b).map((r) => r.em)).toEqual([10]);
    expect(guardarResumo([a], c)).toEqual([a, c]);
    expect(guardarResumo([a, c], resumo(20, 29)).map((r) => r.em)).toEqual([19, 29]);
  });
  it("sem partidas novas, completa os conceitos e nunca troca pronto por vazio", () => {
    const prontos = guardarResumo([resumo(1, 5)], resumo(1, 5, () => ({ conceitos: ["garfo"] })));
    expect(prontos[0].partidas.every((p) => p.conceitos?.[0] === "garfo")).toBe(true);
    expect(guardarResumo(prontos, resumo(1, 5))).toEqual(prontos);
  });
  it("resumir: conceitos sem repetição; sem análise, null", () => {
    const p = { link: "1", abertura: "Scotch Game", cor: "brancas" as const, resultado: "derrota" as const, como: "", fim: 1, lances: ["e4"], movimentos: ["e2e4"] };
    const erro = { passo: 1, antes: { cp: 0 }, depois: { cp: 0 }, queda: 20, melhor: "d2d4", conceito: { tatica: "garfo" as const, sofreu: true } };
    expect(resumir([p], () => ({ virada: null, final: 0, erros: [erro, erro] }), 7)).toEqual({ em: 7, partidas: [{ link: "1", fim: 1, familia: "escocesa", cor: "brancas", resultado: "derrota", conceitos: ["garfo"] }] });
    expect(resumir([p], () => undefined, 7).partidas[0].conceitos).toBeNull();
  });
});
