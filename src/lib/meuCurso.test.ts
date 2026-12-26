import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MeuCurso } from "./meuCurso";

const ERRO = { id: "77-6", link: "l", fim: 5, abertura: "Bispo", jogados: "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6", melhor: "g7g6", conceito: { tatica: "mate" as const, sofreu: true }, queda: 50, acertos: 0, volta: 0, tentado: 0 };
const MEU: MeuCurso = {
  v: 1,
  nome: "fulana",
  diagnosticos: [{ em: 1, partidas: [{ link: "l", fim: 5, familia: "bispo", cor: "pretas", resultado: "derrota", conceitos: ["mate"] }] }],
  curso: { em: 1, titulo: "Seu curso", base: "b", capitulos: [{ itens: [{ id: "9", motivo: "m." }], erro: "77-6" }], depois: [] },
  erros: [ERRO],
};
let guardado: Map<string, string>;
/** Cada importação é uma página recém-aberta. */
const abrir = () => (vi.resetModules(), import("./meuCurso"));

beforeEach(() => {
  guardado = new Map([["guia-partidas-vistas", '["9"]'], ["guia-revisao", '[["9","rever"]]']]);
  vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => guardado.set(k, v), removeItem: (k: string) => guardado.delete(k) });
});
afterEach(() => vi.unstubAllGlobals());

describe("meu curso guardado", () => {
  it("volta igual depois de recarregar, com o andamento do erro", async () => {
    const m = await abrir();
    expect(m.meuCursoAgora()).toBeNull();
    m.guardarMeuCurso(MEU);
    expect(m.ficouGravado()).toBe(true);
    m.guardarErro({ ...ERRO, acertos: 1 });
    expect((await abrir()).meuCursoAgora()).toEqual({ ...MEU, erros: [{ ...ERRO, acertos: 1 }] });
  });
  it("apagar limpa o aparelho e a memória, e deixa as marcas do site", async () => {
    const m = await abrir();
    m.guardarMeuCurso(MEU);
    m.apagarMeuCurso();
    expect(m.meuCursoAgora()).toBeNull();
    expect([...guardado.keys()]).toEqual(["guia-partidas-vistas", "guia-revisao"]);
    expect((await abrir()).meuCursoAgora()).toBeNull();
  });
  it("sem armazenamento, funciona na visita e avisa que não gravou", async () => {
    const falha = () => { throw new Error("cota"); };
    vi.stubGlobal("localStorage", { getItem: falha, setItem: falha, removeItem: falha });
    const m = await abrir();
    m.guardarMeuCurso(MEU);
    expect(m.ficouGravado()).toBe(false);
    expect(m.meuCursoAgora()).toEqual(MEU);
    expect(() => m.apagarMeuCurso()).not.toThrow();
  });
  it.each([null, "{", "null", "[]", "{}", JSON.stringify({ ...MEU, v: 2 }), JSON.stringify({ ...MEU, curso: null }), JSON.stringify({ ...MEU, curso: { ...MEU.curso, capitulos: [null] } }), JSON.stringify({ ...MEU, diagnosticos: [{}] })])("estragado conta como nada: %s", async (texto) => {
    expect((await abrir()).lerMeuCurso(texto)).toBeNull();
  });
  it("um erro estragado sai sozinho", async () => {
    const m = await abrir();
    const erros = [ERRO, null, { ...ERRO, jogados: "a1a8" }, { ...ERRO, conceito: { tatica: "toString" } }];
    expect(m.lerMeuCurso(JSON.stringify({ ...MEU, erros }))!.erros).toEqual([ERRO]);
  });
});
