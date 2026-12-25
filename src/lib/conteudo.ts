import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/** Resumo de um episódio, vindo do guia de lucascmrg (ver `scripts/importar-conteudo.mjs`). */
export type Conteudo = {
  num: number;
  id: string;
  titulo: string;
  regrasDeOuro: string[];
  errosDoAdversario: string[];
  padroes: string[];
  /** Ausente nos episódios que o guia de referência não cobre. */
  fases?: { abertura: string; meioJogo: string; final: string };
  /** Vídeo sem número na série: o que ele é, mostrado antes do título. O `num` dele é 0 ou negativo. */
  foraDaSerie?: "Vídeo de outro canal" | "Episódio bônus";
};

/** Só há página de resumo para episódios que têm resumo de fato. */
export function temResumo(c: Conteudo | undefined): c is Conteudo & {
  fases: NonNullable<Conteudo["fases"]>;
} {
  return c !== undefined && !c.foraDaSerie && c.fases !== undefined && c.regrasDeOuro.length > 0;
}

/** Extrai o id de 11 caracteres de um link do YouTube (`watch?v=ID`). */
export function idDoVideo(link: string): string | null {
  return /[?&]v=([\w-]{11})(?:[&#]|$)/.exec(link)?.[1] ?? null;
}

/** Conteúdo de uma temporada indexado pelo id do vídeo; vazio se a temporada ainda não tem. */
export function carregarConteudo(temporada: number): Map<string, Conteudo> {
  const arquivo = path.join(process.cwd(), "dados", "conteudo", `temporada_${temporada}.json`);
  if (!existsSync(arquivo)) return new Map();
  const lista = JSON.parse(readFileSync(arquivo, "utf-8")) as Conteudo[];
  return new Map(lista.map((c) => [c.id, c]));
}
