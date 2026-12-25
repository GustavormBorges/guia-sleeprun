import { afterEach, describe, expect, it, vi } from "vitest";
import { chaveDaPartida, migrarVideos, vistosAgora } from "./vistos";

afterEach(() => vi.unstubAllGlobals());

describe("partidas vistas", () => {
  it("usa o id da partida no Chess.com", () => {
    expect(chaveDaPartida("https://www.chess.com/game/live/123?x=1")).toBe("123");
  });

  it("converte vídeos marcados em todas as partidas deles", async () => {
    const guardado = new Map([["guia-vistos", '["a"]']]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => guardado.get(k) ?? null,
      setItem: (k: string, v: string) => guardado.set(k, v),
      removeItem: (k: string) => guardado.delete(k),
    });
    const ordem = {
      versao: 2,
      temporadas: [{ n: 1, videos: [["a", 1, 1, ["10", "11"]], ["b", 2, 1, ["12"]]] }],
    };
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify(ordem)));

    migrarVideos();
    await vi.waitFor(() => expect(guardado.has("guia-vistos")).toBe(false));
    expect([...vistosAgora()]).toEqual(["10", "11"]);
  });
});
