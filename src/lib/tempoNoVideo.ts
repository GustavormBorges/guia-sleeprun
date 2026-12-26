// Tempos e links para abrir o vídeo do YouTube num ponto exato (começo de cada partida).

/** 754 → "12:34"; 3725 → "1:02:05". */
export function formatarTempo(segundos: number): string {
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** 148800 → "41h20"; 2700 → "45min". */
export function formatarHoras(segundos: number): string {
  const minutos = Math.round(segundos / 60);
  const h = Math.floor(minutos / 60);
  return h > 0 ? `${h}h${String(minutos % 60).padStart(2, "0")}` : `${minutos}min`;
}

/** Segundos de folga antes do primeiro lance, para ver o tabuleiro sendo montado. */
export const FOLGA_DO_INICIO = 5;

/** Segundo do vídeo em que abrir para ver a partida (`inicio` é o segundo do primeiro lance). */
export function segundoDaPartida(inicio: number): number {
  return Math.max(0, Math.round(inicio) - FOLGA_DO_INICIO);
}

/** Link do YouTube no começo de uma partida (`inicio` é o segundo do primeiro lance). */
export function linkDaPartida(linkVideo: string, inicio: number): string {
  return `${linkVideo}${linkVideo.includes("?") ? "&" : "?"}t=${segundoDaPartida(inicio)}s`;
}
