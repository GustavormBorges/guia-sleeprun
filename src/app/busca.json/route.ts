import { tempoDasPartidas } from "@/lib/duracao";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";

export const dynamic = "force-static";

/** Todas as partidas no formato da busca geral: a página da temporada só baixa quando a pessoa busca. */
export function GET() {
  const tempo = tempoDasPartidas();
  return Response.json(todasAsPartidas().map((p) => ({ ...paraItemDaBusca(p), du: Math.round(tempo.get(p.linkPartida) ?? 0) || undefined })));
}
