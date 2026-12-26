// Os erros da pessoa que voltam para ela tentar de novo. Guarda os lances até o erro: deles saem a posição, de quem é a vez e o que
// é permitido jogar. Sem motor: o Guia só conhece a opção que ele preferiu, então outro lance nunca é chamado de errado.

import { familiaDaAbertura } from "./aberturas";
import type { AnaliseDaPartida } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import type { ConceitoDoErro } from "./conceitoDoErro";
import type { Cor } from "./placar";
import { escreverPosicao, lerPosicao } from "./tabuleiro";
import { aplicar, ehMate, lancesLegais, outro, type Casas } from "./taticas";
import { chaveDaPartida } from "./vistos";

/** Dias até voltar depois do primeiro acerto e do segundo; no terceiro, o erro sai da fila. Escolha nossa, sem estudo por trás. */
const DIAS_DEPOIS_DE_ACERTAR = [7, 21];
const ACERTOS_PARA_SAIR = DIAS_DEPOIS_DE_ACERTAR.length + 1;
const DIAS_DEPOIS_DE_ERRAR = 2;
const DIAS_DEPOIS_DE_OUTRO = 7;
/** Bem mais que uma análise de 25 partidas costuma dar; os mais antigos saem. */
const MAXIMO = 60;

export type ErroGuardado = {
  /** Partida e lance: a mesma partida analisada de novo não duplica o erro. */
  id: string;
  link: string;
  fim: number;
  abertura: string;
  /** Do primeiro lance até o erro, inclusive: "e2e4 e7e5 ...". */
  jogados: string;
  melhor: string;
  conceito: ConceitoDoErro;
  queda: number;
  acertos: number;
  /** Quando volta, em milissegundos. Zero: ainda não foi tentado. */
  volta: number;
  /** Última tentativa. */
  tentado: number;
};

export type Resposta = "melhor" | "mate" | "mesmo" | "outro" | "desistiu";

/** Os erros com conceito provado; os outros o Guia não sabe explicar e ficam só na partida. */
export function errosDasPartidas(partidas: PartidaDaPessoa[], analiseDe: (p: PartidaDaPessoa) => AnaliseDaPartida | undefined): ErroGuardado[] {
  return partidas
    .flatMap((p) =>
      (analiseDe(p)?.erros ?? []).flatMap((e) =>
        e.conceito
          ? [{ id: `${chaveDaPartida(p.link)}-${e.passo}`, link: p.link, fim: p.fim, abertura: familiaDaAbertura(p.abertura).nome, jogados: p.movimentos.slice(0, e.passo).join(" "), melhor: e.melhor, conceito: e.conceito, queda: Math.round(e.queda), acertos: 0, volta: 0, tentado: 0 }]
          : [],
      ),
    )
    .sort((a, b) => b.queda - a.queda);
}

/** Os erros novos entram; os já guardados ficam como estão, com o andamento deles. */
export function juntarErros(guardados: ErroGuardado[], novos: ErroGuardado[]): ErroGuardado[] {
  const ids = new Set(guardados.map((e) => e.id));
  return [...guardados, ...novos.filter((e) => !ids.has(e.id))].sort((a, b) => b.fim - a.fim).slice(0, MAXIMO);
}

export type PosicaoDoErro = { casas: Casas; posicao: string; cor: Cor; passo: number; jogado: string; legais: string[] };

/** A posição antes do erro. Null se o que está guardado não faz sentido no tabuleiro. */
export function posicaoDoErro(e: Pick<ErroGuardado, "jogados" | "melhor">): PosicaoDoErro | null {
  const lances = e.jogados.split(" ");
  const jogado = lances.pop()!;
  try {
    let casas: Casas = lerPosicao("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR");
    for (const l of lances) casas = aplicar(casas, l);
    const cor = lances.length % 2 === 0 ? "brancas" : "pretas";
    const legais = lancesLegais(casas, cor === "brancas" ? "w" : "b", lances);
    if (!legais.includes(jogado) || !legais.includes(e.melhor)) return null;
    return { casas, posicao: escreverPosicao(casas), cor, passo: lances.length + 1, jogado, legais };
  } catch {
    return null;
  }
}

export function julgar(e: ErroGuardado, p: PosicaoDoErro, lance: string): Resposta {
  if (lance === e.melhor) return "melhor";
  if (ehMate(aplicar(p.casas, lance), outro(p.cor === "brancas" ? "w" : "b"), lance)) return "mate";
  return lance === p.jogado ? "mesmo" : "outro";
}

const saiu = (e: ErroGuardado) => e.acertos >= ACERTOS_PARA_SAIR;
const naHora = (e: ErroGuardado, agora: number) => !saiu(e) && e.volta <= agora;

function daquiA(dias: number, agora: number): number {
  const d = new Date(agora);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + dias);
  return d.getTime();
}

/** O erro depois da primeira tentativa da vez. Treinar antes da hora conta como tentado, mas não muda quando ele volta. */
export function depoisDaTentativa(e: ErroGuardado, r: Resposta, agora: number): ErroGuardado {
  const tentado = { ...e, tentado: agora };
  if (!naHora(e, agora)) return tentado;
  if (r === "melhor" || r === "mate") return { ...tentado, acertos: e.acertos + 1, volta: daquiA(DIAS_DEPOIS_DE_ACERTAR[e.acertos] ?? 0, agora) };
  if (r === "outro") return { ...tentado, volta: daquiA(DIAS_DEPOIS_DE_OUTRO, agora) };
  return { ...tentado, acertos: 0, volta: daquiA(DIAS_DEPOIS_DE_ERRAR, agora) };
}

/** Os que estão na hora, dos que mais custaram para os que menos, e quando volta o próximo dos outros. */
export function filaDeErros(erros: ErroGuardado[], agora: number): { agora: ErroGuardado[]; proximaVolta: number | null } {
  const depois = erros.filter((e) => !saiu(e) && !naHora(e, agora)).map((e) => e.volta);
  return { agora: erros.filter((e) => naHora(e, agora)).sort((a, b) => b.queda - a.queda), proximaVolta: depois.length ? Math.min(...depois) : null };
}
