import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Lê `dados/inicios-das-partidas.json` (id da partida no Chess.com → segundo do vídeo em que ela
 * começa). Só entram as partidas cujo começo foi achado com segurança; sem o arquivo, o mapa vem vazio.
 */
export function carregarInicios(): Map<string, number> {
  const arquivo = path.join(process.cwd(), "dados", "inicios-das-partidas.json");
  const mapa = new Map<string, number>();
  if (!existsSync(arquivo)) return mapa;
  const bruto = JSON.parse(readFileSync(arquivo, "utf-8")) as Record<string, number>;
  for (const [id, segundos] of Object.entries(bruto)) {
    if (Number.isFinite(segundos) && segundos >= 0) mapa.set(id, segundos);
  }
  return mapa;
}
