import { describe, expect, it } from "vitest";
import type { AnaliseDaPartida } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import { depoisDaTentativa, errosDasPartidas, filaDeErros, juntarErros, julgar, posicaoDoErro, type ErroGuardado } from "./errosParaRever";

/** 1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6?? 4. Qxf7#: o erro das pretas é o 3º lance. */
const MOVIMENTOS = ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6", "h5f7"];
const PARTIDA: PartidaDaPessoa = { link: "https://www.chess.com/game/live/77", abertura: "Bishops Opening", cor: "pretas", resultado: "derrota", como: "xeque-mate", fim: 5, lances: MOVIMENTOS, movimentos: MOVIMENTOS };
const ANALISE: AnaliseDaPartida = {
  virada: 6,
  final: 0,
  erros: [
    { passo: 6, antes: { cp: 0 }, depois: { mate: -1 }, queda: 49.6, melhor: "g7g6", conceito: { tatica: "mate", sofreu: true } },
    { passo: 4, antes: { cp: 0 }, depois: { cp: -200 }, queda: 20, melhor: "g8f6", conceito: null },
  ],
};
const [ERRO, ...outros] = errosDasPartidas([PARTIDA], () => ANALISE);
const DIA = 86_400_000;
const HOJE = new Date(2026, 5, 10, 15).getTime();
const dias = (e: ErroGuardado) => Math.round((e.volta - new Date(2026, 5, 10).getTime()) / DIA);

describe("guardar o erro", () => {
  it("só o que tem conceito provado, com os lances até ele e nada do adversário", () => {
    expect(outros).toEqual([]);
    expect(ERRO).toEqual({ id: "77-6", link: PARTIDA.link, fim: 5, abertura: "Abertura do Bispo", jogados: "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6", melhor: "g7g6", conceito: { tatica: "mate", sofreu: true }, queda: 50, acertos: 0, volta: 0, tentado: 0 });
    expect(errosDasPartidas([PARTIDA], () => undefined)).toEqual([]);
  });
  it("analisar de novo não duplica nem apaga o andamento", () => {
    const comAndamento = { ...ERRO, acertos: 1, volta: 9 };
    expect(juntarErros([comAndamento], [ERRO])).toEqual([comAndamento]);
  });
  it("a posição é a de antes do erro, na vez da pessoa", () => {
    expect(posicaoDoErro(ERRO)).toMatchObject({ posicao: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", cor: "pretas", passo: 6, jogado: "g8f6" });
  });
  it.each([["", "g7g6"], ["e2e4 e7e5 a1a8", "g7g6"], ["e5e4", "e2e4"], [ERRO.jogados, "a1a1"], ["xx", "yy"]])("lances sem sentido (%s | %s) viram null", (jogados, melhor) => {
    expect(posicaoDoErro({ jogados, melhor })).toBeNull();
  });
});

describe("a tentativa", () => {
  const p = posicaoDoErro(ERRO)!;
  it("reconhece a opção do motor, o lance da partida e outro lance, sem chamar este de errado", () => {
    expect(["g7g6", "g8f6", "d8e7"].map((l) => julgar(ERRO, p, l))).toEqual(["melhor", "mesmo", "outro"]);
  });
  it("mate vale, mesmo que não seja o lance guardado", () => {
    const e = { ...ERRO, jogados: "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 a2a3", melhor: "c4f7" };
    expect(julgar(e, posicaoDoErro(e)!, "h5f7")).toBe("mate");
  });
  it("acertar volta em 7 e 21 dias e depois sai; o lance da partida ou pedir a resposta volta em 2", () => {
    const um = depoisDaTentativa(ERRO, "melhor", HOJE);
    expect([um.acertos, dias(um)]).toEqual([1, 7]);
    const dois = depoisDaTentativa(um, "mate", um.volta);
    expect([dois.acertos, dias(dois)]).toEqual([2, 28]);
    const tres = depoisDaTentativa(dois, "melhor", dois.volta);
    expect(filaDeErros([tres], tres.tentado + 999 * DIA)).toEqual({ agora: [], proximaVolta: null });
    expect(dias(depoisDaTentativa(ERRO, "mesmo", HOJE))).toBe(2);
    expect(depoisDaTentativa(um, "desistiu", um.volta).acertos).toBe(0);
    expect([depoisDaTentativa(ERRO, "outro", HOJE)].map((e) => [e.acertos, dias(e)])).toEqual([[0, 7]]);
  });
  it("treinar antes da hora não adianta a volta", () => {
    const um = depoisDaTentativa(ERRO, "melhor", HOJE);
    expect(depoisDaTentativa(um, "melhor", HOJE + 5)).toEqual({ ...um, tentado: HOJE + 5 });
  });
  it("na fila, o que mais custou primeiro, e a data do próximo", () => {
    const depois = depoisDaTentativa({ ...ERRO, id: "x" }, "melhor", HOJE);
    const fila = filaDeErros([{ ...ERRO, id: "leve", queda: 20 }, depois, ERRO], HOJE);
    expect(fila.agora.map((e) => e.id)).toEqual(["77-6", "leve"]);
    expect(fila.proximaVolta).toBe(depois.volta);
  });
});
