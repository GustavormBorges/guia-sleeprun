// O que dá para provar num tabuleiro sem motor: trocas, mate, garfo, espeto, cravada, descoberto. Casas de 0 (a8) a 63 (h1).
// Lances como o motor escreve: "e2e4", "e7e8q", roque "e1g1".
import { indiceDaCasa } from "./tabuleiro";

export type Casas = (string | null)[];
type Lado = "w" | "b";
export type Tatica = "pendurada" | "garfo" | "cravada" | "espeto" | "descoberto";

/** Quanto vale cada peça, em peões. */
const VALOR: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const LINHAS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const DIAGONAIS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const SALTOS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
export const MAX_MEIOS_LANCES = 10;
export const MIN_MEIOS_LANCES = 5;
export const GANHO_MINIMO = 2;

export const lerCasas = (posicao: string): Casas => [...posicao.replace(/\//g, "")].flatMap((c): Casas => (/\d/.test(c) ? Array(+c).fill(null) : [c]));
export const nomeDaCasa = (i: number) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
export const lado = (p: string): Lado => (p === p.toUpperCase() ? "w" : "b");
export const outro = (c: Lado): Lado => (c === "w" ? "b" : "w");
export const tipo = (p: string) => p.toLowerCase();
export const valor = (p: string | null) => (p ? VALOR[tipo(p)] : 0);
export const de = (l: string) => indiceDaCasa(l.slice(0, 2));
export const para = (l: string) => indiceDaCasa(l.slice(2, 4));
const andar = (i: number, [dl, dc]: number[]) => {
  const l = Math.floor(i / 8) + dl, c = (i % 8) + dc;
  return l < 0 || l > 7 || c < 0 || c > 7 ? -1 : l * 8 + c;
};

function direcoes(p: string) {
  const t = tipo(p);
  if (t === "n") return SALTOS;
  if (t === "p") return lado(p) === "w" ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
  return t === "r" ? LINHAS : t === "b" ? DIAGONAIS : [...LINHAS, ...DIAGONAIS];
}
const desliza = (p: string) => "rbq".includes(tipo(p));

/** Casas atacadas pela peça em `i` (inclui a primeira peça encontrada, de qualquer cor). */
function ataques(casas: Casas, i: number) {
  const saida: number[] = [];
  const p = casas[i];
  if (!p) return saida;
  for (const d of direcoes(p)) {
    let j = andar(i, d);
    while (j >= 0) {
      saida.push(j);
      if (casas[j] || !desliza(p)) break;
      j = andar(j, d);
    }
  }
  return saida;
}
function atacantes(casas: Casas, alvo: number, quem: Lado) {
  const saida: number[] = [];
  casas.forEach((p, i) => { if (p && lado(p) === quem && ataques(casas, i).includes(alvo)) saida.push(i); });
  return saida;
}
const reiDe = (casas: Casas, quem: Lado) => casas.indexOf(quem === "w" ? "K" : "k");
const emXeque = (casas: Casas, quem: Lado) => atacantes(casas, reiDe(casas, quem), outro(quem)).length > 0;

export function aplicar(casas: Casas, lance: string): Casas {
  const n = casas.slice(), a = de(lance), b = para(lance), p = n[a];
  if (!p) throw new Error(`lance sem peça na origem: ${lance}`);
  if (tipo(p) === "p" && a % 8 !== b % 8 && !n[b]) n[Math.floor(a / 8) * 8 + (b % 8)] = null;
  n[a] = null;
  n[b] = lance[4] ? (lado(p) === "w" ? lance[4].toUpperCase() : lance[4]) : p;
  if (tipo(p) === "k" && Math.abs(b - a) === 2) {
    const [t, novo] = b > a ? [b + 1, b - 1] : [b - 2, b + 1];
    n[novo] = n[t]; n[t] = null;
  }
  return n;
}

/** Pontos ganhos por `quem` trocando tudo na casa `alvo`; respeita cravadas ao rei, se `legal`. */
function troca(casas: Casas, alvo: number, quem: Lado, legal = true): number {
  if (!casas[alvo] || lado(casas[alvo]) === quem) return 0;
  const ordem = atacantes(casas, alvo, quem).sort((x, y) => valor(casas[x]) - valor(casas[y]));
  for (const i of ordem) {
    const n = aplicar(casas, nomeDaCasa(i) + nomeDaCasa(alvo));
    if ((legal || tipo(casas[i]!) === "k") && emXeque(n, quem)) continue;
    return Math.max(0, valor(casas[alvo]) - troca(n, alvo, outro(quem), legal));
  }
  return 0;
}

export function saldo(casas: Casas, quem: Lado) {
  return casas.reduce<number>((s, p) => (p && tipo(p) !== "k" ? s + (lado(p) === quem ? 1 : -1) * valor(p) : s), 0);
}

/** Para onde a peça em `i` pode ir, sem olhar o próprio rei. `ultimo` é o lance anterior, para a captura en passant. */
function destinos(casas: Casas, i: number, ultimo?: string): number[] {
  const p = casas[i]!, quem = lado(p);
  const saida = ataques(casas, i).filter((j) => (casas[j] ? lado(casas[j]) !== quem : tipo(p) !== "p"));
  if (tipo(p) !== "p") return saida;
  const passo = quem === "w" ? -8 : 8, inicio = quem === "w" ? 6 : 1;
  if (!casas[i + passo]) {
    saida.push(i + passo);
    if (Math.floor(i / 8) === inicio && !casas[i + 2 * passo]) saida.push(i + 2 * passo);
  }
  if (ultimo) {
    const a = de(ultimo), b = para(ultimo);
    if (tipo(casas[b]!) === "p" && Math.abs(a - b) === 16 && ataques(casas, i).includes((a + b) / 2)) saida.push((a + b) / 2);
  }
  return saida;
}

/** Os roques que `quem` pode fazer agora: nem rei nem torre saíram do lugar (nem a torre foi capturada) em `jogados`. */
function roques(casas: Casas, quem: Lado, jogados: string[]): string[] {
  const f = quem === "w" ? "1" : "8", rei = indiceDaCasa(`e${f}`), rival = outro(quem);
  const mexeu = (casa: string) => jogados.some((l) => l.slice(0, 2) === casa || l.slice(2, 4) === casa);
  if (reiDe(casas, quem) !== rei || mexeu(`e${f}`) || emXeque(casas, quem)) return [];
  return ([["h", [1, 2], [1, 2]], ["a", [-1, -2, -3], [-1, -2]]] as const)
    .filter(([torre, vazias, caminho]) =>
      tipo(casas[indiceDaCasa(torre + f)] ?? "") === "r" && !mexeu(torre + f) && vazias.every((d) => !casas[rei + d]) && caminho.every((d) => atacantes(casas, rei + d, rival).length === 0))
    .map(([torre]) => `e${f}${torre === "h" ? "g" : "c"}${f}`);
}

/** Todos os lances que `quem` pode fazer. `jogados` são os lances da partida até aqui (para en passant e roque). */
export function lancesLegais(casas: Casas, quem: Lado, jogados: string[]): string[] {
  const lances = casas.flatMap((p, i) =>
    p && lado(p) === quem
      ? destinos(casas, i, jogados.at(-1))
          .map((j) => nomeDaCasa(i) + nomeDaCasa(j))
          .filter((l) => !emXeque(aplicar(casas, l), quem))
          .flatMap((l) => (tipo(p) === "p" && /[18]$/.test(l) ? [..."qrbn"].map((x) => l + x) : [l]))
      : [],
  );
  return [...lances, ...roques(casas, quem, jogados)];
}

/** Mate de verdade, conferido no tabuleiro: `quem` está em xeque e nenhum lance o tira dele. */
export const ehMate = (casas: Casas, quem: Lado, ultimo?: string) => emXeque(casas, quem) && lancesLegais(casas, quem, ultimo ? [ultimo] : []).length === 0;

/** Mate com o rei na própria última fileira, xeque pela fileira e fuga barrada só pelas próprias peças. */
export function ehCorredor(casas: Casas, quem: Lado) {
  const rei = reiDe(casas, quem), fileira = Math.floor(rei / 8);
  if (fileira !== (quem === "w" ? 7 : 0)) return false;
  const frente = [-1, 0, 1].map((c) => andar(rei, [quem === "w" ? -1 : 1, c])).filter((j) => j >= 0);
  return frente.every((j) => casas[j] && lado(casas[j]) === quem)
    && atacantes(casas, rei, outro(quem)).some((i) => Math.floor(i / 8) === fileira);
}

/** Tabuleiros da linha: t[0] = posição de partida, t[i + 1] = depois de linha[i]. */
export function tabuleiros(casas: Casas, linha: string[]) {
  const t = [casas];
  for (const l of linha) t.push(aplicar(t[t.length - 1], l));
  return t;
}

/** Saldo de `quem` no fim da linha, descontando a recaptura que ainda estiver no ar. */
export function saldoFinal(casas: Casas, linha: string[], quem: Lado) {
  const t = tabuleiros(casas, linha), fim = t[t.length - 1];
  if (!linha.length) return saldo(fim, quem);
  const ultimo = linha[linha.length - 1], b = para(ultimo), quemJogou = lado(fim[b]!);
  const pendente = t[t.length - 2][b] ? troca(fim, b, outro(quemJogou)) : 0;
  return saldo(fim, quem) + (quemJogou === quem ? -pendente : pendente);
}

/** Primeiras peças que a peça em `i` encontra em cada direção: [primeira, segunda]. */
function raios(casas: Casas, i: number): number[][] {
  if (!desliza(casas[i]!)) return [];
  return direcoes(casas[i]!).map((d) => {
    const achadas: number[] = [];
    for (let j = andar(i, d); j >= 0 && achadas.length < 2; j = andar(j, d)) if (casas[j]) achadas.push(j);
    return achadas;
  });
}
const cravadaNoRei = (casas: Casas, i: number) => {
  const c = lado(casas[i]!), rei = reiDe(casas, c);
  return casas.some((p, s) => p && lado(p) !== c && raios(casas, s).some((r) => r[0] === i && r[1] === rei));
};

/**
 * Tática com que quem joga primeiro em `linha` ganha material já no primeiro lance. Sem prova, null.
 * Só o que é certo: golpes que começam no segundo lance da linha ficam de fora (confiança média, um caso real conferido).
 */
export function detectarTatica(casas: Casas, linha: string[]): { tatica: Tatica; casa: number } | null {
  const [depois, resposta] = tabuleiros(casas, linha).slice(1);
  const s = para(linha[0]);
  const origem = de(linha[0]);
  const ataca = lado(casas[origem]!);
  const defende = outro(ataca);
  if (valor(casas[s]) >= 3) {
    const ganho = troca(casas, s, ataca);
    // Só ganha porque quem defende está cravado no rei: sem essa regra, a troca não renderia.
    if (ganho >= GANHO_MINIMO) return { tatica: troca(casas, s, ataca, false) < GANHO_MINIMO ? "cravada" : "pendurada", casa: s };
  }
  if (linha.length < 3) return null;
  const daCaptura = de(linha[2]);
  const presaEm = para(linha[2]);
  if (valor(resposta[presaEm]) < 3) return null;
  const nova = (j: number) => {
    const p = depois[j];
    return p !== null && lado(p) === defende && valor(p) >= 3 && valor(p) < 100 && troca(depois, j, ataca) >= GANHO_MINIMO && troca(casas, j, ataca) < GANHO_MINIMO;
  };

  if (daCaptura === s) {
    // Garfo: a peça chega segura, ataca dois alvos novos e captura um deles.
    if (troca(depois, s, defende) === 0) {
      const alvos = ataques(depois, s).filter((j) => j === reiDe(depois, defende) || nova(j));
      if (alvos.length >= 2 && alvos.includes(presaEm)) return { tatica: "garfo", casa: s };
    }
    // Espeto: o rei ou a peça maior sai da frente e a de trás cai.
    const raio = raios(depois, s).find((r) => r.length === 2 && r[0] === de(linha[1]) && r[1] === presaEm);
    const [frente, tras] = raio?.map((j) => depois[j]!) ?? [];
    if (frente && lado(frente) === defende && lado(tras) === defende && valor(frente) > valor(tras)) return { tatica: "espeto", casa: s };
  } else if (
    // Descoberto: quem captura é a peça de trás, por uma linha que o lance acabou de abrir.
    nova(presaEm) &&
    desliza(depois[daCaptura] ?? "") &&
    casas[daCaptura] === depois[daCaptura] &&
    ataques(depois, daCaptura).includes(presaEm) &&
    !ataques(casas, daCaptura).includes(presaEm) &&
    ataques(casas, daCaptura).includes(origem)
  )
    return { tatica: "descoberto", casa: daCaptura };
  // A peça cravada no rei foi atacada e caiu na mesma casa, sem ter como sair.
  return nova(presaEm) && para(linha[1]) !== presaEm && cravadaNoRei(depois, presaEm) ? { tatica: "cravada", casa: presaEm } : null;
}
