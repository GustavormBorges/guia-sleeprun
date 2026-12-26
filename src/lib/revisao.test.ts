import { afterEach, describe, expect, it, vi } from "vitest";
import { lerRevisao, marcarRevisao, revisaoAgora } from "./revisao";

afterEach(() => vi.unstubAllGlobals());

describe("fila de revisão", () => {
  it("põe, troca o motivo e tira, sem tocar nas partidas vistas", () => {
    const guardado = new Map([["guia-partidas-vistas", '["1","2"]']]);
    vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => guardado.set(k, v) });
    marcarRevisao("1", "confuso");
    marcarRevisao("9", "rever");
    marcarRevisao("1", "rever");
    expect([...lerRevisao(guardado.get("guia-revisao")!)]).toEqual([["1", "rever"], ["9", "rever"]]);
    marcarRevisao("1", null);
    expect([...revisaoAgora()]).toEqual([["9", "rever"]]);
    expect(guardado.get("guia-partidas-vistas")).toBe('["1","2"]');
  });

  it.each([null, "{", "{}", "null", '["1"]', '[["1","outro"]]', '[["1","toString"]]', "[[1,\"rever\"]]"])("%s conta como fila vazia", (texto) => {
    expect(lerRevisao(texto).size).toBe(0);
  });
});
