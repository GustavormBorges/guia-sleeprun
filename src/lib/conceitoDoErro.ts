import type { Valor } from "./motor";
import { aplicar, de, detectarTatica, ehCorredor, ehMate, GANHO_MINIMO, lado, outro, para, saldo, saldoFinal, tabuleiros, type Casas, type Tatica } from "./taticas";

/** O nome do que aconteceu num erro. `sofreu`: o adversário tinha o golpe; se não, era a pessoa que tinha e deixou passar. */
export type ConceitoDoErro = { tatica: Tatica | "mate" | "corredor"; sofreu: boolean };

/** A página de Conceitos que trata de cada um. */
export const PAGINA_DO_CONCEITO: Record<ConceitoDoErro["tatica"], string> = {
  pendurada: "seguranca-das-pecas",
  garfo: "garfos",
  cravada: "cravadas",
  espeto: "cravadas",
  descoberto: "taticas-avancadas",
  mate: "mates",
  corredor: "mates",
};

/** Até onde se segue a linha do motor. */
const MAX_MEIOS_LANCES = 10;
/** Linha mais curta que isso pode acabar no meio de uma troca. */
const MIN_MEIOS_LANCES = 5;
/** Mate perdido só conta se era em até 3 lances. */
const MATE_CURTO = 5;

export type ErroParaClassificar = {
  /** A posição antes do erro. */
  casas: Casas;
  lance: string;
  /** A linha do motor depois do lance: começa no adversário. */
  punicao: string[];
  /** A linha do motor no lugar do lance: começa na pessoa. */
  melhor: string[];
  /** O valor antes e depois, para a pessoa. */
  antes: Valor;
  depois: Valor;
  /** Só para testes com linhas montadas à mão. */
  minimo?: number;
};

/**
 * O conceito de um erro, só com prova no tabuleiro: a linha do motor chega ao mate, ou ganha material com um golpe reconhecido já
 * no primeiro lance. Sem prova, null: a página mostra o erro e diz que não classificou.
 */
export function classificarErro(e: ErroParaClassificar): ConceitoDoErro | null {
  const punicao = e.punicao.slice(0, MAX_MEIOS_LANCES);
  const melhor = e.melhor.slice(0, MAX_MEIOS_LANCES);
  if (!punicao.length || !melhor.length || e.lance === melhor[0]) return null;
  const eu = lado(e.casas[de(e.lance)]!);
  const rival = outro(eu);
  const depois = aplicar(e.casas, e.lance);

  const fimDaPunicao = tabuleiros(depois, punicao).at(-1)!;
  const jaLevavaMate = "mate" in e.antes && e.antes.mate < 0;
  if (!jaLevavaMate && ehMate(fimDaPunicao, eu, punicao.at(-1))) return { tatica: ehCorredor(fimDaPunicao, eu) ? "corredor" : "mate", sofreu: true };
  const fimDaMelhor = tabuleiros(e.casas, melhor).at(-1)!;
  const aindaDaMate = "mate" in e.depois && e.depois.mate > 0;
  if (melhor.length <= MATE_CURTO && !aindaDaMate && ehMate(fimDaMelhor, rival, melhor.at(-1))) return { tatica: ehCorredor(fimDaMelhor, rival) ? "corredor" : "mate", sofreu: false };

  if (Math.min(punicao.length, melhor.length) < (e.minimo ?? MIN_MEIOS_LANCES)) return null;
  const inicio = saldo(e.casas, eu);
  const comErro = saldoFinal(e.casas, [e.lance, ...punicao], eu) - inicio;
  const comMelhor = saldoFinal(e.casas, melhor, eu) - inicio;
  if (comMelhor - comErro < GANHO_MINIMO) return null;
  // Promoção no meio da linha muda o material por outro motivo que não o golpe.
  const promove = (linha: string[]) => linha.slice(0, 7).some((l, i) => i % 2 === 0 && l.length > 4);

  if (comErro <= -GANHO_MINIMO) {
    const achado = promove(punicao) ? null : detectarTatica(depois, punicao);
    // Capturou e foi recapturada ali: pode ser troca ruim ou sacrifício, não descuido.
    if (!achado || (achado.tatica === "pendurada" && achado.casa === para(e.lance) && e.casas[para(e.lance)])) return null;
    return { tatica: achado.tatica, sofreu: true };
  }
  const achado = comMelhor >= GANHO_MINIMO && !promove(melhor) ? detectarTatica(e.casas, melhor) : null;
  return achado && { tatica: achado.tatica, sofreu: false };
}
