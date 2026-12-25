import { readFileSync } from "node:fs";
import path from "node:path";
import { idDoVideo } from "./conteudo";
import { carregarTemporadas, type Partida } from "./dados";

/** Duração publicada pelo YouTube de cada vídeo da série, em segundos, pelo id (`dados/duracao-dos-videos.json`). */
const DURACOES = JSON.parse(readFileSync(path.join(process.cwd(), "dados", "duracao-dos-videos.json"), "utf-8")) as Record<string, number>;

export function duracaoDoVideo(linkVideo: string): number {
  if (linkVideo === "") return 0;
  const segundos = DURACOES[idDoVideo(linkVideo) ?? ""];
  if (segundos === undefined) throw new Error(`Vídeo sem duração em dados/duracao-dos-videos.json: ${linkVideo}`);
  return segundos;
}

export function duracaoDaTemporada(temporada: number): number {
  const t = carregarTemporadas().find((x) => x.numero === temporada);
  return (t?.episodios ?? []).reduce((soma, ep) => soma + duracaoDoVideo(ep.linkVideo), 0);
}

/** Tempo de vídeo somado das 7 temporadas, em segundos. */
export function duracaoTotal(): number {
  return carregarTemporadas().reduce((soma, t) => soma + duracaoDaTemporada(t.numero), 0);
}

/**
 * Divide o vídeo entre as partidas dele, para o tempo das aberturas somar o da série: cada uma vale o
 * trecho do começo dela até o da próxima, e a primeira leva a introdução. A que não aparece no vídeo vale
 * zero, a não ser que nenhuma apareça.
 */
export function dividirDuracao(segundos: number, partidas: Pick<Partida, "inicio" | "situacao">[]): number[] {
  const aparece = partidas.map((p) => p.situacao !== "nao-aparece");
  const contam = aparece.includes(true) ? aparece : aparece.map(() => true);
  const ordem = partidas.map((_, i) => i).filter((i) => contam[i]).sort((a, b) => (partidas[a].inicio ?? 0) - (partidas[b].inicio ?? 0));
  if (ordem.length > 1 && ordem.every((i) => partidas[i].inicio === undefined)) return contam.map((c) => (c ? segundos / ordem.length : 0));
  const partes = partidas.map(() => 0);
  ordem.forEach((i, k) => {
    const comeco = k === 0 ? 0 : (partidas[i].inicio ?? 0);
    const fim = k === ordem.length - 1 ? segundos : (partidas[ordem[k + 1]].inicio ?? 0);
    partes[i] = fim - comeco;
  });
  return partes;
}

let memoria: Map<string, number> | null = null;

/** Quanto do vídeo cabe a cada partida, em segundos, pelo link dela no Chess.com. */
export function tempoDasPartidas(): Map<string, number> {
  memoria ??= new Map(
    carregarTemporadas().flatMap((t) =>
      t.episodios.flatMap((ep) => {
        const partes = dividirDuracao(duracaoDoVideo(ep.linkVideo), ep.partidas);
        return ep.partidas.map((p, i) => [p.linkPartida, partes[i]] as const);
      }),
    ),
  );
  return memoria;
}

/** 148800 → "41h20"; 2700 → "45min". */
export function formatarHoras(segundos: number): string {
  const minutos = Math.round(segundos / 60);
  const h = Math.floor(minutos / 60);
  return h > 0 ? `${h}h${String(minutos % 60).padStart(2, "0")}` : `${minutos}min`;
}
