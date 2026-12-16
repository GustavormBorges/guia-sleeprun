import { ordemDosVideos } from "@/lib/ordemDosVideos";

export const dynamic = "force-static";

/** Lista fixa dos vídeos, lida no navegador pelo "já vi", pelo progresso e pelo código de transferência. */
export function GET() {
  return Response.json(ordemDosVideos());
}
