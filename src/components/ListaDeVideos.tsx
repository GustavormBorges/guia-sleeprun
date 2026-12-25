import Link from "next/link";
import { agruparPor } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { chaveDaPartida } from "@/lib/vistos";
import { CabecalhoDoVideo } from "./CabecalhoDoVideo";
import { hrefDoEpisodio, LinhaDaBusca, PartidaCompacta } from "./LinhaDePartida";
import { useVistos } from "./useVistos";

type Props = {
  itens: ItemDaBusca[];
  /** Quantos vídeos mostrar; sem limite, mostra todos. */
  limite?: number;
  aoMostrarMais?: () => void;
};

/** Partidas agrupadas por vídeo, na ordem em que a primeira partida de cada um aparece. */
export function ListaDeVideos({ itens, limite = Infinity, aoMostrarMais }: Props) {
  const vistos = useVistos();
  const videos = agruparPor(itens, (i) => `${i.t}-${i.e}`);
  return (
    <>
      <ol data-sem-revelar className="mt-4 divide-y divide-borda border-t border-borda">
        {videos.slice(0, limite).map(([chave, partidas]) => {
          const [primeira] = partidas;
          const titulo = `${primeira.fs ? `${primeira.fs} · ` : ""}${primeira.ti || `Vídeo ${primeira.e}`}`;
          const visto = !primeira.sv && partidas.length === primeira.n && partidas.every((p) => vistos.has(chaveDaPartida(p.lp)));
          if (primeira.n === 1 && primeira.vi) return <PartidaCompacta key={chave} item={primeira} titulo={titulo} visto={visto} />;
          return (
            <li key={chave} className="py-5">
              <CabecalhoDoVideo
                numero={primeira.fs || primeira.sv ? "—" : String(primeira.e).padStart(3, "0")}
                digitos={3}
                apagado={visto}
                detalhes={
                  <>
                    <span>Temporada {primeira.t}</span>
                    <span>{primeira.d}</span>
                  </>
                }
              >
                <Link href={hrefDoEpisodio(primeira)} className="transition-colors hover:text-destaque hover:underline">
                  {primeira.sv ? "Partidas sem vídeo na série" : titulo}
                </Link>
              </CabecalhoDoVideo>
              <ul className="mt-3 divide-y divide-borda/60 sm:pl-[calc(3ch+1rem)]">
                {partidas.map((item) => (
                  <LinhaDaBusca key={item.lp} item={item} />
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {videos.length > limite && (
        <button
          type="button"
          onClick={aoMostrarMais}
          className="mt-6 w-full rounded-sm border border-borda py-3 font-mono text-sm hover:border-destaque"
        >
          Mostrar mais ({videos.length - limite} vídeos restantes)
        </button>
      )}
    </>
  );
}
