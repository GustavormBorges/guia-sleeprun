import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { ordemDosVideos } from "./ordemDosVideos";
import { chaveDaPartida, idsEmOrdem, migrarVideos, vistosAgora } from "./vistos";

afterEach(() => vi.unstubAllGlobals());

describe("partidas vistas", () => {
  it("usa o id da partida no Chess.com", () => {
    expect(chaveDaPartida("https://www.chess.com/game/live/123?x=1")).toBe("123");
  });

  it("a ordem dos códigos já gerados não muda quando entra partida nova", () => {
    const ordem = ordemDosVideos();
    const ids = idsEmOrdem(ordem);
    // As 1515 partidas que tinham vídeo em 2026-12-25, quando a lista de novas começou.
    expect(createHash("sha256").update(ids.slice(0, 1515).join()).digest("hex")).toBe(
      "921a8f3714c50b04be6ae7f3a73b5ce14ae2202ec66d5516c1bfc86c9c805787",
    );
    expect(ids.slice(1515)).toEqual(ordem.novas);
    expect(new Set(ids).size).toBe(ids.length);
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
