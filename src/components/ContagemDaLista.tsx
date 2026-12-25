import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";

/** "2 de 8 partidas · 2 vitórias · ...": os resultados do Krikor nas partidas que os filtros deixaram. */
export function ContagemDaLista({ itens, total }: { itens: ItemDaBusca[]; total?: number }) {
  const v = itens.filter((i) => i.r === "v").length;
  const d = itens.filter((i) => i.r === "d").length;
  const e = itens.filter((i) => i.r === "e").length;
  const comResultado = v + d + e;
  return (
      <p aria-live="polite" className="mt-3 font-mono text-xs text-suave">
        <strong className="text-foreground">{itens.length}</strong>
        {total !== undefined && ` de ${total}`}{" "}
        {(total ?? itens.length) === 1 ? "partida" : "partidas"}
        {comResultado > 0 && (
          <span>
            {" "}
            · <span className="text-vitoria">{plural(v, "vitória", "vitórias")}</span> ·{" "}
            <span className="text-empate">{plural(e, "empate", "empates")}</span> ·{" "}
            <span className="text-derrota">{plural(d, "derrota", "derrotas")}</span>
          </span>
        )}
      </p>
  );
}
