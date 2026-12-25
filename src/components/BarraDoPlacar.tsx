import { descreverPlacar, type Placar } from "@/lib/placar";

/** Barra empilhada com vitórias, empates e derrotas do Krikor. */
export function BarraDoPlacar({ placar }: { placar: Placar }) {
  if (placar.total === 0) return null;
  const pct = (n: number) => `${(n / placar.total) * 100}%`;
  return (
    <div
      data-resultado
      className="flex h-1.5 w-full overflow-hidden bg-borda"
      role="img"
      aria-label={descreverPlacar(placar)}
    >
      <div className="bg-vitoria" style={{ width: pct(placar.vitorias) }} />
      <div className="bg-empate" style={{ width: pct(placar.empates) }} />
      <div className="bg-derrota" style={{ width: pct(placar.derrotas) }} />
    </div>
  );
}
