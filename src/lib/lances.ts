// Os lances de uma partida do Chess.com, no formato que o tabuleiro do Guia usa (lances em notação e casas de origem e destino).

/** O alfabeto do campo `tcn`: dois caracteres por lance, origem e destino. Os 64 primeiros são as casas, de a1 a h8. */
const TCN = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?{~}(^)[_]";
const casa = (i: number) => `${"abcdefgh"[i % 8]}${Math.floor(i / 8) + 1}`;

/** "mC0K..." → ["e2e4", "e7e5", ...]; null se aparecer algo que não é lance de xadrez comum. */
export function lerTcn(tcn: string): string[] | null {
  const movimentos: string[] = [];
  for (let i = 0; i < tcn.length; i += 2) {
    const de = TCN.indexOf(tcn[i]);
    let para = TCN.indexOf(tcn[i + 1] ?? " ");
    if (de < 0 || de > 63 || para < 0) return null;
    let promocao = "";
    if (para > 63) {
      // Promoção: a peça e para que lado o peão anda (captura à esquerda, em frente, captura à direita).
      promocao = "qnrb"[Math.floor((para - 64) / 3)] ?? "";
      if (!promocao) return null;
      para = de + (de < 16 ? -8 : 8) + ((para - 1) % 3) - 1;
    }
    movimentos.push(casa(de) + casa(para) + promocao);
  }
  return movimentos;
}

/** Os lances em notação de um PGN do Chess.com, sem cabeçalho, relógio, números nem resultado. */
export function lerPgn(pgn: string): string[] {
  return pgn
    .replace(/^\[.*\]\s*$/gm, "")
    .replace(/\{[^}]*\}/g, "")
    .split(/\s+/)
    .filter((x) => x && !/^(?:\d+\.+|1-0|0-1|1\/2-1\/2|\*)$/.test(x));
}

export type Lances = { lances: string[]; movimentos: string[] };

/** Os lances da partida, ou nenhum quando as duas fontes não concordam: melhor sem tabuleiro do que com o tabuleiro errado. */
export function lerLances(j: { pgn?: string; tcn?: string }): Lances {
  const lances = lerPgn(j.pgn ?? "");
  // Em algumas partidas diárias o roque vem como o rei indo até a torre (e1h1).
  const movimentos = lerTcn(j.tcn ?? "")?.map((m, i) => (/^O-O-O/.test(lances[i]) ? `${m.slice(0, 2)}c${m[1]}` : /^O-O/.test(lances[i]) ? `${m.slice(0, 2)}g${m[1]}` : m));
  return movimentos && movimentos.length === lances.length ? { lances, movimentos } : { lances: [], movimentos: [] };
}
