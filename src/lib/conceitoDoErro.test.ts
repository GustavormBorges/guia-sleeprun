import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { classificarErro, PAGINA_DO_CONCEITO, type ConceitoDoErro } from "./conceitoDoErro";
import { CONCEITOS } from "./conceitos";
import { lerCasas } from "./taticas";

const ZERO = { cp: 0 };
/** Nome, posição, lance errado, linha que pune, melhor linha e o que se espera. */
const CASOS: [string, string, string, string, string, ConceitoDoErro | null][] = [
  ["mate do louco", "rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR", "g2g4", "d8h4", "e2e4 b8c6", { tatica: "mate", sofreu: true }],
  ["mate do corredor sofrido", "3r2k1/5ppp/8/8/8/8/R4PPP/6K1", "a2a7", "d8d1", "g2g3 g8f8", { tatica: "corredor", sofreu: true }],
  ["mate do corredor perdido", "6k1/5ppp/8/8/8/8/5PPP/3R2K1", "h2h3", "h7h6 d1d8 g8h7", "d1d8", { tatica: "corredor", sofreu: false }],
  ["dama perdida sem padrao provado", "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR", "d1g4", "d7d5 g4c8 d8c8", "g1f3 b8c6 f1b5", null],
  ["cavalo movido para casa atacada", "r1bqkbnr/pppp1ppp/2n5/4p3/8/5N2/PPPPPPPP/RNBQKB1R", "f3d4", "e5d4 e2e3 d4e3 d2e3", "e2e4 g8f6 b1c3", { tatica: "pendurada", sofreu: true }],
  ["bispo atacado e ignorado", "6k1/5ppp/8/3n4/5B2/8/5PPP/6K1", "h2h3", "d5f4 g1h2 f4e6", "f4e5 f7f6 e5d4", { tatica: "pendurada", sofreu: true }],
  ["torre movida para casa atacada", "6k1/5ppp/8/8/3n4/8/3R1PPP/6K1", "d2c2", "d4c2 g1f1 c2b4", "d2d4", { tatica: "pendurada", sofreu: true }],
  ["garfo de cavalo sofrido", "6k1/5ppp/8/8/1n6/8/R4PPP/4K3", "a2a1", "b4c2 e1d2 c2a1", "a2d2 g8f8", { tatica: "garfo", sofreu: true }],
  ["garfo de cavalo perdido", "4k3/r4ppp/8/3N4/8/8/5PPP/6K1", "h2h3", "a7d7 d5b6 d7d6", "d5c7 e8d7 c7a8", null],
  ["garfo perdido, com captura", "r3k3/5ppp/8/3N4/8/8/5PPP/6K1", "h2h3", "a8a5 d5c7 e8d7", "d5c7 e8d7 c7a8", { tatica: "garfo", sofreu: false }],
  ["espeto perdido", "3q4/6pp/3k4/8/8/8/5PPP/R5K1", "h2h3", "d6e7", "a1d1 d6e7 d1d8", { tatica: "espeto", sofreu: false }],
  ["espeto de torre no rei", "6k1/5ppp/r7/8/8/3K4/5PPP/3Q4", "d3d4", "a6d6 d4e3 d6d1", "d3e2 a6a2", { tatica: "espeto", sofreu: true }],
  ["cravada: defensor nao pode recapturar", "4r1k1/5ppp/8/8/3q4/2N5/4NPPP/4K3", "h2h3", "d4c3 e1f1 c3e5", "c3b5 d4b4 b5c3", { tatica: "cravada", sofreu: true }],
  ["dama do rival de graca", "6k1/5ppp/8/8/1b6/5q2/3P1PPP/2N1K1N1", "h2h3", "f3f6 g1f3 f6b2", "g1f3 g8f8", { tatica: "pendurada", sofreu: false }],
  ["sem diferenca de material", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR", "a2a4", "e7e5 e2e4 g8f6", "e2e4 e7e5 g1f3", null],
  ["troca igual nao e pendurada", "3rk3/5ppp/8/8/8/8/3R1PPP/4K3", "h2h3", "d8d2 e1d2 e8d7", "d2d8 e8d8 e1d2", null],
  ["promocao sofrida", "8/8/4k3/8/8/p7/7P/1R4K1", "b1b8", "a3a2 b8a8 a2a1q a8a1", "b1a1 e6d5", null],
  ["promocao sofrida de verdade", "8/8/4k3/8/8/p7/7P/1R4K1", "b1b5", "a3a2 b5b6 e6d5 b6b5 d5c4 b5b8 a2a1q", "b1a1 e6d5 a1a3", null],
  ["peca do rival de graca nao capturada", "6k1/5ppp/8/8/3n4/5N2/5PPP/6K1", "h2h3", "d4f3 g2f3 g8f8", "f3d4 g8f8", { tatica: "pendurada", sofreu: false }],
  ["descoberto sofrido", "4r1k1/5ppp/8/8/4n3/8/3P1PPP/1N2Q1K1", "h2h3", "e4f2 e1e8", "e1e4", null],
  ["descoberto na coluna", "4r1k1/5ppp/8/4b3/8/8/B3QPPP/6K1", "a2b3", "e5h2 g1h2 e8e2", "e2f1 g7g6", { tatica: "descoberto", sofreu: true }],
  ["cravada no rei atacada por peao", "4r1k1/5ppp/8/3p4/8/4N3/5PPP/4K3", "h2h3", "d5d4 e1d2 d4e3 f2e3", "e1d2 d5d4 e3c4", { tatica: "cravada", sofreu: true }],
  ["sacrificio de torre por peao", "6k1/5pp1/7p/6p1/8/6R1/5P1P/6K1", "g3g5", "h6g5 g1g2 g8f8", "h2h4 g8f8", null],
  ["lance igual ao melhor", "3r2k1/5ppp/8/8/8/8/R4PPP/6K1", "a2a7", "d8d1", "a2a7 g7g6", null],
  ["captura que so recapturou", "6k1/5ppp/2p5/3p4/4P3/8/5PPP/6K1", "h2h3", "d5e4 g1f1", "e4d5 c6d5", null],
];

describe("classificarErro", () => {
  it.each(CASOS)("%s", (_, posicao, lance, punicao, melhor, esperado) => {
    expect(classificarErro({ casas: lerCasas(posicao), lance, punicao: punicao.split(" "), melhor: melhor.split(" "), antes: ZERO, depois: ZERO, minimo: 1 })).toEqual(esperado);
  });

  it("não classifica com linha curta, sem linha, nem mate que já existia", () => {
    const [, posicao, lance] = CASOS.find((c) => c[0] === "cavalo movido para casa atacada")!;
    const base = { casas: lerCasas(posicao), lance, melhor: ["e2e4"], antes: ZERO, depois: ZERO };
    expect(classificarErro({ ...base, punicao: ["e5d4"] })).toBeNull();
    expect(classificarErro({ ...base, punicao: [] })).toBeNull();
    const louco = CASOS.find((c) => c[0] === "mate do louco")!;
    expect(classificarErro({ casas: lerCasas(louco[1]), lance: louco[2], punicao: [louco[3]], melhor: louco[4].split(" "), antes: { mate: -3 }, depois: { mate: -1 } })).toBeNull();
  });

  it("todo conceito tem página no Guia", () => {
    for (const slug of Object.values(PAGINA_DO_CONCEITO)) expect(CONCEITOS.map((c) => c.slug)).toContain(slug);
  });
});
