import { FAIXAS, type FaixaId } from "./conceitos";
import type { PartidaNoGuia } from "./indice";

/**
 * Curva de rating: uma partida por ponto. Lógica pura (dados enxutos, escala, faixas),
 * usada pelo gráfico no navegador; os arquivos são lidos só no build, pelas páginas.
 */

const RESULTADO_CURTO = { vitoria: "v", derrota: "d", empate: "e" } as const;

/** Uma partida no formato enviado ao navegador (chaves curtas, como na busca). */
export type PontoDaCurva = {
  t: number;
  e: number;
  /** Ordem da partida na temporada, começando em 1. */
  o: number;
  rk: number;
  ra: number | null;
  v: string;
  a: string;
  r?: "v" | "d" | "e";
  rs: boolean;
  fs: boolean;
};

export type DadosDaCurva = {
  pontos: PontoDaCurva[];
  /** Título de cada episódio, por `"temporada-episódio"` (separado para não repetir em cada partida). */
  titulos: Record<string, string>;
};

/** Partidas com rating do Krikor, na ordem da série, mais os títulos dos episódios. */
export function dadosDaCurva(partidas: PartidaNoGuia[]): DadosDaCurva {
  const pontos: PontoDaCurva[] = [];
  const titulos: Record<string, string> = {};
  const ordem = new Map<number, number>();
  for (const p of partidas) {
    if (p.ratingKrikor === null) continue;
    const o = (ordem.get(p.temporada) ?? 0) + 1;
    ordem.set(p.temporada, o);
    const ponto: PontoDaCurva = {
      t: p.temporada,
      e: p.episodio,
      o,
      rk: p.ratingKrikor,
      ra: p.ratingAdversario,
      v: p.adversario,
      a: p.aberturaTraduzida,
      rs: p.episodioTemResumo,
      fs: p.foraDaSerie,
    };
    if (p.resultado) ponto.r = RESULTADO_CURTO[p.resultado];
    pontos.push(ponto);
    if (p.tituloDoEpisodio) titulos[`${p.temporada}-${p.episodio}`] = p.tituloDoEpisodio;
  }
  return { pontos, titulos };
}

/** Tamanho do gráfico em pixels e as margens internas. */
export type Area = { largura: number; altura: number; esquerda: number; direita: number; topo: number; base: number };

export type Curva = {
  pontos: Array<{ x: number; y: number }>;
  /** Um traço por temporada: a linha não liga o fim de uma ao começo da outra. */
  linhas: string[];
  faixas: Array<{ id: FaixaId; nome: string; y: number; altura: number; nivel: number }>;
  marcas: Array<{ y: number; valor: number }>;
  /** Onde começa cada temporada (só quando há mais de uma). */
  divisorias: Array<{ x: number; temporada: number }>;
};

/** Domínio do eixo Y: do menor ao maior rating, com folga, em centenas. */
export function dominio(ratings: number[]): [number, number] {
  if (ratings.length === 0) return [400, 800];
  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  return [Math.floor((min - 50) / 100) * 100, Math.ceil((max + 50) / 100) * 100];
}

function passoDasMarcas(amplitude: number): number {
  if (amplitude <= 600) return 100;
  if (amplitude <= 1200) return 200;
  return 400;
}

export function montarCurva(pontos: PontoDaCurva[], area: Area): Curva {
  const [lo, hi] = dominio(pontos.map((p) => p.rk));
  const largura = area.largura - area.esquerda - area.direita;
  const altura = area.altura - area.topo - area.base;
  const y = (rating: number) => area.topo + ((hi - rating) / (hi - lo)) * altura;
  const x = (i: number) =>
    pontos.length === 1 ? area.esquerda + largura / 2 : area.esquerda + (i / (pontos.length - 1)) * largura;

  const coords = pontos.map((p, i) => ({ x: x(i), y: y(p.rk) }));

  const linhas: string[] = [];
  let traco = "";
  coords.forEach((c, i) => {
    const novaTemporada = i === 0 || pontos[i - 1].t !== pontos[i].t;
    if (novaTemporada && traco) linhas.push(traco);
    traco = `${novaTemporada ? "" : `${traco} `}${novaTemporada ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
  });
  if (traco) linhas.push(traco);

  const faixas = FAIXAS.flatMap((f, nivel) => {
    const inicio = Math.max(f.min, lo);
    const fim = Math.min(FAIXAS[nivel + 1]?.min ?? Infinity, hi);
    if (fim <= inicio) return [];
    return [{ id: f.id, nome: f.nome, y: y(fim), altura: y(inicio) - y(fim), nivel }];
  });

  const passo = passoDasMarcas(hi - lo);
  const marcas: Curva["marcas"] = [];
  for (let v = Math.ceil(lo / passo) * passo; v <= hi; v += passo) marcas.push({ y: y(v), valor: v });

  const divisorias = pontos.flatMap((p, i) =>
    i > 0 && pontos[i - 1].t !== p.t ? [{ x: (coords[i - 1].x + coords[i].x) / 2, temporada: p.t }] : [],
  );

  return { pontos: coords, linhas, faixas, marcas, divisorias };
}

/** Índice do ponto mais perto da posição horizontal `x` (para o mouse e o toque). */
export function pontoMaisProximo(xs: number[], x: number): number {
  let melhor = 0;
  for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[melhor] - x)) melhor = i;
  return melhor;
}

/** Próximo ponto ao usar o teclado no gráfico (setas, Home e End); `null` se a tecla não move. */
export function proximoPeloTeclado(tecla: string, atual: number, total: number): number | null {
  const passo = Math.max(1, Math.round(total / 20));
  const destino: Record<string, number> = {
    ArrowRight: atual + 1,
    ArrowLeft: atual - 1,
    PageUp: atual + passo,
    PageDown: atual - passo,
    Home: 0,
    End: total - 1,
  };
  if (!(tecla in destino)) return null;
  return Math.min(total - 1, Math.max(0, destino[tecla]));
}
