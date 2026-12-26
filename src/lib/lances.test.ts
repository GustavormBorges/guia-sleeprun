import { describe, expect, it } from "vitest";
import { lerLances, lerPgn, lerTcn } from "./lances";

const PGN = `[Event "Live Chess"]
[ECOUrl "https://www.chess.com/openings/Kings-Pawn-Opening-1...e5"]
[Result "1-0"]

1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:57]} 2. Nf3 {[%clk 0:09:50]} 1-0
`;

describe("lances da partida", () => {
  it("lê o PGN sem relógio, números, cabeçalho e resultado", () => {
    expect(lerPgn(PGN)).toEqual(["e4", "e5", "Nf3"]);
  });

  it("lê as casas do tcn, inclusive promoção reta e com captura, dos dois lados", () => {
    expect(lerTcn("mC0Kgv")).toEqual(["e2e4", "e7e5", "g1f3"]);
    // a7 = "W", b7 = "X"; a2 = "i", b2 = "j".
    expect(lerTcn("W~")).toEqual(["a7a8q"]);
    expect(lerTcn("W}")).toEqual(["a7b8q"]);
    expect(lerTcn("X{")).toEqual(["b7a8q"]);
    expect(lerTcn("i^")).toEqual(["a2a1n"]);
  });

  it("o roque anotado como rei até a torre vira o lance do rei", () => {
    expect(lerLances({ pgn: "1. O-O O-O-O+", tcn: "eh84" }).movimentos).toEqual(["e1g1", "e8c8"]);
  });

  it("sem acordo entre as duas fontes, fica sem lances", () => {
    expect(lerLances({ pgn: PGN, tcn: "mC0Kgv" }).movimentos).toHaveLength(3);
    expect(lerLances({ pgn: PGN, tcn: "mC0K" })).toEqual({ lances: [], movimentos: [] });
    expect(lerLances({})).toEqual({ lances: [], movimentos: [] });
    expect(lerTcn("&&")).toBeNull();
  });
});
