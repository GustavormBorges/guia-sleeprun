import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { BotaoDosResultados } from "./BotaoDosResultados";

/** "2 de 8 partidas · 2 vitórias · ...": os resultados do Krikor nas partidas que os filtros deixaram. */
export function ContagemDaLista({ itens, total }: { itens: ItemDaBusca[]; total?: number }) {
  const v = itens.filter((i) => i.r === "v").length;
  const d = itens.filter((i) => i.r === "d").length;
  const e = itens.filter((i) => i.r === "e").length;
  const comResultado = v + d + e;
  const aproveitamento = comResultado ? Math.round(((v + e / 2) / comResultado) * 100) : null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 font-mono text-xs text-suave">
      <p aria-live="polite">
        <strong className="text-foreground">{itens.length}</strong>
        {total !== undefined && ` de ${total}`}{" "}
        {(total ?? itens.length) === 1 ? "partida" : "partidas"}
        {aproveitamento !== null && (
          <span data-resultado>
            {" "}
            · <span className="text-vitoria">{plural(v, "vitória", "vitórias")}</span> ·{" "}
            <span className="text-empate">{plural(e, "empate", "empates")}</span> ·{" "}
            <span className="text-derrota">{plural(d, "derrota", "derrotas")}</span> · aproveitamento de{" "}
            <strong className="text-foreground">{aproveitamento}%</strong>
          </span>
        )}
      </p>
      {comResultado > 0 && <BotaoDosResultados className="underline underline-offset-4" />}
    </div>
  );
}
