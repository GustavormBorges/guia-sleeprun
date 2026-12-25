import type { CorCurta } from "@/lib/busca";
import { PecaDaCor } from "./Selos";

const OPCOES = [
  { valor: "", rotulo: "Todas" },
  { valor: "b", rotulo: "Krikor de brancas", peca: "brancas" },
  { valor: "p", rotulo: "Krikor de pretas", peca: "pretas" },
] as const;

type Props = {
  cor: CorCurta | "";
  contagem: Record<CorCurta | "", number>;
  aoMudar: (cor: CorCurta | "") => void;
};

/** A primeira escolha de quem estuda uma abertura: de que lado o Krikor joga, com o número de cada um. */
export function SeletorDeCor({ cor, contagem, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Cor do Krikor" className="mt-5 grid grid-cols-3 gap-2 sm:max-w-2xl">
      {OPCOES.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={o.valor === cor}
          onClick={() => aoMudar(o.valor)}
          className="flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border border-borda px-1.5 py-2 text-center text-sm leading-tight transition-colors hover:border-destaque aria-pressed:border-destaque aria-pressed:bg-destaque aria-pressed:text-sobre-destaque sm:px-3"
        >
          <span>{o.rotulo}</span>{" "}
          <span className="inline-flex items-center gap-1.5 font-mono text-base font-semibold tabular-nums">
            {"peca" in o && (
              <span aria-hidden="true" className="inline-flex">
                <PecaDaCor cor={o.peca} />
              </span>
            )}
            {contagem[o.valor]}
          </span>
        </button>
      ))}
    </div>
  );
}
