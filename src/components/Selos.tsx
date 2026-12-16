import type { Cor } from "@/lib/placar";

/** Bolinha clara (brancas) ou escura (pretas) com a cor que o Krikor jogou. */
export function PecaDaCor({ cor }: { cor?: Cor }) {
  if (!cor) return null;
  const texto = cor === "brancas" ? "Krikor de brancas" : "Krikor de pretas";
  return (
    <span
      title={texto}
      role="img"
      aria-label={texto}
      className={`inline-block size-[1.125rem] rounded-full border ${
        cor === "brancas" ? "border-suave bg-peca-branca" : "border-suave bg-peca-preta"
      }`}
    />
  );
}
