import type { PartidaDaPessoa } from "./chessCom";
import { classificarErro, type ConceitoDoErro } from "./conceitoDoErro";
import type { LinhaDoMotor, Motor, Valor } from "./motor";
import { posicoesDosLances } from "./tabuleiro";
import { lerCasas } from "./taticas";

/** Passada rápida, em todas as posições da partida. */
const NOS_RAPIDOS = 20_000;
/** Passada funda, só antes e depois dos lances suspeitos. */
const NOS_FUNDOS = 200_000;
/** Queda na passada rápida que manda olhar o lance de novo. */
const SUSPEITA = 10;
/** Queda na chance de vitória, em pontos de 0 a 100, que chamamos de erro. Precisa aparecer nas duas passadas. */
export const ERRO = 15;
/** Chance a partir da qual a partida ainda estava viva, e abaixo da qual estava claramente perdida. */
const VIVA = 45;
export const PERDIDA = 30;
/** Chance a partir da qual a posição segue ganha: errar e continuar assim não é apontado. */
export const GANHA = 70;
/** Meios-lances que o conceito precisa ver; linha mais curta é completada pelo motor. */
const LINHA_INTEIRA = 8;

/** Um erro da pessoa, em posição ainda não decidida. `antes` e `depois` valem para ela; `melhor` é o lance do motor ("g1f3"). */
export type Erro = { passo: number; antes: Valor; depois: Valor; queda: number; melhor: string; conceito: ConceitoDoErro | null };

export type AnaliseDaPartida = {
  /** O lance da pessoa em que a derrota se decidiu. Null: não perdeu, ou não houve virada clara. */
  virada: number | null;
  /** Do maior para o menor. */
  erros: Erro[];
  /** A chance da pessoa na posição final: diz se a derrota veio do tabuleiro ou do relógio. */
  final: number;
};

/** Chance de vitória de quem tem o valor, de 0 a 100: a curva pública do Lichess, tirada de partidas reais. Mate vale como dez peões. */
export function chance(v: Valor): number {
  const cp = "cp" in v ? Math.max(-1000, Math.min(1000, v.cp)) : v.mate > 0 ? 1000 : -1000;
  return 100 / (1 + Math.exp(-0.00368208 * cp));
}

/** O mesmo valor para o outro lado. Mate 0 é de quem já levou o mate: para o outro, é mate dado. */
const contrario = (v: Valor): Valor => ("cp" in v ? { cp: -v.cp } : { mate: v.mate === 0 ? 1 : -v.mate });

/**
 * Onde a derrota se decidiu: depois do último momento em que a pessoa, na vez dela, ainda estava viva, o lance dela que mais
 * custou até a posição ficar claramente perdida. Se nenhum custou o bastante, a partida escapou aos poucos: null.
 * `chances[i]` é a chance da pessoa depois de `i` lances; `vez(i)`, se ela joga o lance seguinte.
 */
export function acharVirada(chances: number[], vez: (i: number) => boolean): number | null {
  const n = chances.length - 1;
  if (chances[n] > PERDIDA) return null;
  let viva = n;
  while (viva >= 0 && !(viva < n && vez(viva) && chances[viva] >= VIVA)) viva--;
  if (viva < 0) return null;
  let passo = 0;
  let maior = ERRO;
  for (let i = viva; i < n && (i === viva || chances[i] > PERDIDA); i++) {
    const queda = chances[i] - chances[i + 1];
    if (vez(i) && queda >= maior) [passo, maior] = [i + 1, queda];
  }
  return passo || null;
}

/** Analisa uma partida inteira com o motor já aberto. */
export async function analisarPartida(p: PartidaDaPessoa, motor: Motor): Promise<AnaliseDaPartida> {
  const { movimentos } = p;
  const n = movimentos.length;
  const minha = (i: number) => (i % 2 === 0) === (p.cor === "brancas");
  const olhar = async (lances: string[], nos: number): Promise<LinhaDoMotor> => {
    const [linha] = await motor.analisar(lances, nos);
    if (!linha) throw new Error("O motor não avaliou a posição");
    return linha;
  };
  /** O valor para a pessoa depois de `i` lances. */
  const paraMim = (i: number, v: Valor) => (minha(i) ? v : contrario(v));

  await motor.novaPartida();
  const linhas: LinhaDoMotor[] = [];
  for (let i = 0; i <= n; i++) linhas.push(await olhar(movimentos.slice(0, i), NOS_RAPIDOS));
  const chances = linhas.map((l, i) => chance(paraMim(i, l.valor)));
  const queda = (i: number) => chances[i] - chances[i + 1];

  const suspeitos = movimentos.flatMap((_, i) => (minha(i) && queda(i) >= SUSPEITA ? [i] : []));
  const rapidas = new Map(suspeitos.map((i) => [i, queda(i)]));
  for (const i of new Set(suspeitos.flatMap((s) => [s, s + 1]))) {
    linhas[i] = await olhar(movimentos.slice(0, i), NOS_FUNDOS);
    chances[i] = chance(paraMim(i, linhas[i].valor));
  }

  /** O motor às vezes corta a linha no meio de uma troca: continua de onde ela parou. */
  const inteira = async (i: number) => {
    const { valor, lances } = linhas[i];
    const jogados = [...movimentos.slice(0, i), ...lances];
    if (!lances.length || lances.length >= LINHA_INTEIRA || "mate" in valor) return lances;
    return [...lances, ...(await olhar(jogados, NOS_RAPIDOS)).lances];
  };
  const posicoes = posicoesDosLances(p.lances, movimentos);
  const confirmado = (i: number) => Math.min(rapidas.get(i) ?? 0, queda(i)) >= ERRO && linhas[i].lances[0] !== movimentos[i];
  const erros: Erro[] = [];
  for (const i of suspeitos.filter((s) => confirmado(s) && chances[s] > PERDIDA && chances[s + 1] < GANHA)) {
    const antes = linhas[i].valor;
    const depois = contrario(linhas[i + 1].valor);
    const conceito = classificarErro({ casas: lerCasas(posicoes[i]), lance: movimentos[i], punicao: await inteira(i + 1), melhor: await inteira(i), antes, depois });
    erros.push({ passo: i + 1, antes, depois, queda: queda(i), melhor: linhas[i].lances[0], conceito });
  }

  // Só na derrota: nas vitórias, dois motores diferentes discordaram demais sobre o lance do adversário.
  const virada = p.resultado === "derrota" ? acharVirada(chances, minha) : null;
  return {
    virada: virada !== null && confirmado(virada - 1) ? virada : null,
    erros: erros.sort((a, b) => b.queda - a.queda),
    final: chances[n],
  };
}
