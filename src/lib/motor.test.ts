import { existsSync, readFileSync, statSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { abrirMotor, lerInfo } from "./motor";

/** Um motor de mentira: responde o que `resposta` mandar para cada comando. */
function falso(resposta: (comando: string) => string[]) {
  const recebidos: string[] = [];
  const worker = {
    onmessage: null as Worker["onmessage"],
    onerror: null as Worker["onerror"],
    terminate: vi.fn(),
    postMessage: (comando: string) => {
      recebidos.push(comando);
      for (const data of resposta(comando)) queueMicrotask(() => worker.onmessage?.call(worker as unknown as Worker, { data } as MessageEvent));
    },
  };
  return { worker, recebidos, criar: () => worker };
}

const BOM = (c: string) =>
  c === "uci"
    ? ["id name Teste", "uciok"]
    : c.startsWith("go")
      ? ["info depth 1 multipv 1 score cp 10 pv a2a3", "info depth 9 multipv 2 score mate -2 pv d2d4", "info depth 9 multipv 1 score cp 35 pv e2e4 e7e5", "bestmove e2e4"]
      : [];

afterEach(() => vi.useRealTimers());

describe("lerInfo", () => {
  it("lê valor, ordem e lances", () => {
    expect(lerInfo("info depth 12 seldepth 18 multipv 2 score cp -31 nodes 9 pv g1f3 d7d5")).toEqual({ ordem: 2, linha: { valor: { cp: -31 }, lances: ["g1f3", "d7d5"] } });
    expect(lerInfo("info depth 0 score mate 0")).toEqual({ ordem: 1, linha: { valor: { mate: 0 }, lances: [] } });
  });
  it("ignora valor incompleto e conversa do motor", () => {
    for (const t of ["info depth 9 score cp 80 lowerbound pv e2e4", "info string NNUE", "info depth 3 currmove e2e4", "bestmove e2e4"]) expect(lerInfo(t)).toBeNull();
  });
});

describe("abrirMotor", () => {
  it("devolve as linhas mais fundas, em ordem", async () => {
    const f = falso(BOM);
    const motor = await abrirMotor(f.criar);
    expect(await motor.analisar(["e2e4"], 20000, 2)).toEqual([
      { valor: { cp: 35 }, lances: ["e2e4", "e7e5"] },
      { valor: { mate: -2 }, lances: ["d2d4"] },
    ]);
    expect(f.recebidos).toEqual(["uci", "setoption name MultiPV value 2", "position startpos moves e2e4", "go nodes 20000"]);
  });

  it("encerrar rejeita o pedido em andamento e os próximos", async () => {
    const f = falso((c) => (c === "uci" ? ["uciok"] : []));
    const motor = await abrirMotor(f.criar);
    const pedido = motor.analisar([], 1000);
    motor.encerrar();
    await expect(pedido).rejects.toThrow("Encerrado");
    await expect(motor.analisar([], 1000)).rejects.toThrow("Encerrado");
    expect(f.worker.terminate).toHaveBeenCalled();
  });

  it("motor que não carrega ou trava vira falha, e o worker morre", async () => {
    const quebrado = falso(() => []);
    const abrindo = abrirMotor(quebrado.criar);
    quebrado.worker.onerror?.call(quebrado.worker as unknown as Worker, {} as ErrorEvent);
    await expect(abrindo).rejects.toThrow("não abriu");

    vi.useFakeTimers();
    const mudo = falso(() => []);
    const esperando = expect(abrirMotor(mudo.criar)).rejects.toThrow("não respondeu");
    await vi.advanceTimersByTimeAsync(90_000);
    await esperando;
    expect(mudo.worker.terminate).toHaveBeenCalled();
  });
});

it("os arquivos do motor vão ao ar com a licença, e a versão é a do service worker", () => {
  const arquivo = /\/motor\/(stockfish-[\d.]+)\/([\w-]+)\.js/.exec(readFileSync("src/lib/motor.ts", "utf8"))!;
  const pasta = `public/motor/${arquivo[1]}`;
  for (const nome of [`${arquivo[2]}.js`, `${arquivo[2]}.wasm`, "Copying.txt", "LEIAME.txt"]) expect(existsSync(`${pasta}/${nome}`), nome).toBe(true);
  expect(statSync(`${pasta}/${arquivo[2]}.wasm`).size).toBeLessThan(2_000_000);
  expect(readFileSync("public/sw.js", "utf8")).toContain(`guia-motor-${arquivo[1]}`);
});
