import type { CorCurta } from "@/lib/busca";
import { PecaDaCor } from "./Selos";

const OPCOES = [
  { valor: "", rotulo: "Todas" },
  { valor: "b", rotulo: "brancas", peca: "brancas" },
  { valor: "p", rotulo: "pretas", peca: "pretas" },
] as const;

type Props = {
  cor: CorCurta | "";
  contagem: Record<CorCurta | "", number>;
  aoMudar: (cor: CorCurta | "") => void;
};

/** A primeira escolha de quem estuda uma abertura: de que lado o Krikor joga, com o número de cada um. */
export function SeletorDeCor({ cor, contagem, aoMudar }: Props) {
  return (
    <div role="group" aria-label="Cor do Krikor" className="mt-4 flex border-b border-borda font-meta text-sm">
      {OPCOES.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={o.valor === cor}
          onClick={() => aoMudar(o.valor)}
          // Abas leves: a escolhida ganha só o sublinhado dourado.
          className="-mb-px flex min-h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent px-2 text-suave transition-colors first:pl-0 hover:text-foreground aria-pressed:border-destaque aria-pressed:text-foreground sm:px-4"
        >
          {"peca" in o && (
            <span aria-hidden="true" className="inline-flex">
              <PecaDaCor cor={o.peca} />
            </span>
          )}
          <span>
            {"peca" in o && <span className="max-sm:sr-only">Krikor de </span>}
            {o.rotulo}
          </span>{" "}
          <span className="font-semibold">{contagem[o.valor]}</span>
        </button>
      ))}
    </div>
  );
}
