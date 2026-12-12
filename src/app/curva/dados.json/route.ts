import { dadosDaCurva } from "@/lib/curva";
import { todasAsPartidas } from "@/lib/indice";

// Gerado no build como arquivo estático; o gráfico busca no navegador, para não pesar o HTML da home.
export const dynamic = "force-static";

export function GET() {
  return Response.json(dadosDaCurva(todasAsPartidas()));
}
