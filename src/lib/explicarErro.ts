// A análise em português de gente: sem números do motor e sem sentença sobre a pessoa.
import { chance, PERDIDA, type AnaliseDaPartida, type Erro } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import type { ConceitoDoErro } from "./conceitoDoErro";
import type { Valor } from "./motor";
import { lanceEmPortugues } from "./tabuleiro";
import { de, lerCasas, para, tipo } from "./taticas";

export const PECAS: Record<string, string> = { p: "peão", n: "cavalo", b: "bispo", r: "torre", q: "dama", k: "rei" };

/** "e2e4" como se fala: "peão de e2 para e4". `posicao` é a de antes do lance. */
export function lancePorExtenso(posicao: string, lance: string): string {
  const casas = lerCasas(posicao);
  const peca = tipo(casas[de(lance)] ?? "p");
  const origem = lance.slice(0, 2);
  const destino = lance.slice(2, 4);
  if (peca === "k" && Math.abs(de(lance) - para(lance)) === 2) return destino[0] === "g" ? "roque pequeno" : "roque grande";
  const captura = casas[para(lance)] !== null || (peca === "p" && origem[0] !== destino[0]);
  const promove = lance[4] ? `, virando ${PECAS[lance[4]]}` : "";
  return `${PECAS[peca]} de ${origem} ${captura ? "captura em" : "para"} ${destino}${promove}`;
}

/** Como a pessoa estava, do ponto de vista dela. */
export function descreverValor(v: Valor): string {
  if ("mate" in v && v.mate > 0) return `você tinha mate em ${v.mate}`;
  if ("mate" in v) return `o adversário tem mate em ${Math.max(1, -v.mate)}`;
  const c = chance(v);
  if (c >= 85) return "você com a partida quase ganha";
  if (c >= 70) return "você bem melhor";
  if (c >= 55) return "você um pouco melhor";
  if (c > 45) return "posição equilibrada";
  if (c > PERDIDA) return "o adversário um pouco melhor";
  if (c > 15) return "o adversário bem melhor";
  return "o adversário com a partida quase ganha";
}

export const numeroDoLance = (passo: number) => Math.ceil(passo / 2);
export const lanceJogado = (p: PartidaDaPessoa, passo: number) => lanceEmPortugues(p.lances[passo - 1]);

/** O erro que abre a partida: o da virada; sem ela, o maior. */
export const erroPrincipal = (a: AnaliseDaPartida): Erro | undefined => a.erros.find((e) => e.passo === a.virada) ?? a.erros[0];

/** Uma linha sobre a partida, para a lista. */
export function resumoDaPartida(p: PartidaDaPessoa, a: AnaliseDaPartida): string {
  if (a.virada) return `Virou no lance ${numeroDoLance(a.virada)}`;
  const maior = a.erros[0] && `maior erro no lance ${numeroDoLance(a.erros[0].passo)}`;
  if (p.resultado !== "derrota") return maior ? `Seu ${maior}` : "Nenhum erro claro seu";
  // Perdeu no relógio, abandonou ou desistiu sem estar perdida no tabuleiro.
  const como = a.final > PERDIDA ? "A posição final não estava perdida" : "Sem uma virada clara: a posição foi ficando difícil";
  return maior ? `${como}; ${maior}` : como;
}

export const NOME_DO_CONCEITO: Record<ConceitoDoErro["tatica"], string> = {
  pendurada: "Peça pendurada",
  garfo: "Garfo",
  cravada: "Cravada",
  espeto: "Espeto",
  descoberto: "Ataque descoberto",
  mate: "Xeque-mate",
  corredor: "Mate na última fileira",
};

/** O que aconteceu, para quem nunca ouviu o nome do conceito. */
const O_QUE_HOUVE: Record<ConceitoDoErro["tatica"], [sofreu: string, deixouPassar: string]> = {
  pendurada: ["o adversário podia capturar uma peça sua e sair ganhando na troca", "dava para capturar uma peça do adversário e sair ganhando na troca"],
  garfo: ["uma peça do adversário atacava duas suas ao mesmo tempo", "uma peça sua atacava duas do adversário ao mesmo tempo"],
  cravada: ["uma peça sua não podia sair do lugar, por estar na frente do rei", "uma peça do adversário não podia sair do lugar, por estar na frente do rei"],
  espeto: ["a peça da frente tinha de sair, e a de trás caía", "a peça da frente do adversário tinha de sair, e a de trás caía"],
  descoberto: ["o adversário tirava uma peça da frente e a de trás atacava", "tirando uma peça sua da frente, a de trás atacava"],
  mate: ["o adversário tinha uma sequência até o xeque-mate", "você tinha uma sequência até o xeque-mate"],
  corredor: ["seu rei estava preso atrás dos próprios peões", "o rei do adversário estava preso atrás dos próprios peões"],
};
export const explicarConceito = (c: ConceitoDoErro) => O_QUE_HOUVE[c.tatica][c.sofreu ? 0 : 1];
