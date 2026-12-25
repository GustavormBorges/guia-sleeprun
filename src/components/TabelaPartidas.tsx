import type { Partida } from "@/lib/dados";
import { traduzirAbertura } from "@/lib/traduzirAbertura";
import { LinhaDePartida } from "./LinhaDePartida";

/** As partidas de um episódio, uma linha por partida. */
export function TabelaPartidas({ partidas }: { partidas: Partida[] }) {
  return (
    <ul className="mt-3 divide-y divide-borda/60">
      {partidas.map((p) => (
        <LinhaDePartida
          key={p.linkPartida}
          cor={p.cor}
          abertura={traduzirAbertura(p.abertura)}
          linkPartida={p.linkPartida}
          linkVideo={p.linkVideo}
          inicio={p.inicio}
          situacao={p.situacao}
          analise={p.analise}
          marcavel={p.linkVideo !== ""}
        />
      ))}
    </ul>
  );
}
