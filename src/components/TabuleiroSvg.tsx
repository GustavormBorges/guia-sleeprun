import type { CSSProperties } from "react";
import { lerPosicao } from "@/lib/tabuleiro";

/** Peças em SVG (conjunto "cburnett"), num arquivo só em public/, referenciadas por <use>. */
const SPRITE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pecas.svg`;
const TAMANHO = 10;

/** As 32 casas escuras num caminho só: um elemento em vez de 32 retângulos. */
function casasEscuras(invertido: boolean): string {
  const partes: string[] = [];
  for (let i = 0; i < 64; i++) {
    const coluna = i % 8;
    const fileira = Math.floor(i / 8);
    if ((coluna + fileira) % 2 === 0) continue;
    const x = (invertido ? 7 - coluna : coluna) * TAMANHO;
    const y = (invertido ? 7 - fileira : fileira) * TAMANHO;
    partes.push(`M${x} ${y}h${TAMANHO}v${TAMANHO}h-${TAMANHO}z`);
  }
  return partes.join("");
}

type Props = {
  /** Primeiro campo do FEN. */
  posicao: string;
  /** Peça que desliza da casa `de` até `para` (índices 0 = a8 … 63 = h1); `id` muda a cada lance. */
  deslize?: { de: number; para: number; id: number } | null;
  /** Índices (0 = a8 … 63 = h1) das casas do último lance, para destacar. */
  destaque?: number[];
  /** Vira o tabuleiro: pretas embaixo. */
  invertido?: boolean;
  /** Letras e números nas bordas. */
  coordenadas?: boolean;
  /** As peças já estão no HTML da página (a home): não depende de baixar o arquivo. */
  spriteNaPagina?: boolean;
  className?: string;
  /** Texto para leitores de tela; sem ele o tabuleiro é só decoração. */
  rotulo?: string;
};

/** Tabuleiro em SVG, sem estado: serve para a miniatura do cartão e para o tabuleiro com controles. */
/** Canto superior esquerdo da casa `i` no desenho (já considerando o tabuleiro girado). */
function canto(i: number, invertido: boolean): [number, number] {
  const coluna = i % 8;
  const fileira = Math.floor(i / 8);
  return [(invertido ? 7 - coluna : coluna) * TAMANHO, (invertido ? 7 - fileira : fileira) * TAMANHO];
}

export function TabuleiroSvg({ posicao, destaque = [], deslize = null, invertido = false, coordenadas = false, spriteNaPagina = false, className, rotulo }: Props) {
  const sprite = spriteNaPagina ? "" : SPRITE;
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
    if (!peca && !letra && !numero && !marcadas.has(i)) return null;
    const id = `${peca === peca?.toLowerCase() ? "b" : "w"}${peca?.toLowerCase()}`;
    return (
      <g key={i}>
        {marcadas.has(i) && <rect x={x} y={y} width={TAMANHO} height={TAMANHO} fill="var(--destaque)" opacity={0.55} />}
        {peca && deslize?.para === i ? (
          <use
            key={deslize.id}
            href={`${sprite}#${id}`}
            x={x}
            y={y}
            width={TAMANHO}
            height={TAMANHO}
            className="peca-desliza"
            style={{ "--dx": `${canto(deslize.de, invertido)[0] - x}px`, "--dy": `${canto(deslize.de, invertido)[1] - y}px` } as CSSProperties}
          />
        ) : (
          peca && <use href={`${sprite}#${id}`} x={x} y={y} width={TAMANHO} height={TAMANHO} />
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
      <rect width={TAMANHO * 8} height={TAMANHO * 8} fill="var(--casa-clara)" />
      <path d={casasEscuras(invertido)} fill="var(--casa-escura)" />
      {nodos}
    </svg>
  );
}
