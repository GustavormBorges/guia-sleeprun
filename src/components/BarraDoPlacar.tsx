import type { Placar } from "@/lib/resultados";

/** Barra empilhada com vitórias, empates e derrotas do Krikor. */
export function BarraDoPlacar({ placar }: { placar: Placar }) {
  if (placar.total === 0) return null;
  const pct = (n: number) => `${(n / placar.total) * 100}%`;
  return (
    <div
      className="flex h-2 w-full overflow-hidden rounded-full bg-borda"
      role="img"
      aria-label={`${placar.vitorias} vitórias, ${placar.empates} empates, ${placar.derrotas} derrotas`}
    >
      <div className="bg-vitoria" style={{ width: pct(placar.vitorias) }} />
      <div className="bg-empate" style={{ width: pct(placar.empates) }} />
      <div className="bg-derrota" style={{ width: pct(placar.derrotas) }} />
    </div>
  );
}
