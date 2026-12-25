/**
 * Código curto para levar a lista de partidas vistas de um aparelho para outro, sem login.
 *
 * As partidas do site têm uma ordem fixa (temporada por temporada, episódio por episódio). O progresso
 * vira uma sequência de "visto / não visto" nessa ordem e é guardado como tamanhos de trechos
 * alternados (começando por "não visto"), o que fica curtíssimo para quem assiste em ordem:
 * "vi a T1 inteira e a T2 até o 40" são só dois números. Cada número vai em blocos de 4 bits com um
 * bit de "continua", e cada bloco de 5 bits vira um caractere Crockford base32 (sem I, L, O, U).
 * O primeiro caractere é a versão do formato: "2" conta partidas; "1" (antigo) contava vídeos.
 */

const ALFABETO = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const VERSAO = "2";

function trechos(vistos: boolean[]): number[] {
  const tamanhos: number[] = [];
  let atual = false;
  let conta = 0;
  for (const v of vistos) {
    if (v === atual) conta++;
    else {
      tamanhos.push(conta);
      atual = v;
      conta = 1;
    }
  }
  // O último trecho de "não visto" não precisa ir no código.
  if (atual) tamanhos.push(conta);
  return tamanhos;
}

function numeroParaTexto(n: number): string {
  let texto = "";
  let resto = n;
  do {
    const bloco = resto & 0b1111;
    resto = Math.floor(resto / 16);
    texto += ALFABETO[bloco | (resto > 0 ? 0b10000 : 0)];
  } while (resto > 0);
  return texto;
}

/** Código do progresso, em grupos de 4 caracteres separados por hífen (ex.: "1092-K"). */
export function codificarProgresso(vistos: boolean[]): string {
  const corpo = VERSAO + trechos(vistos).map(numeroParaTexto).join("");
  return corpo.match(/.{1,4}/g)?.join("-") ?? corpo;
}

/** Lê um código (aceita minúsculas, espaços, hífens, I/L como 1 e O como 0). `null` se for inválido. */
export function decodificarProgresso(
  codigo: string,
  total: number,
  versao = VERSAO,
): boolean[] | null {
  const limpo = codigo
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");
  if (!limpo.startsWith(versao)) return null;
  const tamanhos: number[] = [];
  let valor = 0;
  let peso = 1;
  for (const c of limpo.slice(1)) {
    const d = ALFABETO.indexOf(c);
    if (d < 0) return null;
    valor += (d & 0b1111) * peso;
    if (d & 0b10000) peso *= 16;
    else {
      tamanhos.push(valor);
      valor = 0;
      peso = 1;
    }
  }
  if (peso !== 1) return null; // terminou no meio de um número
  const vistos: boolean[] = [];
  let atual = false;
  for (const t of tamanhos) {
    for (let i = 0; i < t && vistos.length < total; i++) vistos.push(atual);
    atual = !atual;
  }
  while (vistos.length < total) vistos.push(false);
  return vistos;
}
