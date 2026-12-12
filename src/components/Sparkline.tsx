/** Linha de evolução (por exemplo, o rating ao longo de uma temporada). */
export function Sparkline({
  valores,
  largura = 240,
  altura = 56,
  rotulo,
}: {
  valores: number[];
  largura?: number;
  altura?: number;
  rotulo: string;
}) {
  if (valores.length < 2) return null;
  const MAX_PONTOS = 60;
  const passo = Math.max(1, Math.ceil(valores.length / MAX_PONTOS));
  const pontos: number[] = [];
  for (let i = 0; i < valores.length; i += passo) {
    const grupo = valores.slice(i, i + passo);
    pontos.push(grupo.reduce((a, b) => a + b, 0) / grupo.length);
  }
  const min = Math.min(...pontos);
  const max = Math.max(...pontos);
  const margem = 4;
  const x = (i: number) => margem + (i / (pontos.length - 1)) * (largura - 2 * margem);
  const y = (v: number) =>
    max === min ? altura / 2 : altura - margem - ((v - min) / (max - min)) * (altura - 2 * margem);
  const linha = pontos.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${linha} L${x(pontos.length - 1).toFixed(1)} ${altura} L${x(0).toFixed(1)} ${altura} Z`;
  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      className="h-full w-full"
      role="img"
      aria-label={rotulo}
      preserveAspectRatio="none"
    >
      <path d={area} fill="var(--destaque)" opacity="0.12" />
      <path d={linha} fill="none" stroke="var(--destaque)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
