import { afterEach, describe, expect, it, vi } from "vitest";
import { buscarNoChessCom, lerPartida, limparNome } from "./chessCom";

const INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const jogo = (fim: number, mais: object = {}) => ({
  url: `https://www.chess.com/game/live/${fim}`,
  end_time: fim,
  rules: "chess",
  initial_setup: INICIAL,
  eco: "https://www.chess.com/openings/Alapin-Sicilian-Defense-2...Nc6",
  white: { username: "Fulana", result: "win" },
  black: { username: "Outro", result: "resigned" },
  ...mais,
});
const mes = (inicio: number, n: number) => ({ games: Array.from({ length: n }, (_, i) => jogo(inicio + i)) });

/** Um Chess.com de mentira: caminho depois de /player/ → resposta. */
function simular(respostas: Record<string, object | number>) {
  const pedidos: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    const caminho = url.replace("https://api.chess.com/pub/player/", "");
    pedidos.push(caminho);
    const r = respostas[caminho] ?? 404;
    return typeof r === "number" ? new Response("{}", { status: r }) : new Response(JSON.stringify(r));
  });
  return pedidos;
}
const arquivos = (...meses: string[]) => ({ archives: meses.map((m) => `https://api.chess.com/pub/player/fulana/games/${m}`) });

afterEach(() => vi.unstubAllGlobals());

describe("lerPartida", () => {
  it("lê cor, resultado e o nome da abertura como na planilha, sem ligar para maiúsculas", () => {
    expect(lerPartida(jogo(9), "fulana")).toEqual({ link: "https://www.chess.com/game/live/9", cor: "brancas", resultado: "vitoria", abertura: "Alapin Sicilian Defense 2...Nc6", como: "desistência", fim: 9, lances: [], movimentos: [] });
    expect(lerPartida(jogo(9), "outro")).toMatchObject({ cor: "pretas", resultado: "derrota" });
  });

  it.each(["agreed", "stalemate", "repetition", "insufficient", "50move", "timevsinsufficient"])("%s é empate", (result) => {
    const empate = jogo(1, { white: { username: "fulana", result }, black: { username: "x", result } });
    expect(lerPartida(empate, "fulana")?.resultado).toBe("empate");
  });

  it("deixa de fora variantes, posições montadas e canceladas; sem abertura, a partida ainda conta", () => {
    expect(lerPartida(jogo(1, { white: { username: "fulana", result: "aborted" }, black: { username: "x", result: "aborted" } }), "fulana")).toBeNull();
    expect(lerPartida(jogo(1, { rules: "chess960" }), "fulana")).toBeNull();
    expect(lerPartida(jogo(1, { initial_setup: "8/8/8/8/8/8/8/K1k5 w - - 0 1" }), "fulana")).toBeNull();
    expect(lerPartida(jogo(1, { eco: undefined }), "fulana")?.abertura).toBe("");
  });
});

describe("buscarNoChessCom", () => {
  it.each([5, 10, 25] as const)("traz as %i mais recentes, da mais nova para a mais velha", async (n) => {
    simular({ "fulana/games/archives": arquivos("2026/11", "2026/12"), "fulana/games/2026/11": mes(100, 30), "fulana/games/2026/12": mes(200, 7) });
    const busca = await buscarNoChessCom(" Fulana ", n);
    const fins = "partidas" in busca ? busca.partidas.map((p) => p.fim) : [];
    expect(fins).toEqual([...Array.from({ length: 7 }, (_, i) => 206 - i), ...Array.from({ length: 30 }, (_, i) => 129 - i)].slice(0, n));
  });

  it("para de pedir meses quando já tem o bastante, e traz o que houver quando falta", async () => {
    const respostas = { "fulana/games/archives": arquivos("2026/11", "2026/12"), "fulana/games/2026/11": mes(100, 2), "fulana/games/2026/12": mes(200, 7) };
    expect(await (simular(respostas), buscarNoChessCom("fulana", 10))).toHaveProperty("partidas.length", 9);
    const pedidos = simular(respostas);
    await buscarNoChessCom("fulana", 5);
    expect(pedidos).toEqual(["fulana/games/archives", "fulana/games/2026/12"]);
  });

  it.each([
    [404, "nao-encontrado"],
    [410, "nao-encontrado"],
    [429, "muitos-pedidos"],
    [403, "rede"],
    [500, "rede"],
    [{ archives: [] }, "sem-partidas"],
    [{ estranho: true }, "rede"],
  ])("resposta %o vira %s", async (resposta, falha) => {
    simular({ "fulana/games/archives": resposta });
    expect(await buscarNoChessCom("fulana", 10)).toEqual({ falha });
  });

  it("sem internet é erro de rede", async () => {
    vi.stubGlobal("fetch", async () => Promise.reject(new TypeError("Failed to fetch")));
    expect(await buscarNoChessCom("fulana", 10)).toEqual({ falha: "rede" });
  });

  it("nome impossível nem chega a pedir", async () => {
    const pedidos = simular({});
    for (const nome of ["", "  ", "a/b", "joão", "a b", "../x"]) expect(await buscarNoChessCom(nome, 10)).toEqual({ falha: "nome-invalido" });
    expect(pedidos).toEqual([]);
    expect(limparNome(" @Ana_B-1 ")).toBe("ana_b-1");
  });
});
