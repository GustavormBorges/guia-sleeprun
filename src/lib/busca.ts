/**
 * Normaliza texto para busca: sem acentos, minúsculo e com qualquer pontuação
 * (hífen, ponto, apóstrofo) tratada como espaço. Assim "Caro-Kann" acha "Caro Kann".
 */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function combina(texto: string, termoNormalizado: string): boolean {
  return normalizar(texto).includes(termoNormalizado);
}
