import { lerPosicao } from "@/lib/tabuleiro";

const GLIFOS: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
/** U+FE0E pede o desenho de texto, não o emoji (o peão preto vira emoji em alguns sistemas). */
const TEXTO = "︎";
const TAMANHO = 10;

type Props = {
  /** Primeiro campo do FEN. */
  posicao: string;
  /** Índices (0 = a8 … 63 = h1) das casas do último lance, para destacar. */
  destaque?: number[];
  /** Vira o tabuleiro: pretas embaixo. */
  invertido?: boolean;
  /** Letras e números nas bordas. */
  coordenadas?: boolean;
  className?: string;
  /** Texto para leitores de tela; sem ele o tabuleiro é só decoração. */
  rotulo?: string;
};

/** Tabuleiro em SVG, sem estado: serve para a miniatura do cartão e para o tabuleiro com controles. */
export function TabuleiroSvg({ posicao, destaque = [], invertido = false, coordenadas = false, className, rotulo }: Props) {
  const casas = lerPosicao(posicao);
  const marcadas = new Set(destaque);
  const nodos = casas.map((peca, i) => {
    const coluna = i % 8;
    const fileira = Math.floor(i / 8);
    const x = (invertido ? 7 - coluna : coluna) * TAMANHO;
    const y = (invertido ? 7 - fileira : fileira) * TAMANHO;
    const clara = (coluna + fileira) % 2 === 0;
    const letra = coordenadas && (invertido ? fileira === 0 : fileira === 7) ? "abcdefgh"[coluna] : null;
    const numero = coordenadas && (invertido ? coluna === 7 : coluna === 0) ? String(8 - fileira) : null;
    const corDoTexto = clara ? "var(--casa-escura)" : "var(--casa-clara)";
    return (
      <g key={i}>
        <rect x={x} y={y} width={TAMANHO} height={TAMANHO} fill={clara ? "var(--casa-clara)" : "var(--casa-escura)"} />
        {marcadas.has(i) && <rect x={x} y={y} width={TAMANHO} height={TAMANHO} fill="var(--destaque)" opacity={0.7} />}
        {peca && (
          <text
            x={x + TAMANHO / 2}
            y={y + TAMANHO * 0.78}
            textAnchor="middle"
            fontSize={TAMANHO * 0.82}
            fill={peca === peca.toLowerCase() ? "var(--peca-preta)" : "var(--peca-branca)"}
            stroke={peca === peca.toLowerCase() ? "var(--peca-branca)" : "var(--peca-preta)"}
            strokeWidth={0.35}
            paintOrder="stroke"
            style={{ fontFamily: '"Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans","Apple Symbols",sans-serif' }}
          >
            {GLIFOS[peca.toLowerCase()]}
            {TEXTO}
          </text>
        )}
        {letra && (
          <text x={x + TAMANHO - 0.7} y={y + TAMANHO - 0.8} textAnchor="end" fontSize={2.2} fontWeight={700} fill={corDoTexto}>
            {letra}
          </text>
        )}
        {numero && (
          <text x={x + 0.7} y={y + 2.6} fontSize={2.2} fontWeight={700} fill={corDoTexto}>
            {numero}
          </text>
        )}
      </g>
    );
  });
  return (
    <svg
      viewBox={`0 0 ${TAMANHO * 8} ${TAMANHO * 8}`}
      className={className}
      role={rotulo ? "img" : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
    >
      {nodos}
    </svg>
  );
}
