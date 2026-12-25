import type { Placar } from "@/lib/placar";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";

/** Estilo da linha da tabela que filtra a lista ao clicar. */
export const estiloDaLinha = (clicavel: boolean, ativa: boolean) =>
  `border-t border-borda ${clicavel ? "group relative cursor-pointer hover:bg-destaque/5" : ""} ${ativa ? "bg-destaque/10 hover:bg-destaque/10" : ""}`;

/** Nome que filtra a lista. O ::after cobre a linha inteira: clicar em qualquer ponto dela aciona o botão. */
export function NomeClicavel({ nome, ativo, aoClicar }: { nome: string; ativo: boolean; aoClicar?: () => void }) {
  const texto = lancesEmPortugues(nome);
  if (!aoClicar) return <>{texto}</>;
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-pressed={ativo}
      className="cursor-pointer text-left underline decoration-suave decoration-dotted underline-offset-4 after:absolute after:inset-0 group-hover:text-destaque group-hover:decoration-destaque group-hover:decoration-solid focus-visible:text-destaque focus-visible:decoration-destaque focus-visible:decoration-solid"
    >
      {texto}
      <span aria-hidden="true" className="ml-1.5 inline-block text-suave group-hover:text-destaque">
        ›
      </span>
    </button>
  );
}

export function CelulaDoPlacar({ placar }: { placar: Placar }) {
  return (
    <td data-resultado className="py-2 font-mono whitespace-nowrap">
      {placar.total === 0 ? (
        "–"
      ) : (
        <>
          <span className="text-vitoria">{placar.vitorias}</span> · <span className="text-empate">{placar.empates}</span> ·{" "}
          <span className="text-derrota">{placar.derrotas}</span>
        </>
      )}
    </td>
  );
}
