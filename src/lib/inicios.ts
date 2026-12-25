import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * O que se sabe de uma partida dentro do vídeo: o segundo do primeiro lance ou, sem ele, se o vídeo
 * já abre com ela em andamento ou não a mostra. `video` é o id do vídeo em que isso foi conferido.
 */
export type RegistroNoVideo = { video: string } & (
  | { segundo: number; analise?: true }
  | { situacao: "em-andamento" | "nao-aparece" }
);

/**
 * Lê `dados/inicios-das-partidas.json` (id da partida no Chess.com → registro). Só entra o que foi
 * conferido com segurança; sem o arquivo, o mapa vem vazio.
 */
export function carregarInicios(): Map<string, RegistroNoVideo> {
  const arquivo = path.join(process.cwd(), "dados", "inicios-das-partidas.json");
  if (!existsSync(arquivo)) return new Map();
  return new Map(Object.entries(JSON.parse(readFileSync(arquivo, "utf-8")) as Record<string, RegistroNoVideo>));
}
