// A conversa com o motor de xadrez (Stockfish), que roda num worker no aparelho da pessoa. Só texto, pelo protocolo UCI.

/** Quanto vale a posição para quem tem a vez: centésimos de peão, ou mate em N lances (negativo: leva mate). */
export type Valor = { cp: number } | { mate: number };
/** Uma linha do motor: o valor e a sequência de lances ("e2e4"). `lances` vazio: a partida acabou ali. */
export type LinhaDoMotor = { valor: Valor; lances: string[] };

type Trabalhador = Pick<Worker, "postMessage" | "terminate" | "onmessage" | "onerror">;

const ARQUIVO = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/motor/stockfish-19.0.2/stockfish-19-lite-single.js`;
/** Inclui baixar o motor (1,2 MB comprimido) em rede lenta. */
const ESPERA_PARA_ABRIR = 90_000;
/** Nenhuma posição leva perto disso; se levar, o motor travou. */
const ESPERA_POR_POSICAO = 30_000;

/** Lê uma linha "info ... multipv 1 score cp 12 ... pv e2e4 e7e5"; null no que não traz uma avaliação completa. */
export function lerInfo(texto: string): { ordem: number; linha: LinhaDoMotor } | null {
  if (!texto.startsWith("info ") || / (?:lower|upper)bound/.test(texto)) return null;
  const valor = / score (cp|mate) (-?\d+)/.exec(texto);
  if (!valor) return null;
  const n = Number(valor[2]);
  return {
    ordem: Number(/ multipv (\d+)/.exec(texto)?.[1] ?? 1),
    linha: { valor: valor[1] === "cp" ? { cp: n } : { mate: n }, lances: / pv (.+)$/.exec(texto)?.[1].trim().split(" ") ?? [] },
  };
}

export type Motor = {
  /** Esquece a partida anterior: a mesma partida dá sempre a mesma análise. */
  novaPartida: () => Promise<void>;
  /** `nos`: quantas posições o motor pode olhar; o tempo varia pouco, ao contrário da profundidade.
   * As melhores linhas da posição depois de `movimentos`, da melhor para a pior. Um pedido por vez. */
  analisar: (movimentos: string[], nos: number, linhas?: number) => Promise<LinhaDoMotor[]>;
  encerrar: () => void;
};

/** Abre o motor. Rejeita se ele não carregar; encerrar rejeita o pedido em andamento. */
export async function abrirMotor(criar: () => Trabalhador = () => new Worker(ARQUIVO)): Promise<Motor> {
  const worker = criar();
  let receber: (texto: string) => void = () => {};
  let falhar: (e: Error) => void = () => {};
  let morto: Error | null = null;
  const matar = (motivo: string) => {
    morto ??= new Error(motivo);
    worker.terminate();
    falhar(morto);
  };
  worker.onmessage = (e: MessageEvent) => receber(String(e.data));
  worker.onerror = () => matar("O motor não abriu");

  /** Manda os comandos e junta as respostas até `fim`. */
  const pedir = (comandos: string[], fim: RegExp, prazo: number) =>
    new Promise<string[]>((resolver, rejeitar) => {
      if (morto) return rejeitar(morto);
      const respostas: string[] = [];
      const relogio = setTimeout(() => matar("O motor não respondeu"), prazo);
      falhar = (e) => {
        clearTimeout(relogio);
        rejeitar(e);
      };
      receber = (texto) => {
        respostas.push(texto);
        if (!fim.test(texto)) return;
        clearTimeout(relogio);
        resolver(respostas);
      };
      for (const c of comandos) worker.postMessage(c);
    });

  let linhasAgora = 1;
  await pedir(["uci"], /^uciok/, ESPERA_PARA_ABRIR);
  return {
    novaPartida: async () => void (await pedir(["ucinewgame", "isready"], /^readyok/, ESPERA_POR_POSICAO)),
    async analisar(movimentos, nos, linhas = 1) {
      const comandos = [movimentos.length ? `position startpos moves ${movimentos.join(" ")}` : "position startpos", `go nodes ${nos}`];
      if (linhas !== linhasAgora) comandos.unshift(`setoption name MultiPV value ${linhas}`);
      linhasAgora = linhas;
      const respostas = await pedir(comandos, /^bestmove/, ESPERA_POR_POSICAO);
      // Vale a última linha de cada ordem: a mais funda.
      const porOrdem = new Map<number, LinhaDoMotor>();
      for (const r of respostas) {
        const info = lerInfo(r);
        if (info) porOrdem.set(info.ordem, info.linha);
      }
      return [...porOrdem].sort((a, b) => a[0] - b[0]).map(([, linha]) => linha);
    },
    encerrar: () => matar("Encerrado"),
  };
}
