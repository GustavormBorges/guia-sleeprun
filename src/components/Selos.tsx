import type { Cor, Resultado } from "@/lib/resultados";

const ROTULO: Record<Resultado, { letra: string; texto: string; classe: string }> = {
  vitoria: { letra: "V", texto: "Vitória", classe: "bg-vitoria/15 text-vitoria" },
  derrota: { letra: "D", texto: "Derrota", classe: "bg-derrota/15 text-derrota" },
  empate: { letra: "E", texto: "Empate", classe: "bg-empate/15 text-empate" },
};

/** Resultado do ponto de vista do Krikor. */
export function SeloResultado({ resultado }: { resultado?: Resultado }) {
  if (!resultado) return <span className="text-suave">–</span>;
  const r = ROTULO[resultado];
  return (
    <span
      title={r.texto}
      aria-label={r.texto}
      className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${r.classe}`}
    >
      {r.letra}
    </span>
  );
}

/** Bolinha clara (brancas) ou escura (pretas) com a cor que o Krikor jogou. */
export function PecaDaCor({ cor }: { cor?: Cor }) {
  if (!cor) return null;
  const texto = cor === "brancas" ? "Krikor de brancas" : "Krikor de pretas";
  return (
    <span
      title={texto}
      role="img"
      aria-label={texto}
      className={`inline-block h-3.5 w-3.5 rounded-full border ${
        cor === "brancas" ? "border-foreground/60 bg-foreground" : "border-suave bg-background"
      }`}
    />
  );
}
