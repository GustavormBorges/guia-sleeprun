import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";

export const dynamic = "force-static";

/** As 1546 partidas no formato da busca geral: a página da temporada só baixa quando a pessoa busca. */
export function GET() {
  return Response.json(todasAsPartidas().map(paraItemDaBusca));
}
