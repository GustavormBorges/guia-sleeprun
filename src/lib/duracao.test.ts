import { describe, expect, it } from "vitest";
import { dividirDuracao, duracaoTotal, tempoDasPartidas } from "./duracao";
import { formatarHoras } from "./tempoNoVideo";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";

describe("tempo de vídeo", () => {
  it("cada partida vale do começo dela até o da próxima, e a primeira leva a introdução", () => {
    expect(dividirDuracao(1000, [{ inicio: 40 }, { inicio: 600 }])).toEqual([600, 400]);
    expect(dividirDuracao(1000, [{ inicio: 600 }, { inicio: 40 }])).toEqual([400, 600]);
    expect(dividirDuracao(1000, [{ situacao: "video-proprio" }])).toEqual([1000]);
    expect(dividirDuracao(1000, [{ inicio: 40 }, { situacao: "nao-aparece" }])).toEqual([1000, 0]);
    expect(dividirDuracao(1000, [{ situacao: "nao-aparece" }, { situacao: "nao-aparece" }])).toEqual([500, 500]);
    expect(dividirDuracao(1000, [{ situacao: "em-andamento" }, { inicio: 300 }])).toEqual([300, 700]);
  });

  it("as aberturas somam o tempo da série", () => {
    const tempo = tempoDasPartidas();
    const soma = estatisticasPorFamilia(todasAsPartidas())
      .flatMap((e) => e.partidas)
      .reduce((s, p) => s + (tempo.get(p.linkPartida) ?? 0), 0);
    expect(Math.round(soma)).toBe(duracaoTotal());
    expect(Math.min(...tempo.values())).toBeGreaterThanOrEqual(0);
  });

  it("escreve em horas", () => {
    expect([148800, 2700, 3600, 3599].map(formatarHoras)).toEqual(["41h20", "45min", "1h00", "1h00"]);
  });
});
